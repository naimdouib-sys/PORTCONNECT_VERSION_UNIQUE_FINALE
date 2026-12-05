"""
Supprime les ports créés par seed_full_data.py, en détachant proprement
les références (Voyage.origin_port / destination_port, Arrival.port)
pour éviter toute erreur d'intégrité référentielle.

INSTALLATION
------------
    Copier dans : apps/core/management/commands/delete_seeded_ports.py

EXÉCUTION
---------
    docker compose exec backend python manage.py delete_seeded_ports

Après ça, ajoute tes propres ports via l'interface (avec une vraie photo).
"""

from django.apps import apps
from django.core.management.base import BaseCommand
from django.db import transaction

# Noms des ports créés par seed_full_data.py - adapte cette liste si tu as
# modifié les noms dans le script original.
SEEDED_PORT_NAMES = [
    "Port de Tunis (La Goulette)",
    "Port de Radès",
    "Port de Sfax",
    "Port de Bizerte",
    "Port de Sousse",
    "Port de Gabès",
    "Port de Gênes",
    "Port de Marseille",
    "Port d'Alexandrie",
    "Port de Barcelone",
    "Port de Palerme",
]


class Command(BaseCommand):
    help = "Supprime les ports générés par le seed pour les remplacer par des ports ajoutés manuellement (avec photo)."

    @transaction.atomic
    def handle(self, *args, **options):
        Port = apps.get_model("companies", "Port")
        Voyage = apps.get_model("operations", "Voyage")
        Arrival = apps.get_model("operations", "Arrival")

        ports = Port.objects.filter(name__in=SEEDED_PORT_NAMES)
        if not ports.exists():
            self.stdout.write(self.style.WARNING("Aucun port correspondant trouvé - rien à supprimer."))
            return

        port_ids = list(ports.values_list("id", flat=True))
        self.stdout.write(f"Ports trouvés à supprimer : {ports.count()}")

        # 1. Détache les voyages qui référencent ces ports (champs nullable)
        updated_origin = Voyage.objects.filter(origin_port_id__in=port_ids).update(origin_port=None)
        updated_dest = Voyage.objects.filter(destination_port_id__in=port_ids).update(destination_port=None)
        self.stdout.write(f"Voyages détachés (origine) : {updated_origin}")
        self.stdout.write(f"Voyages détachés (destination) : {updated_dest}")

        # 2. Supprime les arrivées qui référencent ces ports (Arrival.port est obligatoire)
        deleted_arrivals, _ = Arrival.objects.filter(port_id__in=port_ids).delete()
        self.stdout.write(f"Arrivées supprimées (référençaient un port supprimé) : {deleted_arrivals}")

        # 3. Supprime les ports eux-mêmes
        deleted_count, _ = ports.delete()

        self.stdout.write(self.style.SUCCESS(f"\n{deleted_count} port(s) supprimé(s) avec succès."))
        self.stdout.write(self.style.NOTICE(
            "Tu peux maintenant ajouter tes propres ports via l'interface "
            "(bouton 'Nouveau Port') avec une vraie photo."
        ))
