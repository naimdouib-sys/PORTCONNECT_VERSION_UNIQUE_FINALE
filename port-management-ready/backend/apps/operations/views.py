from django.db import transaction
from rest_framework.exceptions import ValidationError as DRFValidationError
from apps.core.permissions import RoleWritePermission, ArrivalConfirmationPermission
from django.contrib.admin import action
from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated

from apps.fleet.models import Boat
from apps.partners.models import ShippingCompany
from .models import Dock, BerthSlot, Voyage, Arrival, Stopover, Reservation,GeneralDeclaration,ArrivalDeclaration
from .serializers import (
    DockSerializer,
    BerthSlotSerializer,
    BerthSlotDetailSerializer,
    GeneralDeclarationSerializer,
    VoyageSerializer,
    ArrivalSerializer,
    StopoverSerializer,
    ReservationSerializer,
    ArrivalDeclarationSerializer,
)
from apps.companies.models import Port
from apps.monitoring.utils import log_audit
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from django.db.models import Count, Q
from django.utils import timezone
from datetime import timedelta
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

class EmployeeStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from apps.fleet.models import Boat
        from apps.operations.models import Arrival, Voyage, BerthSlot
        from apps.cargo.models import Cargo, Product
        from apps.partners.models import ShippingCompany

        today = timezone.now().date()
        now = timezone.now()

        # --- KPIs rapides ---
        boats_today = Arrival.objects.filter(arrival_date=today).count()
        cargo_waiting = Cargo.objects.filter(status='pending').count()

        total_slots = BerthSlot.objects.count()
        occupied_slots = BerthSlot.objects.filter(status__in=['occupied', 'reserved']).count()
        warehouse_occupancy = round((occupied_slots / total_slots) * 100, 1) if total_slots else 0

        # Remplace l'ancienne requête par :
        active_companies = ShippingCompany.objects.filter(
    boats__voyages__status='in_progress'
).distinct().count()

        unloading_operations = Cargo.objects.filter(status='in_transit').count()

        # --- Graphique : arrivées quotidiennes (7 derniers jours) ---
        daily_arrivals = []
        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            count = Arrival.objects.filter(arrival_date=day).count()
            daily_arrivals.append({'date': day.strftime('%d/%m'), 'arrivals': count})

        # Group by real cargo category, not the unrelated Product catalogue.
        cargo_by_category = [
            {'category': item['category'] or 'Non catégorisé', 'count': item['count']}
            for item in Cargo.objects.values('category').annotate(count=Count('id')).order_by('-count')
        ]
        # Six months of actual cargo registrations; never a placeholder chart.
        monthly_stats = []
        for months_ago in range(5, -1, -1):
            year = today.year
            month = today.month - months_ago
            while month <= 0:
                month += 12
                year -= 1
            monthly_stats.append({
                'month': f'{month:02d}/{year}',
                'value': Cargo.objects.filter(created_at__year=year, created_at__month=month).count(),
            })

        # --- Arrivées récentes (5 dernières, déjà arrivées) ---
        recent_arrivals = Arrival.objects.filter(
            status='arrived'
        ).select_related('voyage__boat', 'port').order_by('-actual_arrival')[:5]
        recent_arrivals_data = [
            {
                'id': a.id,
                'boat_name': a.voyage.boat.name,
                'port_name': a.port.name,
                'actual_arrival': a.actual_arrival.isoformat() if a.actual_arrival else None,
                'status': a.status,
            }
            for a in recent_arrivals
        ]

        # --- Prochains navires attendus (5 prochains, ETA future) ---
        upcoming_boats = Arrival.objects.filter(
            status__in=['planned', 'confirmed'], eta__gte=now
        ).select_related('voyage__boat', 'port').order_by('eta')[:5]
        upcoming_boats_data = [
            {
                'id': a.id,
                'boat_name': a.voyage.boat.name,
                'port_name': a.port.name,
                'eta': a.eta.isoformat(),
                'status': a.status,
            }
            for a in upcoming_boats
        ]

        from apps.monitoring.models import Notification
        unread_notifications = Notification.objects.filter(user=request.user, is_read=False).count()

        return Response({
            'boats_today': boats_today,
            'boats_registered': Boat.objects.count(),
            'unread_notifications': unread_notifications,
            'cargo_waiting': cargo_waiting,
            'warehouse_occupancy': warehouse_occupancy,
            'active_companies': active_companies,
            'unloading_operations': unloading_operations,
            'daily_arrivals': daily_arrivals,
            'cargo_by_category': cargo_by_category,
            'monthly_stats': monthly_stats,
            'total_slots': total_slots,
            'recent_arrivals': recent_arrivals_data,
            'upcoming_boats': upcoming_boats_data,
        })

