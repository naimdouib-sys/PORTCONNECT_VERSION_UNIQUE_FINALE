from django.db import models
from apps.core.models import TimeStampedModel

class Product(TimeStampedModel):
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    weight = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    quantity = models.IntegerField(null=True, blank=True)
    type = models.CharField(max_length=100, blank=True)
    unit = models.CharField(max_length=50, blank=True)

    def __str__(self):
        return self.name


class Cargo(TimeStampedModel):
    STATUS_CHOICES = [
        ('pending', 'En attente'),
        ('in_transit', 'En transit'),
        ('at_port', 'Au port'),
        ('at_customs', 'En douane'),
        ('delivered', 'Livrée'),
        ('cancelled', 'Annulée'),
    ]

    PRIORITY_CHOICES = [
        ('Urgent', 'Urgent'),
        ('High', 'Élevée'),
        ('Medium', 'Moyenne'),
        ('Low', 'Basse'),
    ]

    # Identifiants & Relations
    reference = models.CharField(max_length=100, unique=True, null=True, blank=True)
    voyage = models.ForeignKey('operations.Voyage', on_delete=models.SET_NULL, null=True, blank=True, related_name='cargos')
    boat = models.CharField(max_length=100, blank=True, null=True)

    # Spécifications physiques
    category = models.CharField(max_length=100, blank=True, default='General')
    total_weight = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    weight_unit = models.CharField(max_length=10, default='kg')
    volume = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)

    # Conditions & Logistique
    is_dangerous = models.BooleanField(default=False)
    temperature = models.CharField(max_length=50, blank=True, null=True)
    owner_company = models.CharField(max_length=200, blank=True, null=True)
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='Medium')
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='pending')

    # Dates & Remarques
    departure_date = models.DateField(null=True, blank=True)
    arrival_date = models.DateField(null=True, blank=True)
    special_instructions = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.reference or 'Cargo sans référence'}"


class CargoProduct(TimeStampedModel):
    cargo = models.ForeignKey(Cargo, on_delete=models.CASCADE, related_name='cargo_products')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='cargo_products')
    quantity = models.IntegerField(default=1)

    class Meta:
        unique_together = ['cargo', 'product']

    def __str__(self):
        return f"{self.cargo.reference} — {self.product.name} x{self.quantity}"


class Container(TimeStampedModel):
    cargo = models.ForeignKey(Cargo, on_delete=models.CASCADE, related_name='containers')
    boat = models.ForeignKey('fleet.Boat', on_delete=models.SET_NULL, null=True, blank=True, related_name='containers')
    container_number = models.CharField(max_length=50, unique=True)
    seal_number = models.CharField(max_length=50, blank=True)
    storage_bay = models.CharField(max_length=100, blank=True)
    HANDLING_STATUS_CHOICES = [
        ('at_berth', 'À quai'), ('in_transit', 'En transit'),
        ('cleared', 'Dédouané'), ('customs_hold', 'En attente de douane'),
    ]
    handling_status = models.CharField(
        max_length=30, choices=HANDLING_STATUS_CHOICES, default='at_berth'
    )
    type = models.CharField(max_length=50, blank=True)
    size = models.CharField(max_length=20, blank=True)
    weight = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    
    STATUS_CHOICES = [
        ('empty', 'Vide'),
        ('loaded', 'Chargé'),
        ('in_transit', 'En transit'),
        ('delivered', 'Livré'),
    ]
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='empty')

    def __str__(self):
        return self.container_number