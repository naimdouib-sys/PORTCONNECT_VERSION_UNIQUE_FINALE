"""
Management command Django - Seed complet pour Smart Port Management System.

Basé sur les vraies apps du projet (companies, partners, fleet, clients,
cargo, operations) et sur les colonnes réelles de la base (confirmées via
`python manage.py inspectdb`).

Sécurité : chaque `defaults=` est automatiquement filtré pour ne garder
que les champs qui existent réellement sur le modèle (même logique que
le script existant `seed_demo_data.py` pour `Boat`), donc si ton
`models.py` a évolué depuis l'inspectdb, le script ne plante pas -
il ignore simplement les clés inconnues (regarde le résumé affiché à la
fin pour vérifier que tout a bien été créé).

INSTALLATION
------------
    mkdir apps/core/management/commands  (si pas déjà présent)
    # copier ce fichier vers :
    apps/core/management/commands/seed_full_data.py

EXÉCUTION
---------
    python manage.py seed_full_data
    # ou en Docker :
    docker compose exec backend python manage.py seed_full_data

Le script est idempotent (get_or_create) : relançable sans dupliquer.
"""

from datetime import date, datetime, timedelta

from django.apps import apps
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone


def get_model_safe(app_label, model_name):
    try:
        return apps.get_model(app_label, model_name)
    except LookupError:
        return None


def valid_fields(model):
    return {f.name for f in model._meta.get_fields()}


def safe_defaults(model, data):
    """Ne garde que les clés qui correspondent à un champ réel du modèle."""
    vf = valid_fields(model)
    return {k: v for k, v in data.items() if k in vf}


def now():
    return timezone.now()


