"""Regression tests for the port restoration command (run using Django test runner)."""
from tempfile import TemporaryDirectory

from django.core.management import call_command
from django.test import TestCase, override_settings

from apps.companies.models import Port


class PortCatalogueImportTests(TestCase):
    def test_restores_originals_with_images_and_keeps_customizations(self):
        with TemporaryDirectory() as media_dir, override_settings(MEDIA_ROOT=media_dir):
            call_command('seed_ports_catalog', verbosity=0)
            self.assertGreaterEqual(Port.objects.count(), 170)
            self.assertEqual(Port.objects.filter(name='bizerte', country='Tunisie').count(), 1)
            original = Port.objects.get(name='port sfax', country='Tunisie')
            self.assertEqual(original.image.name.split('/')[-1], 'back.png')
            self.assertTrue(original.image.storage.exists(original.image.name))
            original.country = 'Tunisie'
            original.latitude = 34.75
            original.save(update_fields=['country', 'latitude'])
            before_count = Port.objects.count()
            call_command('seed_ports_catalog', verbosity=0)
            original.refresh_from_db()
            self.assertEqual(Port.objects.count(), before_count)
            self.assertEqual(original.latitude, 34.75)
            self.assertEqual(original.image.name.split('/')[-1], 'back.png')

    def test_seed_does_not_remove_extra_ports(self):
        with TemporaryDirectory() as media_dir, override_settings(MEDIA_ROOT=media_dir):
            Port.objects.create(name='Port personnel', country='Tunisie')
            call_command('seed_ports_catalog', verbosity=0)
            self.assertTrue(Port.objects.filter(name='Port personnel').exists())


class AdminRoleRestoreTests(TestCase):
    def test_only_superuser_without_role_is_updated(self):
        from apps.accounts.models import User, Role

        other_role = Role.objects.create(name='Rôle personnalisé')
        missing = User.objects.create_superuser(username='super_one', password='strongTest99!')
        unchanged = User.objects.create_superuser(username='super_two', password='strongTest99!', role=other_role)
        employee = User.objects.create_user(username='not_admin', password='strongTest99!')
        call_command('ensure_admin_roles', verbosity=0)
        missing.refresh_from_db()
        unchanged.refresh_from_db()
        employee.refresh_from_db()
        self.assertEqual(missing.role.name, 'Administrateur Système')
        self.assertEqual(unchanged.role, other_role)
        self.assertIsNone(employee.role)


class RestoredBoatsTests(TestCase):
    def test_archived_boats_import_is_idempotent(self):
        from apps.fleet.models import Boat
        call_command('restore_archived_boats', verbosity=0)
        count = Boat.objects.count()
        self.assertTrue(Boat.objects.filter(imo='IMO8002403', name='mehreziya').exists())
        self.assertTrue(Boat.objects.filter(imo='IMO5140246', name='Electronics').exists())
        Boat.objects.filter(imo='IMO8002403').update(name='Renommé par admin')
        call_command('restore_archived_boats', verbosity=0)
        self.assertEqual(Boat.objects.count(), count)
        self.assertTrue(Boat.objects.filter(imo='IMO8002403', name='Renommé par admin').exists())

    def test_demo_port_space_is_idempotent(self):
        from apps.operations.models import Dock, BerthSlot
        with TemporaryDirectory() as media_dir, override_settings(MEDIA_ROOT=media_dir):
            call_command('seed_ports_catalog', verbosity=0)
            call_command('seed_demo_port_space', verbosity=0)
            count = Dock.objects.count()
            slots = BerthSlot.objects.count()
            self.assertGreater(count, 0)
            self.assertGreater(slots, 0)
            call_command('seed_demo_port_space', verbosity=0)
            self.assertEqual(Dock.objects.count(), count)
            self.assertEqual(BerthSlot.objects.count(), slots)


class TrimLegacyCatalogueTests(TestCase):
    def test_removes_only_unmodified_old_catalogue_ports(self):
        from apps.operations.models import Dock
        with TemporaryDirectory() as media_dir, override_settings(MEDIA_ROOT=media_dir):
            call_command('seed_ports_catalog', verbosity=0)
            # Simulate an old version of the importer; official originals are kept.
            for name, latitude, longitude, image in (
                ('Port de Gabès', 33.88, 10.10, 'harbor_03.jpg'),
                ('Port de La Skhira', 34.30, 10.08, 'harbor_04.jpg'),
                ('Port de Zarzis', 33.50, 11.12, 'harbor_05.jpg'),
                ('Port de Menzel Bourguiba', 37.15, 9.79, 'harbor_06.jpg'),
            ):
                Port.objects.create(name=name, country='Tunisie', latitude=latitude,
                                    longitude=longitude, image='ports/' + image)
            gabes = Port.objects.get(name='Port de Gabès')
            Dock.objects.create(port=gabes, number='Utilisé', status='available', capacity=100)
            zarzis = Port.objects.get(name='Port de Zarzis')
            zarzis.image = 'ports/image-personnalisee.png'
            zarzis.save(update_fields=['image'])
            call_command('seed_ports_catalog', trim_legacy=True, verbosity=0)
            self.assertTrue(Port.objects.filter(name='Port de Gabès').exists())  # linked
            self.assertTrue(Port.objects.filter(name='Port de Zarzis').exists())  # customized
            self.assertFalse(Port.objects.filter(name='Port de La Skhira').exists())
            self.assertFalse(Port.objects.filter(name='Port de Menzel Bourguiba').exists())
            self.assertTrue(Port.objects.filter(name='port sfax').exists())

    def test_new_catalogue_has_five_tunisian_and_five_italian_ports(self):
        with TemporaryDirectory() as media_dir, override_settings(MEDIA_ROOT=media_dir):
            call_command('seed_ports_catalog', verbosity=0)
            self.assertEqual(Port.objects.filter(country='Tunisie').count(), 5)
            self.assertEqual(Port.objects.filter(country='Italie').count(), 5)
            self.assertEqual(Port.objects.filter(country='Espagne').count(), 5)
            self.assertEqual(Port.objects.filter(country='France').count(), 5)


class DemoDashboardTests(TestCase):
    def test_demo_containers_can_be_seeded_twice(self):
        from apps.cargo.models import Container
        call_command('restore_archived_boats', verbosity=0)
        call_command('seed_demo_dashboard', verbosity=0)
        self.assertEqual(Container.objects.filter(container_number__startswith='DEMO-').count(), 3)
        call_command('seed_demo_dashboard', verbosity=0)
        self.assertEqual(Container.objects.count(), 3)
