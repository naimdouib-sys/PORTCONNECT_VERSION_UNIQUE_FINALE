from django.db import models
from apps.core.models import TimeStampedModel


class Dock(TimeStampedModel):
    STATUS_CHOICES = [
        ('available', 'Disponible'),
        ('occupied', 'Occupé'),
        ('maintenance', 'En maintenance'),
    ]

    port = models.ForeignKey('companies.Port', on_delete=models.CASCADE, related_name='docks')
    number = models.CharField(max_length=20)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    capacity = models.IntegerField(help_text="Capacité en tonnes ou EVP")

    def __str__(self):
        return f"Quai {self.number} - {self.port.name}"


class BerthSlot(TimeStampedModel):
    STATUS_CHOICES = [
        ('free', 'Libre'),
        ('reserved', 'Réservé'),
        ('occupied', 'Occupé'),
        ('maintenance', 'En maintenance'),
    ]

    dock = models.ForeignKey(Dock, on_delete=models.CASCADE, related_name='berth_slots')
    label = models.CharField(max_length=50)
    order = models.IntegerField(default=0, help_text="Ordre d'affichage")
    max_length = models.DecimalField(max_digits=10, decimal_places=2, help_text="Longueur max (m)")
    max_width = models.DecimalField(max_digits=10, decimal_places=2, help_text="Largeur max (m)")
    max_draft = models.DecimalField(max_digits=10, decimal_places=2, help_text="Tirant d'eau max (m)")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='free')

    class Meta:
        ordering = ['dock', 'order', 'label']

    def __str__(self):
        return f"{self.label} (Quai {self.dock.number})"


from django.db import models
from apps.core.models import TimeStampedModel

class Voyage(TimeStampedModel):
    STATUS_CHOICES = [
        ('planned', 'Planifié'),
        ('in_progress', 'En cours'),
        ('completed', 'Terminé'),
        ('cancelled', 'Annulé'),
    ]

    PURPOSE_CHOICES = [
        ('commercial', 'Opérations Commerciales (Chargement/Déchargement)'),
        ('bunkering', 'Ravitaillement (Carburant/Vivres)'),
        ('technical', 'Escale Technique / Maintenance'),
        ('passenger', 'Escale Passagers / Croisière'),
        ('refuge', 'Escale de Refuge'),
    ]

    voyage_number = models.CharField(max_length=50, unique=True, verbose_name="N° de Voyage / Escale")
    boat = models.ForeignKey('fleet.Boat', on_delete=models.CASCADE, related_name='voyages')
    agency = models.ForeignKey('companies.Agency', on_delete=models.SET_NULL, null=True, blank=True, related_name='voyages')
    
    # Navigation & Ports
    origin_port = models.ForeignKey('companies.Port', on_delete=models.SET_NULL, null=True, blank=True, related_name='origin_voyages')
    destination_port = models.ForeignKey('companies.Port', on_delete=models.SET_NULL, null=True, blank=True, related_name='destination_voyages')
    last_port_of_call = models.CharField(max_length=100, blank=True, null=True, verbose_name="Dernier port d'escale")
    next_port_of_call = models.CharField(max_length=100, blank=True, null=True, verbose_name="Prochain port d'escale")

    # Dates ETA / ETD (Date & Heure)
    eta = models.DateTimeField(null=True, blank=True, verbose_name="ETA (Arrivée estimée)")
    etd = models.DateTimeField(null=True, blank=True, verbose_name="ETD (Départ estimé)")
    departure_date = models.DateField(null=True, blank=True, verbose_name="Date de départ effectif")
    arrival_date = models.DateField(null=True, blank=True, verbose_name="Date d'arrivée effective")

    # Détails de l'escale & Cargaison
    purpose = models.CharField(max_length=50, choices=PURPOSE_CHOICES, default='commercial', verbose_name="Motif de l'escale")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='planned')
    crew_count = models.PositiveIntegerField(default=0, verbose_name="Membres d'équipage")
    passenger_count = models.PositiveIntegerField(default=0, verbose_name="Nombre de passagers")
    cargo_summary = models.TextField(blank=True, null=True, verbose_name="Résumé de la cargaison")
    remarks = models.TextField(blank=True, null=True, verbose_name="Remarques / Instructions d'escale")

    def __str__(self):
        return f"{self.voyage_number} - {self.boat.name}"


