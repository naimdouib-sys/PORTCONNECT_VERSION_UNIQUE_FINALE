"""Deprecated unsafe seeder: fixed passwords must never be shipped to users."""
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Désactivé : l'ancien seed_users contenait des mots de passe connus."

    def handle(self, *args, **options):
        raise CommandError(
            "Commande désactivée pour raison de sécurité. Utilisez "
            "seed_qa_dataset --credentials-file /tmp/pmqa_credentials.csv "
            "via setup-qa.ps1, qui génère des mots de passe aléatoires."
        )
