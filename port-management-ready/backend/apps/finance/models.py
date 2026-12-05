from decimal import Decimal, ROUND_HALF_UP
from django.core.exceptions import ValidationError
from django.db import models
from apps.core.models import TimeStampedModel

MONEY = Decimal('0.01')


class Invoice(TimeStampedModel):
    STATUS_CHOICES = [
        ('draft', 'Brouillon'), ('validated', 'Validée'),
        ('paid', 'Payée'), ('cancelled', 'Annulée'),
    ]
    # Retain historic source data: do not cascade-delete posted invoices.
    cargo = models.ForeignKey('cargo.Cargo', on_delete=models.PROTECT, related_name='invoices')
    client = models.ForeignKey('clients.Client', on_delete=models.PROTECT, related_name='invoices')
    number = models.CharField(max_length=50, unique=True)
    date = models.DateField(auto_now_add=True)
    distance_km = models.FloatField(help_text='Distance parcourue en km')
    rate_per_km_per_ton = models.DecimalField(max_digits=8, decimal_places=3, default=Decimal('0.500'))
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    validated_at = models.DateTimeField(null=True, blank=True)

    def calculate_amount(self):
        """Distance × tonnes × rate. Monetary operations never use binary floats."""
        weight = Decimal(str(self.cargo.total_weight or 0))
        unit = (self.cargo.weight_unit or 'kg').strip().lower()
        factors = {'kg': Decimal('0.001'), 'g': Decimal('0.000001'),
                   't': Decimal('1'), 'ton': Decimal('1'), 'tonne': Decimal('1'), 'tonnes': Decimal('1')}
        if unit not in factors:
            raise ValidationError({'cargo': f'Unité de poids inconnue: {unit}'})
        distance = Decimal(str(self.distance_km))
        rate = Decimal(str(self.rate_per_km_per_ton))
        if distance < 0 or weight < 0 or rate < 0:
            raise ValidationError('Distance, poids et tarif doivent être positifs ou nuls.')
        return (distance * weight * factors[unit] * rate).quantize(MONEY, rounding=ROUND_HALF_UP)

    def save(self, *args, **kwargs):
        if self._state.adding or self.status == 'draft':
            self.amount = self.calculate_amount()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.number


class Payment(TimeStampedModel):
    METHOD_CHOICES = [
        ('bank_transfer', 'Virement bancaire'), ('check', 'Chèque'),
        ('cash', 'Espèces'), ('card', 'Carte bancaire'),
    ]
    STATUS_CHOICES = [('pending', 'En attente'), ('completed', 'Effectué'), ('failed', 'Échoué')]
    # Migrated from OneToOneField; multiple partial payments are now supported.
    invoice = models.ForeignKey(Invoice, on_delete=models.PROTECT, related_name='payments')
    payment_date = models.DateField()
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    method = models.CharField(max_length=20, choices=METHOD_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')

    def __str__(self):
        return f'Paiement {self.invoice.number}'
