import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.fleet.models import Boat, Position
from apps.operations.models import Voyage
from apps.companies.models import Port  # ← bon import cette fois
from django.utils import timezone
from datetime import timedelta
import random, math
import uuid
from datetime import timedelta
from django.apps import apps
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone


class Command(BaseCommand):
    help = "Populates the database with realistic demo data for Smart Port Management System."

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS("Starting database seeding..."))

        counts = {}

        def get_model_safe(app_label, model_name):
            try:
                return apps.get_model(app_label, model_name)
            except LookupError:
                return None

        # Models resolution
        User = get_user_model()
        Role = get_model_safe("accounts", "Role")
        Company = get_model_safe("companies", "Company")
        Agency = get_model_safe("companies", "Agency")
        Client = (
            get_model_safe("clients", "Client")
            or get_model_safe("partners", "Client")
            or Company
        )
        Port = get_model_safe("operations", "Port") or get_model_safe("fleet", "Port")
        Dock = get_model_safe("operations", "Dock") or get_model_safe("fleet", "Dock")
        BerthSlot = get_model_safe("operations", "BerthSlot") or get_model_safe(
            "fleet", "BerthSlot"
        )
        Boat = get_model_safe("fleet", "Boat") or get_model_safe("operations", "Boat")
        Cargo = get_model_safe("cargo", "Cargo")
        Voyage = get_model_safe("operations", "Voyage")
        Arrival = get_model_safe("operations", "Arrival")
        Reservation = get_model_safe("operations", "Reservation")
        Stopover = get_model_safe("operations", "Stopover")
        Invoice = get_model_safe("finance", "Invoice")

        # ------------------------------------------------------------------
        # 1. Roles & Users
        # ------------------------------------------------------------------
        roles_data = ["Admin", "Employee", "Finance"]
        created_roles = {}
        if Role:
            for r_name in roles_data:
                role_obj, _ = Role.objects.get_or_create(name=r_name)
                created_roles[r_name] = role_obj

        users_data = [
            {
                "username": "admin",
                "email": "admin@port.tn",
                "password": "admin123",
                "role_name": "Admin",
                "is_staff": True,
                "is_superuser": True,
            },
            {
                "username": "employee",
                "email": "employee@port.tn",
                "password": "employee123",
                "role_name": "Employee",
                "is_staff": False,
                "is_superuser": False,
            },
            {
                "username": "finance",
                "email": "finance@port.tn",
                "password": "finance123",
                "role_name": "Finance",
                "is_staff": False,
                "is_superuser": False,
            },
        ]

        users_created = 0
        for u_info in users_data:
            user, created = User.objects.get_or_create(
                username=u_info["username"],
                defaults={
                    "email": u_info["email"],
                    "is_staff": u_info["is_staff"],
                    "is_superuser": u_info["is_superuser"],
                },
            )
            if created or not user.check_password(u_info["password"]):
                user.set_password(u_info["password"])

            if Role and u_info["role_name"] in created_roles:
                if hasattr(user, "role"):
                    user.role = created_roles[u_info["role_name"]]

            user.save()
            if created:
                users_created += 1
        counts["Users"] = users_created

        # ------------------------------------------------------------------
        # 2. Companies & Agencies
        # ------------------------------------------------------------------
        companies_def = [
            "Mediterranean Shipping Company (MSC)",
            "CMA CGM",
            "Maersk",
        ]
        created_companies = []
        if Company:
            for c_name in companies_def:
                comp, created = Company.objects.get_or_create(name=c_name)
                created_companies.append(comp)
            counts["Companies"] = len(created_companies)

        agencies_def = [
            ("MSC Tunisia Agency", created_companies[0] if created_companies else None),
            ("CMA CGM Tunisia", created_companies[1] if len(created_companies) > 1 else None),
            ("Maersk Tunisia", created_companies[2] if len(created_companies) > 2 else None),
        ]
        created_agencies = []
        if Agency:
            for a_name, parent_comp in agencies_def:
                kwargs = {"name": a_name}
                if parent_comp and hasattr(Agency, "company"):
                    kwargs["company"] = parent_comp
                agency, _ = Agency.objects.get_or_create(name=a_name, defaults=kwargs)
                created_agencies.append(agency)
            counts["Agencies"] = len(created_agencies)

        # ------------------------------------------------------------------
        # 3. Ports, Docks, BerthSlots
        # ------------------------------------------------------------------
        ports_def = ["Port de Radès", "Port de Sfax", "Port de Bizerte"]
        created_ports = []
        created_docks = []
        created_slots = []

        if Port:
            for p_name in ports_def:
                port, _ = Port.objects.get_or_create(name=p_name)
                created_ports.append(port)
            counts["Ports"] = len(created_ports)

        if Dock and created_ports:
            dock_labels = ["Quai Nord", "Quai Sud", "Quai Est"]
            for port in created_ports:
                for d_label in dock_labels[:2]:  # 2 docks per port
                    dock, _ = Dock.objects.get_or_create(
                        name=f"{d_label} - {port.name}",
                        defaults={"port": port} if hasattr(Dock, "port") else {},
                    )
                    created_docks.append(dock)
            counts["Docks"] = len(created_docks)

        if BerthSlot and created_docks:
            statuses = ["free", "occupied", "reserved", "maintenance"]
            slot_idx = 1
            for dock in created_docks:
                for i in range(1, 4):  # 3 slots per dock
                    label = f"A{slot_idx}"
                    kwargs = {
                        "label": label,
                        "order": i,
                        "max_length": 250.0 + (i * 20.0),  # 270m, 290m, 310m
                        "max_width": 35.0 + (i * 5.0),
                        "max_draft": 12.0 + (i * 1.5),
                        "status": statuses[(i - 1) % len(statuses)],
                    }
                    if hasattr(BerthSlot, "dock"):
                        kwargs["dock"] = dock

                    slot, _ = BerthSlot.objects.get_or_create(label=label, defaults=kwargs)
                    created_slots.append(slot)
                    slot_idx += 1
            counts["BerthSlots"] = len(created_slots)

        # ------------------------------------------------------------------
        # 4. Clients / Boat Owners
        # ------------------------------------------------------------------
        clients_def = [
            "Tunisian Shipping Lines",
            "Mediterranean Logistics Co",
            "Sfax Cargo Services",
            "Bizerta Maritime",
        ]
        created_clients = []
        if Client:
            for cl_name in clients_def:
                cl, _ = Client.objects.get_or_create(name=cl_name)
                created_clients.append(cl)
            counts["Clients"] = len(created_clients)

        # ------------------------------------------------------------------
        # 5. Boats
        # ------------------------------------------------------------------
        boats_def = [
            {"imo": "IMO9123456", "name": "Hannibal Express", "length": 180.0, "width": 28.0, "draft": 9.5},
            {"imo": "IMO9234567", "name": "Carthage Trader", "length": 220.0, "width": 32.0, "draft": 10.5},
            {"imo": "IMO9345678", "name": "Tanit Carrier", "length": 260.0, "width": 38.0, "draft": 12.0},
            {"imo": "IMO9456789", "name": "Utica Star", "length": 150.0, "width": 22.0, "draft": 8.0},
            {"imo": "IMO9567890", "name": "El Djem Pioneer", "length": 280.0, "width": 42.0, "draft": 13.5},
            {"imo": "IMO9678901", "name": "Sufetula Voyager", "length": 200.0, "width": 30.0, "draft": 10.0},
        ]
        created_boats = []
        if Boat:
            for idx, b_data in enumerate(boats_def):
                owner = created_clients[idx % len(created_clients)] if created_clients else None
                kwargs = {
                    "name": b_data["name"],
                    "length": b_data["length"],
                    "width": b_data["width"],
                    "draft": b_data["draft"],
                }
                if owner and hasattr(Boat, "owner"):
                    kwargs["owner"] = owner
                elif owner and hasattr(Boat, "client"):
                    kwargs["client"] = owner

                boat, _ = Boat.objects.get_or_create(imo=b_data["imo"], defaults=kwargs)
                created_boats.append(boat)
            counts["Boats"] = len(created_boats)

        # ------------------------------------------------------------------
        # 6. Cargo
        # ------------------------------------------------------------------
        created_cargo = []
        if Cargo:
            for i in range(1, 6):
                ref = f"CRG-2026-{100 + i}"
                kwargs = {
                    "reference": ref,
                    "total_weight": 12000.0 * i,
                }
                if hasattr(Cargo, "category"):
                    kwargs["category"] = "Containers" if i % 2 == 0 else "Bulk"
                if hasattr(Cargo, "status"):
                    kwargs["status"] = "in_transit" if i % 2 == 0 else "cleared"

                c_obj, _ = Cargo.objects.get_or_create(reference=ref, defaults=kwargs)
                created_cargo.append(c_obj)
            counts["Cargo"] = len(created_cargo)

        # ------------------------------------------------------------------
        # 7. Voyages & 8. Arrivals
        # ------------------------------------------------------------------
        created_voyages = []
        created_arrivals = []
        now = timezone.now()

        if Voyage and len(created_ports) >= 2:
            voyages_def = [
                (created_ports[0], created_ports[1], "VY-001"),
                (created_ports[1], created_ports[2], "VY-002"),
                (created_ports[2], created_ports[0], "VY-003"),
                (created_ports[0], created_ports[2], "VY-004"),
            ]

            for idx, (dep, arr, code) in enumerate(voyages_def):
                v_kwargs = {
                    "code": code,
                    "departure_port": dep,
                    "destination_port": arr,
                }
                if hasattr(Voyage, "departure_date"):
                    v_kwargs["departure_date"] = now - timedelta(days=idx + 2)
                if hasattr(Voyage, "arrival_date"):
                    v_kwargs["arrival_date"] = now + timedelta(days=idx + 1)

                voyage, _ = Voyage.objects.get_or_create(code=code, defaults=v_kwargs)
                created_voyages.append(voyage)

                if Arrival:
                    arr_kwargs = {
                        "voyage": voyage,
                        "eta": now + timedelta(days=idx + 1),
                        "status": "scheduled" if idx % 2 == 0 else "arrived",
                    }
                    if created_boats:
                        arr_kwargs["boat"] = created_boats[idx % len(created_boats)]

                    arrival, _ = Arrival.objects.get_or_create(voyage=voyage, defaults=arr_kwargs)
                    created_arrivals.append(arrival)

            counts["Voyages"] = len(created_voyages)
            counts["Arrivals"] = len(created_arrivals)

        # ------------------------------------------------------------------
        # 9. Reservations (Ensuring boat length <= max_length & non-overlapping)
        # ------------------------------------------------------------------
        created_reservations = []
        if Reservation and created_slots and created_boats:
            valid_pairs = []
            for boat in created_boats:
                for slot in created_slots:
                    if slot.max_length >= boat.length:
                        valid_pairs.append((boat, slot))
                        break

            res_configs = [
                ("confirmed", now + timedelta(days=1), now + timedelta(days=2)),
                ("confirmed", now + timedelta(days=3), now + timedelta(days=4)),
                ("pending", now + timedelta(days=5), now + timedelta(days=6)),
                ("pending", now + timedelta(days=7), now + timedelta(days=8)),
            ]

            for idx, (status_val, start, end) in enumerate(res_configs):
                if idx < len(valid_pairs):
                    boat, slot = valid_pairs[idx]
                    res_code = f"RES-2026-00{idx + 1}"
                    r_kwargs = {
                        "code": res_code,
                        "berth_slot": slot,
                        "boat": boat,
                        "status": status_val,
                        "start_time": start,
                        "end_time": end,
                    }
                    res, _ = Reservation.objects.get_or_create(code=res_code, defaults=r_kwargs)
                    created_reservations.append(res)
            counts["Reservations"] = len(created_reservations)

        # ------------------------------------------------------------------
        # 10. Stopovers
        # ------------------------------------------------------------------
        created_stopovers = []
        if Stopover and created_boats and created_ports:
            for idx in range(1, 4):
                so_code = f"STP-2026-00{idx}"
                s_kwargs = {
                    "code": so_code,
                    "boat": created_boats[idx % len(created_boats)],
                    "port": created_ports[idx % len(created_ports)],
                    "arrival_time": now - timedelta(days=idx),
                    "departure_time": now + timedelta(days=idx),
                }
                stopover, _ = Stopover.objects.get_or_create(code=so_code, defaults=s_kwargs)
                created_stopovers.append(stopover)
            counts["Stopovers"] = len(created_stopovers)

        # ------------------------------------------------------------------
        # 11. Invoices
        # ------------------------------------------------------------------
        created_invoices = []
        if Invoice:
            inv_statuses = ["paid", "unpaid", "pending"]
            for idx, inv_status in enumerate(inv_statuses, start=1):
                number = f"INV-2026-00{idx}"
                i_kwargs = {
                    "number": number,
                    "amount": 1500.00 * idx,
                    "status": inv_status,
                }
                if created_clients and hasattr(Invoice, "client"):
                    i_kwargs["client"] = created_clients[idx % len(created_clients)]

                inv, _ = Invoice.objects.get_or_create(number=number, defaults=i_kwargs)
                created_invoices.append(inv)
            counts["Invoices"] = len(created_invoices)

        # ------------------------------------------------------------------
        # Execution Summary Output
        # ------------------------------------------------------------------
        self.stdout.write(self.style.SUCCESS("\n========================================"))
        self.stdout.write(self.style.SUCCESS(" DATABASE SEEDING COMPLETED SUCCESSFULLY "))
        self.stdout.write(self.style.SUCCESS("========================================"))
        for key, count in counts.items():
            self.stdout.write(f" - {key}: {count} records populated")
        self.stdout.write("========================================\n")
