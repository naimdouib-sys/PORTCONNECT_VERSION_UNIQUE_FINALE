# apps/accounts/views.py — VERSION CORRIGÉE

from rest_framework import viewsets, permissions, status, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError, PermissionDenied
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
import logging

from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken, TokenError
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from django.core.mail import send_mail
from django.conf import settings

from .permissions import IsAdminRole
from .models import User, Role, Permission
from .serializers import (
    UserSerializer, UserCreateSerializer, RoleSerializer,
    PermissionSerializer, CustomTokenObtainPairSerializer,
    UserRegisterSerializer, RequestPasswordResetSerializer,
    ResetPasswordConfirmSerializer,ProfileSerializer, ChangePasswordSerializer


)
from apps.core.permissions import HasRole
from apps.monitoring.mixins import AuditLogMixin

logger = logging.getLogger(__name__)


# ------------------------------------------------------------------
#  Users / Roles / Permissions
# ------------------------------------------------------------------

class UserViewSet(AuditLogMixin, viewsets.ModelViewSet):
    """AuditLogMixin gère TOUT SEUL le logging (create/update/delete) via
    perform_create/perform_update/perform_destroy — ne pas redéfinir ces
    méthodes ici, sinon on obtient un double log (bug corrigé)."""

    queryset = User.objects.all().order_by('-date_joined')
    permission_classes = [permissions.IsAuthenticated, IsAdminRole]
    allowed_roles = ['Administrateur Système']

    def get_permissions(self):
        if self.action == 'me':
            return [permissions.IsAuthenticated()]
        return super().get_permissions()

    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        return UserSerializer

    def _protect_privileged_target(self, request, target, *, deleting=False):
        # An admin role account must never reset/delete a Django superuser.
        if target.is_superuser and not request.user.is_superuser:
            raise PermissionDenied('Seul un superutilisateur peut modifier ce compte protégé.')
        if deleting and target.pk == request.user.pk:
            raise PermissionDenied('Vous ne pouvez pas supprimer votre propre compte.')

    def update(self, request, *args, **kwargs):
        self._protect_privileged_target(request, self.get_object())
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        self._protect_privileged_target(request, self.get_object(), deleting=True)
        return super().destroy(request, *args, **kwargs)

    @action(detail=False, methods=['get'], url_path='me')
    def me(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)


class RoleViewSet(viewsets.ModelViewSet):
    queryset = Role.objects.all().order_by('name')
    serializer_class = RoleSerializer
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Administrateur Système']

    # The seven standard names are part of the existing product. Users can
    # configure their permissions, but may not erase/rename these role records.
    def perform_create(self, serializer):
        serializer.save(permissions_initialized=True)

    def perform_update(self, serializer):
        from .management.commands.seed_roles import ROLES
        role = self.get_object()
        new_name = serializer.validated_data.get('name', role.name)
        if role.name in ROLES and new_name != role.name:
            raise ValidationError({'name': 'Le nom du rôle système est protégé.'})
        serializer.save(permissions_initialized=True)

    def perform_destroy(self, instance):
        from .management.commands.seed_roles import ROLES
        if instance.name in ROLES:
            raise PermissionDenied('Un rôle système ne peut pas être supprimé.')
        if instance.users.exists():
            raise ValidationError('Ce rôle est affecté à des utilisateurs.')
        instance.delete()


class PermissionViewSet(viewsets.ModelViewSet):
    queryset = Permission.objects.all().order_by('name')
    serializer_class = PermissionSerializer
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Administrateur Système']

    # Technical codenames are used for backend authorization. Keep them stable;
    # their display labels and the role assignments remain Admin-editable.
    def perform_update(self, serializer):
        from .management.commands.seed_permissions import PERMISSIONS
        protected = {code for code, _ in PERMISSIONS}
        perm = self.get_object()
        new_code = serializer.validated_data.get('codename', perm.codename)
        if perm.codename in protected and new_code != perm.codename:
            raise ValidationError({'codename': 'Code système protégé.'})
        serializer.save()

    def perform_destroy(self, instance):
        from .management.commands.seed_permissions import PERMISSIONS
        if instance.codename in {code for code, _ in PERMISSIONS}:
            raise PermissionDenied('Une permission système ne peut pas être supprimée.')
        if instance.roles.exists():
            raise ValidationError('Cette permission est affectée à des rôles.')
        instance.delete()


