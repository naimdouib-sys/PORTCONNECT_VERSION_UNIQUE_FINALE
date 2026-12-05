from django.db import models
from apps.core.models import TimeStampedModel


class Company(TimeStampedModel):
    name = models.CharField(max_length=150, blank=True)
    address = models.CharField(max_length=255, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    logo = models.ImageField(upload_to='company_logo/', null=True, blank=True)
    email = models.EmailField(blank=True)
    def __str__(self):
        return self.name


from django.db import models

class Agency(models.Model):
    company = models.ForeignKey('Company', on_delete=models.CASCADE, related_name='agencies')
    name = models.CharField(max_length=255)
    city = models.CharField(max_length=100, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    
    # Nouveaux champs
    phone_mobile = models.CharField(max_length=50, blank=True, null=True)
    phone_fixe = models.CharField(max_length=50, blank=True, null=True)
    fax = models.CharField(max_length=50, blank=True, null=True)
    employee_count = models.PositiveIntegerField(default=0, blank=True, null=True)
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.city})"


class Port(TimeStampedModel):
    name = models.CharField(max_length=150)
    country = models.CharField(max_length=100)
    agencies = models.ManyToManyField(Agency, related_name='ports', blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    image = models.ImageField(upload_to='ports/', null=True, blank=True)  # ← nouveau
    # Published number of berth positions, not an operational count of free/occupied docks.
    reference_berth_count = models.PositiveSmallIntegerField(null=True, blank=True)
    reference_berth_source = models.URLField(max_length=500, blank=True)

    def __str__(self):
        return f"{self.name}, {self.country}"


class PortPosition(TimeStampedModel):
    port = models.ForeignKey(Port, on_delete=models.CASCADE, related_name='positions')
    name = models.CharField(max_length=150, help_text="Nom de la position (ex: Entrée nord, Quai principal)")
    latitude = models.DecimalField(max_digits=9, decimal_places=6)
    longitude = models.DecimalField(max_digits=9, decimal_places=6)
    characteristics = models.TextField(blank=True, help_text="Caractéristiques de la position (profondeur, équipements, etc.)")

    def __str__(self):
        return f"{self.name} ({self.latitude}, {self.longitude})"