from django.db import models
from apps.core.models import TimeStampedModel


# apps/partners/models.py

class Owner(TimeStampedModel):
    
    name = models.CharField(max_length=150)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    address = models.CharField(max_length=255, blank=True)
    country = models.CharField(max_length=100, blank=True)
    registration_number = models.CharField(max_length=50, blank=True)
    tax_id = models.CharField(max_length=50, blank=True)
    website = models.URLField(blank=True)
    notes = models.TextField(blank=True)

    def __str__(self):
        return self.name


class ShippingCompany(TimeStampedModel):
    

    company = models.ForeignKey('companies.Company', on_delete=models.CASCADE, related_name='shipping_companies', null=True, blank=True)
    name = models.CharField(max_length=150)
    country = models.CharField(max_length=100, blank=True)
    contact = models.CharField(max_length=255, blank=True)
    address = models.CharField(max_length=255, blank=True)
    email = models.EmailField(blank=True)
    website = models.URLField(blank=True)
    imo_company_number = models.CharField(max_length=20, blank=True, help_text="Numéro IMO de la compagnie (identifiant OMI)")
    doc_holder = models.CharField(max_length=150, blank=True, help_text="Détenteur du Document of Compliance (ISM)")
    pi_club = models.CharField(max_length=150, blank=True, help_text="Club P&I (assurance maritime)")

    @property
    def fleet_size(self):
        return self.boats.count()

    def __str__(self):
        return self.name