class Command(BaseCommand):
    help = "Peuple la base avec des données de démonstration maritimes complètes (Tunisie)."

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE("Démarrage du seed complet..."))
        counts = {}

        # Résolution des modèles ------------------------------------------------
        Company = get_model_safe("companies", "Company")
        Agency = get_model_safe("companies", "Agency")
        Port = get_model_safe("companies", "Port")

        Owner = get_model_safe("partners", "Owner")
        ShippingCompany = get_model_safe("partners", "ShippingCompany")

        Boat = get_model_safe("fleet", "Boat")
        Maintenance = get_model_safe("fleet", "Maintenance")

        Client = get_model_safe("clients", "Client")

        Product = get_model_safe("cargo", "Product")
        Cargo = get_model_safe("cargo", "Cargo")
        CargoProduct = get_model_safe("cargo", "CargoProduct")

        Voyage = get_model_safe("operations", "Voyage")

        # ------------------------------------------------------------------
        # 1. COMPANY (société mère requise par Agency)
        # ------------------------------------------------------------------
        ctn_company = None
        if Company:
            ctn_company, _ = Company.objects.get_or_create(
                name="Compagnie Tunisienne de Navigation (CTN)",
                defaults=safe_defaults(Company, dict(
                    address="Rue de Grèce, 1000 Tunis",
                    phone="+216 71 341 300",
                    email="contact@ctn.com.tn",
                    created_at=now(),
                    updated_at=now(),
                )),
            )
            counts["Company"] = 1

        # ------------------------------------------------------------------
        # 2. PORTS
        # ------------------------------------------------------------------
        ports = {}
        if Port:
            ports_def = [
                ("Port de Tunis (La Goulette)", "Tunisie", 36.8189, 10.3050),
                ("Port de Radès",               "Tunisie", 36.7667, 10.2833),
                ("Port de Sfax",                "Tunisie", 34.7398, 10.7600),
                ("Port de Bizerte",             "Tunisie", 37.2744, 9.8739),
                ("Port de Sousse",              "Tunisie", 35.8256, 10.6411),
                ("Port de Gabès",               "Tunisie", 33.8815, 10.0982),
                ("Port de Gênes",               "Italie",  44.4056, 8.9463),
                ("Port de Marseille",           "France",  43.3026, 5.3691),
                ("Port d'Alexandrie",           "Égypte",  31.2001, 29.9187),
                ("Port de Barcelone",           "Espagne", 41.3517, 2.1526),
                ("Port de Palerme",             "Italie",  38.1268, 13.3611),
            ]
            for name, country, lat, lng in ports_def:
                port, _ = Port.objects.get_or_create(
                    name=name,
                    defaults=safe_defaults(Port, dict(
                        country=country, latitude=lat, longitude=lng,
                        created_at=now(), updated_at=now(),
                    )),
                )
                ports[name] = port
            counts["Ports"] = len(ports)

        # ------------------------------------------------------------------
        # 3. AGENCES
        # ------------------------------------------------------------------
        agencies = {}
        if Agency and ctn_company:
            agencies_def = [
                ("Agence Maritime de Tunis", "Tunis", "5 Avenue Habib Bourguiba, Tunis",
                 "contact@amt-agence.tn", "+216 98 123 456", "+216 71 123 456", "+216 71 123 457", 12, True),
                ("Sfax Shipping Agency", "Sfax", "Route de la Soukra, Sfax",
                 "contact@sfaxshipping.tn", "+216 98 987 654", "+216 74 987 654", "+216 74 987 655", 8, True),
                ("Bizerte Maritime Services", "Bizerte", "Port de Bizerte, Zone Industrielle",
                 "info@bizertemaritime.tn", "+216 98 654 321", "+216 72 654 321", "+216 72 654 322", 5, True),
                ("Sousse Port Agency", "Sousse", "Quai Nord, Port de Sousse",
                 "contact@sousseportagency.tn", "+216 98 445 566", "+216 73 445 566", "", 6, False),
                ("Gabès Maritime Consignation", "Gabès", "Zone Portuaire de Gabès",
                 "contact@gabesconsig.tn", "+216 98 332 211", "+216 75 332 211", "+216 75 332 212", 4, True),
            ]
            for name, city, address, email, mobile, fixe, fax, emp, active in agencies_def:
                agency, _ = Agency.objects.get_or_create(
                    name=name,
                    defaults=safe_defaults(Agency, dict(
                        city=city, address=address, email=email,
                        phone_mobile=mobile, phone_fixe=fixe, fax=fax,
                        employee_count=emp, is_active=active,
                        created_at=now(), updated_at=now(),
                        company=ctn_company,
                    )),
                )
                agencies[name] = agency
            counts["Agences"] = len(agencies)

        # ------------------------------------------------------------------
        # 4. PROPRIÉTAIRES (owners)
        # ------------------------------------------------------------------
        owners = {}
        if Owner:
            owners_def = [
                ("Hamdi Maritime Holding", "+216 71 234 567", "contact@hamdimaritime.tn",
                 "12 Rue de la Marine, Tunis", "Tunisie", "TN-REG-00123", "TN-TAX-11223"),
                ("Ben Salah Shipping SARL", "+216 74 556 890", "info@bensalahshipping.tn",
                 "Zone Portuaire, Sfax", "Tunisie", "TN-REG-00456", "TN-TAX-44556"),
                ("Cartagena Ship Invest", "+34 91 234 5678", "admin@cartagenashipinvest.es",
                 "Calle del Puerto 8, Cartagena", "Espagne", "ES-B98765432", "ES-TAX-98765"),
                ("Nautilus Capital Group", "+356 21 445 678", "ops@nautiluscapital.mt",
                 "Harbour Road 22, Valletta", "Malte", "MT-C55214", "MT-TAX-55214"),
            ]
            for name, phone, email, address, country, reg, tax in owners_def:
                owner, _ = Owner.objects.get_or_create(
                    name=name,
                    defaults=safe_defaults(Owner, dict(
                        phone=phone, email=email, address=address, country=country,
                        notes="", registration_number=reg, tax_id=tax, website="",
                        created_at=now(), updated_at=now(),
                    )),
                )
                owners[name] = owner
            counts["Propriétaires"] = len(owners)

        # ------------------------------------------------------------------
        # 5. COMPAGNIES MARITIMES
        # ------------------------------------------------------------------
        shipping_companies = {}
        if ShippingCompany:
            sc_def = [
                ("CTN - Compagnie Tunisienne de Navigation", "Tunisie",
                 "M. Karim Sassi", "contact@ctn.com.tn", "1234567", "West of England P&I", ctn_company),
                ("Med Sea Lines", "Tunisie",
                 "Mme Salma Trabelsi", "ops@medsealines.tn", "2345678", "Gard P&I", None),
                ("Trans Africa Maritime Co.", "Malte",
                 "Mr. John Zammit", "info@transafricamaritime.mt", "3456789", "Skuld P&I", None),
            ]
            for name, country, contact, email, imo_num, pi_club, company in sc_def:
                sc, _ = ShippingCompany.objects.get_or_create(
                    name=name,
                    defaults=safe_defaults(ShippingCompany, dict(
                        country=country, contact=contact, company=company,
                        address="Siège social, " + country, doc_holder=contact,
                        email=email, imo_company_number=imo_num, pi_club=pi_club,
                        website="", created_at=now(), updated_at=now(),
                    )),
                )
                shipping_companies[name] = sc
            counts["Compagnies Maritimes"] = len(shipping_companies)

        # ------------------------------------------------------------------
        # 6. NAVIRES (flotte)
        # ------------------------------------------------------------------
        boats = {}
        if Boat:
            boats_def = [
                dict(imo="9876543", mmsi="672123456", name="MV Carthage",
                     vessel_type="Porte-conteneurs", flag="Tunisie", flag_code="TN",
                     call_sign="TS1234", registration_number="TUN-001",
                     port_of_registration="Tunis", status="Actif",
                     loa=180.0, beam=28.0, summer_draft=9.5, grt=25000, nrt=13000, dwt=32000,
                     capacity=2200, engine="MAN B&W 6S60MC", speed_knots=22.0, number_of_holds=6,
                     equipment="Grues de bord, système GPS/AIS", year_built=2012,
                     passenger_capacity=12, crew_capacity=22, animals_onboard_allowed=False,
                     max_summer_draft=10.0, volume=45000,
                     owner=owners.get("Hamdi Maritime Holding"),
                     shipping_company=shipping_companies.get("CTN - Compagnie Tunisienne de Navigation")),
                dict(imo="9876544", mmsi="672123457", name="MV Tanit",
                     vessel_type="Vraquier", flag="Tunisie", flag_code="TN",
                     call_sign="TS1235", registration_number="TUN-002",
                     port_of_registration="Sfax", status="En Transit",
                     loa=160.0, beam=25.0, summer_draft=8.8, grt=18000, nrt=9500, dwt=24000,
                     capacity=1500, engine="Wärtsilä 6RT-flex58T", speed_knots=19.5, number_of_holds=4,
                     equipment="Grues, système de ballast automatisé", year_built=2009,
                     passenger_capacity=8, crew_capacity=18, animals_onboard_allowed=False,
                     max_summer_draft=9.2, volume=32000,
                     owner=owners.get("Ben Salah Shipping SARL"),
                     shipping_company=shipping_companies.get("Med Sea Lines")),
                dict(imo="9876545", mmsi="215123458", name="MV Jugurtha",
                     vessel_type="Porte-conteneurs", flag="Malte", flag_code="MT",
                     call_sign="9HAB12", registration_number="MLT-011",
                     port_of_registration="Valletta", status="En Transit",
                     loa=195.0, beam=30.0, summer_draft=10.2, grt=28000, nrt=15000, dwt=36000,
                     capacity=2600, engine="MAN B&W 7S70MC", speed_knots=23.0, number_of_holds=7,
                     equipment="Grues automatisées, radar double bande", year_built=2015,
                     passenger_capacity=14, crew_capacity=24, animals_onboard_allowed=False,
                     max_summer_draft=10.8, volume=52000,
                     owner=owners.get("Nautilus Capital Group"),
                     shipping_company=shipping_companies.get("Trans Africa Maritime Co.")),
                dict(imo="9876546", mmsi="672123459", name="MV Hannibal",
                     vessel_type="Ro-Ro", flag="Tunisie", flag_code="TN",
                     call_sign="TS1236", registration_number="TUN-003",
                     port_of_registration="Bizerte", status="En Maintenance",
                     loa=150.0, beam=24.0, summer_draft=7.5, grt=15000, nrt=8000, dwt=18000,
                     capacity=1100, engine="Caterpillar 3616", speed_knots=18.0, number_of_holds=2,
                     equipment="Rampe Ro-Ro, système anti-incendie", year_built=2005,
                     passenger_capacity=100, crew_capacity=20, animals_onboard_allowed=True,
                     max_summer_draft=8.0, volume=21000,
                     owner=owners.get("Hamdi Maritime Holding"),
                     shipping_company=shipping_companies.get("CTN - Compagnie Tunisienne de Navigation")),
            ]
            for data in boats_def:
                imo = data.pop("imo")
                boat, _ = Boat.objects.get_or_create(
                    imo=imo,
                    defaults=safe_defaults(Boat, dict(created_at=now(), updated_at=now(), **data)),
                )
                boats[data["name"]] = boat
            counts["Navires"] = len(boats)

        # ------------------------------------------------------------------
        # 7. MAINTENANCES
        # ------------------------------------------------------------------
        if Maintenance and boats:
            maint_def = [
                ("MV Hannibal", "Révision moteur principal et remplacement des injecteurs",
                 date(2026, 8, 10), date(2026, 8, 30), 45000, "En cours"),
                ("MV Carthage", "Inspection de coque annuelle (classification)",
                 date(2026, 9, 5), None, 12000, "Planifiée"),
                ("MV Tanit", "Remplacement du système de ballast",
                 date(2026, 7, 1), date(2026, 7, 15), 28000, "Terminée"),
                ("MV Jugurtha", "Maintenance préventive du système de navigation",
                 date(2026, 9, 15), None, 8000, "Planifiée"),
            ]
            m_count = 0
            for boat_name, description, start, end, cost, status in maint_def:
                if boat_name not in boats:
                    continue
                _, created = Maintenance.objects.get_or_create(
                    boat=boats[boat_name],
                    description=description,
                    start_date=start,
                    defaults=safe_defaults(Maintenance, dict(
                        end_date=end, cost=cost, status=status,
                        created_at=now(), updated_at=now(),
                    )),
                )
                m_count += 1
            counts["Maintenances"] = m_count

        # ------------------------------------------------------------------
        # 8. CLIENTS
        # ------------------------------------------------------------------
        clients = {}
        if Client:
            clients_def = [
                ("Société Tunisienne d'Électricité (STEG)", "+216 71 341 000", "+216 71 341 001",
                 "achats@steg.com.tn", "Rue Kamel Ataturk, Tunis", "entreprise"),
                ("Poulina Group Holding", "+216 71 967 100", "+216 71 967 101",
                 "logistique@poulina.com.tn", "Rue Lac Léman, Les Berges du Lac, Tunis", "entreprise"),
                ("Délice Danone", "+216 71 234 900", "+216 71 234 901",
                 "supply@delice.tn", "Zone Industrielle Bir El Kassaa, Ben Arous", "entreprise"),
                ("AgriTech Startup Tunisie", "+216 20 111 222", "",
                 "contact@agritech.tn", "Technopole El Ghazala, Ariana", "startup"),
                ("BlueWave Import-Export", "+216 22 333 444", "",
                 "info@bluewave.tn", "Rue de Marseille, Sfax", "startup"),
                ("Ahmed Ben Youssef", "+216 98 765 432", "",
                 "ahmed.by@gmail.com", "Rue Ibn Khaldoun, Sousse", "particulier"),
            ]
            for name, phone, phone_fixe, email, address, ctype in clients_def:
                client, _ = Client.objects.get_or_create(
                    name=name,
                    defaults=safe_defaults(Client, dict(
                        phone=phone, phone_fixe=phone_fixe, email=email,
                        address=address, type=ctype,
                        created_at=now(), updated_at=now(),
                    )),
                )
                clients[name] = client
            counts["Clients"] = len(clients)

        # ------------------------------------------------------------------
        # 9. PRODUITS
        # ------------------------------------------------------------------
        products = {}
        if Product:
            products_def = [
                ("Conteneur 20 pieds standard", "Conteneur métallique standard 20 pieds pour marchandises générales", 2200, 40, "Contenant", "unité"),
                ("Conteneur 40 pieds réfrigéré", "Conteneur frigorifique pour produits périssables", 4000, 15, "Contenant", "unité"),
                ("Sac de ciment", "Sac de ciment Portland 50kg", 50, 5000, "Matériau de construction", "kg"),
                ("Palette d'huile d'olive", "Palette de bidons d'huile d'olive conditionnés pour export", 800, 300, "Agroalimentaire", "palette"),
                ("Bobine de câble électrique", "Bobine de câble en cuivre pour installations électriques", 1200, 60, "Matériel industriel", "unité"),
                ("Sac de phosphate", "Phosphate brut destiné à l'export via le port de Gabès", 40, 8000, "Minerai", "kg"),
            ]
            for name, description, weight, qty, ptype, unit in products_def:
                product, _ = Product.objects.get_or_create(
                    name=name,
                    defaults=safe_defaults(Product, dict(
                        description=description, weight=weight, quantity=qty,
                        type=ptype, unit=unit,
                        created_at=now(), updated_at=now(),
                    )),
                )
                products[name] = product
            counts["Produits"] = len(products)

        # ------------------------------------------------------------------
        # 10. VOYAGES
        # ------------------------------------------------------------------
        voyages = {}
        if Voyage and boats:
            voyages_def = [
                dict(voyage_number="VOY-2026-101", boat="MV Carthage", agency="Agence Maritime de Tunis",
                     origin_port="Port de Tunis (La Goulette)", destination_port="Port de Gênes",
                     last_port_of_call="Port de Tunis (La Goulette)", next_port_of_call="Port de Gênes",
                     eta=datetime(2026, 8, 24, 8, 0), etd=datetime(2026, 8, 20, 18, 0),
                     departure_date=date(2026, 8, 20), arrival_date=date(2026, 8, 24),
                     purpose="Commercial", status="en_cours", crew_count=22, passenger_count=0,
                     cargo_summary="Huile d'olive, marchandises générales", remarks=""),
                dict(voyage_number="VOY-2026-102", boat="MV Tanit", agency="Sfax Shipping Agency",
                     origin_port="Port de Sfax", destination_port="Port de Marseille",
                     last_port_of_call="Port de Sfax", next_port_of_call="Port de Marseille",
                     eta=datetime(2026, 8, 27, 9, 0), etd=datetime(2026, 8, 22, 12, 0),
                     departure_date=date(2026, 8, 22), arrival_date=date(2026, 8, 27),
                     purpose="Commercial", status="en_cours", crew_count=18, passenger_count=0,
                     cargo_summary="Matériel industriel", remarks=""),
                dict(voyage_number="VOY-2026-103", boat="MV Jugurtha", agency="Gabès Maritime Consignation",
                     origin_port="Port de Gabès", destination_port="Port d'Alexandrie",
                     last_port_of_call="Port de Gabès", next_port_of_call="Port d'Alexandrie",
                     eta=datetime(2026, 8, 29, 10, 0), etd=datetime(2026, 8, 25, 14, 0),
                     departure_date=date(2026, 8, 25), arrival_date=date(2026, 8, 29),
                     purpose="Commercial", status="a_venir", crew_count=24, passenger_count=0,
                     cargo_summary="Phosphate brut", remarks=""),
                dict(voyage_number="VOY-2026-104", boat="MV Hannibal", agency="Bizerte Maritime Services",
                     origin_port="Port de Bizerte", destination_port="Port de Barcelone",
                     last_port_of_call="Port de Bizerte", next_port_of_call="Port de Barcelone",
                     eta=datetime(2026, 8, 3, 7, 0), etd=datetime(2026, 7, 30, 16, 0),
                     departure_date=date(2026, 7, 30), arrival_date=date(2026, 8, 3),
                     purpose="Commercial", status="termine", crew_count=20, passenger_count=40,
                     cargo_summary="Véhicules et remorques", remarks="Voyage terminé sans incident"),
                dict(voyage_number="VOY-2026-105", boat="MV Carthage", agency="Agence Maritime de Tunis",
                     origin_port="Port de Tunis (La Goulette)", destination_port="Port de Palerme",
                     last_port_of_call="Port de Tunis (La Goulette)", next_port_of_call="Port de Palerme",
                     eta=datetime(2026, 9, 5, 9, 0), etd=datetime(2026, 9, 2, 15, 0),
                     departure_date=date(2026, 9, 2), arrival_date=date(2026, 9, 5),
                     purpose="Commercial", status="a_venir", crew_count=22, passenger_count=0,
                     cargo_summary="Marchandises générales", remarks=""),
            ]
            for data in voyages_def:
                voyage_number = data.pop("voyage_number")
                boat_name = data.pop("boat")
                agency_name = data.pop("agency", None)
                origin_name = data.pop("origin_port", None)
                dest_name = data.pop("destination_port", None)
                if boat_name not in boats:
                    continue
                payload = dict(data)
                payload["boat"] = boats[boat_name]
                if agency_name and agency_name in agencies:
                    payload["agency"] = agencies[agency_name]
                if origin_name and origin_name in ports:
                    payload["origin_port"] = ports[origin_name]
                if dest_name and dest_name in ports:
                    payload["destination_port"] = ports[dest_name]
                payload["created_at"] = now()
                payload["updated_at"] = now()

                voyage, _ = Voyage.objects.get_or_create(
                    voyage_number=voyage_number,
                    defaults=safe_defaults(Voyage, payload),
                )
                voyages[voyage_number] = voyage
            counts["Voyages"] = len(voyages)

        # ------------------------------------------------------------------
        # 11. CARGAISONS + liaison PRODUITS
        # ------------------------------------------------------------------
        if Cargo and products:
            cargos_def = [
                dict(reference="CGN-2026-001", boat="MV Carthage", category="Agroalimentaire",
                     total_weight=240000, weight_unit="kg", volume=320, is_dangerous=False,
                     temperature="Ambiant", owner_company="Poulina Group Holding", priority="normale",
                     status="en_transit", departure_date=date(2026, 8, 20), arrival_date=date(2026, 8, 24),
                     special_instructions="Palettes d'huile d'olive pour export vers l'Italie",
                     voyage="VOY-2026-101", products=[("Palette d'huile d'olive", 300)]),
                dict(reference="CGN-2026-002", boat="MV Tanit", category="Matériel industriel",
                     total_weight=72000, weight_unit="kg", volume=90, is_dangerous=False,
                     temperature="Sec", owner_company="Société Tunisienne d'Électricité (STEG)", priority="haute",
                     status="au_port", departure_date=date(2026, 8, 22), arrival_date=None,
                     special_instructions="Bobines de câble électrique pour la STEG",
                     voyage="VOY-2026-102", products=[("Bobine de câble électrique", 60)]),
                dict(reference="CGN-2026-003", boat="MV Jugurtha", category="Minerai",
                     total_weight=320000, weight_unit="kg", volume=200, is_dangerous=False,
                     temperature="Sec", owner_company="AgriTech Startup Tunisie", priority="urgente",
                     status="en_transit", departure_date=date(2026, 8, 25), arrival_date=None,
                     special_instructions="Phosphate brut destiné à l'export",
                     voyage="VOY-2026-103", products=[("Sac de phosphate", 8000)]),
                dict(reference="CGN-2026-004", boat="MV Carthage", category="Agroalimentaire",
                     total_weight=45000, weight_unit="kg", volume=60, is_dangerous=False,
                     temperature="Réfrigéré", owner_company="Délice Danone", priority="haute",
                     status="livree", departure_date=date(2026, 7, 30), arrival_date=date(2026, 8, 3),
                     special_instructions="Produits laitiers Délice Danone",
                     voyage=None, products=[("Conteneur 40 pieds réfrigéré", 10)]),
                dict(reference="CGN-2026-005", boat="MV Tanit", category="Matériaux",
                     total_weight=250000, weight_unit="kg", volume=150, is_dangerous=False,
                     temperature="Sec", owner_company="BlueWave Import-Export", priority="normale",
                     status="au_port", departure_date=None, arrival_date=None,
                     special_instructions="Sacs de ciment pour chantier Sfax",
                     voyage=None, products=[("Sac de ciment", 5000)]),
            ]
            c_count = 0
            for data in cargos_def:
                products_link = data.pop("products")
                voyage_key = data.pop("voyage")
                reference = data.pop("reference")
                payload = dict(data)
                payload["voyage"] = voyages.get(voyage_key) if voyage_key else None
                payload["created_at"] = now()
                payload["updated_at"] = now()

                cargo, _ = Cargo.objects.get_or_create(
                    reference=reference,
                    defaults=safe_defaults(Cargo, payload),
                )
                c_count += 1
                if CargoProduct:
                    for product_name, qty in products_link:
                        if product_name in products:
                            CargoProduct.objects.get_or_create(
                                cargo=cargo,
                                product=products[product_name],
                                defaults=safe_defaults(CargoProduct, dict(
                                    quantity=qty, created_at=now(), updated_at=now(),
                                )),
                            )
            counts["Cargaisons"] = c_count

        # ------------------------------------------------------------------
        # Résumé
        # ------------------------------------------------------------------
        self.stdout.write(self.style.SUCCESS("\n========================================"))
        self.stdout.write(self.style.SUCCESS(" SEED TERMINÉ AVEC SUCCÈS "))
        self.stdout.write(self.style.SUCCESS("========================================"))
        for key, count in counts.items():
            self.stdout.write(f" - {key}: {count} enregistrement(s)")
