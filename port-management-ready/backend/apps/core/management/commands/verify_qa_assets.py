"""Non-destructive media integrity diagnostics against the currently configured DB/storage."""
from django.core.management.base import BaseCommand, CommandError
from apps.companies.models import Port, Company
from apps.monitoring.models import Document


class Command(BaseCommand):
    help = 'Vérifie la présence des photos de ports, logos et documents référencés en DB.'

    def add_arguments(self, parser):
        parser.add_argument('--strict', action='store_true', help='Échec si un fichier référencé manque.')

    def handle(self, *args, **options):
        failures = []
        checked = 0
        for label, records, field in (
            ('Port', Port.objects.exclude(image='').exclude(image__isnull=True).iterator(), 'image'),
            ('Société', Company.objects.exclude(logo='').exclude(logo__isnull=True).iterator(), 'logo'),
            ('Document', Document.objects.exclude(file='').exclude(file__isnull=True).iterator(), 'file'),
        ):
            for obj in records:
                target = getattr(obj, field)
                checked += 1
                try:
                    if not target.storage.exists(target.name):
                        failures.append(f'{label} #{obj.pk} : fichier manquant {target.name}')
                except Exception as exc:
                    failures.append(f'{label} #{obj.pk} : erreur lecture {type(exc).__name__}')
        for message in failures[:30]:
            self.stderr.write(self.style.ERROR(message))
        self.stdout.write(f'Vérification média: {checked} références, {len(failures)} manquantes/illisibles.')
        self.stdout.write('Cette commande teste la présence de fichiers, pas le rendu navigateur.')
        if failures and options['strict']:
            raise CommandError('Certains fichiers associés aux données DB sont absents.')
