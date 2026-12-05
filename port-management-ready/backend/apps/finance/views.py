from decimal import Decimal
from io import BytesIO
from django.db import transaction
from django.db.models import Sum
from django.db.models.functions import TruncMonth
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from .models import Invoice, Payment
from .serializers import InvoiceSerializer, PaymentSerializer
from apps.core.permissions import HasRole
from apps.monitoring.utils import log_audit


def _audit(request, operation, entity):
    try:
        log_audit(request, operation, entity)
    except Exception:
        pass  # Accounting action must not fail because of secondary logging.


def _update_invoice_balance(invoice):
    paid = Payment.objects.filter(invoice=invoice, status='completed').aggregate(v=Sum('amount'))['v'] or Decimal('0')
    target = 'paid' if paid >= invoice.amount else 'validated'
    if invoice.status != target:
        invoice.status = target
        invoice.save(update_fields=['status', 'updated_at'])
    return paid


class InvoiceViewSet(viewsets.ModelViewSet):
    queryset = Invoice.objects.select_related('cargo', 'client').prefetch_related('payments').all().order_by('-date', '-id')
    serializer_class = InvoiceSerializer
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Responsable Financier', 'Administrateur Système']

    def get_queryset(self):
        qs = super().get_queryset()
        state = self.request.query_params.get('status')
        if state in dict(Invoice.STATUS_CHOICES):
            qs = qs.filter(status=state)
        return qs

    def perform_create(self, serializer):
        serializer.save()
        _audit(self.request, 'create', 'Invoice')

    def perform_update(self, serializer):
        with transaction.atomic():
            locked = Invoice.objects.select_for_update().get(pk=serializer.instance.pk)
            if locked.status != 'draft':
                raise ValidationError('Modification interdite après validation.')
            serializer.instance = locked
            serializer.save()
        _audit(self.request, 'update', 'Invoice')

    def perform_destroy(self, instance):
        with transaction.atomic():
            locked = Invoice.objects.select_for_update().get(pk=instance.pk)
            if locked.status != 'draft' or locked.payments.exists():
                raise ValidationError('Seuls les brouillons sans paiement peuvent être supprimés.')
            locked.delete()
        _audit(self.request, 'delete', 'Invoice')

    @action(detail=True, methods=['post'])
    def validate_invoice(self, request, pk=None):
        with transaction.atomic():
            invoice = Invoice.objects.select_for_update().get(pk=self.get_object().pk)
            if invoice.status != 'draft':
                raise ValidationError('Seule une facture en brouillon peut être validée.')
            invoice.amount = invoice.calculate_amount()
            invoice.status = 'validated'
            invoice.validated_at = timezone.now()
            invoice.save()
        _audit(request, 'validate', 'Invoice')
        return Response(self.get_serializer(invoice).data)

    @action(detail=False, methods=['get'])
    def summary(self, request):
        confirmed = Invoice.objects.filter(status__in=('validated', 'paid'))
        totals = confirmed.aggregate(amount=Sum('amount'))
        received = Payment.objects.filter(status='completed', invoice__status__in=('validated','paid')).aggregate(amount=Sum('amount'))['amount'] or Decimal('0')
        invoiced = totals['amount'] or Decimal('0')
        monthly = list(confirmed.annotate(month=TruncMonth('date')).values('month').annotate(amount=Sum('amount')).order_by('-month')[:12])
        return Response({
            'total_invoiced': str(invoiced), 'total_received': str(received),
            'outstanding': str(max(Decimal('0'), invoiced - received)),
            'draft_count': Invoice.objects.filter(status='draft').count(),
            'monthly': [{'month': item['month'].strftime('%Y-%m'), 'amount': str(item['amount'])} for item in reversed(monthly)],
        })

    @action(detail=True, methods=['get'], url_path='pdf')
    def pdf(self, request, pk=None):
        # Deliberately simple financial statement; local fiscal requirements must be configured separately.
        from reportlab.lib.pagesizes import A4
        from reportlab.lib import colors
        from reportlab.pdfgen import canvas
        invoice = self.get_object()
        buffer = BytesIO()
        pdf = canvas.Canvas(buffer, pagesize=A4)
        width, height = A4
        pdf.setTitle(f'Facture {invoice.number}')
        pdf.setFont('Helvetica-Bold', 20)
        pdf.drawString(50, height-65, 'PORT MANAGEMENT - FACTURE')
        pdf.setStrokeColor(colors.HexColor('#dddddd'))
        pdf.line(50, height-80, width-50, height-80)
        pdf.setFont('Helvetica', 11)
        lines = [
            ('Numero', invoice.number), ('Date', str(invoice.date)),
            ('Client', invoice.client.name), ('Marchandise', invoice.cargo.reference or str(invoice.cargo_id)),
            ('Distance (km)', str(invoice.distance_km)),
            ('Poids', f'{invoice.cargo.total_weight} {invoice.cargo.weight_unit}'),
            ('Tarif DT/km/tonne', str(invoice.rate_per_km_per_ton)),
            ('Montant calcule (DT)', str(invoice.amount)),
            ('Statut', invoice.get_status_display()),
        ]
        y = height-125
        for label, value in lines:
            pdf.drawString(50, y, f'{label}: {value}')
            y -= 29
        pdf.setFont('Helvetica-Oblique', 9)
        pdf.drawString(50, 65, 'Document de gestion interne. Mentions fiscales a verifier avant emission officielle.')
        pdf.showPage();pdf.save();buffer.seek(0)
        response = HttpResponse(buffer.getvalue(), content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="facture-{invoice.pk}.pdf"'
        response['Cache-Control'] = 'private, no-store'
        return response


class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.select_related('invoice').all().order_by('-payment_date', '-id')
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Responsable Financier', 'Administrateur Système']

    def get_queryset(self):
        qs = super().get_queryset()
        invoice_id = self.request.query_params.get('invoice')
        if invoice_id:
            qs = qs.filter(invoice_id=invoice_id)
        return qs

    @staticmethod
    def _save_payment(serializer):
        """Serialize concurrent payments on the invoice row; no overpayment."""
        invoice_id = serializer.validated_data.get('invoice', serializer.instance.invoice if serializer.instance else None).id
        invoice = Invoice.objects.select_for_update().get(pk=invoice_id)
        if invoice.status not in ('validated', 'paid'):
            raise ValidationError('Facture non validée.')
        amount = serializer.validated_data.get('amount', serializer.instance.amount if serializer.instance else None)
        state = serializer.validated_data.get('status', serializer.instance.status if serializer.instance else 'pending')
        completed = Payment.objects.filter(invoice=invoice, status='completed')
        if serializer.instance:
            completed = completed.exclude(pk=serializer.instance.pk)
        already = completed.aggregate(total=Sum('amount'))['total'] or Decimal('0')
        if state == 'completed' and already + amount > invoice.amount:
            raise ValidationError({'amount': 'Paiement supérieur au solde restant.'})
        payment = serializer.save()
        _update_invoice_balance(invoice)
        return payment

    def perform_create(self, serializer):
        with transaction.atomic():
            self._save_payment(serializer)
        _audit(self.request, 'create', 'Payment')

    def perform_update(self, serializer):
        with transaction.atomic():
            existing = Payment.objects.select_for_update().get(pk=serializer.instance.pk)
            if existing.status == 'completed':
                raise ValidationError('Un paiement effectué ne peut pas être modifié.')
            serializer.instance = existing
            self._save_payment(serializer)
        _audit(self.request, 'update', 'Payment')

    def perform_destroy(self, instance):
        with transaction.atomic():
            existing = Payment.objects.select_for_update().get(pk=instance.pk)
            if existing.status == 'completed':
                raise ValidationError('Un paiement effectué ne peut pas être supprimé.')
            existing.delete()
        _audit(self.request, 'delete', 'Payment')