class BerthSlotViewSet(viewsets.ModelViewSet):
    queryset = BerthSlot.objects.select_related('dock__port').all()
    serializer_class = BerthSlotDetailSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Coordinateur Opérations', 'Administrateur Système']

    def get_serializer_class(self):
        if self.action == 'list':
            return BerthSlotSerializer
        return BerthSlotDetailSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        dock_id = self.request.query_params.get('dock')
        if dock_id:
            qs = qs.filter(dock_id=dock_id)
        return qs


class DockViewSet(viewsets.ModelViewSet):
    queryset = Dock.objects.select_related('port').prefetch_related('berth_slots').all()
    serializer_class = DockSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Coordinateur Opérations', 'Administrateur Système']


class VoyageViewSet(viewsets.ModelViewSet):
    queryset = Voyage.objects.select_related('origin_port', 'destination_port', 'boat', 'agency').all()
    serializer_class = VoyageSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Coordinateur Opérations', 'Administrateur Système']

    def perform_create(self, serializer):
        obj = serializer.save()
        try:
            log_audit(self.request, 'create', 'Voyage')
        except Exception:
            pass

    def perform_update(self, serializer):
        obj = serializer.save()
        try:
            log_audit(self.request, 'update', 'Voyage')
        except Exception:
            pass

    def perform_destroy(self, instance):
        try:
            log_audit(self.request, 'delete', 'Voyage')
        except Exception:
            pass
        return super().perform_destroy(instance)
    
   

class StopoverViewSet(viewsets.ModelViewSet):
    queryset = Stopover.objects.select_related('voyage', 'port', 'dock').all()
    serializer_class = StopoverSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Coordinateur Opérations', 'Administrateur Système']

# apps/operations/views.py — ajoute
class GeneralDeclarationViewSet(viewsets.ModelViewSet):
    # Utiliser le Modèle 'GeneralDeclaration' pour le queryset, PAS le Serializer
    queryset = GeneralDeclaration.objects.select_related('arrival').all()
    serializer_class = GeneralDeclarationSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Coordinateur Opérations', 'Administrateur Système']


class ArrivalDeclarationViewSet(viewsets.ModelViewSet):
    # Même correction si nécessaire
    queryset = ArrivalDeclaration.objects.select_related('arrival').all()
    serializer_class = ArrivalDeclarationSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Coordinateur Opérations', 'Administrateur Système']
class ArrivalViewSet(viewsets.ModelViewSet):
    queryset = Arrival.objects.select_related('voyage', 'port', 'dock', 'position').all()
    serializer_class = ArrivalSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Coordinateur Opérations', 'Administrateur Système']

    def create(self, request, *args, **kwargs):
        """<<include>> Gérer les arrivées : 'Planifier l'arrivée' passe par ce même
        endpoint - le statut initial 'planned' correspond à la planification."""
        data = request.data.copy()
        data.setdefault('status', 'planned')
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    @action(detail=True, methods=['post'], url_path='confirm-arrival',
            permission_classes=[permissions.IsAuthenticated, ArrivalConfirmationPermission])
    def confirm_arrival(self, request, pk=None):
        with transaction.atomic():
            arrival = Arrival.objects.select_for_update().select_related('voyage__boat').get(pk=self.get_object().pk)
            if arrival.status == 'arrived':
                return Response(self.get_serializer(arrival).data)
            arrival.status = 'arrived'
            arrival.actual_arrival = timezone.now()
            arrival.save(update_fields=['status', 'actual_arrival', 'updated_at'])
            voyage = arrival.voyage
            if voyage:
                voyage.status = 'completed'
                voyage.arrival_date = timezone.now().date()
                voyage.save(update_fields=['status', 'arrival_date', 'updated_at'])
                boat_id, boat_name = voyage.boat_id, voyage.boat.name

                def announce():
                    layer = get_channel_layer()
                    if layer:
                        async_to_sync(layer.group_send)('tracking', {
                            'type': 'boat_arrived', 'boat_id': boat_id, 'boat_name': boat_name,
                        })
                transaction.on_commit(announce)
        return Response(self.get_serializer(arrival).data)


