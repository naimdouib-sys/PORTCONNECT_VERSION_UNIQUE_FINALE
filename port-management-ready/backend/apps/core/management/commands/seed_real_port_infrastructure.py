# -*- coding: utf-8 -*-
"""
Peuple l'infrastructure (Quais + Créneaux de stationnement) des ports
avec des caractéristiques RÉELLES documentées (OMMP pour les ports
tunisiens, autorités portuaires pour les ports méditerranéens).

⚠️ Note de fiabilité : les nombres de postes et tirants d'eau viennent de
sources officielles/professionnelles (ommp.nat.tn, sites des autorités
portuaires, logshipping.net, worldportsource.com...). Les CAPACITÉS en
tonnes/TEU sont en revanche des ESTIMATIONS plausibles (rarement publiées
publiquement de façon détaillée par poste) - à ne pas citer comme donnée
officielle. Les largeurs de poste (max_width) sont aussi estimées, car
peu de sources publient cette dimension par poste individuel.

Le script identifie chaque port par un jeu de mots-clés dans son nom
(insensible à la casse et aux accents), donc il fonctionne même si tu as
nommé tes ports différemment ("Port de Radès", "Radès", "Rades Tunisia"…
seront tous reconnus).

INSTALLATION
------------
    Copier dans : apps/core/management/commands/seed_real_port_infrastructure.py

EXÉCUTION
---------
    docker compose exec backend python manage.py seed_real_port_infrastructure

Idempotent (get_or_create) : relançable sans dupliquer.
"""

import unicodedata

from django.apps import apps
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone


def now():
    return timezone.now()


def get_model_safe(app_label, model_name):
    try:
        return apps.get_model(app_label, model_name)
    except LookupError:
        return None


def valid_fields(model):
    return {f.name for f in model._meta.get_fields()}


def safe_defaults(model, data):
    vf = valid_fields(model)
    return {k: v for k, v in data.items() if k in vf}


def normalize(text):
    """minuscule + suppression des accents, pour un matching robuste."""
    text = text or ""
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return text.lower()


STATUS_CYCLE = ["free", "occupied", "reserved", "free", "maintenance", "free"]


def slot(label, order, length, width, draft, status_idx):
    return dict(
        label=label,
        order=order,
        max_length=length,
        max_width=width,
        max_draft=draft,
        status=STATUS_CYCLE[status_idx % len(STATUS_CYCLE)],
    )


