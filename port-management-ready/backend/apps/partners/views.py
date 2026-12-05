from rest_framework import viewsets, permissions
from .models import Owner, ShippingCompany
from .serializers import OwnerSerializer, ShippingCompanySerializer
from apps.core.permissions import HasRole


class OwnerViewSet(viewsets.ModelViewSet):
    queryset = Owner.objects.all()
    serializer_class = OwnerSerializer
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Responsable Flotte', 'Administrateur Système', 'Coordinateur Opérations','employee']

    def get_permissions(self):
        # Allow any authenticated user to perform safe (read-only) methods.
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated(), HasRole()]
        return [permissions.IsAuthenticated(), HasRole()]


class ShippingCompanyViewSet(viewsets.ModelViewSet):
    queryset = ShippingCompany.objects.select_related('company').all()
    serializer_class = ShippingCompanySerializer
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Responsable Flotte', 'Administrateur Système', 'Coordinateur Opérations','employee']

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated(), HasRole()]
        return [permissions.IsAuthenticated(), HasRole()]