# ------------------------------------------------------------------
#  Authentification (login JWT custom)
# ------------------------------------------------------------------

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


# ------------------------------------------------------------------
#  Inscription & réinitialisation de mot de passe
# ------------------------------------------------------------------

class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        raw_token = request.data.get('refresh')
        if not raw_token:
            return Response({'detail': 'Refresh token obligatoire.'}, status=400)
        try:
            token = RefreshToken(raw_token)
            if str(token['user_id']) != str(request.user.pk):
                return Response({'detail': 'Token non associé à cet utilisateur.'}, status=403)
            token.blacklist()
        except TokenError:
            return Response({'detail': 'Refresh token invalide.'}, status=400)
        return Response(status=204)


class RegisterView(generics.CreateAPIView):
    def post(self, request, *args, **kwargs):
        if not settings.DEBUG and not getattr(settings, 'ALLOW_PUBLIC_REGISTRATION', False):
            return Response({'detail': 'Inscription publique désactivée.'}, status=403)
        return super().post(request, *args, **kwargs)

    queryset = User.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = UserRegisterSerializer


class RequestPasswordResetView(generics.GenericAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = RequestPasswordResetSerializer

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']
        user = User.objects.filter(email__iexact=email, is_active=True).first()

        if user:
            uidb64 = urlsafe_base64_encode(force_bytes(user.pk))
            token = PasswordResetTokenGenerator().make_token(user)
            reset_link = f"{settings.FRONTEND_URL}/reset-password/{uidb64}/{token}"
            send_mail(
                subject="Réinitialisation de votre mot de passe",
                message=f"Bonjour {user.first_name},\n\nLien de réinitialisation :\n{reset_link}",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email], fail_silently=False,
            )

        return Response(
            {"detail": "Un e-mail de réinitialisation a été envoyé."},
            status=status.HTTP_200_OK
        )


