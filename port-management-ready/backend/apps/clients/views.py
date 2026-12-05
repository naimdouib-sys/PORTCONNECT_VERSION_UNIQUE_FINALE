from apps.core.permissions import RoleWritePermission
from rest_framework import viewsets, permissions
from .models import Client, SatisfactionRating
from .serializers import ClientSerializer, SatisfactionRatingSerializer
class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Gestionnaire Clients', 'Coordinateur Opérations', 'Administrateur Système']

class SatisfactionRatingViewSet(viewsets.ModelViewSet):
    queryset = SatisfactionRating.objects.select_related('client', 'cargo').all()
    serializer_class = SatisfactionRatingSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Gestionnaire Clients', 'Administrateur Système']