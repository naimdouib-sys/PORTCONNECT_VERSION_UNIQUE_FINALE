from django.core.management.base import BaseCommand
from apps.accounts.models import Role

ROLES = [
    "Administrateur Système",
    "Responsable Flotte",
    "Coordinateur Opérations",
    "Responsable Tracking",
    "Gestionnaire Cargaisons",
    "Gestionnaire Clients",
    "Responsable Financier",
]


class Command(BaseCommand):
    help = "Crée les 7 rôles standards du système de gestion portuaire s'ils n'existent pas déjà."

    def handle(self, *args, **options):
        created_count = 0
        for role_name in ROLES:
            role, created = Role.objects.get_or_create(name=role_name)
            if created:
                created_count += 1
                self.stdout.write(self.style.SUCCESS(f"✓ Rôle créé : {role_name}"))
            else:
                self.stdout.write(f"— Rôle déjà existant : {role_name}")

        self.stdout.write(self.style.SUCCESS(f"\n{created_count} nouveau(x) rôle(s) créé(s)."))