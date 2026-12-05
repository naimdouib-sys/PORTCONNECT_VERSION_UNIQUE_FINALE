"""Données exclusivement fictives pour les tests locaux du PFA.

Aucun nom de société réel, aucun e-mail réel, aucune donnée AIS réelle.
Le préfixe PMQA distingue chaque enregistrement des données métier.
"""

USERS = [
    dict(username='qa_admin', first_name='Amira', last_name='Ben Salem', role='Administrateur Système', agency='PMQA - Agence Tunis', phone='00000001'),
    dict(username='qa_flotte', first_name='Sami', last_name='Trabelsi', role='Responsable Flotte', agency='PMQA - Agence Bizerte', phone='00000002'),
    dict(username='qa_operations', first_name='Nour', last_name='Mansouri', role='Coordinateur Opérations', agency='PMQA - Agence Sfax', phone='00000003'),
    dict(username='qa_tracking', first_name='Leila', last_name='Jebali', role='Responsable Tracking', agency='PMQA - Agence Tunis', phone='00000004'),
    dict(username='qa_cargo', first_name='Youssef', last_name='Hammami', role='Gestionnaire Cargaisons', agency='PMQA - Agence Sfax', phone='00000005'),
    dict(username='qa_clients', first_name='Ines', last_name='Gharbi', role='Gestionnaire Clients', agency='PMQA - Agence Bizerte', phone='00000006'),
    dict(username='qa_finance', first_name='Mahdi', last_name='Kacem', role='Responsable Financier', agency='PMQA - Agence Tunis', phone='00000007'),
]

AGENCIES = [
    dict(name='PMQA - Agence Tunis', city='Tunis', address='Adresse fictive, Tunis', email='agence.tunis@pmqa.example.test', phone_mobile='00000011', employee_count=8),
    dict(name='PMQA - Agence Sfax', city='Sfax', address='Adresse fictive, Sfax', email='agence.sfax@pmqa.example.test', phone_mobile='00000012', employee_count=6),
    dict(name='PMQA - Agence Bizerte', city='Bizerte', address='Adresse fictive, Bizerte', email='agence.bizerte@pmqa.example.test', phone_mobile='00000013', employee_count=4),
]
OWNERS = [
    dict(name='PMQA - Propriétaire Carthage', country='Tunisie', phone='00000021', email='owner.carthage@pmqa.example.test', address='Adresse fictive, Tunis'),
    dict(name='PMQA - Propriétaire Sahel', country='Tunisie', phone='00000022', email='owner.sahel@pmqa.example.test', address='Adresse fictive, Sousse'),
    dict(name='PMQA - Propriétaire Méditerranée', country='Italie', phone='00000023', email='owner.med@pmqa.example.test', address='Adresse fictive, Gênes'),
]
SHIPPING_COMPANIES = [
    dict(name='PMQA - Maritime Express', country='Tunisie', email='maritime.express@pmqa.example.test', contact='00000031', address='Adresse fictive, Tunis'),
    dict(name='PMQA - Sfax Navigation', country='Tunisie', email='sfax.navigation@pmqa.example.test', contact='00000032', address='Adresse fictive, Sfax'),
    dict(name='PMQA - Euro Med Lines', country='Espagne', email='euromed@pmqa.example.test', contact='00000033', address='Adresse fictive, Barcelone'),
]
CLIENTS = [
    dict(name='PMQA - Import Export Carthage', type='entreprise', phone='00000041', email='carthage@pmqa.example.test', address='Adresse fictive, Tunis'),
    dict(name='PMQA - Logistique Sfax', type='entreprise', phone='00000042', email='logistique.sfax@pmqa.example.test', address='Adresse fictive, Sfax'),
    dict(name='PMQA - Sahel Distribution', type='entreprise', phone='00000043', email='sahel@pmqa.example.test', address='Adresse fictive, Sousse'),
    dict(name='PMQA - Transport Tech', type='startup', phone='00000044', email='tech@pmqa.example.test', address='Adresse fictive, Bizerte'),
    dict(name='PMQA - Méditerranée Trading', type='entreprise', phone='00000045', email='trading@pmqa.example.test', address='Adresse fictive, Tunis'),
    dict(name='PMQA - Port Solutions', type='startup', phone='00000046', email='solutions@pmqa.example.test', address='Adresse fictive, Sfax'),
]
# Relation navire -> propriétaire et compagnie; tous les IMO commencent par PMQA.
BOATS = [
    dict(imo='PMQA-00001', name='PMQA DEMO Carthage', vessel_type='Cargo', flag='Tunisie', loa=120.0, beam=18.0, year_built=2015, owner=0, shipping_company=0, capacity=1500),
    dict(imo='PMQA-00002', name='PMQA DEMO Sahel', vessel_type='Container', flag='Tunisie', loa=155.0, beam=23.0, year_built=2018, owner=1, shipping_company=1, capacity=2200),
    dict(imo='PMQA-00003', name='PMQA DEMO Méditerranée', vessel_type='Cargo', flag='Italie', loa=175.0, beam=25.0, year_built=2012, owner=2, shipping_company=2, capacity=3200),
]
PRODUCTS = [
    dict(name='PMQA - Produits agroalimentaires', type='Général', unit='kg', quantity=100, weight='800.00'),
    dict(name='PMQA - Pièces mécaniques', type='Industriel', unit='kg', quantity=45, weight='1400.00'),
    dict(name='PMQA - Matériaux de construction', type='Général', unit='kg', quantity=60, weight='3000.00'),
]
