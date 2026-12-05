"""Explicit demo-only cargo/containers, clearly identified by DEMO- references."""
from django.core.management.base import BaseCommand
from apps.cargo.models import Cargo, Container
from apps.fleet.models import Boat

EXAMPLES = [
    ('DEMO-CNT-001', 'DASH-DEMO-001', 'Électronique (DÉMO)', 'mehreziya', 'A-12', 'at_berth', 'at_port'),
    ('DEMO-CNT-002', 'DASH-DEMO-002', 'Machines (DÉMO)', 'Electronics', 'B-04', 'in_transit', 'in_transit'),
    ('DEMO-CNT-003', 'DASH-DEMO-003', 'Pièces automobiles (DÉMO)', 'mehreziya', 'C-01', 'customs_hold', 'at_customs'),
]

class Command(BaseCommand):
    help = 'Crée trois cargaisons/conteneurs explicitement DEMO sans modifier aucune donnée existante.'

    def handle(self, *args, **kwargs):
        n = 0
        for number, ref, category, vessel, bay, handling, cargo_status in EXAMPLES:
            cargo, _ = Cargo.objects.get_or_create(reference=ref, defaults={
                'category': category, 'boat': vessel, 'status': cargo_status,
                'total_weight': 0,
            })
            boat = Boat.objects.filter(name=vessel).first()
            _, created = Container.objects.get_or_create(container_number=number, defaults={
                'cargo': cargo, 'boat': boat, 'storage_bay': bay,
                'handling_status': handling,
                'status': 'in_transit' if handling == 'in_transit' else 'loaded',
            })
            n += int(created)
        self.stdout.write(self.style.WARNING(
            f'DONNÉES FICTIVES DÉMO : {n} conteneur(s) créés (références DEMO-*).'
        ))
