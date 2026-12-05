"""
Management command to seed the Smart Port Management database with
realistic demo data.

Usage:
    python manage.py seed_data

The command is designed to be safely re-runnable.
"""

from datetime import date, datetime, timedelta, time
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

# Accounts
from apps.accounts.models import Role, User

# Companies
from apps.companies.models import Company, Agency, Port, PortPosition

# Partners
from apps.partners.models import Owner, ShippingCompany

# Fleet
from apps.fleet.models import Boat, Position, Inspection, Maintenance

# Clients
from apps.clients.models import Client

# Cargo
from apps.cargo.models import Product, Cargo, CargoProduct, Container

# Operations
from apps.operations.models import (
    Dock,
    BerthSlot,
    Voyage,
    Arrival,
    Stopover,
    Reservation,
)


def _dt(days_from_now=0, hour=0, minute=0):
    """
    Return a timezone-aware datetime relative to today.
    """
    target_date = date.today() + timedelta(days=days_from_now)

    naive = datetime.combine(
        target_date,
        time(hour, minute),
    )

    return timezone.make_aware(naive)


class Command(BaseCommand):
    help = (
        "Seed the database with realistic demo data "
        "for the Smart Port Management System."
    )

    def handle(self, **options):

        counters = {
            model.__name__: 0
            for model in [
                Company,
                Agency,
                Port,
                PortPosition,
                Owner,
                ShippingCompany,
                Boat,
                Position,
                Inspection,
                Maintenance,
                Client,
                Product,
                Cargo,
                Container,
                CargoProduct,
                Dock,
                BerthSlot,
                Voyage,
                Arrival,
                Stopover,
                Reservation,
                Role,
                User,
            ]
        }

        def track(model):
            counters[model.__name__] = (
                counters.get(model.__name__, 0) + 1
            )

        with transaction.atomic():

            # ==========================================================
            # 1. ROLES
            # ==========================================================

            admin_role, created = Role.objects.get_or_create(
                name="Admin"
            )
            if created:
                track(Role)

            employee_role, created = Role.objects.get_or_create(
                name="Employé"
            )
            if created:
                track(Role)

            finance_role, created = Role.objects.get_or_create(
                name="Responsable Financier"
            )
            if created:
                track(Role)

            # ==========================================================
            # 2. COMPANIES
            # ==========================================================

            co_msc, created = Company.objects.get_or_create(
                name="Mediterranean Shipping Company (MSC)",
                defaults={
                    "address": (
                        "Via A. Bordighera, 34, "
                        "16122 Genova, Italy"
                    ),
                    "phone": "+39 010 1234567",
                },
            )

            if created:
                track(Company)

            co_cma, created = Company.objects.get_or_create(
                name="CMA CGM",
                defaults={
                    "address": (
                        "4 Quai d'Arenc, "
                        "13235 Marseille, France"
                    ),
                    "phone": "+33 4 88 91 90 00",
                },
            )

            if created:
                track(Company)

            co_maersk, created = Company.objects.get_or_create(
                name="Maersk",
                defaults={
                    "address": (
                        "Esplanaden 50, "
                        "1263 Copenhagen, Denmark"
                    ),
                    "phone": "+45 33 63 33 63",
                },
            )

            if created:
                track(Company)

            # ==========================================================
            # 3. SHIPPING COMPANIES
            # ==========================================================

            ship_msc, created = ShippingCompany.objects.get_or_create(
                company=co_msc,
                name="MSC Mediterranean Shipping Company",
                defaults={
                    "country": "Switzerland",
                    "contact": "msc@msc.com",
                },
            )

            if created:
                track(ShippingCompany)

            ship_cma, created = ShippingCompany.objects.get_or_create(
                company=co_cma,
                name="CMA CGM Group",
                defaults={
                    "country": "France",
                    "contact": "contact@cma-cgm.com",
                },
            )

            if created:
                track(ShippingCompany)

            ship_maersk, created = ShippingCompany.objects.get_or_create(
                company=co_maersk,
                name="Maersk Line",
                defaults={
                    "country": "Denmark",
                    "contact": "info@maersk.com",
                },
            )

            if created:
                track(ShippingCompany)

            # ==========================================================
            # 4. AGENCIES
            # ==========================================================

            ag_msc, created = Agency.objects.get_or_create(
                company=co_msc,
                name="MSC Tunisia Agency",
                defaults={"city": "Tunis"},
            )

            if created:
                track(Agency)

            ag_cma, created = Agency.objects.get_or_create(
                company=co_cma,
                name="CMA CGM Tunisia",
                defaults={"city": "Tunis"},
            )

            if created:
                track(Agency)

            ag_maersk, created = Agency.objects.get_or_create(
                company=co_maersk,
                name="Maersk Tunisia",
                defaults={"city": "Tunis"},
            )

            if created:
                track(Agency)

            # ==========================================================
            # 5. PORTS
            # ==========================================================

            port_rades, created = Port.objects.get_or_create(
                name="Port de Radès",
                defaults={"country": "Tunisia"},
            )

            if created:
                track(Port)

            port_rades.agencies.add(
                ag_msc,
                ag_cma,
                ag_maersk,
            )

            port_sfax, created = Port.objects.get_or_create(
                name="Port de Sfax",
                defaults={"country": "Tunisia"},
            )

            if created:
                track(Port)

            port_sfax.agencies.add(
                ag_msc,
                ag_cma,
            )

            port_bizerte, created = Port.objects.get_or_create(
                name="Port de Bizerte",
                defaults={"country": "Tunisia"},
            )

            if created:
                track(Port)

            port_bizerte.agencies.add(
                ag_cma,
                ag_maersk,
            )

            # ==========================================================
            # 6. PORT POSITIONS
            # ==========================================================

            positions_data = [
                (
                    port_rades,
                    "Entrée Nord",
                    36.7520,
                    10.2780,
                    "Entrée principale, profondeur 14m",
                ),
                (
                    port_rades,
                    "Quai Central",
                    36.7500,
                    10.2800,
                    "Zone de déchargement, grues 40t",
                ),
                (
                    port_sfax,
                    "Entrée Sud",
                    34.7330,
                    10.7670,
                    "Chenal d'accès, profondeur 12m",
                ),
                (
                    port_sfax,
                    "Môle Est",
                    34.7350,
                    10.7700,
                    "Poste à quai Est",
                ),
                (
                    port_bizerte,
                    "Entrée Ouest",
                    37.2740,
                    9.8730,
                    "Accès principal, profondeur 11m",
                ),
            ]

            for (
                port,
                name,
                latitude,
                longitude,
                characteristics,
            ) in positions_data:

                _, created = PortPosition.objects.get_or_create(
                    port=port,
                    name=name,
                    defaults={
                        "latitude": latitude,
                        "longitude": longitude,
                        "characteristics": characteristics,
                    },
                )

                if created:
                    track(PortPosition)

            # ==========================================================
            # 7. OWNERS
            # ==========================================================

            owner_data = [
                (
                    "Tunisian Maritime Shipping Co.",
                    "+216 71 123 456",
                    "contact@tms.tn",
                ),
                (
                    "Carthage Ship Management",
                    "+216 71 234 567",
                    "info@carthageship.tn",
                ),
                (
                    "Sfax Maritime Services",
                    "+216 74 345 678",
                    "admin@sms.tn",
                ),
                (
                    "Bizerte Naval Group",
                    "+216 72 456 789",
                    "operations@bng.tn",
                ),
                (
                    "Hannibal Fleet Ltd",
                    "+216 71 567 890",
                    "charter@hannibalfleet.tn",
                ),
            ]

            owners = []

            for name, phone, email in owner_data:

                owner, created = Owner.objects.get_or_create(
                    name=name,
                    defaults={
                        "phone": phone,
                        "email": email,
                    },
                )

                if created:
                    track(Owner)

                owners.append(owner)

            # ==========================================================
            # 8. CLIENTS
            # ==========================================================

            client_data = [
                (
                    "Tunisie Import Export",
                    "+216 71 111 111",
                    "ie@tunimport.tn",
                ),
                (
                    "Société Générale de Transport",
                    "+216 71 222 222",
                    "log@sgt.tn",
                ),
                (
                    "Comptoir Maritime Tunisien",
                    "+216 71 333 333",
                    "cargo@cmt.tn",
                ),
                (
                    "United Shipping Agency",
                    "+216 71 444 444",
                    "ops@usa.tn",
                ),
                (
                    "Tunisia Logistics Group",
                    "+216 71 555 555",
                    "info@tlg.tn",
                ),
            ]

            clients = []

            for name, phone, email in client_data:

                client, created = Client.objects.get_or_create(
                    name=name,
                    defaults={
                        "phone": phone,
                        "email": email,
                    },
                )

                if created:
                    track(Client)

                clients.append(client)

            # ==========================================================
            # 9. BOATS
            # ==========================================================

            boats_data = [
                {
                    "imo": "IMO9000001",
                    "mmsi": "672000001",
                    "name": "CARTHAGE",
                    "vessel_type": "Container Ship",
                    "flag": "Tunisia",
                    "flag_code": "TN",
                    "call_sign": "3VCA1",
                    "registration_number": "TN-001",
                    "port_of_registration": "La Goulette",
                    "loa": 180.0,
                    "beam": 28.0,
                    "summer_draft": 9.5,
                    "grt": 22000.0,
                    "nrt": 13000.0,
                    "dwt": 30000.0,
                    "capacity": 30000.0,
                    "engine": "MAN B&W 6S60MC",
                    "speed_knots": 18.0,
                    "number_of_holds": 5,
                    "equipment": "Container cranes, ballast system",
                    "year_built": 2015,
                    "passenger_capacity": 0,
                    "crew_capacity": 25,
                    "animals_onboard_allowed": False,
                    "status": "active",
                    "owner": owners[0],
                },
                {
                    "imo": "IMO9000002",
                    "mmsi": "672000002",
                    "name": "HANNIBAL",
                    "vessel_type": "Bulk Carrier",
                    "flag": "Tunisia",
                    "flag_code": "TN",
                    "call_sign": "3VCB2",
                    "registration_number": "TN-002",
                    "port_of_registration": "Sfax",
                    "loa": 200.0,
                    "beam": 32.0,
                    "summer_draft": 11.0,
                    "grt": 30000.0,
                    "nrt": 18000.0,
                    "dwt": 45000.0,
                    "capacity": 45000.0,
                    "engine": "Wartsila 6RT-flex",
                    "speed_knots": 15.5,
                    "number_of_holds": 7,
                    "equipment": "Bulk handling equipment",
                    "year_built": 2012,
                    "passenger_capacity": 0,
                    "crew_capacity": 28,
                    "animals_onboard_allowed": False,
                    "status": "active",
                    "owner": owners[1],
                },
                {
                    "imo": "IMO9000003",
                    "mmsi": "672000003",
                    "name": "OLYMPIA",
                    "vessel_type": "Ro-Ro",
                    "flag": "Tunisia",
                    "flag_code": "TN",
                    "call_sign": "3VCC3",
                    "registration_number": "TN-003",
                    "port_of_registration": "Bizerte",
                    "loa": 165.0,
                    "beam": 27.0,
                    "summer_draft": 8.0,
                    "grt": 19000.0,
                    "nrt": 11000.0,
                    "dwt": 22000.0,
                    "capacity": 22000.0,
                    "engine": "MAN Diesel 8L48",
                    "speed_knots": 20.0,
                    "number_of_holds": 4,
                    "equipment": "Vehicle ramps, Ro-Ro loading system",
                    "year_built": 2018,
                    "passenger_capacity": 300,
                    "crew_capacity": 35,
                    "animals_onboard_allowed": True,
                    "status": "active",
                    "owner": owners[2],
                },
                {
                    "imo": "IMO9000004",
                    "mmsi": "672000004",
                    "name": "EL JEM",
                    "vessel_type": "General Cargo",
                    "flag": "Tunisia",
                    "flag_code": "TN",
                    "call_sign": "3VCD4",
                    "registration_number": "TN-004",
                    "port_of_registration": "Gabes",
                    "loa": 145.0,
                    "beam": 22.0,
                    "summer_draft": 7.5,
                    "grt": 14000.0,
                    "nrt": 8000.0,
                    "dwt": 18000.0,
                    "capacity": 18000.0,
                    "engine": "Wartsila 6L46",
                    "speed_knots": 16.0,
                    "number_of_holds": 4,
                    "equipment": "Cargo cranes, hydraulic winches",
                    "year_built": 2010,
                    "passenger_capacity": 0,
                    "crew_capacity": 22,
                    "animals_onboard_allowed": False,
                    "status": "maintenance",
                    "owner": owners[3],
                },
                {
                    "imo": "IMO9000005",
                    "mmsi": "672000005",
                    "name": "DOUGGA",
                    "vessel_type": "Tanker",
                    "flag": "Tunisia",
                    "flag_code": "TN",
                    "call_sign": "3VCE5",
                    "registration_number": "TN-005",
                    "port_of_registration": "Skhira",
                    "loa": 190.0,
                    "beam": 30.0,
                    "summer_draft": 10.5,
                    "grt": 28000.0,
                    "nrt": 16000.0,
                    "dwt": 40000.0,
                    "capacity": 40000.0,
                    "engine": "MAN B&W 7S50MC",
                    "speed_knots": 15.0,
                    "number_of_holds": 6,
                    "equipment": "Cargo pumps, tanker loading system",
                    "year_built": 2016,
                    "passenger_capacity": 0,
                    "crew_capacity": 25,
                    "animals_onboard_allowed": False,
                    "status": "active",
                    "owner": owners[4],
                },
                {
                    "imo": "IMO9000006",
                    "mmsi": "672000006",
                    "name": "UTIQUE",
                    "vessel_type": "Container Ship",
                    "flag": "Tunisia",
                    "flag_code": "TN",
                    "call_sign": "3VCF6",
                    "registration_number": "TN-006",
                    "port_of_registration": "La Goulette",
                    "loa": 155.0,
                    "beam": 25.0,
                    "summer_draft": 8.5,
                    "grt": 17000.0,
                    "nrt": 10000.0,
                    "dwt": 24000.0,
                    "capacity": 24000.0,
                    "engine": "MAN B&W 5S60MC",
                    "speed_knots": 19.0,
                    "number_of_holds": 5,
                    "equipment": "Container cranes, reefer connections",
                    "year_built": 2019,
                    "passenger_capacity": 0,
                    "crew_capacity": 24,
                    "animals_onboard_allowed": False,
                    "status": "active",
                    "owner": owners[0],
                },
                {
                    "imo": "IMO9000007",
                    "mmsi": "672000007",
                    "name": "DOUZ",
                    "vessel_type": "Bulk Carrier",
                    "flag": "Tunisia",
                    "flag_code": "TN",
                    "call_sign": "3VCG7",
                    "registration_number": "TN-007",
                    "port_of_registration": "Sousse",
                    "loa": 175.0,
                    "beam": 29.0,
                    "summer_draft": 9.0,
                    "grt": 23000.0,
                    "nrt": 13500.0,
                    "dwt": 32000.0,
                    "capacity": 32000.0,
                    "engine": "Wartsila 6RT-flex",
                    "speed_knots": 15.0,
                    "number_of_holds": 5,
                    "equipment": "Bulk cargo cranes, ballast system",
                    "year_built": 2014,
                    "passenger_capacity": 0,
                    "crew_capacity": 24,
                    "animals_onboard_allowed": False,
                    "status": "inactive",
                    "owner": owners[1],
                },
                {
                    "imo": "IMO9000008",
                    "mmsi": "672000008",
                    "name": "KAIROUAN",
                    "vessel_type": "General Cargo",
                    "flag": "Tunisia",
                    "flag_code": "TN",
                    "call_sign": "3VCH8",
                    "registration_number": "TN-008",
                    "port_of_registration": "Sfax",
                    "loa": 135.0,
                    "beam": 21.0,
                    "summer_draft": 7.0,
                    "grt": 12000.0,
                    "nrt": 7000.0,
                    "dwt": 15000.0,
                    "capacity": 15000.0,
                    "engine": "MAN Diesel 5L40",
                    "speed_knots": 14.5,
                    "number_of_holds": 4,
                    "equipment": "Cargo cranes, hydraulic equipment",
                    "year_built": 2017,
                    "passenger_capacity": 0,
                    "crew_capacity": 20,
                    "animals_onboard_allowed": False,
                    "status": "active",
                    "owner": owners[2],
                },
            ]

            boats = []

            for boat_data in boats_data:

                boat, created = Boat.objects.get_or_create(
                    imo=boat_data["imo"],
                    defaults=boat_data,
                )

                if created:
                    track(Boat)

                    self.stdout.write(
                        self.style.SUCCESS(
                            f"✓ Boat created: "
                            f"{boat.name} ({boat.imo})"
                        )
                    )
                else:
                    self.stdout.write(
                        self.style.WARNING(
                            f"→ Boat already exists: "
                            f"{boat.name} ({boat.imo})"
                        )
                    )

                boats.append(boat)

            # ==========================================================
            # 10. DOCKS
            # ==========================================================

            dock_data = [
                (port_rades, "Dock A", 220),
                (port_rades, "Dock B", 200),
                (port_rades, "Dock C", 180),
                (port_sfax, "Dock D", 220),
                (port_bizerte, "Dock E", 180),
                (port_bizerte, "Dock F", 200),
                (port_sfax, "Dock G", 180),
            ]

            dock_objects = []

            for port, name, max_length in dock_data:

                dock, created = Dock.objects.get_or_create(
                    port=port,
                    name=name,
                    defaults={
                        "max_length": Decimal(str(max_length)),
                    },
                )

                if created:
                    track(Dock)

                dock_objects.append(dock)

            # ==========================================================
            # 11. BERTH SLOTS
            # ==========================================================

            slot_layout = [
                (0, ["A1", "A2", "A3", "A4"], 200, 32, 14, {}),
                (1, ["B1", "B2", "B3"], 180, 30, 12, {}),
                (
                    2,
                    ["C1", "C2", "C3", "C4", "C5"],
                    160,
                    28,
                    11,
                    {
                        "C1": "maintenance",
                        "C2": "maintenance",
                    },
                ),
                (3, ["D1", "D2", "D3", "D4"], 220, 34, 15, {}),
                (
                    4,
                    ["E1", "E2", "E3"],
                    140,
                    24,
                    10,
                    {"E3": "reserved"},
                ),
                (5, ["F1", "F2", "F3", "F4"], 190, 30, 13, {}),
                (
                    6,
                    ["G1", "G2", "G3"],
                    150,
                    26,
                    11,
                    {
                        "G1": "occupied",
                        "G2": "occupied",
                    },
                ),
            ]

            for (
                dock_idx,
                labels,
                max_length,
                max_width,
                max_draft,
                overrides,
            ) in slot_layout:

                for order, label in enumerate(labels, start=1):

                    status = overrides.get(
                        label,
                        "free",
                    )

                    slot, created = BerthSlot.objects.get_or_create(
                        dock=dock_objects[dock_idx],
                        label=label,
                        defaults={
                            "order": order,
                            "max_length": Decimal(
                                str(max_length)
                            ),
                            "max_width": Decimal(
                                str(max_width)
                            ),
                            "max_draft": Decimal(
                                str(max_draft)
                            ),
                            "status": status,
                        },
                    )

                    if created:
                        track(BerthSlot)

            # ==========================================================
            # 12. PRODUCTS
            # ==========================================================

            product_data = [
                (
                    "Électronique grand public",
                    "Téléviseurs, smartphones, ordinateurs",
                    15000,
                    500,
                    "Electronics",
                    "kg",
                ),
                (
                    "Textiles et vêtements",
                    "Vêtements, tissus, chaussures",
                    8000,
                    200,
                    "Textile",
                    "kg",
                ),
                (
                    "Produits alimentaires",
                    "Céréales, huile d'olive, conserves",
                    25000,
                    1000,
                    "Food",
                    "kg",
                ),
                (
                    "Machines industrielles",
                    "Pièces détachées, équipements",
                    12000,
                    50,
                    "Machinery",
                    "kg",
                ),
                (
                    "Produits chimiques",
                    "Matières premières, engrais",
                    20000,
                    300,
                    "Chemicals",
                    "kg",
                ),
            ]

            products = []

            for (
                name,
                description,
                weight,
                quantity,
                product_type,
                unit,
            ) in product_data:

                product, created = Product.objects.get_or_create(
                    name=name,
                    defaults={
                        "description": description,
                        "weight": Decimal(str(weight)),
                        "quantity": quantity,
                        "type": product_type,
                        "unit": unit,
                    },
                )

                if created:
                    track(Product)

                products.append(product)

            # ==========================================================
            # 13. CARGO
            # ==========================================================

            cargo_defs = [
                (
                    "CARGO-2026-001",
                    clients[0],
                    "delivered",
                    date.today() - timedelta(days=14),
                    date.today() - timedelta(days=2),
                ),
                (
                    "CARGO-2026-002",
                    clients[1],
                    "in_transit",
                    date.today() - timedelta(days=5),
                    None,
                ),
                (
                    "CARGO-2026-003",
                    clients[2],
                    "pending",
                    date.today() + timedelta(days=3),
                    None,
                ),
                (
                    "CARGO-2026-004",
                    clients[3],
                    "in_transit",
                    date.today() - timedelta(days=1),
                    None,
                ),
                (
                    "CARGO-2026-005",
                    clients[4],
                    "pending",
                    date.today() + timedelta(days=7),
                    None,
                ),
                (
                    "CARGO-2026-006",
                    clients[0],
                    "delivered",
                    date.today() - timedelta(days=30),
                    date.today() - timedelta(days=15),
                ),
            ]

            cargo_objects = []

            for (
                reference,
                client,
                status,
                departure_date,
                arrival_date,
            ) in cargo_defs:

                cargo, created = Cargo.objects.get_or_create(
                    reference=reference,
                    defaults={
                        "client": client,
                        "status": status,
                        "total_weight": Decimal(
                            str(
                                10000
                                + (len(reference) * 137) % 15000
                            )
                        ),
                        "departure_date": departure_date,
                        "arrival_date": arrival_date,
                    },
                )

                if created:
                    track(Cargo)

                cargo_objects.append(cargo)

            # ==========================================================
            # 14. CARGO PRODUCTS
            # ==========================================================

            for i, cargo in enumerate(cargo_objects):

                for j, product in enumerate(products[:3]):

                    _, created = (
                        CargoProduct.objects.get_or_create(
                            cargo=cargo,
                            product=product,
                            defaults={
                                "quantity": (
                                    (i + 1)
                                    * (j + 1)
                                    * 10
                                )
                            },
                        )
                    )

                    if created:
                        track(CargoProduct)

            # ==========================================================
            # 15. CONTAINERS
            # ==========================================================

            for i, cargo in enumerate(cargo_objects):

                for container_index in range(1, 3):

                    container_number = (
                        f"MCSU"
                        f"{1000000 + i * 100 + container_index}"
                    )

                    _, created = Container.objects.get_or_create(
                        container_number=container_number,
                        defaults={
                            "cargo": cargo,
                            "boat": (
                                boats[i % len(boats)]
                                if i % 2 == 0
                                else None
                            ),
                            "seal_number": (
                                f"SL{i}{container_index}12345"
                            ),
                            "type": "Standard",
                            "size": (
                                "40ft"
                                if container_index == 1
                                else "20ft"
                            ),
                            "weight": Decimal(
                                str(
                                    5000
                                    + i * 500
                                    + container_index * 300
                                )
                            ),
                            "status": "loaded",
                        },
                    )

                    if created:
                        track(Container)

            # ==========================================================
            # 16. VOYAGES
            # ==========================================================

            voyage_defs = [
                (
                    "VOY-2026-001",
                    boats[0],
                    ship_msc,
                    port_rades,
                    port_sfax,
                    date.today() - timedelta(days=3),
                    date.today() + timedelta(days=2),
                    "in_progress",
                ),
                (
                    "VOY-2026-002",
                    boats[2],
                    ship_maersk,
                    port_sfax,
                    port_bizerte,
                    date.today() - timedelta(days=1),
                    date.today() + timedelta(days=4),
                    "in_progress",
                ),
                (
                    "VOY-2026-003",
                    boats[4],
                    ship_cma,
                    port_bizerte,
                    port_rades,
                    date.today() + timedelta(days=5),
                    date.today() + timedelta(days=8),
                    "planned",
                ),
                (
                    "VOY-2026-004",
                    boats[1],
                    ship_cma,
                    port_rades,
                    port_sfax,
                    date.today() - timedelta(days=10),
                    date.today() - timedelta(days=5),
                    "completed",
                ),
            ]

            voyage_objects = []

            for (
                voyage_number,
                boat,
                shipping_company,
                departure_port,
                destination_port,
                departure_date,
                arrival_date,
                status,
            ) in voyage_defs:

                voyage, created = Voyage.objects.get_or_create(
                    voyage_number=voyage_number,
                    defaults={
                        "boat": boat,
                        "shipping_company": shipping_company,
                        "departure_port": departure_port,
                        "destination_port": destination_port,
                        "departure_date": departure_date,
                        "arrival_date": arrival_date,
                        "status": status,
                    },
                )

                if created:
                    track(Voyage)

                voyage_objects.append(voyage)

            # ==========================================================
            # 17. ARRIVALS
            # ==========================================================

            for voyage in voyage_objects:

                destination_docks = list(
                    Dock.objects.filter(
                        port=voyage.destination_port
                    )
                )

                dock = (
                    destination_docks[0]
                    if destination_docks
                    else dock_objects[0]
                )

                eta = timezone.make_aware(
                    datetime.combine(
                        voyage.departure_date
                        + timedelta(days=1),
                        time(14, 0),
                    )
                )

                _, created = Arrival.objects.get_or_create(
                    voyage=voyage,
                    port=voyage.destination_port,
                    defaults={
                        "dock": dock,
                        "arrival_date": (
                            voyage.departure_date
                            + timedelta(days=2)
                        ),
                        "eta": eta,
                        "actual_arrival": (
                            eta + timedelta(hours=1)
                            if voyage.status == "completed"
                            else None
                        ),
                        "status": (
                            "arrived"
                            if voyage.status == "completed"
                            else "planned"
                        ),
                    },
                )

                if created:
                    track(Arrival)

            # ==========================================================
            # 18. STOPOVERS
            # ==========================================================

            stopover_data = [
                (
                    voyage_objects[0],
                    port_bizerte,
                    dock_objects[4],
                    date.today() - timedelta(days=1),
                    date.today(),
                ),
                (
                    voyage_objects[1],
                    port_rades,
                    dock_objects[0],
                    date.today(),
                    date.today() + timedelta(days=2),
                ),
                (
                    voyage_objects[2],
                    port_sfax,
                    dock_objects[3],
                    date.today() + timedelta(days=6),
                    date.today() + timedelta(days=7),
                ),
                (
                    voyage_objects[3],
                    port_bizerte,
                    dock_objects[5],
                    date.today() - timedelta(days=8),
                    date.today() - timedelta(days=7),
                ),
                (
                    voyage_objects[0],
                    port_sfax,
                    dock_objects[3],
                    date.today() + timedelta(days=1),
                    date.today() + timedelta(days=2),
                ),
            ]

            for (
                voyage,
                port,
                dock,
                start_date,
                end_date,
            ) in stopover_data:

                _, created = Stopover.objects.get_or_create(
                    voyage=voyage,
                    port=port,
                    dock=dock,
                    start_date=start_date,
                    defaults={
                        "end_date": end_date,
                    },
                )

                if created:
                    track(Stopover)

            # ==========================================================
            # 19. RESERVATIONS
            # ==========================================================

            def get_boat_length(boat):
                """
                Use LOA as the vessel length.
                """

                if hasattr(boat, "loa") and boat.loa:
                    return Decimal(str(boat.loa))

                if hasattr(boat, "length") and boat.length:
                    return Decimal(str(boat.length))

                return Decimal("999")

            def find_slots_for_boat(
                boat,
                exclude_slots=None,
            ):

                boat_length = get_boat_length(boat)

                queryset = BerthSlot.objects.filter(
                    status="free",
                    max_length__gte=boat_length,
                )

                if exclude_slots:
                    excluded_pks = [
                        slot.pk
                        if hasattr(slot, "pk")
                        else slot
                        for slot in exclude_slots
                    ]

                    queryset = queryset.exclude(
                        pk__in=excluded_pks
                    )

                return list(queryset)

            used_slot_ids = set()

            # Reservation 1
            slots = find_slots_for_boat(
                boats[0],
                exclude_slots=used_slot_ids,
            )

            if slots:

                slot = slots[0]
                used_slot_ids.add(slot.pk)

                _, created = Reservation.objects.get_or_create(
                    berth_slot=slot,
                    start_time=_dt(1, 8, 0),
                    defaults={
                        "boat": boats[0],
                        "voyage": voyage_objects[0],
                        "end_time": _dt(3, 18, 0),
                        "reservation_date": date.today(),
                        "status": "confirmed",
                    },
                )

                if created:
                    track(Reservation)

            # Reservation 2
            slots = find_slots_for_boat(
                boats[2],
                exclude_slots=used_slot_ids,
            )

            if slots:

                slot = slots[0]
                used_slot_ids.add(slot.pk)

                _, created = Reservation.objects.get_or_create(
                    berth_slot=slot,
                    start_time=_dt(4, 8, 0),
                    defaults={
                        "boat": boats[2],
                        "voyage": voyage_objects[1],
                        "end_time": _dt(6, 18, 0),
                        "reservation_date": date.today(),
                        "status": "confirmed",
                    },
                )

                if created:
                    track(Reservation)

            # Reservation 3
            slots = find_slots_for_boat(
                boats[1],
                exclude_slots=used_slot_ids,
            )

            if slots:

                slot = slots[0]
                used_slot_ids.add(slot.pk)

                _, created = Reservation.objects.get_or_create(
                    berth_slot=slot,
                    start_time=_dt(7, 8, 0),
                    defaults={
                        "boat": boats[1],
                        "voyage": voyage_objects[2],
                        "end_time": _dt(9, 18, 0),
                        "reservation_date": date.today(),
                        "status": "pending",
                    },
                )

                if created:
                    track(Reservation)

            # Reservation 4
            slots = find_slots_for_boat(
                boats[3],
                exclude_slots=used_slot_ids,
            )

            if slots:

                slot = slots[0]
                used_slot_ids.add(slot.pk)

                _, created = Reservation.objects.get_or_create(
                    berth_slot=slot,
                    start_time=_dt(10, 8, 0),
                    defaults={
                        "boat": boats[3],
                        "voyage": voyage_objects[3],
                        "end_time": _dt(12, 18, 0),
                        "reservation_date": date.today(),
                        "status": "pending",
                    },
                )

                if created:
                    track(Reservation)

            # ==========================================================
            # 20. DEMO USERS
            # ==========================================================

            users_data = [
                (
                    "admin",
                    "admin@port.tn",
                    "Admin",
                    "admin123",
                    "Super",
                    "Admin",
                    True,
                ),
                (
                    "employee",
                    "employee@port.tn",
                    "Employé",
                    "employee123",
                    "Standard",
                    "Employee",
                    False,
                ),
                (
                    "finance",
                    "finance@port.tn",
                    "Responsable Financier",
                    "finance123",
                    "Financial",
                    "Officer",
                    False,
                ),
            ]

            for (
                username,
                email,
                role_name,
                password,
                first_name,
                last_name,
                is_superuser,
            ) in users_data:

                role = Role.objects.filter(
                    name=role_name
                ).first()

                user, created = User.objects.get_or_create(
                    username=username,
                    defaults={
                        "email": email,
                        "first_name": first_name,
                        "last_name": last_name,
                        "role": role,
                        "is_superuser": is_superuser,
                        "is_staff": is_superuser,
                        "phone": "+216 71 000 000",
                    },
                )

                if created:

                    user.set_password(password)

                    user.save()

                    track(User)

                else:

                    changed = False

                    if not user.check_password(password):
                        user.set_password(password)
                        changed = True

                    if user.email != email:
                        user.email = email
                        changed = True

                    if user.first_name != first_name:
                        user.first_name = first_name
                        changed = True

                    if user.last_name != last_name:
                        user.last_name = last_name
                        changed = True

                    if role and user.role_id != role.id:
                        user.role = role
                        changed = True

                    if user.is_superuser != is_superuser:
                        user.is_superuser = is_superuser
                        changed = True

                    if user.is_staff != is_superuser:
                        user.is_staff = is_superuser
                        changed = True

                    if changed:
                        user.save()

            # ==========================================================
            # FINISHED
            # ==========================================================

        # ==============================================================
        # SUMMARY
        # ==============================================================

        self.stdout.write("")
        self.stdout.write(
            self.style.SUCCESS("━" * 60)
        )

        self.stdout.write(
            self.style.SUCCESS(
                "             SEED DATA — SUMMARY"
            )
        )

        self.stdout.write(
            self.style.SUCCESS("━" * 60)
        )

        total = 0

        for model_name in sorted(counters):

            count = counters[model_name]

            if count:

                self.stdout.write(
                    f"  {model_name:30s} {count:3d} created"
                )

                total += count

        self.stdout.write(
            self.style.SUCCESS("━" * 60)
        )

        self.stdout.write(
            self.style.SUCCESS(
                f"  {'TOTAL':30s} {total:3d} records"
            )
        )

        self.stdout.write(
            self.style.SUCCESS("━" * 60)
        )

        self.stdout.write("")
        self.stdout.write(
            self.style.SUCCESS("Demo accounts:")
        )

        self.stdout.write(
            "  admin    → admin@port.tn / admin123"
        )

        self.stdout.write(
            "  employee → employee@port.tn / employee123"
        )

        self.stdout.write(
            "  finance  → finance@port.tn / finance123"
        )

        self.stdout.write("")

        self.stdout.write(
            self.style.WARNING(
                "Note: No Invoice model exists yet — "
                "invoices were skipped."
            )
        )