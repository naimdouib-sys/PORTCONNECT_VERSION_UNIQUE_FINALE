from django.test import TestCase
from django.core.management import call_command

from apps.accounts.models import Role


class SeedRolesCommandTests(TestCase):
    def test_seed_roles_creates_roles_and_is_idempotent(self):
        # Ensure DB starts empty for these roles
        Role.objects.filter(name__in=[
            "Administrateur Système",
            "Responsable Flotte",
            "Coordinateur Opérations",
            "Responsable Tracking",
            "Gestionnaire Cargaisons",
            "Gestionnaire Clients",
            "Responsable Financier",
        ]).delete()

        # First run should create 7 roles
        call_command('seed_roles')
        roles = list(Role.objects.values_list('name', flat=True))
        self.assertIn('Administrateur Système', roles)
        self.assertIn('Responsable Financier', roles)

        count_after_first = Role.objects.count()

        # Second run should be idempotent (no duplicate names)
        call_command('seed_roles')
        count_after_second = Role.objects.count()
        self.assertEqual(count_after_first, count_after_second)
