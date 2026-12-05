from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIRequestFactory, force_authenticate
from apps.accounts.models import Role, Permission
from apps.accounts.views import RoleViewSet
from apps.core.permissions import HasRole, RoleWritePermission


class RolePermissionBehaviorTests(TestCase):
    def setUp(self):
        self.factory = APIRequestFactory()

    def test_standard_roles_seeded_only_once(self):
        call_command('seed_roles', verbosity=0)
        call_command('seed_permissions', verbosity=0)
        role = Role.objects.get(name='Responsable Flotte')
        self.assertTrue(role.permissions_initialized)
        self.assertTrue(role.permissions.filter(codename='view_boats').exists())
        # Admin intentionally removes every permission: the next bootstrap
        # cannot silently restore access and undo this choice.
        role.permissions.clear()
        call_command('seed_permissions', verbosity=0)
        role.refresh_from_db()
        self.assertEqual(role.permissions.count(), 0)
        self.assertEqual(Role.objects.filter(name='Responsable Flotte').count(), 1)

    def test_custom_role_permissions_control_view_and_create(self):
        role = Role.objects.create(name='Agent lecture')
        permission = Permission.objects.create(name='Voir clients', codename='view_clients')
        role.permissions.add(permission)
        user = get_user_model().objects.create_user(username='agent', password='test-password', role=role)
        view = type('ClientViewSet', (), {'action': 'list'})()
        req = self.factory.get('/api/clients/clients/')
        force_authenticate(req, user)
        req.user = user
        self.assertTrue(RoleWritePermission().has_permission(req, view))
        view.action = 'create'
        write_req = self.factory.post('/api/clients/clients/', {}, format='json')
        force_authenticate(write_req, user)
        write_req.user = user
        self.assertFalse(RoleWritePermission().has_permission(write_req, view))
        role.permissions.add(Permission.objects.create(name='Gérer clients', codename='manage_clients'))
        self.assertTrue(RoleWritePermission().has_permission(write_req, view))
        role.permissions.remove(Permission.objects.get(codename='manage_clients'))
        self.assertFalse(RoleWritePermission().has_permission(write_req, view))

    def test_finance_validation_separate_from_read(self):
        role = Role.objects.create(name='Lecture finance')
        role.permissions.add(Permission.objects.create(name='Lire factures', codename='view_invoices'))
        user = get_user_model().objects.create_user(username='finance_reader', password='test-password', role=role)
        view = type('InvoiceViewSet', (), {'action': 'list'})()
        read_req = self.factory.get('/api/finance/invoices/')
        read_req.user = user
        self.assertTrue(HasRole().has_permission(read_req, view))
        view.action = 'validate_invoice'
        validate_req = self.factory.post('/api/finance/invoices/1/validate_invoice/', {}, format='json')
        validate_req.user = user
        self.assertFalse(HasRole().has_permission(validate_req, view))

    def test_builtin_role_cannot_be_deleted_or_renamed(self):
        call_command('seed_roles', verbosity=0)
        role = Role.objects.get(name='Responsable Flotte')
        admin = get_user_model().objects.create_superuser(username='sysadmin', password='test-password')
        delete_req = self.factory.delete(f'/api/accounts/roles/{role.id}/')
        force_authenticate(delete_req, admin)
        self.assertEqual(RoleViewSet.as_view({'delete': 'destroy'})(delete_req, pk=role.pk).status_code, 403)
        patch_req = self.factory.patch(f'/api/accounts/roles/{role.id}/', {'name': 'Renommé'}, format='json')
        force_authenticate(patch_req, admin)
        self.assertEqual(RoleViewSet.as_view({'patch': 'partial_update'})(patch_req, pk=role.pk).status_code, 400)
        self.assertTrue(Role.objects.filter(pk=role.pk, name='Responsable Flotte').exists())

    def test_admin_can_create_custom_role_and_change_permissions(self):
        admin = get_user_model().objects.create_superuser(username='sysadmin2', password='test-password')
        permission = Permission.objects.create(name='Gestion ports', codename='manage_ports')
        post_req = self.factory.post('/api/accounts/roles/', {'name': 'Agent Port', 'permission_ids': [permission.pk]}, format='json')
        force_authenticate(post_req, admin)
        result = RoleViewSet.as_view({'post': 'create'})(post_req)
        self.assertEqual(result.status_code, 201)
        role = Role.objects.get(name='Agent Port')
        self.assertTrue(role.permissions_initialized)
        self.assertTrue(role.permissions.filter(pk=permission.pk).exists())

    def test_standard_permission_codename_cannot_be_deleted(self):
        from apps.accounts.views import PermissionViewSet
        admin = get_user_model().objects.create_superuser(username='sysadmin3', password='test-password')
        permission = Permission.objects.create(name='Lecture des clients', codename='view_clients')
        delete_req = self.factory.delete(f'/api/accounts/permissions/{permission.pk}/')
        force_authenticate(delete_req, admin)
        response = PermissionViewSet.as_view({'delete': 'destroy'})(delete_req, pk=permission.pk)
        self.assertEqual(response.status_code, 403)
        self.assertTrue(Permission.objects.filter(pk=permission.pk).exists())

    def test_admin_assigns_custom_role_to_employee(self):
        from apps.accounts.views import UserViewSet
        admin = get_user_model().objects.create_superuser(username='sysadmin4', password='test-password')
        role = Role.objects.create(name='Agent factures')
        role.permissions.add(Permission.objects.create(name='Voir factures', codename='view_invoices'))
        post_req = self.factory.post('/api/accounts/users/', {
            'username': 'agent-factures', 'password': 'TestPassword123!',
            'role': role.pk, 'email': 'agent@example.com'
        }, format='json')
        force_authenticate(post_req, admin)
        response = UserViewSet.as_view({'post': 'create'})(post_req)
        self.assertEqual(response.status_code, 201, response.data)
        employee = get_user_model().objects.get(username='agent-factures')
        self.assertEqual(employee.role_id, role.pk)
        read_req = self.factory.get('/api/finance/invoices/')
        read_req.user = employee
        self.assertTrue(HasRole().has_permission(read_req, type('InvoiceViewSet', (), {'action': 'list'})()))

    def test_actual_client_api_obeys_role_permissions(self):
        from rest_framework.test import APIClient
        from apps.clients.models import Client
        role = Role.objects.create(name='Personnalise lecture clients')
        view = Permission.objects.create(name='Consulter clients', codename='view_clients')
        role.permissions.add(view)
        user = get_user_model().objects.create_user(username='reader-custom', password='StrongPass$123', role=role)
        Client.objects.create(name='Exemple', email='exemple@example.com')
        client = APIClient()
        client.force_authenticate(user)
        self.assertEqual(client.get('/api/clients/clients/').status_code, 200)
        self.assertEqual(client.post('/api/clients/clients/', {'name': 'Interdit'}, format='json').status_code, 403)
        role.permissions.clear()
        self.assertEqual(client.get('/api/clients/clients/').status_code, 403)
