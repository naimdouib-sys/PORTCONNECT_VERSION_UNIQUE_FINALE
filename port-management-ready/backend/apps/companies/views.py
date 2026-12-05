from rest_framework import viewsets, permissions
from rest_framework.pagination import PageNumberPagination
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Company, Agency, Port, PortPosition
from .serializers import (
    CompanySerializer, AgencySerializer, PortSerializer,
    PortPositionSerializer, PortInfrastructureSerializer,
)
from apps.core.permissions import HasRole
from django.shortcuts import get_object_or_404

class CompanyViewSet(viewsets.ModelViewSet):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Administrateur Système']

    def get_permissions(self):
        # Allow any authenticated user to GET the current company.
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), HasRole()]

    @staticmethod
    def _get_singleton():
        """Return the single Company, creating it (with empty values) if none exists."""
        company = Company.objects.first()
        if company is None:
            company = Company.objects.create(
                name='',
                address='',
                phone='',
            )
        return company

    @action(detail=False, methods=['get', 'patch'], url_path='current', parser_classes=[MultiPartParser, FormParser, JSONParser])
    def current(self, request):
        # Exactly one Company in the system: reuse the first one created,
        # or create it automatically (with empty values) if none exists yet.
        company = self._get_singleton()

        if request.method == 'PATCH':
            serializer = self.get_serializer(
                company, data=request.data, partial=True, context={'request': request}
            )
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data)

        serializer = self.get_serializer(company, context={'request': request})
        return Response(serializer.data)


class AgencyViewSet(viewsets.ModelViewSet):
    queryset = Agency.objects.select_related('company').all()
    serializer_class = AgencySerializer
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Coordinateur Opérations', 'Administrateur Système']

    def get_permissions(self):
        # Allow safe (read) methods for authenticated users; restrict writes to allowed roles
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated(), HasRole()]
        return [permissions.IsAuthenticated(), HasRole()]


class PortPagination(PageNumberPagination):
    page_size = 50
    page_size_query_param = 'page_size'
    max_page_size = 250


class PortViewSet(viewsets.ModelViewSet):
    pagination_class = PortPagination
    queryset = Port.objects.prefetch_related('positions').all()
    serializer_class = PortSerializer
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Coordinateur Opérations', 'Administrateur Système']

    def get_permissions(self):
        # Ports are read by many employees; allow safe methods for any authenticated user
        # Allow safe methods and creation (POST) to any authenticated user
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated(), HasRole()]
        return [permissions.IsAuthenticated(), HasRole()]


    
    @action(detail=True, methods=['get'])
    def infrastructure(self, request, pk=None):
        port = get_object_or_404(
        Port.objects.prefetch_related('docks__berth_slots'), 
        pk=pk
    )
        serializer = PortInfrastructureSerializer(port)
        return Response(serializer.data)



class PortPositionViewSet(viewsets.ModelViewSet):
    queryset = PortPosition.objects.select_related('port').all().order_by('name')
    serializer_class = PortPositionSerializer
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Coordinateur Opérations', 'Administrateur Système']

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated(), HasRole()]
        return [permissions.IsAuthenticated(), HasRole()]

    def get_queryset(self):
        qs = super().get_queryset()
        port = self.request.query_params.get('port')
        if port:
            qs = qs.filter(port_id=port)
        return qs