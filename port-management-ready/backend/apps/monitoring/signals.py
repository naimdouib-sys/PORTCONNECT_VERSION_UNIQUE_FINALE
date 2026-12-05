from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model
# Remplacez "apps.containers.models" et "Container" selon le nom exact de votre app/modèle
from cargo.models import Container 
from .models import Notification

User = get_user_model()

@receiver(post_save, sender=Container)
def notify_vessel_arrival(sender, instance, created, **kwargs):
    # Si le conteneur/navire vient d'arriver au quai ("Docked")
    if instance.status == 'Docked':
        admins = User.objects.filter(is_staff=True)
        
        for admin in admins:
            # Éviter de créer des doublons si besoin
            Notification.objects.create(
                user=admin,
                title="🚢 Navire Arrivé à Quai",
                message=f"Le navire '{instance.vessel}' a accosté au port avec le conteneur {instance.id}.",
                category='VESSEL',
                severity='info',
                target_id=instance.vessel  # Stocke le nom du navire
            )