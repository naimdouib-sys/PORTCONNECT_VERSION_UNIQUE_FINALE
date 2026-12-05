from django.test import TestCase
from django.contrib.auth import get_user_model

from apps.core.permissions import HasRole
from apps.accounts.models import Role


class DummyView:
    def __init__(self, allowed_roles=None):
        self.allowed_roles = allowed_roles or []


class HasRolePermissionTests(TestCase):
    def setUp(self):
        self.User = get_user_model()
        self.role_admin = Role.objects.create(name='Administrateur Système')
        self.role_ops = Role.objects.create(name='Coordinateur Opérations')

    def test_superuser_allowed(self):
        user = self.User.objects.create_user(username='su', password='x')
        user.is_superuser = True
        user.save()

        perm = HasRole()
        request = type('R', (), {'user': user})()
        view = DummyView(allowed_roles=['SomeRole'])
        self.assertTrue(perm.has_permission(request, view))

    def test_unauthenticated_denied(self):
        perm = HasRole()
        request = type('R', (), {'user': None})()
        view = DummyView(allowed_roles=['Administrateur Système'])
        self.assertFalse(perm.has_permission(request, view))

    def test_user_with_allowed_role(self):
        user = self.User.objects.create_user(username='ops', password='x')
        user.role = self.role_ops
        user.save()

        perm = HasRole()
        request = type('R', (), {'user': user})()
        view = DummyView(allowed_roles=['Coordinateur Opérations'])
        self.assertTrue(perm.has_permission(request, view))

    def test_user_with_not_allowed_role(self):
        user = self.User.objects.create_user(username='ops2', password='x')
        user.role = self.role_ops
        user.save()

        perm = HasRole()
        request = type('R', (), {'user': user})()
        view = DummyView(allowed_roles=['Responsable Flotte'])
        self.assertFalse(perm.has_permission(request, view))
