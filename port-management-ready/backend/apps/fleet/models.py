from django.db import models
from apps.core.models import TimeStampedModel


import datetime
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

def current_year():
    return datetime.date.today().year

class Boat(TimeStampedModel):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('maintenance', 'Maintenance'),
        ('inactive', 'Inactive'),
    ]

    # --- Identification ---
    imo = models.CharField(max_length=20, unique=True)
    mmsi = models.CharField(max_length=15, blank=True, db_index=True, help_text="Identifiant AIS")
    name = models.CharField(max_length=150, db_index=True)
    vessel_type = models.CharField(max_length=50)  # Renamed from 'type'
    flag = models.CharField(max_length=50, help_text="Pays du pavillon")
    flag_code = models.CharField(max_length=10, blank=True, help_text="Code du pavillon (ex: TN, FR, PA)")
    call_sign = models.CharField(max_length=20, blank=True, help_text="Indicatif d'appel radio")
    registration_number = models.CharField(max_length=50, blank=True, help_text="Numéro d'immatriculation")
    port_of_registration = models.CharField(max_length=100, blank=True, help_text="Port d'immatriculation")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active', db_index=True)

    owner = models.ForeignKey(
        'partners.Owner', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='boats'
    )
    shipping_company = models.ForeignKey(
        'partners.ShippingCompany', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='boats'
    )

    # --- Dimensions ---
    loa = models.FloatField(help_text="Length Overall — longueur hors-tout en mètres")
    beam = models.FloatField(help_text="Largeur maximale en mètres")
    summer_draft = models.FloatField(help_text="Tirant d'eau d'été déclaré (S. Draft) en mètres", null=True, blank=True)

    # --- Tonnages ---
    grt = models.FloatField(help_text="Gross Registered Tonnage (jauge brute)", null=True, blank=True)
    nrt = models.FloatField(help_text="Net Registered Tonnage (jauge nette)", null=True, blank=True)
    dwt = models.FloatField(help_text="Deadweight Tonnage (port en lourd)", null=True, blank=True)
    capacity = models.FloatField(help_text="Capacité en tonnes (usage interne)", default=0.0)

    # --- Technical Specs ---
    engine = models.CharField(max_length=150, blank=True, help_text="Type/modèle du moteur")
    speed_knots = models.FloatField(null=True, blank=True, help_text="Vitesse de croisière en nœuds")
    number_of_holds = models.PositiveIntegerField(null=True, blank=True, help_text="Nombre de cales")
    equipment = models.TextField(blank=True, help_text="Équipements du navire (grues, ballasts, etc.)")
    year_built = models.PositiveIntegerField(
        validators=[MinValueValidator(1800), MaxValueValidator(current_year)]
    )

    # --- Passengers & Crew ---
    passenger_capacity = models.PositiveIntegerField(default=0, help_text="Nombre maximal de passagers")
    crew_capacity = models.PositiveIntegerField(default=0, help_text="Nombre maximal d'équipage")
    animals_onboard_allowed = models.BooleanField(default=False, help_text="Le navire peut-il transporter des animaux")

    # --- Computed Fields ---
    max_summer_draft = models.FloatField(null=True, blank=True, editable=False)
    volume = models.FloatField(null=True, blank=True, editable=False, help_text="Volume estimé = LOA x Beam x Max Summer Draft")

    def compute_max_summer_draft(self):
        if not self.loa or not self.beam:
            return self.summer_draft or 0.0
        estimated = self.loa * self.beam * 0.14 * 2
        declared = self.summer_draft or 0.0
        return round(max(estimated, declared), 2)

    def save(self, *args, **kwargs):
        self.max_summer_draft = self.compute_max_summer_draft()
        if self.loa and self.beam and self.max_summer_draft is not None:
            self.volume = round(self.loa * self.beam * self.max_summer_draft, 2)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.imo})"


class Position(TimeStampedModel):
    boat = models.ForeignKey(Boat, on_delete=models.CASCADE, related_name='positions')
    latitude = models.DecimalField(max_digits=9, decimal_places=6)
    longitude = models.DecimalField(max_digits=9, decimal_places=6)
    speed = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    heading = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-recorded_at']
        indexes = [models.Index(fields=['boat', '-recorded_at'], name='fleet_latest_position_idx')]

    def __str__(self):
        return f"{self.boat.name} @ ({self.latitude}, {self.longitude})"


class Inspection(TimeStampedModel):
    boat = models.ForeignKey(Boat, on_delete=models.CASCADE, related_name='inspections')
    inspection_date = models.DateField()
    result = models.CharField(max_length=255, blank=True)
    remarks = models.TextField(blank=True)

    class Meta:
        ordering = ['-inspection_date']

    def __str__(self):
        return f"Inspection {self.boat.name} - {self.inspection_date}"


class Maintenance(TimeStampedModel):
    STATUS_CHOICES = [
        ('planned', 'Planned'),
        ('in_progress', 'In Progress'),
        ('done', 'Done'),
    ]

    boat = models.ForeignKey(Boat, on_delete=models.CASCADE, related_name='maintenances')
    description = models.TextField()
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    cost = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='planned')

    class Meta:
        ordering = ['-start_date']

    def __str__(self):
        return f"{self.boat.name} - {self.description[:50]}"
