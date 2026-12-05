"""Idempotent import of archived original ports and a curated world catalogue.

Never deletes a port, changes an existing port name/country/location/image,
or touches agencies/docks. Ensures the image is present in the Docker MEDIA volume.
New catalogue pictures are generic AI-generated illustrations, NOT photographs
of the individual named port. Original four archived pictures are unchanged.
"""
import json
from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.companies.models import Port

ASSET_ROOT = Path(__file__).resolve().parents[4] / 'seed_assets' / 'ports'
CATALOG_PATH = Path(__file__).resolve().parents[2] / 'data' / 'ports_catalog.json'

# Exact values from original backend/db.sqlite3 (August 2026); DO NOT rename.
ORIGINAL_PORTS = (
    ('sdvsd', 'France', 'Gemini_Generated_Image_bpbgp8bpbgp8bpbg.png'),
    ('bizerte', 'Tunisie', 'bizerte.jpg'),
    ('port sfax', 'Tunisie', 'back.png'),
    ('port sousse', 'Tunisie', 'sousse.jpg'),
)


class Command(BaseCommand):
    help = 'Restaurer ports et images originaux, puis importer ports mondiaux sans supprimer/modifier les existants.'

    def add_arguments(self, parser):
        parser.add_argument('--original-only', action='store_true', help='Restaurer uniquement les quatre ports historiques.')
        parser.add_argument('--trim-legacy', action='store_true', help='Retirer les anciens ports de catalogue non retenus, uniquement si non personnalises/non references.')

    def handle(self, *args, **options):
        if not ASSET_ROOT.is_dir():
            raise CommandError(f'Dossier images introuvable : {ASSET_ROOT}')
        try:
            catalogue = json.loads(CATALOG_PATH.read_text(encoding='utf-8'))
        except (OSError, ValueError) as exc:
            raise CommandError(f'Catalogue ports invalide : {exc}') from exc

        created = 0
        existing = 0
        images_imported = 0

        def seed(name, country, source_path, latitude=None, longitude=None):
            nonlocal created, existing, images_imported
            if not source_path.is_file():
                raise CommandError(f'Image de seed introuvable : {source_path}')
            # Preserve the existing row and any custom admin image/coordinates.
            with transaction.atomic():
                port = Port.objects.filter(name__iexact=name, country__iexact=country).order_by('pk').first()
                if port is None:
                    port = Port.objects.create(
                        name=name, country=country, latitude=latitude, longitude=longitude,
                    )
                    created += 1
                else:
                    existing += 1
                # docker media volume is initially blank even if files existed in the ZIP.
                # Restore only missing files; never replace an image added by the Admin.
                if not port.image or not port.image.storage.exists(port.image.name):
                    with source_path.open('rb') as handle:
                        port.image.save(source_path.name, File(handle), save=True)
                    images_imported += 1

        for name, country, file_name in ORIGINAL_PORTS:
            seed(name, country, ASSET_ROOT / 'original' / file_name)

        if not options['original_only']:
            for item in catalogue:
                seed(
                    item['name'], item['country'],
                    ASSET_ROOT / 'illustrations' / item['image'],
                    item.get('latitude'), item.get('longitude'),
                )

        removed = 0
        skipped = 0
        if options['trim_legacy'] and not options['original_only']:
            # Only former seeded Tunisian entries; never touch the four originals
            # or ports created manually. A custom photo/location/relationship blocks deletion.
            previous_catalog = {
                'Port de Gabès': (33.88, 10.10, 'harbor_03'),
                'Port de La Skhira': (34.30, 10.08, 'harbor_04'),
                'Port de Zarzis': (33.50, 11.12, 'harbor_05'),
                'Port de Menzel Bourguiba': (37.15, 9.79, 'harbor_06'),
            }
            for name, (lat, lon, prefix) in previous_catalog.items():
                port = Port.objects.filter(name=name, country='Tunisie').first()
                if port is None:
                    continue
                img = Path(port.image.name).name if port.image else ''
                untouched = (img.startswith(prefix) and
                    port.latitude is not None and port.longitude is not None and
                    abs(port.latitude - lat) < 1e-5 and abs(port.longitude - lon) < 1e-5)
                referenced = (port.agencies.exists() or port.positions.exists() or
                    port.docks.exists() or port.origin_voyages.exists() or
                    port.destination_voyages.exists() or port.port_arrivals.exists())
                if not untouched or referenced:
                    skipped += 1
                    continue
                port.delete()
                removed += 1
        self.stdout.write(self.style.SUCCESS(f'Catalogue retire: {removed}; conserve car modifie/reference: {skipped}'))
        self.stdout.write(self.style.SUCCESS(
            f'Ports: {created} créés, {existing} déjà présents, '
            f'{images_imported} images restaurées/ajoutées. Ports modifies/conserves non supprimes.'
        ))
