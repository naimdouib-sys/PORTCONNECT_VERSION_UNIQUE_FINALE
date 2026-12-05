from config.health import health
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import TokenRefreshView
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from apps.accounts.views import (
    CustomTokenObtainPairView,
    LogoutView,
    RegisterView,
    RequestPasswordResetView,
    ResetPasswordConfirmView,
)

urlpatterns = [
    path('api/health/', health, name='health'),
    path('django-admin/', admin.site.urls),

    # Auth JWT
    path('api/auth/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/logout/', LogoutView.as_view(), name='logout'),
    path('api/auth/register/', RegisterView.as_view(), name='register'),
    path('api/auth/password-reset/', RequestPasswordResetView.as_view(), name='password_reset'),
    path('api/auth/password-reset-confirm/', ResetPasswordConfirmView.as_view(), name='password_reset_confirm'),

    # Apps
    path('api/accounts/', include('apps.accounts.urls')),
    path('api/companies/', include('apps.companies.urls')),
    path('api/partners/', include('apps.partners.urls')),
    path('api/fleet/', include('apps.fleet.urls')),
    path('api/clients/', include('apps.clients.urls')),
    path('api/cargo/', include('apps.cargo.urls')),
    path('api/operations/', include('apps.operations.urls')),
    path('api/finance/', include('apps.finance.urls')),
    path('api/monitoring/', include('apps.monitoring.urls')),
    

    # Docs
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/schema/swagger-ui/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)