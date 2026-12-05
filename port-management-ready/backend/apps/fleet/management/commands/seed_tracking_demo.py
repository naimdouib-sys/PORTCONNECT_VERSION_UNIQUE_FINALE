from django.core.management.base import BaseCommand
from apps.companies.models import Port
from apps.fleet.models import Boat, Position
from apps.operations.models import Voyage

PORTS = [
    {"name": "Port de Radès", "country": "Tunisie", "latitude": 36.7667, "longitude": 10.2833},
    {"name": "Port de Tunis", "country": "Tunisie", "latitude": 36.8065, "longitude": 10.1815},
    {"name": "Port de Marseille", "country": "France", "latitude": 43.2965, "longitude": 5.3698},
    {"name": "Port de Gênes", "country": "Italie", "latitude": 44.4056, "longitude": 8.9463},
]

BOATS = [
    {
        "imo": "9876543", "name": "MV Carthage", "vessel_type": "cargo", "flag": "Tunisie",
        "status": "active", "loa": 180, "beam": 28, "summer_draft": 7.5,
        "capacity": 15000, "year_built": 2015,
    },
    {
        "imo": "1234567", "name": "MV Tanit", "vessel_type": "cargo", "flag": "Tunisie",
        "status": "active", "loa": 150, "beam": 22, "summer_draft": 6.8,
        "capacity": 10000, "year_built": 2018,
    },
    {
        "imo": "7654321", "name": "MV Jugurtha", "vessel_type": "cargo", "flag": "Tunisie",
        "status": "active", "loa": 200, "beam": 32, "summer_draft": 8.2,
        "capacity": 20000, "year_built": 2020,
    },
]


class Command(BaseCommand):
    help = "Crée des ports, navires, voyages en cours et positions de test pour visualiser le tracking."

    def handle(self, *args, **options):
        # 1. Ports
        port_objects = {}
        for p in PORTS:
            port, created = Port.objects.get_or_create(name=p["name"], defaults=p)
            if not created and port.latitude is None:
                port.latitude = p["latitude"]
                port.longitude = p["longitude"]
                port.save()
            port_objects[p["name"]] = port
            self.stdout.write(self.style.SUCCESS(f"✓ Port : {p['name']}"))

        # 2. Navires
        boat_objects = []
        for b in BOATS:
            boat, created = Boat.objects.get_or_create(imo=b["imo"], defaults=b)
            boat_objects.append(boat)
            self.stdout.write(self.style.SUCCESS(f"✓ Navire : {b['name']}"))

        # 3. Voyages en cours (chacun avec un trajet différent)
        routes = [
            (boat_objects[0], "Port de Radès", "Port de Marseille"),
            (boat_objects[1], "Port de Tunis", "Port de Gênes"),
            (boat_objects[2], "Port de Radès", "Port de Gênes"),
        ]

        for i, (boat, dep_name, dest_name) in enumerate(routes):
            voyage, created = Voyage.objects.get_or_create(
                voyage_number=f"DEMO-{boat.imo}",
                defaults={
                    "boat": boat,
                    "origin_port": port_objects[dep_name],
                    "destination_port": port_objects[dest_name],
                    "departure_date": "2026-08-01",
                    "status": "in_progress",
                }
            )
            self.stdout.write(self.style.SUCCESS(f"✓ Voyage : {voyage.voyage_number} ({dep_name} → {dest_name})"))

            # 4. Position de départ (quelque part entre les deux ports, décalée pour chaque navire)
            dep_port = port_objects[dep_name]
            dest_port = port_objects[dest_name]
            # Position à 20% du trajet, légèrement décalée pour différencier les 3 navires
            lat = dep_port.latitude + (dest_port.latitude - dep_port.latitude) * 0.2
            lon = dep_port.longitude + (dest_port.longitude - dep_port.longitude) * 0.2

            Position.objects.create(
                boat=boat,
                latitude=lat + (i * 0.3),
                longitude=lon + (i * 0.3),
                speed=10 + i * 2,
                heading=45,
            )
            self.stdout.write(self.style.SUCCESS(f"✓ Position initiale créée pour {boat.name}"))

        self.stdout.write(self.style.SUCCESS("\n✅ Données de démo créées avec succès."))
        self.stdout.write("Va sur /employee/tracking pour voir les 3 navires en mer.")