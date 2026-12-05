from django.core.management.base import BaseCommand
from apps.accounts.models import Role, Permission

PERMISSIONS = [
    ("view_users", "Consulter les utilisateurs"),
    ("manage_users", "Créer/modifier/supprimer des utilisateurs"),
    ("manage_roles", "Gérer les rôles et permissions"),
    ("assign_role", "Affecter un rôle à un employé"),
    ("view_audit_log", "Consulter le journal d'audit"),
    ("manage_company", "Gérer la fiche société"),
    ("view_agencies", "Consulter les agences"),
    ("manage_agencies", "Créer/modifier/supprimer des agences"),
    ("view_ports", "Consulter les ports"),
    ("manage_ports", "Créer/modifier/supprimer des ports"),
    ("view_boats", "Consulter les navires"),
    ("manage_boats", "Créer/modifier/supprimer des navires"),
    ("manage_inspections", "Gérer les inspections"),
    ("manage_maintenance", "Gérer les maintenances"),
    ("view_owners", "Consulter les propriétaires"),
    ("manage_owners", "Créer/modifier/supprimer des propriétaires"),
    ("view_shipping_companies", "Consulter les compagnies maritimes"),
    ("manage_shipping_companies", "Créer/modifier/supprimer des compagnies maritimes"),
    ("view_tracking", "Consulter le suivi des navires"),
    ("update_position", "Mettre à jour la position d'un navire"),
    ("update_arrival_status", "Confirmer le statut d'une arrivée"),
    ("view_clients", "Consulter les clients"),
    ("manage_clients", "Créer/modifier/supprimer des clients"),
    ("view_cargo", "Consulter les cargaisons"),
    ("manage_cargo", "Créer/modifier/supprimer des cargaisons"),
    ("manage_products", "Gérer les produits"),
    ("manage_containers", "Gérer les conteneurs"),
    ("update_cargo_status", "Mettre à jour le statut d'une cargaison"),
    ("view_voyages", "Consulter les voyages"),
    ("manage_voyages", "Créer/modifier/supprimer des voyages"),
    ("view_arrivals", "Consulter les arrivées"),
    ("plan_arrival", "Planifier une arrivée"),
    ("view_docks", "Consulter les quais et positions"),
    ("manage_docks", "Créer/modifier/supprimer quais et positions"),
    ("manage_reservations", "Créer/modifier/supprimer des réservations"),
    ("manage_stopovers", "Gérer les escales"),
    ("view_invoices", "Consulter les factures"),
    ("generate_invoice", "Générer une facture"),
    ("validate_invoice", "Valider une facture"),
    ("manage_payments", "Gérer les paiements"),
]

# Distribution : nom du rôle -> liste des codenames autorisés
ROLE_PERMISSIONS = {
    "Administrateur Système": [p[0] for p in PERMISSIONS],  # Toutes
    "Responsable Flotte": [
        "view_agencies", "view_boats", "manage_boats", "manage_inspections",
        "manage_maintenance", "view_owners", "manage_owners",
        "view_shipping_companies", "manage_shipping_companies", "view_tracking",
    ],
    "Coordinateur Opérations": [
        "view_agencies", "manage_agencies", "view_ports", "manage_ports",
        "view_boats", "view_shipping_companies", "manage_shipping_companies", 
        "view_owners", "manage_owners", "view_tracking",
        "update_arrival_status", "view_clients", "view_cargo", "view_voyages",
        "manage_voyages", "view_arrivals", "plan_arrival", "view_docks",
        "manage_docks", "manage_reservations", "manage_stopovers",
    ],
    "Responsable Tracking": [
        "view_ports", "view_boats", "view_tracking", "update_position",
        "update_arrival_status", "view_voyages", "view_arrivals",
    ],
    "Gestionnaire Cargaisons": [
        "view_clients", "view_cargo", "manage_cargo", "manage_products",
        "manage_containers", "update_cargo_status", "view_voyages",
    ],
    "Gestionnaire Clients": [
        "view_clients", "manage_clients", "view_cargo",
    ],
    "Responsable Financier": [
        "view_clients", "view_cargo", "view_invoices", "generate_invoice",
        "validate_invoice", "manage_payments",
    ],
}


class Command(BaseCommand):
    help = "Crée les permissions manquantes; initialise les rôles standards UNE SEULE FOIS."

    def handle(self, *args, **options):
        # 1. Créer ou mettre à jour toutes les permissions
        perm_objects = {}
        for codename, name in PERMISSIONS:
            # Never rename a permission customised in the Admin UI.
            perm, created = Permission.objects.get_or_create(
                codename=codename, defaults={"name": name}
            )
            perm_objects[codename] = perm
            status_msg = "créée" if created else "conservée"
            self.stdout.write(self.style.SUCCESS(f"✓ Permission {status_msg} : {codename} ({name})"))

        # 2. Distribuer sur chaque rôle
        for role_name, codenames in ROLE_PERMISSIONS.items():
            role, _ = Role.objects.get_or_create(name=role_name)
            # Lock the row to avoid concurrent seed runs clobbering assignments.
            from django.db import transaction
            with transaction.atomic():
                role = Role.objects.select_for_update().get(pk=role.pk)
                if role.permissions_initialized:
                    self.stdout.write(f"— Rôle déjà configuré, permissions préservées : {role_name}")
                    continue
                perms_to_assign = [perm_objects[c] for c in codenames if c in perm_objects]
                role.permissions.set(perms_to_assign)
                role.permissions_initialized = True
                role.save(update_fields=['permissions_initialized'])
            self.stdout.write(self.style.SUCCESS(
                f"✓ {len(perms_to_assign)} permissions initialisées : '{role_name}'"
            ))

        self.stdout.write(self.style.SUCCESS("\nInitialisation des permissions terminée."))