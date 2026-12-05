"""Restore original (August 2026) vessels without overriding newer business records.
No demo GPS positions, false current arrivals, or passwords are imported.
"""
import json
from pathlib import Path
from django.core.management.base import BaseCommand
from apps.fleet.models import Boat

DATA = Path(__file__).resolve().parents[2] / 'data' / 'archived_boats.json'

class Command(BaseCommand):
    help = 'Restaure uniquement les bateaux historiques manquants (par IMO), sans modification.'

    def handle(self, *args, **kwargs):
        records = json.loads(DATA.read_text(encoding='utf-8'))
        imported = 0
        for record in records:
            _, created = Boat.objects.get_or_create(
                imo=record['imo'], defaults={k: v for k, v in record.items() if k != 'imo'}
            )
            imported += int(created)
        self.stdout.write(self.style.SUCCESS(
            f'Bateaux originaux: {imported} ajoutes, {len(records) - imported} deja presents (aucune modification).'
        ))
