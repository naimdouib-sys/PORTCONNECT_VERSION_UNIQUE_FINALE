from django.http import FileResponse, HttpResponse
from django.conf import settings
from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from apps.core.permissions import RoleWritePermission, HasRole
from .models import Document, Notification, AuditLog
from .serializers import DocumentSerializer, NotificationSerializer, AuditLogSerializer


class DocumentViewSet(viewsets.ModelViewSet):
    queryset = Document.objects.select_related('arrival__voyage').all()
    serializer_class = DocumentSerializer
    permission_classes = [permissions.IsAuthenticated, RoleWritePermission]
    allowed_roles = ['Coordinateur Opérations', 'Administrateur Système']

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.is_superuser or (user.role and user.role.name == 'Administrateur Système'):
            return qs
        if not user.agency_id:
            return qs.none()
        return qs.filter(arrival__voyage__agency_id=user.agency_id)

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        doc = self.get_object()  # agency-filtered, JWT-protected
        if not doc.file:
            raise PermissionDenied('Fichier indisponible.')
        if settings.DEBUG:
            return FileResponse(doc.file.open('rb'), as_attachment=True, filename=doc.file.name.rsplit('/', 1)[-1])
        # Nginx's internal location is not publicly accessible. Avoid sharing direct /media URLs.
        from urllib.parse import quote
        response = HttpResponse(content_type='application/octet-stream')
        response['X-Accel-Redirect'] = '/_protected_media/' + quote(doc.file.name, safe='/')
        response['Content-Disposition'] = 'attachment; filename="document-%s"' % doc.pk
        response['Cache-Control'] = 'private, no-store'
        return response


class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ['get', 'head', 'options', 'patch']

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

    @action(detail=True, methods=['patch'])
    def mark_as_read(self, request, pk=None):
        notification = self.get_object()
        notification.is_read = True
        notification.save(update_fields=['is_read'])
        return Response({'status': 'notification lue'})


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.select_related('user').all().order_by('-created_at')
    serializer_class = AuditLogSerializer
    permission_classes = [permissions.IsAuthenticated, HasRole]
    allowed_roles = ['Administrateur Système']
