"""Optional, visibly labelled demo docks for the existing Espace Port dashboard.
Run only on a development/demo instance, NEVER silently in production.
"""
from django.core.management.base import BaseCommand
from apps.companies.models import Port
from apps.operations.models import Dock, BerthSlot

DEMO_TARGETS = ['port sfax', 'bizerte', 'port sousse', 'Port de La Goulette', 'Port de Radès']

class Command(BaseCommand):
    help = 'Ajoute 2 quais DEMO et 3 positions par port tunisien choisi, uniquement en demonstration.'

    def handle(self, *args, **options):
        created_docks = created_slots = 0
        for name in DEMO_TARGETS:
            port = Port.objects.filter(name__iexact=name, country='Tunisie').first()
            if not port:
                continue
            for n, status in ((1, 'available'), (2, 'occupied')):
                dock, made = Dock.objects.get_or_create(
                    port=port, number=f'DEMO-Q{n}',
                    defaults={'status': status, 'capacity': 1000},
                )
                created_docks += int(made)
                for order, slot_status in enumerate(('free', 'occupied', 'reserved'), start=1):
                    _, made = BerthSlot.objects.get_or_create(
                        dock=dock, label=f'DEMO-P{order}',
                        defaults={'order': order, 'status': slot_status,
                                  'max_length': 180, 'max_width': 30, 'max_draft': 9},
                    )
                    created_slots += int(made)
        self.stdout.write(self.style.WARNING(
            f'INFRASTRUCTURE FICTIVE DEMO: {created_docks} quais, {created_slots} positions ajoutes. Ne pas presenter comme donnees reelles.'
        ))
