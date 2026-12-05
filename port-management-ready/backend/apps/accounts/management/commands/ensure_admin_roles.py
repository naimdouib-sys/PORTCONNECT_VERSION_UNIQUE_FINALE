"""Assign the standard Admin role to Django superusers without an app role.

The Django createsuperuser command does not set the custom User.role field.
This command never changes roles that were assigned explicitly.
"""
from django.core.management.base import BaseCommand

from apps.accounts.models import Role, User


class Command(BaseCommand):
    help = 'Associer Administrateur Système aux superusers sans rôle, sans modifier les autres utilisateurs.'

    def handle(self, *args, **options):
        role, _ = Role.objects.get_or_create(name='Administrateur Système')
        count = User.objects.filter(is_superuser=True, role__isnull=True).update(role=role)
        self.stdout.write(self.style.SUCCESS(f'{count} superuser(s) sans rôle associé(s) au rôle Administrateur Système.'))