class ReservationViewSet(viewsets.ModelViewSet):
    queryset = Reservation.objects.select_related('boat', 'berth_slot__dock', 'voyage', 'stopover').all()
    serializer_class = ReservationSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Coordinateur Opérations', 'Administrateur Système']

    @staticmethod
    def _save_with_berth_lock(serializer):
        berth = serializer.validated_data.get('berth_slot',
            serializer.instance.berth_slot if serializer.instance else None)
        if berth:
            # Serializes concurrent bookings of the same berth in PostgreSQL.
            BerthSlot.objects.select_for_update().get(pk=berth.pk)
        instance = serializer.instance
        start = serializer.validated_data.get('start_time', getattr(instance, 'start_time', None))
        end = serializer.validated_data.get('end_time', getattr(instance, 'end_time', None))
        state = serializer.validated_data.get('status', getattr(instance, 'status', 'pending'))
        if berth and start and end and state == 'confirmed':
            existing = Reservation.objects.filter(berth_slot=berth, status='confirmed',
                start_time__lt=end, end_time__gt=start)
            if instance:
                existing = existing.exclude(pk=instance.pk)
            if existing.exists():
                raise DRFValidationError({'berth_slot': 'Créneau déjà réservé.'})
        return serializer.save()

    def perform_create(self, serializer):
        with transaction.atomic():
            self._save_with_berth_lock(serializer)
        log_audit(self.request, 'create', 'Reservation')

    def perform_update(self, serializer):
        with transaction.atomic():
            self._save_with_berth_lock(serializer)
        log_audit(self.request, 'update', 'Reservation')

    def perform_destroy(self, instance):
        log_audit(self.request, 'delete', 'Reservation')
        return super().perform_destroy(instance)


class PortSpaceView(APIView):
    """Real port-space occupancy (single grouped SQL query, no fabricated fallback)."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from django.db.models import Count, Sum, Q
        from apps.core.permissions import role_has_permission
        from rest_framework.exceptions import PermissionDenied
        if not role_has_permission(request.user, 'view_docks'):
            raise PermissionDenied('Permission view_docks requise.')
        ports = Port.objects.annotate(
            total_docks_count=Count('docks', distinct=True),
            available_docks_count=Count('docks', filter=Q(docks__status='available'), distinct=True),
            occupied_docks_count=Count('docks', filter=Q(docks__status='occupied'), distinct=True),
            maintenance_docks_count=Count('docks', filter=Q(docks__status='maintenance'), distinct=True),
            demo_docks_count=Count('docks', filter=Q(docks__number__startswith='DEMO-'), distinct=True),
            total_capacity_sum=Sum('docks__capacity'),
            available_capacity_sum=Sum('docks__capacity', filter=Q(docks__status='available')),
        ).order_by('name', 'pk')
        data = []
        for port in ports:
            total = port.total_docks_count
            occupied = port.occupied_docks_count
            data.append({
                'port_id': port.id,
                'port_name': port.name,
                'country': port.country,
                'image': request.build_absolute_uri(port.image.url) if port.image else None,
                'reference_berth_count': port.reference_berth_count,
                'reference_berth_source': port.reference_berth_source,
                'total_docks': total,
                'available_docks': port.available_docks_count,
                'occupied_docks': occupied,
                'maintenance_docks': port.maintenance_docks_count,
                'has_demo_docks': port.demo_docks_count > 0,
                'total_capacity': float(port.total_capacity_sum or 0),
                'available_capacity': float(port.available_capacity_sum or 0),
                'usage_percent': round(100 * occupied / total, 1) if total else 0,
            })
        return Response(data)
