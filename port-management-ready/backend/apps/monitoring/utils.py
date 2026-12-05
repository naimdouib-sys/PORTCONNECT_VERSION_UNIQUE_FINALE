from .models import AuditLog


def log_audit(request, action, entity):
    try:
        xff = request.META.get('HTTP_X_FORWARDED_FOR')
        if xff:
            ip = xff.split(',')[0].strip()
        else:
            ip = request.META.get('REMOTE_ADDR')
    except Exception:
        ip = None

    user = getattr(request, 'user', None)
    if user and not user.is_authenticated:
        user = None

    # Mark request so middleware won't duplicate the log
    try:
        setattr(request, '_audit_logged', True)
    except Exception:
        pass

    AuditLog.objects.create(user=user, action=action, entity=entity, ip_address=ip)
