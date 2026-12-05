"""Import researched *reference* berth totals, never invent actual Dock occupancy.

Only existing ports are updated. A known reference remains editable by Admin;
subsequent runs do not overwrite a count already stored.
Source: Ministère du Transport tunisien (maritime/presentation).
"""
from django.core.management.base import BaseCommand
from apps.companies.models import Port

SOURCE_URL = 'https://www.transport.tn/fr/maritime/presentation'
VERIFIED_COUNTS = {
    ('bizerte', 'tunisie'): 12,
    ('port sfax', 'tunisie'): 15,
    ('port sousse', 'tunisie'): 7,
    ('port de la goulette', 'tunisie'): 10,
    ('port de radès', 'tunisie'): 11,
}


class Command(BaseCommand):
    help = 'Import de 5 totaux de postes à quai publiés; ne touche pas aux quais opérationnels.'

    def handle(self, *args, **options):
        updated = skipped = 0
        for port in Port.objects.filter(country__iexact='Tunisie').iterator():
            key = (port.name.strip().casefold(), port.country.strip().casefold())
            count = VERIFIED_COUNTS.get(key)
            if count is None:
                continue
            fields = []
            if port.reference_berth_count is None:
                port.reference_berth_count = count
                fields.append('reference_berth_count')
            if not port.reference_berth_source:
                port.reference_berth_source = SOURCE_URL
                fields.append('reference_berth_source')
            if fields:
                port.save(update_fields=fields)
                updated += 1
            else:
                skipped += 1
        self.stdout.write(self.style.SUCCESS(
            f'Postes à quai de référence: {updated} ports mis à jour, {skipped} préservés. '
            'Les données de disponibilité ne sont pas inventées.'
        ))
