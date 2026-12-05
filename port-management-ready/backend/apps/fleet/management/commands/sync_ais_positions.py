from django.core.management.base import BaseCommand
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from apps.fleet.models import Boat, Position
from apps.fleet.services.ais_service import fetch_position_from_ais

class Command(BaseCommand):
    help = "Synchronise les positions GPS des navires en mer via l'API AIS."

    def handle(self, *args, **options):
        # Récupère tous les navires ayant un voyage en cours
        boats_at_sea = Boat.objects.filter(voyages__status='in_progress').distinct()
        channel_layer = get_channel_layer()

        if not boats_at_sea.exists():
            self.stdout.write(self.style.NOTICE("Aucun navire actuellement en mer."))
            return

        for boat in boats_at_sea:
            if not boat.mmsi:
                self.stdout.write(self.style.WARNING(f"Navire {boat.name} (ID {boat.id}) n'a pas de MMSI."))
                continue

            position_data = fetch_position_from_ais(boat.mmsi)
            if not position_data:
                self.stdout.write(self.style.WARNING(f"Impossible de récupérer la position pour {boat.name} (MMSI: {boat.mmsi})"))
                continue

            # Enregistrement en BDD
            position = Position.objects.create(boat=boat, **position_data)

            # Diffusion WebSocket immédiate
            if channel_layer:
                async_to_sync(channel_layer.group_send)(
                    'tracking',
                    {
                        'type': 'position_update',
                        'boat_id': boat.id,
                        'boat_name': boat.name,
                        'latitude': float(position.latitude),
                        'longitude': float(position.longitude),
                        'speed': float(position.speed) if position.speed is not None else None,
                        'heading': float(position.heading) if position.heading is not None else None,
                        'recorded_at': position.recorded_at.isoformat(),
                    }
                )
            self.stdout.write(self.style.SUCCESS(f"✓ Position mise à jour : {boat.name} ({position.latitude}, {position.longitude})"))