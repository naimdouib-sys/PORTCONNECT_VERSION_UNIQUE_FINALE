"""
Crée des arrivées de démonstration (OperationsArrival) pour la page
"Gestion des Arrivées", en les liant aux voyages déjà créés par
seed_full_data.py.

IMPORTANT : ce script cherche les ports PAR NOM au moment de l'exécution.
Ajoute d'abord tes propres ports via l'interface (avec les mêmes noms que
ci-dessous, ou modifie le dictionnaire VOYAGE_ARRIVALS en conséquence),
PUIS lance cette commande.

INSTALLATION
------------
    Copier dans : apps/core/management/commands/seed_arrivals.py

EXÉCUTION
---------
    docker compose exec backend python manage.py seed_arrivals

Idempotent (get_or_create) : relançable sans dupliquer.
"""

from datetime import datetime, timedelta

from django.apps import apps
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone


def now():
    return timezone.now()


# Pour chaque voyage déjà créé (voir seed_full_data.py), on définit :
#   - le nom du port d'arrivée attendu (doit exister dans la table Port,
#     ajoute-le toi-même via l'UI ou adapte le nom ici)
#   - l'ETA
#   - la date/heure d'arrivée effective (None si le voyage n'est pas encore arrivé)
#   - le statut de l'arrivée
VOYAGE_ARRIVALS = {
    "VOY-2026-101": dict(
        port_name="Port de Gênes",
        eta=datetime(2026, 8, 24, 8, 0),
        actual_arrival=None,
        status="confirmee",
    ),
    "VOY-2026-102": dict(
        port_name="Port de Marseille",
        eta=datetime(2026, 8, 27, 9, 0),
        actual_arrival=None,
        status="confirmee",
    ),
    "VOY-2026-103": dict(
        port_name="Port d'Alexandrie",
        eta=datetime(2026, 8, 29, 10, 0),
        actual_arrival=None,
        status="planifiee",
    ),
    "VOY-2026-104": dict(
        port_name="Port de Barcelone",
        eta=datetime(2026, 8, 3, 7, 0),
        actual_arrival=datetime(2026, 8, 3, 7, 40),
        status="arrivee",
    ),
    "VOY-2026-105": dict(
        port_name="Port de Palerme",
        eta=datetime(2026, 9, 5, 9, 0),
        actual_arrival=None,
        status="planifiee",
    ),
}


class Command(BaseCommand):
    help = "Peuple la page Arrivées avec des données de démonstration liées aux voyages existants."

    @transaction.atomic
    def handle(self, *args, **options):
        Port = apps.get_model("companies", "Port")
        Voyage = apps.get_model("operations", "Voyage")
        Arrival = apps.get_model("operations", "Arrival")

        valid_arrival_fields = {f.name for f in Arrival._meta.get_fields()}

        created_count = 0
        skipped = []

        for voyage_number, data in VOYAGE_ARRIVALS.items():
            voyage = Voyage.objects.filter(voyage_number=voyage_number).first()
            if not voyage:
                skipped.append(f"{voyage_number} : voyage introuvable (lance d'abord seed_full_data)")
                continue

            port = Port.objects.filter(name__iexact=data["port_name"]).first()
            if not port:
                skipped.append(
                    f"{voyage_number} : port '{data['port_name']}' introuvable - "
                    f"ajoute-le via l'interface avec exactement ce nom, ou édite le script."
                )
                continue

            # Ré-attache le port de destination au voyage si besoin
            if getattr(voyage, "destination_port_id", None) != port.id:
                voyage.destination_port = port
                voyage.save(update_fields=["destination_port"])

            payload = dict(
                arrival_date=data["eta"].date(),
                eta=data["eta"],
                actual_arrival=data["actual_arrival"],
                status=data["status"],
                port=port,
                voyage=voyage,
                created_at=now(),
                updated_at=now(),
            )
            payload = {k: v for k, v in payload.items() if k in valid_arrival_fields}

            _, created = Arrival.objects.get_or_create(
                voyage=voyage,
                port=port,
                defaults=payload,
            )
            if created:
                created_count += 1

        self.stdout.write(self.style.SUCCESS(f"\n{created_count} arrivée(s) créée(s)."))
        if skipped:
            self.stdout.write(self.style.WARNING("\nÉléments ignorés :"))
            for msg in skipped:
                self.stdout.write(f" - {msg}")
