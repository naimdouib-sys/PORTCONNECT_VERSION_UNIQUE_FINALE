from apps.monitoring.models import AuditLog


class AuditLogMixin:
    """À ajouter aux ViewSets qu'on veut auditer.
    Remplace tout signal post_save/post_delete existant pour ce même modèle."""

    def _log_action(self, action, instance):
        AuditLog.objects.create(
            user=self.request.user if self.request.user.is_authenticated else None,
            action=action,
            entity=instance.__class__.__name__,
            ip_address=self.request.META.get('REMOTE_ADDR'),
        )

    def perform_create(self, serializer):
        instance = serializer.save()
        self._log_action('create', instance)

    def perform_update(self, serializer):
        instance = serializer.save()
        self._log_action('update', instance)

    def perform_destroy(self, instance):
        self._log_action('delete', instance)
        instance.delete()