from apps.core.permissions import RoleWritePermission
import logging
import json
import pathlib
from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from .models import Product, Cargo, CargoProduct, Container
from .serializers import (
    ProductSerializer, CargoSerializer,
    CargoProductSerializer, ContainerSerializer,
)

logger = logging.getLogger(__name__)
validation_log = None
try:
    log_dir = pathlib.Path(__file__).resolve().parents[2] / 'logs'
    log_dir.mkdir(parents=True, exist_ok=True)
    validation_log = log_dir / 'cargo_validation.log'
except Exception:
    validation_log = None


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Gestionnaire Cargaisons', 'Coordinateur Opérations', 'Administrateur Système']


class CargoViewSet(viewsets.ModelViewSet):
    queryset = Cargo.objects.select_related('voyage').prefetch_related(
        'cargo_products__product',
        'containers'
    ).all()
    serializer_class = CargoSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Gestionnaire Cargaisons', 'Coordinateur Opérations', 'Administrateur Système']

    def _log_validation(self, request, serializer):
        try:
            info = {
                'path': request.path,
                'method': request.method,
                'user': getattr(request.user, 'username', None),
                'fields': sorted(request.data.keys()),
                'errors': serializer.errors,
            }
            text = json.dumps(info, default=str, ensure_ascii=False)
            if validation_log:
                with open(validation_log, 'a', encoding='utf-8') as f:
                    f.write(text + '\n')
            else:
                logger.warning('cargo validation: %s', text)
        except Exception:
            logger.exception('failed to log cargo validation error')

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            self._log_validation(request, serializer)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        if not serializer.is_valid():
            self._log_validation(request, serializer)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        self.perform_update(serializer)
        return Response(serializer.data)

    def partial_update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return self.update(request, *args, **kwargs)


class CargoProductViewSet(viewsets.ModelViewSet):
    queryset = CargoProduct.objects.select_related('cargo', 'product').all()
    serializer_class = CargoProductSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Gestionnaire Cargaisons', 'Coordinateur Opérations', 'Administrateur Système']


class ContainerViewSet(viewsets.ModelViewSet):
    queryset = Container.objects.select_related('cargo', 'boat').all()
    serializer_class = ContainerSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Gestionnaire Cargaisons', 'Coordinateur Opérations', 'Administrateur Système']