# ---------------------------------------------------------------------
# Données réelles par port (mots-clés de reconnaissance -> infrastructure)
# ---------------------------------------------------------------------
PORT_INFRASTRUCTURE = {
    # ---------------- TUNISIE (source : OMMP, ommp.nat.tn) ----------------
    "rades": [
        dict(number="Postes 1 & 6", capacity=25000, status="available", slots=[
            slot("Poste 1", 1, 175, 30, 8.8, 0),
            slot("Poste 6", 2, 175, 30, 8.8, 1),
        ]),
        dict(number="Postes 2-5 RoRo", capacity=15000, status="available", slots=[
            slot("Poste 2", 1, 150, 25, 8.8, 0),
            slot("Poste 3", 2, 150, 25, 8.8, 2),
            slot("Poste 4", 3, 150, 25, 8.8, 0),
            slot("Poste 5", 4, 150, 25, 8.0, 1),
        ]),
        dict(number="Quai Céréalier", capacity=30000, status="available", slots=[
            slot("Quai Céréalier", 1, 109, 20, 9.75, 0),
        ]),
        dict(number="Quai Pétr./Gaz", capacity=20000, status="available", slots=[
            slot("Poste banal", 1, 130, 20, 9.45, 4),
        ]),
    ],
    "sfax": [
        dict(number="Quai NO (5 postes)", capacity=7000, status="available", slots=[
            slot("Poste 1", 1, 104, 25, 10.5, 1),
            slot("Poste 2", 2, 104, 25, 10.5, 0),
            slot("Poste 3", 3, 104, 25, 10.5, 2),
        ]),
        dict(number="Quai Sud (3 postes)", capacity=5000, status="available", slots=[
            slot("Poste 1", 1, 150, 28, 10.5, 0),
            slot("Poste 2", 2, 150, 28, 10.5, 1),
            slot("Poste 3", 3, 150, 28, 10.5, 4),
        ]),
        dict(number="Quai Salines P15", capacity=3000, status="available", slots=[
            slot("Poste 15", 1, 110, 20, 10.5, 0),
        ]),
        dict(number="Appontement Pétr.", capacity=15000, status="available", slots=[
            slot("Appontement", 1, 150, 20, 10.5, 1),
        ]),
    ],
    "bizerte": [
        dict(number="Quai Commerce (5)", capacity=8000, status="available", slots=[
            slot("Poste 1", 1, 105, 25, 9.3, 0),
            slot("Poste 2", 2, 105, 25, 9.65, 1),
            slot("Poste 3", 3, 105, 25, 9.65, 0),
            slot("Poste 4", 4, 105, 25, 9.65, 2),
            slot("Poste 5", 5, 103, 25, 9.8, 0),
        ]),
        dict(number="Term. Pétr. STIR", capacity=30000, status="available", slots=[
            slot("Poste A", 1, 250, 30, 10.67, 1),
            slot("Poste B", 2, 150, 25, 7.8, 0),
        ]),
        dict(number="Quai Céréalier", capacity=20000, status="available", slots=[
            slot("Quai Céréalier", 1, 200, 25, 9.75, 0),
        ]),
    ],
    "sousse": [
        dict(number="Quai Ouest (Poste 1)", capacity=6000, status="available", slots=[
            slot("Poste 1", 1, 125, 22, 8.5, 0),
        ]),
        dict(number="Quai Nord P2-4", capacity=8000, status="available", slots=[
            slot("Poste 2", 1, 102, 22, 8.5, 1),
            slot("Poste 3", 2, 103, 22, 8.5, 0),
            slot("Poste 4", 3, 102, 22, 8.5, 2),
        ]),
        dict(number="Quai Rive Sud P5-7", capacity=7000, status="available", slots=[
            slot("Poste 5", 1, 175, 25, 8.5, 0),
            slot("Poste 7", 2, 220, 28, 8.2, 1),
        ]),
    ],
    "gabes": [
        dict(number="Quai Ouest P5-7", capacity=20000, status="available", slots=[
            slot("Poste 5", 1, 200, 28, 10.0, 0),
            slot("Poste 6", 2, 200, 28, 10.0, 1),
            slot("Poste 7", 3, 200, 28, 11.0, 2),
        ]),
        dict(number="Quai Sud P8-10", capacity=25000, status="available", slots=[
            slot("Poste 8", 1, 260, 30, 11.0, 0),
            slot("Poste 9", 2, 260, 30, 11.0, 1),
            slot("Poste 10", 3, 265, 30, 11.0, 0),
        ]),
        dict(number="Quai de Servitude", capacity=3000, status="available", slots=[
            slot("Servitude", 1, 139, 15, 5.0, 0),
        ]),
    ],
    # ---------------- MÉDITERRANÉE ----------------
    "genes": [  # aussi : genoa
        dict(number="Term. PSA Prà", capacity=24000, status="available", slots=[
            slot("Poste 1", 1, 400, 45, 14.0, 1),
            slot("Poste 2", 2, 400, 45, 14.0, 0),
            slot("Poste 3", 3, 400, 45, 14.0, 2),
            slot("Poste 4", 4, 475, 45, 14.0, 0),
        ]),
        dict(number="Bassin Canal RoRo", capacity=15000, status="available", slots=[
            slot("Poste 1", 1, 320, 30, 12.6, 0),
            slot("Poste 2", 2, 320, 30, 12.6, 1),
            slot("Poste 3", 3, 320, 30, 12.6, 0),
            slot("Poste 4", 4, 320, 30, 12.6, 2),
            slot("Poste 5", 5, 320, 30, 12.6, 0),
        ]),
        dict(number="Term. Croisières", capacity=4000, status="available", slots=[
            slot("Ponte Andrea Doria", 1, 290, 32, 10.0, 0),
            slot("Ponte dei Mille", 2, 340, 32, 10.0, 1),
        ]),
    ],
    "marseille": [  # aussi : fos
        dict(number="Term. Eurofos", capacity=30000, status="available", slots=[
            slot("Poste 1", 1, 400, 45, 15.5, 1),
            slot("Poste 2", 2, 400, 45, 15.5, 0),
            slot("Poste 3", 3, 400, 45, 15.5, 2),
            slot("Poste 4", 4, 400, 45, 15.5, 0),
        ]),
        dict(number="Term. Seayard", capacity=20000, status="available", slots=[
            slot("Poste 1", 1, 415, 40, 15.5, 0),
            slot("Poste 2", 2, 415, 40, 15.5, 1),
        ]),
        dict(number="Term. Mourepiane", capacity=15000, status="available", slots=[
            slot("Poste 1", 1, 190, 30, 11.0, 0),
            slot("Poste 2", 2, 190, 30, 11.0, 1),
            slot("Poste 3", 3, 190, 30, 10.5, 0),
            slot("Poste 4", 4, 190, 30, 10.5, 2),
            slot("Poste 5", 5, 192, 30, 10.5, 0),
        ]),
    ],
    "alexandri": [  # couvre "alexandrie" et "alexandria"
        dict(number="Zone1 Quais1-14", capacity=40000, status="available", slots=[
            slot("Quai 1-4", 1, 433, 35, 12.0, 1),
            slot("Quai 5-8", 2, 433, 35, 12.0, 0),
            slot("Quai 9-12", 3, 433, 35, 12.0, 2),
            slot("Quai 13-14", 4, 435, 35, 12.0, 0),
        ]),
        dict(number="Term. Charbon", capacity=3000, status="available", slots=[
            slot("Postes 61-64", 1, 365, 30, 10.0, 0),
        ]),
        dict(number="Term. Pétr. 87", capacity=25000, status="available", slots=[
            slot("Poste 87/1", 1, 150, 25, 10.0, 1),
            slot("Poste 87/2", 2, 150, 25, 10.0, 0),
            slot("Poste 87/3", 3, 150, 25, 10.0, 0),
            slot("Poste 87/4", 4, 150, 25, 12.81, 2),
            slot("Poste 87/5", 5, 150, 25, 12.81, 0),
        ]),
    ],
    "barcelon": [  # couvre "barcelone" et "barcelona"
        dict(number="Term. Conteneurs", capacity=50000, status="available", slots=[
            slot("Poste 1", 1, 288, 40, 14.0, 1),
            slot("Poste 2", 2, 288, 40, 14.0, 0),
            slot("Poste 3", 3, 288, 40, 14.0, 2),
            slot("Poste 4", 4, 288, 40, 14.0, 0),
            slot("Poste 5", 5, 288, 40, 14.0, 0),
        ]),
        dict(number="Term. Vrac Solide", capacity=40000, status="available", slots=[
            slot("Poste 1", 1, 210, 35, 13.1, 0),
            slot("Poste 2", 2, 210, 35, 13.1, 1),
            slot("Poste 3", 3, 210, 35, 13.1, 0),
            slot("Poste 4", 4, 210, 35, 13.1, 2),
            slot("Poste 5", 5, 210, 35, 13.1, 0),
            slot("Poste 6", 6, 213, 35, 13.1, 0),
        ]),
        dict(number="Muelle Energía", capacity=60000, status="available", slots=[
            slot("Poste 1", 1, 217, 38, 15.1, 1),
            slot("Poste 2", 2, 217, 38, 15.1, 0),
            slot("Poste 3", 3, 217, 38, 15.1, 0),
        ]),
    ],
    "palerm": [  # couvre "palerme" et "palermo"
        dict(number="Quai Puntone", capacity=15000, status="available", slots=[
            slot("Puntone", 1, 400, 35, 14.0, 0),
        ]),
        dict(number="Quai Quattroventi", capacity=12000, status="available", slots=[
            slot("Quattroventi", 1, 320, 32, 14.0, 1),
        ]),
        dict(number="Term. Pax/RoRo", capacity=8000, status="available", slots=[
            slot("Poste 1", 1, 180, 28, 10.0, 0),
            slot("Poste 2", 2, 180, 28, 10.0, 2),
            slot("Poste 3", 3, 180, 28, 8.0, 0),
        ]),
    ],
}