class ResetPasswordConfirmView(generics.GenericAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = ResetPasswordConfirmSerializer

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        try:
            serializer.is_valid(raise_exception=True)
        except ValidationError:
            raise

        user = serializer.validated_data['user']
        user.set_password(serializer.validated_data['new_password'])
        user.save()

        return Response(
            {"detail": "Mot de passe réinitialisé avec succès."},
            status=status.HTTP_200_OK
        )


# ------------------------------------------------------------------
#  Profil connecté & statistiques admin
# ------------------------------------------------------------------

class MeView(APIView):
    """GET  /api/accounts/me/  -> profil complet (utilisé aussi pour le rôle/sidebar)
    PATCH /api/accounts/me/  -> modification du profil (nom, email, téléphone)"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def patch(self, request):
        serializer = ProfileSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class ChangePasswordView(APIView):
    """POST /api/accounts/change-password/"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save()
        return Response({'detail': 'Mot de passe modifié avec succès.'}, status=status.HTTP_200_OK)

from django.db.models import Sum, Avg, Count, Q
from django.utils import timezone
from datetime import timedelta


class AdminStatsView(APIView):
    permission_classes = [IsAuthenticated, HasRole]
    allowed_roles = ['Administrateur Système']

    def get(self, request):
        from apps.fleet.models import Boat
        from apps.operations.models import Voyage, BerthSlot
        from apps.finance.models import Invoice
        from apps.cargo.models import Container
        from apps.cargo.models import Cargo
        from apps.clients.models import SatisfactionRating
        from apps.companies.models import Agency

        UserModel = get_user_model()

        # --- KPIs globaux ---
        users_count = UserModel.objects.filter(is_active=True).count()
        boats_count = Boat.objects.count()
        ongoing_operations_count = Voyage.objects.filter(status='in_progress').count()
        pending_invoices_count = Invoice.objects.filter(status='draft').count()

        # --- Occupation des positions de quai ---
        total_slots = BerthSlot.objects.count()
        occupied_or_reserved = BerthSlot.objects.filter(status__in=['occupied', 'reserved']).count()
        berth_occupancy_percent = round((occupied_or_reserved / total_slots) * 100, 1) if total_slots else 0

        # --- Stats par agence ---
        agencies_stats = []
        for agency in Agency.objects.all():
            voyages_qs = Voyage.objects.filter(agency=agency)
            boats_count_agency = voyages_qs.values('boat').distinct().count()
            cargo_volume = Cargo.objects.filter(voyage__agency=agency).aggregate(
                total=Sum('total_weight')
            )['total'] or 0
            revenue = Invoice.objects.filter(cargo__voyage__agency=agency, status__in=['validated', 'paid']).aggregate(
                total=Sum('amount')
            )['total'] or 0

            agencies_stats.append({
                'agency_id': agency.id,
                'agency_name': agency.name,
                'boats_count': boats_count_agency,
                'cargo_volume_kg': float(cargo_volume),
                'revenue': float(revenue),
            })

        # --- Satisfaction client ---
        satisfaction = SatisfactionRating.objects.aggregate(avg=Avg('score'), count=Count('id'))
        satisfaction_avg = round(satisfaction['avg'], 2) if satisfaction['avg'] else 0
        satisfaction_count = satisfaction['count']

        # --- Statistiques mensuelles (6 derniers mois) ---
        monthly_stats = []
        today = timezone.now().date()
        for i in range(5, -1, -1):
            month_date = (today.replace(day=1) - timedelta(days=1)) if i == 0 else today
            # Calcul simple du mois i mois en arrière
            year = today.year
            month = today.month - i
            while month <= 0:
                month += 12
                year -= 1

            voyages_count = Voyage.objects.filter(
                departure_date__year=year, departure_date__month=month
            ).count()
            revenue = Invoice.objects.filter(
                date__year=year, date__month=month, status__in=['validated', 'paid']
            ).aggregate(total=Sum('amount'))['total'] or 0
            cargo_volume = Cargo.objects.filter(
                departure_date__year=year, departure_date__month=month
            ).aggregate(total=Sum('total_weight'))['total'] or 0

            monthly_stats.append({
                'month': f"{year}-{month:02d}",
                'voyages_count': voyages_count,
                'revenue': float(revenue),
                'cargo_volume_kg': float(cargo_volume),
            })

        containers = Container.objects.select_related('cargo', 'boat').order_by('-created_at')[:100]
        recent_containers = [
            {
                'id': container.container_number,
                'db_id': container.pk,
                'vessel': container.boat.name if container.boat_id else container.cargo.boat or '—',
                'cargo': container.cargo.category or 'Non renseignée',
                'bay': container.storage_bay or '—',
                'status': container.get_handling_status_display(),
                'date': timezone.localtime(container.created_at).strftime('%d/%m/%Y'),
                'can_delete': bool(container.cargo.reference and container.cargo.reference.startswith('DASH-')),
            }
            for container in containers
        ]
        from apps.cargo.models import Cargo
        from django.db.models.functions import TruncDate
        container_count = Container.objects.count()
        dry_count = Container.objects.exclude(type__icontains='reefer').filter(cargo__is_dangerous=False).count()
        reefer_count = Container.objects.filter(type__icontains='reefer').count()
        dangerous_count = Container.objects.filter(cargo__is_dangerous=True).count()
        last_seven_days = timezone.localdate()
        week_counts = dict(Container.objects.filter(
            created_at__date__gte=last_seven_days - timedelta(days=6)
        ).annotate(day=TruncDate('created_at')).values('day').annotate(total=Count('id')).values_list('day','total'))
        weekly_containers = [
            {'day': (last_seven_days - timedelta(days=i)).strftime('%d/%m'),
             'count': week_counts.get(last_seven_days - timedelta(days=i), 0)}
            for i in range(6, -1, -1)
        ]
        return Response({
            'active_boats_count': Boat.objects.filter(status='active').count(),
            'cargo_count': Cargo.objects.count(),
            'containers_count': container_count,
            'has_demo_containers': Container.objects.filter(container_number__startswith='DEMO-').exists(),
            'customs_pending_count': Cargo.objects.filter(status='at_customs').count(),
            'weekly_containers': weekly_containers,
            'recent_containers': recent_containers,
            'container_categories': {
                'dry': round(dry_count * 100 / container_count) if container_count else 0,
                'reefer': round(reefer_count * 100 / container_count) if container_count else 0,
                'dangerous': round(dangerous_count * 100 / container_count) if container_count else 0,
            },
            'users_count': users_count,
            'boats_count': boats_count,
            'ongoing_operations_count': ongoing_operations_count,
            'pending_invoices_count': pending_invoices_count,
            'berth_occupancy_percent': berth_occupancy_percent,
            'agencies_stats': agencies_stats,
            'satisfaction_avg': satisfaction_avg,
            'satisfaction_count': satisfaction_count,
            'monthly_stats': monthly_stats,
        })

class DashboardContainerView(APIView):
    """Persist the existing Admin dashboard form; no fabricated local-only rows."""
    permission_classes = [IsAuthenticated, HasRole]
    allowed_roles = ['Administrateur Système']

    def post(self, request):
        from django.db import transaction
        from uuid import uuid4
        from apps.cargo.models import Cargo, Container
        from apps.fleet.models import Boat
        fields = {k: str(request.data.get(k, '')).strip() for k in ('vessel', 'cargo', 'bay', 'status')}
        if any(not fields[k] for k in ('vessel', 'cargo', 'bay')):
            raise ValidationError({'detail': 'Nom du navire, description et travée sont obligatoires.'})
        if any(len(fields[k]) > 100 for k in ('vessel', 'cargo', 'bay')):
            raise ValidationError({'detail': 'Un champ dépasse 100 caractères.'})
        statuses = {label for _, label in Container.HANDLING_STATUS_CHOICES}
        if fields['status'] not in statuses:
            raise ValidationError({'status': 'Statut non reconnu.'})
        status_code = next(code for code, label in Container.HANDLING_STATUS_CHOICES if label == fields['status'])
        with transaction.atomic():
            cargo = Cargo.objects.create(
                reference=f'DASH-{uuid4().hex[:14].upper()}',
                category=fields['cargo'], boat=fields['vessel'],
                status='at_customs' if status_code == 'customs_hold' else ('in_transit' if status_code == 'in_transit' else 'at_port'),
                total_weight=0,
            )
            boat = Boat.objects.filter(name__iexact=fields['vessel']).first()
            Container.objects.create(
                container_number=f'CNT-{uuid4().hex[:14].upper()}',
                cargo=cargo, boat=boat,
                storage_bay=fields['bay'], handling_status=status_code,
                status='in_transit' if status_code == 'in_transit' else 'loaded',
            )
        return Response({'detail': 'Conteneur enregistré.'}, status=201)

    def delete(self, request, pk):
        from django.db import transaction
        from apps.cargo.models import Container
        with transaction.atomic():
            container = Container.objects.select_for_update().select_related('cargo').filter(pk=pk).first()
            if not container:
                return Response({'detail': 'Conteneur introuvable.'}, status=404)
            if not container.cargo.reference or not container.cargo.reference.startswith('DASH-'):
                return Response({'detail': 'Suppression uniquement via la gestion Cargaisons pour les autres conteneurs.'}, status=403)
            cargo = container.cargo
            container.delete()
            if not cargo.containers.exists():
                cargo.delete()
        return Response(status=204)
