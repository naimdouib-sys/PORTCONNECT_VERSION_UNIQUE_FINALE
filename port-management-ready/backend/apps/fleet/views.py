import secrets
from django.core.cache import cache
from django.db.models import OuterRef, Subquery
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Boat, Position, Inspection, Maintenance
from .serializers import (BoatDetailSerializer, BoatListSerializer,
                          PositionSerializer, InspectionSerializer, MaintenanceSerializer)
from apps.core.permissions import HasRole, role_has_permission
from apps.monitoring.utils import log_audit
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from apps.operations.utils import estimate_arrival
from apps.operations.models import Voyage


class BoatViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Responsable Flotte', 'Administrateur Système']

    def get_queryset(self):
        latest = Position.objects.filter(boat_id=OuterRef('pk')).order_by('-recorded_at')
        return Boat.objects.select_related('owner', 'shipping_company').annotate(
            latest_lat=Subquery(latest.values('latitude')[:1]),
            latest_lon=Subquery(latest.values('longitude')[:1]),
            latest_speed=Subquery(latest.values('speed')[:1]),
            latest_recorded_at=Subquery(latest.values('recorded_at')[:1]),
        )

    def get_permissions(self):
        if self.action == 'tracking_ticket':
            return [permissions.IsAuthenticated(), HasRole()]
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated(), HasRole()]
        return [permissions.IsAuthenticated(), HasRole()]

    def get_serializer_class(self):
        if self.action == 'list':
            return BoatListSerializer
        return BoatDetailSerializer

    def perform_create(self, serializer):
        boat = serializer.save()
        try:
            log_audit(self.request, 'create', 'Boat')
        except Exception:
            pass

    def perform_update(self, serializer):
        boat = serializer.save()
        try:
            log_audit(self.request, 'update', 'Boat')
        except Exception:
            pass

    def perform_destroy(self, instance):
        try:
            log_audit(self.request, 'delete', 'Boat')
        except Exception:
            pass
        return super().perform_destroy(instance)

    @action(detail=False, methods=['post'], url_path='tracking-ticket')
    def tracking_ticket(self, request):
        if not role_has_permission(request.user, 'view_tracking'):
            return Response({'detail': 'Accès tracking refusé.'}, status=403)
        ticket = secrets.token_urlsafe(32)
        cache.set(f'tracking:ticket:{ticket}', request.user.pk, timeout=45)
        return Response({'ticket': ticket, 'expires_in': 45})

    @action(detail=True, methods=['get'], url_path='positions')
    def positions(self, request, pk=None):
        boat = self.get_object()
        # Tri explicite par date décroissante pour récupérer les 100 plus récentes
        qs = boat.positions.order_by('-recorded_at')[:100]
        serializer = PositionSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def add_position(self, request, pk=None):
        boat = self.get_object()
        serializer = PositionSerializer(data={**request.data, 'boat': boat.id})
        serializer.is_valid(raise_exception=True)
        position = serializer.save()

        channel_layer = get_channel_layer()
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

        return Response(serializer.data, status=201)

    @action(detail=False, methods=['get'], url_path='at-sea')
    def at_sea(self, request):
        """Retourne TOUS les navires ayant un voyage en cours."""
        boat_name = request.query_params.get('name')
        latest = Position.objects.filter(boat_id=OuterRef('boat_id')).order_by('-recorded_at')
        active_voyages = Voyage.objects.filter(status='in_progress').select_related(
            'boat', 'origin_port', 'destination_port'
        ).annotate(
            last_lat=Subquery(latest.values('latitude')[:1]),
            last_lon=Subquery(latest.values('longitude')[:1]),
            last_speed=Subquery(latest.values('speed')[:1]),
            last_recorded=Subquery(latest.values('recorded_at')[:1]),
        )
        if boat_name:
            active_voyages = active_voyages.filter(boat__name__icontains=boat_name)
        results = []
        for voyage in active_voyages:
            boat = voyage.boat
            origin = voyage.origin_port
            dest = voyage.destination_port
            if voyage.last_lat is not None and voyage.last_lon is not None:
                lat, lon, speed = float(voyage.last_lat), float(voyage.last_lon), (float(voyage.last_speed) if voyage.last_speed is not None else None)
            elif origin and origin.latitude is not None and origin.longitude is not None:
                lat, lon, speed = float(origin.latitude), float(origin.longitude), None
            else:
                lat, lon, speed = None, None, None
            dest_lat = float(dest.latitude) if dest and dest.latitude is not None else None
            dest_lon = float(dest.longitude) if dest and dest.longitude is not None else None
            distance, eta = estimate_arrival(lat, lon, dest_lat, dest_lon, speed)
            results.append({
                'boat_id': boat.id, 'boat_name': boat.name,
                'voyage_id': voyage.id, 'voyage_number': voyage.voyage_number,
                'current_position': {
                    'latitude': lat, 'longitude': lon, 'speed': speed,
                    'recorded_at': voyage.last_recorded.isoformat() if voyage.last_recorded else None,
                } if lat is not None and lon is not None else None,
                'departure_port': {
                    'name': origin.name, 'latitude': origin.latitude, 'longitude': origin.longitude,
                } if origin else None,
                'destination_port': {
                    'name': dest.name, 'latitude': dest_lat, 'longitude': dest_lon,
                } if dest else None,
                'distance_remaining_km': distance,
                'eta': eta.isoformat() if eta else None,
            })

        return Response(results)

class PositionViewSet(viewsets.ModelViewSet):
    queryset = Position.objects.select_related('boat').all()
    serializer_class = PositionSerializer
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Responsable Flotte', 'Administrateur Système']

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated(), HasRole()]
        return [permissions.IsAuthenticated(), HasRole()]

    def get_queryset(self):
        qs = super().get_queryset()
        boat_id = self.request.query_params.get('boat')
        if boat_id:
            qs = qs.filter(boat_id=boat_id)
        return qs


class InspectionViewSet(viewsets.ModelViewSet):
    queryset = Inspection.objects.select_related('boat').all()
    serializer_class = InspectionSerializer
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Responsable Flotte', 'Administrateur Système', 'Coordinateur Opérations','employee']

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated(), HasRole()]
        return [permissions.IsAuthenticated(), HasRole()]

    def get_queryset(self):
        qs = super().get_queryset()
        boat_id = self.request.query_params.get('boat')
        if boat_id:
            qs = qs.filter(boat_id=boat_id)
        return qs


class MaintenanceViewSet(viewsets.ModelViewSet):
    queryset = Maintenance.objects.select_related('boat').all()
    serializer_class = MaintenanceSerializer
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Responsable Flotte', 'Administrateur Système', 'Coordinateur Opérations','employee']

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated(), HasRole()]
        return [permissions.IsAuthenticated(), HasRole()]

    def get_queryset(self):
        qs = super().get_queryset()
        boat_id = self.request.query_params.get('boat')
        if boat_id:
            qs = qs.filter(boat_id=boat_id)
        return qs