# Infrastructure générique de secours si le nom du port ne correspond à
# aucun mot-clé ci-dessus (pour ne jamais laisser un port sans quai).
DEFAULT_INFRASTRUCTURE = [
    dict(number="Quai Nord", capacity=10000, status="available", slots=[
        slot("A1", 1, 180, 25, 9.0, 0),
        slot("A2", 2, 220, 30, 10.5, 1),
        slot("A3", 3, 260, 35, 12.0, 2),
    ]),
    dict(number="Quai Sud", capacity=10000, status="available", slots=[
        slot("B1", 1, 180, 25, 9.0, 0),
        slot("B2", 2, 220, 30, 10.5, 1),
        slot("B3", 3, 260, 35, 12.0, 2),
    ]),
]


def find_infrastructure(port_name):
    norm = normalize(port_name)
    for keyword, infra in PORT_INFRASTRUCTURE.items():
        if keyword in norm:
            return infra
    return None


class Command(BaseCommand):
    help = "Crée des quais et créneaux avec des caractéristiques réelles (OMMP + sources portuaires) pour les ports reconnus."

    @transaction.atomic
    def handle(self, *args, **options):
        Port = get_model_safe("companies", "Port")
        Dock = get_model_safe("operations", "Dock") or get_model_safe("companies", "Dock")
        BerthSlot = get_model_safe("operations", "BerthSlot") or get_model_safe("companies", "BerthSlot")

        if not (Port and Dock and BerthSlot):
            self.stdout.write(self.style.ERROR("Modèles Port/Dock/BerthSlot introuvables."))
            return

        ports = Port.objects.all()
        if not ports.exists():
            self.stdout.write(self.style.WARNING("Aucun port en base - ajoute d'abord tes ports via l'interface."))
            return

        total_docks = 0
        total_slots = 0

        for port in ports:
            port_name = getattr(port, "name", str(port.id))
            infra = find_infrastructure(port_name)
            source_note = "données réelles" if infra else "infrastructure générique (nom non reconnu)"
            infra = infra or DEFAULT_INFRASTRUCTURE

            self.stdout.write(f"\nPort : {port_name}  [{source_note}]")

            for dock_def in infra:
                # Le champ 'number' est limité à 20 caractères en base -
                # on ne rajoute pas le nom du port (déjà lié via la FK port).
                dock_number = dock_def["number"][:20]
                dock, dock_created = Dock.objects.get_or_create(
                    port=port,
                    number=dock_number,
                    defaults=safe_defaults(Dock, dict(
                        status=dock_def["status"],
                        capacity=dock_def["capacity"],
                        created_at=now(),
                        updated_at=now(),
                    )),
                )
                if dock_created:
                    total_docks += 1
                self.stdout.write(f"  {'+ créé' if dock_created else '= existant'} : {dock_number}")

                for slot_def in dock_def["slots"]:
                    label = f"{dock.id}-{slot_def['label']}"
                    _, slot_created = BerthSlot.objects.get_or_create(
                        dock=dock,
                        label=label,
                        defaults=safe_defaults(BerthSlot, dict(
                            order=slot_def["order"],
                            max_length=slot_def["max_length"],
                            max_width=slot_def["max_width"],
                            max_draft=slot_def["max_draft"],
                            status=slot_def["status"],
                            created_at=now(),
                            updated_at=now(),
                        )),
                    )
                    if slot_created:
                        total_slots += 1

        self.stdout.write(self.style.SUCCESS(
            f"\n{total_docks} quai(s) créé(s), {total_slots} créneau(x) créé(s) au total."
        ))