class Arrival(TimeStampedModel):
    STATUS_CHOICES = [
        ('planned', 'Planifiée'),
        ('confirmed', 'Confirmée'),
        ('arrived', 'Arrivé'),
        ('delayed', 'Retardée'),
    ]

    voyage = models.ForeignKey(Voyage, on_delete=models.CASCADE, related_name='arrivals')
    port = models.ForeignKey('companies.Port', on_delete=models.CASCADE, related_name='port_arrivals')
    dock = models.ForeignKey(Dock, on_delete=models.SET_NULL, null=True, blank=True, related_name='arrivals')
    position = models.ForeignKey(
        'companies.PortPosition', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='arrivals'
    )

    arrival_date = models.DateField()
    eta = models.DateTimeField(help_text="Estimated Time of Arrival")
    actual_arrival = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='planned')

    def __str__(self):
        return f"Arrivée {self.voyage.voyage_number} - {self.port.name}"


class Stopover(TimeStampedModel):
    voyage = models.ForeignKey(Voyage, on_delete=models.CASCADE, related_name='stopovers')
    port = models.ForeignKey('companies.Port', on_delete=models.CASCADE, related_name='stopovers')
    dock = models.ForeignKey(Dock, on_delete=models.SET_NULL, null=True, blank=True, related_name='stopovers')

    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)

    def __str__(self):
        return f"Escale {self.voyage.voyage_number} - {self.port.name}"


class Reservation(TimeStampedModel):
    STATUS_CHOICES = [
        ('pending', 'En attente'),
        ('confirmed', 'Confirmée'),
        ('cancelled', 'Annulée'),
    ]

    boat = models.ForeignKey('fleet.Boat', on_delete=models.CASCADE, related_name='reservations')
    berth_slot = models.ForeignKey(BerthSlot, on_delete=models.CASCADE, related_name='reservations')
    voyage = models.ForeignKey(Voyage, on_delete=models.CASCADE, related_name='reservations')
    stopover = models.ForeignKey(Stopover, on_delete=models.CASCADE, related_name='reservations', null=True, blank=True)

    reservation_date = models.DateField()
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')

    def __str__(self):
        return f"Réservation {self.berth_slot.label} - {self.boat.name}"

class ArrivalDeclaration(TimeStampedModel):
    arrival = models.OneToOneField('operations.Arrival', on_delete=models.CASCADE, related_name='declaration')

    # --- Provenance ---
    country_of_arrival = models.CharField(max_length=100, blank=True)

    # --- Tirants d'eau à l'arrivée ---
    draft_fwd = models.FloatField(null=True, blank=True, help_text="Tirant d'eau avant (Forward) en mètres")
    draft_aft = models.FloatField(null=True, blank=True, help_text="Tirant d'eau arrière (Aft) en mètres")

    # --- Avitaillement à l'arrivée (quantités en tonnes ou m³ selon convention interne) ---
    gasoil_qty = models.FloatField(default=0, help_text="Quantité de Gasoil Oil")
    fuel_oil_qty = models.FloatField(default=0, help_text="Quantité de Fuel Oil")
    diesel_oil_qty = models.FloatField(default=0, help_text="Quantité de Diesel Oil")
    lubricating_oil_qty = models.FloatField(default=0, help_text="Quantité de Lubricating Oil")
    fresh_water_qty = models.FloatField(default=0, help_text="Quantité d'eau douce (Fresh Water) en m³")

    # --- État de la cargaison ---
    cargo_onboard_qty = models.FloatField(default=0, help_text="Quantité de cargaison à bord (kg)")
    cargo_in_transit_qty = models.FloatField(default=0, help_text="Quantité de cargaison en transit (kg)")
    cargo_arrival_qty = models.FloatField(default=0, help_text="Quantité de cargaison débarquée à l'arrivée (kg)")
    cargo_dangerous_qty = models.FloatField(default=0, help_text="Quantité de cargaison dangereuse (kg)")
    cargo_dangerous_description = models.TextField(blank=True)

    # --- Navigation ---
    navigation_days = models.PositiveIntegerField(null=True, blank=True, help_text="Nombre de jours de navigation depuis le dernier port")
    work_teams_count = models.PositiveIntegerField(null=True, blank=True, help_text="Nombre d'équipes de travail affectées au déchargement")

    def __str__(self):
        return f"Déclaration d'arrivée - {self.arrival}"

class GeneralDeclaration(TimeStampedModel):
        arrival = models.OneToOneField('operations.Arrival', on_delete=models.CASCADE, related_name='general_declaration')  
        port = models.CharField(max_length=150)
        arrival_datetime = models.DateTimeField()
        nationality = models.CharField(max_length=100, help_text="Nationalité du navire")
        master_name = models.CharField(max_length=150, help_text="Nom du capitaine (Master)")
        agent_name = models.CharField(max_length=150, help_text="Nom de l'agent du navire")
        cargo_declaration = models.TextField(blank=True, help_text="Résumé/déclaration de la cargaison")
        crew_count = models.PositiveIntegerField(help_text="Nombre total de personnel à bord")

def __str__(self):
        return f"General Declaration - {self.arrival}"