from decimal import Decimal
from datetime import date
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from apps.cargo.models import Cargo
from apps.clients.models import Client
from apps.finance.models import Invoice, Payment
from apps.accounts.models import Role, Permission


class InvoiceCalculationTest(TestCase):
    def setUp(self):
        self.customer = Client.objects.create(name='Client Test', email='test@test.com')
        self.cargo = Cargo.objects.create(reference='CARGO-001', total_weight=Decimal('2000'), weight_unit='kg')

    def finance_role(self):
        role, _ = Role.objects.get_or_create(name='Responsable Financier')
        for code in ('view_invoices', 'generate_invoice', 'validate_invoice', 'manage_payments'):
            perm, _ = Permission.objects.get_or_create(codename=code, defaults={'name': code})
            role.permissions.add(perm)
        return role

    def new_invoice(self, number='INV-001', **kwargs):
        return Invoice.objects.create(cargo=self.cargo, client=self.customer, number=number,
            distance_km=100, rate_per_km_per_ton=Decimal('0.5'), **kwargs)

    def test_calculation_kg(self):
        self.assertEqual(self.new_invoice().amount, Decimal('100.00'))

    def test_calculation_tonnes(self):
        self.cargo.weight_unit='t';self.cargo.total_weight=Decimal('2');self.cargo.save()
        self.assertEqual(self.new_invoice().amount, Decimal('100.00'))

    def test_draft_recomputes_but_validated_freezes_amount(self):
        invoice=self.new_invoice();invoice.distance_km=200;invoice.save()
        self.assertEqual(invoice.amount, Decimal('200.00'))
        invoice.status='validated';invoice.save();invoice.distance_km=10;invoice.save()
        self.assertEqual(invoice.amount, Decimal('200.00'))

    def test_paid_invoice_cannot_be_cascade_deleted(self):
        invoice=self.new_invoice()
        from django.db.models import ProtectedError
        with self.assertRaises(ProtectedError): self.customer.delete()

    def test_finance_role_and_payment(self):
        finance_role=self.finance_role()
        finance=get_user_model().objects.create_user(username='finance-a', password='StrongTest%123', role=finance_role)
        stranger=get_user_model().objects.create_user(username='stranger-a',password='StrongTest%123')
        invoice=self.new_invoice();invoice.status='validated';invoice.save()
        client=APIClient();client.force_authenticate(stranger)
        self.assertEqual(client.delete(f'/api/finance/invoices/{invoice.id}/').status_code,403)
        client.force_authenticate(finance)
        response=client.post('/api/finance/payments/', {'invoice':invoice.id,
            'amount':'40.00', 'payment_date':str(date.today()),'method':'cash','status':'completed'})
        self.assertEqual(response.status_code,201,response.data)
        invoice.refresh_from_db();self.assertEqual(invoice.status,'validated')
        response=client.post('/api/finance/payments/', {'invoice':invoice.id,
            'amount':'60.00', 'payment_date':str(date.today()),'method':'cash','status':'completed'})
        self.assertEqual(response.status_code,201,response.data)
        invoice.refresh_from_db();self.assertEqual(invoice.status,'paid')
        response=client.post('/api/finance/payments/', {'invoice':invoice.id,
            'amount':'1.00', 'payment_date':str(date.today()),'method':'cash','status':'completed'})
        self.assertEqual(response.status_code,400)

    def test_validated_invoice_is_immutable_via_api(self):
        role = self.finance_role()
        user = get_user_model().objects.create_user(username='finance-b', password='ValidPass%123', role=role)
        client = APIClient();client.force_authenticate(user)
        invoice = self.new_invoice(number='INV-IMMUTABLE')
        response = client.patch(f'/api/finance/invoices/{invoice.id}/', {'status': 'paid'}, format='json')
        self.assertEqual(response.status_code, 200, response.data)
        invoice.refresh_from_db(); self.assertEqual(invoice.status, 'draft')
        response = client.post(f'/api/finance/invoices/{invoice.id}/validate_invoice/')
        self.assertEqual(response.status_code, 200, response.data)
        response = client.patch(f'/api/finance/invoices/{invoice.id}/', {'distance_km': 25}, format='json')
        self.assertEqual(response.status_code, 400)

    def test_pdf_endpoint_and_dashboard(self):
        role = self.finance_role()
        user = get_user_model().objects.create_user(username='finance-c', password='ValidPass%123', role=role)
        client = APIClient();client.force_authenticate(user)
        invoice = self.new_invoice(number='INV-PDF')
        invoice.status='validated';invoice.save()
        pdf=client.get(f'/api/finance/invoices/{invoice.id}/pdf/')
        self.assertEqual(pdf.status_code,200)
        self.assertTrue(pdf.content.startswith(b'%PDF'))
        summary=client.get('/api/finance/invoices/summary/')
        self.assertEqual(summary.status_code,200)
        self.assertEqual(summary.data['total_invoiced'], '100')
