from decimal import Decimal
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from .models import Invoice, Payment


class PaymentSerializer(serializers.ModelSerializer):
    invoice_number = serializers.CharField(source='invoice.number', read_only=True)

    class Meta:
        model = Payment
        fields = ['id', 'invoice', 'invoice_number', 'payment_date', 'amount',
                  'method', 'status', 'created_at']
        read_only_fields = ['created_at']

    def validate(self, attrs):
        current = self.instance
        invoice = attrs.get('invoice', current.invoice if current else None)
        if invoice is None:
            raise serializers.ValidationError({'invoice': 'Facture obligatoire.'})
        if current and current.status == 'completed':
            raise serializers.ValidationError('Un paiement effectué est immuable.')
        if current and invoice.id != current.invoice_id:
            raise serializers.ValidationError({'invoice': 'Ne pas transférer un paiement entre factures.'})
        if invoice.status not in ('validated', 'paid'):
            raise serializers.ValidationError({'invoice': 'Seule une facture validée peut recevoir un paiement.'})
        amount = attrs.get('amount', current.amount if current else None)
        if amount is None or amount <= Decimal('0'):
            raise serializers.ValidationError({'amount': 'Le montant doit être strictement positif.'})
        return attrs


class InvoiceSerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source='client.name', read_only=True)
    cargo_reference = serializers.CharField(source='cargo.reference', read_only=True)
    payments = PaymentSerializer(many=True, read_only=True)
    paid_amount = serializers.SerializerMethodField()
    balance = serializers.SerializerMethodField()
    # Legacy detail clients may still expect singular `payment`.
    payment = serializers.SerializerMethodField()

    class Meta:
        model = Invoice
        fields = ['id', 'number', 'cargo', 'cargo_reference', 'client', 'client_name',
                  'date', 'distance_km', 'rate_per_km_per_ton', 'amount',
                  'status', 'validated_at', 'payment', 'payments', 'paid_amount', 'balance']
        read_only_fields = ['amount', 'date', 'status', 'validated_at']

    def get_paid_amount(self, obj):
        from decimal import Decimal
        return str(sum((p.amount for p in obj.payments.all() if p.status == 'completed'), Decimal('0')))

    def get_balance(self, obj):
        return str(max(Decimal('0'), obj.amount - Decimal(self.get_paid_amount(obj))))

    def get_payment(self, obj):
        payment = next(iter(obj.payments.all()), None)
        return PaymentSerializer(payment).data if payment else None

    def validate(self, attrs):
        if self.instance and self.instance.status != 'draft':
            raise serializers.ValidationError('Une facture validée/payée/annulée ne peut pas être modifiée.')
        cargo = attrs.get('cargo', self.instance.cargo if self.instance else None)
        client = attrs.get('client', self.instance.client if self.instance else None)
        if cargo and client and hasattr(cargo, 'client_id') and cargo.client_id and cargo.client_id != client.id:
            raise serializers.ValidationError({'client': 'Ce client ne correspond pas à la marchandise.'})
        distance = attrs.get('distance_km', self.instance.distance_km if self.instance else None)
        rate = attrs.get('rate_per_km_per_ton', self.instance.rate_per_km_per_ton if self.instance else None)
        if distance is not None and distance < 0:
            raise serializers.ValidationError({'distance_km': 'La distance doit être positive.'})
        if rate is not None and rate < 0:
            raise serializers.ValidationError({'rate_per_km_per_ton': 'Le tarif doit être positif.'})
        if cargo and (cargo.weight_unit or 'kg').lower() not in ('kg','g','t','ton','tonne','tonnes'):
            raise serializers.ValidationError({'cargo': 'Unité de poids inconnue.'})
        return attrs

    def create(self, validated_data):
        try:
            return super().create(validated_data)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.message_dict if hasattr(exc, 'message_dict') else exc.messages)

    def update(self, instance, validated_data):
        try:
            return super().update(instance, validated_data)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.message_dict if hasattr(exc, 'message_dict') else exc.messages)
