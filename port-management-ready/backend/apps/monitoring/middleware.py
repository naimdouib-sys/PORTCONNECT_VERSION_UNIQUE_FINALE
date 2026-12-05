from django.urls import resolve
from django.utils.deprecation import MiddlewareMixin
from .models import AuditLog


class AuditLoggingMiddleware(MiddlewareMixin):
    """Log successful write actions (create/update/delete) with user and path.

    This middleware runs after the view and records POST/PUT/PATCH/DELETE
    requests that returned a successful status (<400). It records the
    authenticated user, the HTTP method as action, and an entity inferred
    from the resolved view name or request path.
    """

    WRITE_METHODS = ('POST', 'PUT', 'PATCH', 'DELETE')

    def process_response(self, request, response):
        try:
            if request.method not in self.WRITE_METHODS:
                return response

            # Only log successful responses
            if response.status_code >= 400:
                return response

            user = getattr(request, 'user', None)
            if not user or not user.is_authenticated:
                # Optionally log anonymous actions, skip for now
                return response

            # Skip if the view already logged the action using log_audit
            if getattr(request, '_audit_logged', False):
                return response

            # Try to resolve a meaningful entity name from the view
            entity = None
            try:
                match = resolve(request.path_info)
                # prefer view_name if available
                entity = match.view_name or getattr(match.func, '__name__', None)
                # Some DRF viewset actions have a view_class attribute
                view_cls = getattr(match.func, 'view_class', None)
                if view_cls is not None:
                    # try to get model name from queryset if present
                    queryset = getattr(view_cls, 'queryset', None)
                    if queryset is not None:
                        entity = queryset.model.__name__
            except Exception:
                entity = None

            if not entity:
                entity = request.path

            # Build action string e.g. 'DELETE' or 'PATCH'
            action = request.method.lower()

            # Get client IP
            xff = request.META.get('HTTP_X_FORWARDED_FOR')
            if xff:
                ip = xff.split(',')[0].strip()
            else:
                ip = request.META.get('REMOTE_ADDR')

            # Avoid duplicate logs: if a similar audit entry exists in the
            # last N seconds, skip creating another one. This handles cases
            # where views call `log_audit()` and middleware also attempts to log.
            from django.utils import timezone
            from datetime import timedelta
            recent_threshold = timezone.now() - timedelta(seconds=2)
            exists = AuditLog.objects.filter(
                user=user, action=action, entity=entity, created_at__gte=recent_threshold
            ).exists()
            if not exists:
                AuditLog.objects.create(user=user, action=action, entity=entity, ip_address=ip)
        except Exception:
            # Never break the response due to logging failure
            pass

        return response
