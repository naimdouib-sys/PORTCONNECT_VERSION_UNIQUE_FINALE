from rest_framework.routers import DefaultRouter
from django.urls import path
from .views import UserViewSet, RoleViewSet, PermissionViewSet, MeView, ChangePasswordView
from .views import AdminStatsView, DashboardContainerView

router = DefaultRouter()
router.register('users', UserViewSet, basename='user')
router.register('roles', RoleViewSet, basename='role')
router.register('permissions', PermissionViewSet, basename='permission')
urlpatterns = router.urls
urlpatterns += [
	path('admin-stats/', AdminStatsView.as_view(), name='admin-stats'),
    path('dashboard-containers/', DashboardContainerView.as_view(), name='dashboard-containers'),
    path('dashboard-containers/<int:pk>/', DashboardContainerView.as_view(), name='dashboard-container-detail'),
     path('me/', MeView.as_view(), name='me'),
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),

]