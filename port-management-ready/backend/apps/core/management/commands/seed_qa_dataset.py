"""Create an EXPLICIT, local-only, idempotent QA dataset.

Usage: python manage.py seed_qa_dataset --credentials-file /tmp/qa.csv
Re-running preserves existing contacts, relations, roles, custom permissions and
passwords. --reset-qa-passwords ONLY touches accounts with QA usernames AND
QA example.test emails; it never touches the real admin account.
"""
import csv
import os
import secrets
from datetime import timedelta
from decimal import Decimal
from pathlib import Path

from django.contrib.auth import get_user_model, password_validation
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from apps.accounts.models import Role
from apps.companies.models import Company, Agency, Port
from apps.partners.models import Owner, ShippingCompany
from apps.clients.models import Client
from apps.fleet.models import Boat
from apps.cargo.models import Product, Cargo, CargoProduct, Container
from apps.operations.models import Dock, BerthSlot, Voyage, Arrival
from apps.finance.models import Invoice, Payment
from apps.core.qa_fixtures import USERS, AGENCIES, OWNERS, SHIPPING_COMPANIES, CLIENTS, BOATS, PRODUCTS


class Command(BaseCommand):
    help = 'Crée un jeu de données PMQA fictif et 7 comptes test, SANS changer les utilisateurs/permissions existants.'

    def add_arguments(self, parser):
        parser.add_argument('--credentials-file', required=True,
                            help='Fichier local privé sur le conteneur; récupéré par le script PowerShell.')
        parser.add_argument('--reset-qa-passwords', action='store_true',
                            help='Réinitialise EXPLICITEMENT les mots de passe des seuls comptes PMQA existants.')

    @transaction.atomic
    def handle(self, *args, **options):
        path = Path(options['credentials_file']).resolve()
        if not str(path).startswith('/tmp/') or path.suffix.lower() != '.csv':
            raise CommandError('Pour la sécurité, --credentials-file doit être un .csv sous /tmp/.')
        # User's Admin UI owns role assignments. Never invoke a seed which could
        # overwrite even intentionally empty permission sets. setup-db creates roles.
        required_roles = {item['role'] for item in USERS}
        missing = sorted(required_roles - set(Role.objects.filter(name__in=required_roles).values_list('name', flat=True)))
        if missing:
            raise CommandError(
                'Rôles standards absents. Exécutez setup-db.ps1 avant le QA : ' + ', '.join(missing)
            )
        # Company.current is a singleton based on the first row. Keep it isolated
        # from the demo dataset so the real company's settings never become QA.
        if not Company.objects.exists():
            Company.objects.create(name='', address='', phone='')
        company, _ = Company.objects.get_or_create(
            name='PMQA - Société de démonstration',
            defaults={'address': 'Adresse fictive, Tunis', 'email': 'societe@pmqa.example.test'},
        )
        agencies = {}
        for item in AGENCIES:
            name = item['name']
            agency, _ = Agency.objects.get_or_create(company=company, name=name, defaults=item)
            agencies[name] = agency
        owners = [Owner.objects.get_or_create(name=r['name'], defaults=r)[0] for r in OWNERS]
        shipping = [ShippingCompany.objects.get_or_create(name=r['name'], defaults={**r,'company':company})[0]
                    for r in SHIPPING_COMPANIES]
        clients = [Client.objects.get_or_create(name=r['name'], defaults=r)[0] for r in CLIENTS]
        ports = list(Port.objects.filter(country='Tunisie').order_by('name', 'pk')[:5])
        if not ports:
            ports = [Port.objects.create(name='PMQA - Port fictif de test', country='Tunisie')]
        for agency, port in zip(agencies.values(), ports):
            agency.ports.add(port)  # never remove any existing link
        boats = []
        for item in BOATS:
            defaults = {key: value for key, value in item.items() if key not in ('imo', 'owner', 'shipping_company')}
            defaults['owner'] = owners[item['owner']]
            defaults['shipping_company'] = shipping[item['shipping_company']]
            boats.append(Boat.objects.get_or_create(imo=item['imo'], defaults=defaults)[0])
        products = [Product.objects.get_or_create(name=p['name'], defaults=p)[0] for p in PRODUCTS]
        docks = []
        for idx, port in enumerate(ports[:3], 1):
            dock, _ = Dock.objects.get_or_create(port=port, number=f'PMQA-Q{idx}',
                                                 defaults={'capacity': 3000, 'status': 'available'})
            BerthSlot.objects.get_or_create(dock=dock, label=f'PMQA-P{idx}',
                defaults={'order': 1, 'max_length': 240, 'max_width': 38, 'max_draft': 14, 'status': 'free'})
            docks.append(dock)
        voyages = []
        now = timezone.now()
        agencies_list = list(agencies.values())
        for idx, boat in enumerate(boats):
            voyage, _ = Voyage.objects.get_or_create(voyage_number=f'PMQA-VOY-{idx+1:03d}', defaults={
                'boat': boat, 'agency': agencies_list[idx % len(agencies_list)],
                'origin_port': ports[idx % len(ports)], 'destination_port': ports[(idx+1) % len(ports)],
                'eta': now + timedelta(days=idx+2), 'etd': now + timedelta(days=idx+4),
                'purpose': 'commercial', 'status': 'planned', 'crew_count': 14 + idx,
                'remarks': 'Donnée fictive PMQA pour les tests.'})
            voyages.append(voyage)
            Arrival.objects.get_or_create(voyage=voyage, port=voyage.destination_port,
                defaults={'dock': docks[idx % len(docks)], 'eta': voyage.eta,
                          'arrival_date': voyage.eta.date(), 'status': 'planned'})
        cargos = []
        for idx, voyage in enumerate(voyages):
            cargo, _ = Cargo.objects.get_or_create(reference=f'PMQA-CARGO-{idx+1:03d}', defaults={
                'voyage': voyage, 'boat': voyage.boat.name, 'category': 'General',
                'total_weight': Decimal('2500.00') + Decimal(idx*400), 'weight_unit': 'kg',
                'volume': Decimal('48.00'), 'status': 'pending', 'owner_company': clients[idx].name,
            })
            cargos.append(cargo)
            CargoProduct.objects.get_or_create(cargo=cargo, product=products[idx % len(products)],
                                                defaults={'quantity': 12+idx})
            Container.objects.get_or_create(container_number=f'PMQA-CONT-{idx+1:03d}', defaults={
                'cargo': cargo, 'boat': voyage.boat, 'size': '20', 'type': 'Dry',
                'status': 'loaded', 'handling_status': 'at_berth', 'weight': Decimal('2000.00')})
        inv, created = Invoice.objects.get_or_create(number='PMQA-FAC-001', defaults={
            'cargo': cargos[0], 'client': clients[0], 'distance_km': 160,
            'rate_per_km_per_ton': Decimal('0.500'), 'amount': Decimal('0'), 'status': 'draft'})
        if created:
            inv.status = 'validated'
            inv.validated_at = now
            inv.save(update_fields=['status', 'validated_at'])
        if inv.status == 'validated':
            Payment.objects.get_or_create(invoice=inv, method='bank_transfer',
                payment_date=timezone.localdate(), amount=Decimal('40.00'), status='completed')
        Invoice.objects.get_or_create(number='PMQA-FAC-002', defaults={
            'cargo': cargos[1], 'client': clients[1], 'distance_km': 230,
            'rate_per_km_per_ton': Decimal('0.500'), 'amount': Decimal('0'), 'status': 'draft'})
        User = get_user_model()
        credentials = []
        created_accounts = 0
        for item in USERS:
            email = f"{item['username']}@pmqa.example.test"
            user = User.objects.filter(username=item['username']).first()
            already_qa = user and user.email.lower() == email.lower() and user.is_superuser is False
            if user and not already_qa:
                credentials.append({**item, 'email':email,'password':'','statut':'CONFLIT: compte existant non modifié'})
                continue
            should_reset = bool(user and options['reset_qa_passwords'])
            if not user:
                role = Role.objects.get(name=item['role'])
                user = User(username=item['username'], first_name=item['first_name'],
                            last_name=item['last_name'], email=email, phone=item['phone'],
                            role=role, agency=agencies[item['agency']], is_active=True,
                            is_superuser=False, is_staff=False)
            if not user.pk or should_reset:
                raw_password = secrets.token_urlsafe(20)
                password_validation.validate_password(raw_password, user)
                user.set_password(raw_password)
                user.save()
                created_accounts += int(not should_reset)
                state = 'NOUVEAU' if not should_reset else 'MOT_DE_PASSE_REGENERE'
            else:
                raw_password = ''
                state = 'EXISTANT - mot de passe conservé'
            credentials.append({**item, 'email':email, 'password':raw_password, 'statut':state})
        path.parent.mkdir(parents=True, exist_ok=True)
        fieldnames = ['username', 'first_name', 'last_name', 'role', 'agency', 'phone', 'email', 'password', 'statut']
        fd = os.open(str(path), os.O_WRONLY|os.O_CREAT|os.O_TRUNC, 0o600)
        with os.fdopen(fd, 'w', newline='', encoding='utf-8-sig') as file:
            writer = csv.DictWriter(file, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(credentials)
        self.stdout.write(self.style.SUCCESS(
            f'PMQA: {created_accounts} nouveaux comptes; {len(agencies)} agences; '
            f'{len(owners)} propriétaires; {len(shipping)} compagnies maritimes; '
            f'{len(clients)} clients; {len(boats)} navires; {len(voyages)} voyages; '
            f'{len(cargos)} cargaisons; 2 factures.'))
        self.stdout.write('Tous les enregistrements PMQA sont fictifs. Aucun mot de passe affiché dans les logs.')
        self.stdout.write(f'Fichier privé généré dans le conteneur : {path}.')