# === 1. Créer des bateaux ===
boats_data = [
    {'name': 'MV Carthage', 'imo': '9876543'},
    {'name': 'MV Tanit', 'imo': '1234567'},
    {'name': 'MV Jugurtha', 'imo': '7654321'},
]

boats = []
for data in boats_data:
    boat, created = Boat.objects.get_or_create(
        imo=data['imo'],
        defaults={
            'name': data['name'],
            'flag': 'TN',
            'type': 'cargo',
            'status': 'active',
        }
    )
    boats.append(boat)
    print(f"✅ Boat: {boat.name} ({'créé' if created else 'déjà existant'})")

# === 2. Créer/trouver les ports ===
# Découvre les champs du modèle Port dynamiquement
port_fields = {f.name for f in Port._meta.get_fields()}
print(f"📍 Champs Port disponibles: {sorted(port_fields)}")

def get_or_create_port(name, code, country):
    defaults = {}
    if 'name' in port_fields: defaults['name'] = name
    if 'code' in port_fields: defaults['code'] = code
    if 'country' in port_fields: defaults['country'] = country
    
    lookup_field = 'name' if 'name' in port_fields else 'code'
    lookup_value = name if lookup_field == 'name' else code
    
    port, created = Port.objects.get_or_create(**{lookup_field: lookup_value}, defaults=defaults)
    return port

tunis = get_or_create_port('Tunis', 'TUN', 'Tunisia')
marseille = get_or_create_port('Marseille', 'MRS', 'France')
genova = get_or_create_port('Genova', 'GOA', 'Italy')
print(f"✅ Ports prêts: {tunis}, {marseille}, {genova}")

# === 3. Créer des voyages en cours ===
for i, boat in enumerate(boats[:2]):
    defaults = {
        'departure_date': timezone.now() - timedelta(hours=random.randint(2, 10)),
        'status': 'in_progress',
        'departure_port': tunis,
        'destination_port': marseille if i == 0 else genova,
    }
    
    voyage, created = Voyage.objects.get_or_create(
        boat=boat,
        voyage_number=f"VYG-2026-{i+1:03d}",
        defaults=defaults
    )
    print(f"✅ Voyage {'créé' if created else 'existant'} pour {boat.name}")

# === 4. Générer des positions historiques (pour tracer les routes) ===
for boat in boats:
    base_lat = 36.8 + random.uniform(-1, 1)
    base_lng = 10.2 + random.uniform(-1, 1)
    heading = random.uniform(0, 360)
    
    for j in range(20):
        heading += random.uniform(-5, 5)
        base_lat += math.cos(math.radians(heading)) * 0.02
        base_lng += math.sin(math.radians(heading)) * 0.02
        
        Position.objects.create(
            boat=boat,
            latitude=round(base_lat, 6),
            longitude=round(base_lng, 6),
            speed=round(random.uniform(8, 16), 1),
            heading=round(heading % 360, 1),
            recorded_at=timezone.now() - timedelta(minutes=(20-j)*2)
        )
    print(f"✅ 20 positions générées pour {boat.name}")

print("\n🎉 Données de démo prêtes ! Rafraîchis la page Tracking.")

