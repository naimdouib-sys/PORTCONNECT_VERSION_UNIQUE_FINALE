import { Routes, Route, Navigate } from 'react-router-dom'

import AuthPage from '../pages/AuthPage'
import ForgotPasswordPage from '../pages/ForgotPasswordPage'
import ResetPasswordPage from '../pages/ResetPasswordPage'
import UnauthorizedPage from '../pages/UnauthorizedPage'
import NotFoundPage from '../pages/NotFoundPage'
import DashboardRouter from '../pages/DashboardRouter'
import RoleRoute from '../components/RoleRoute'
import ProfilePage from '../pages/Profile'
import SpaceDashboard from '../pages/SpaceDashboard'

import ProfileLayout from '../components/layout/ProfileLayout'

import AdminLayout from '../components/layout/AdminLayout'
import AdminDashboard from '../admin/pages/AdminDashboard'
import UsersPage from '../admin/pages/UsersPage'
import RolesPage from '../admin/pages/RolesPage'
import PermissionsPage from '../admin/pages/PermissionsPage'
import CompaniesPage from '../admin/pages/CompaniesPage'
import PartnersOverviewPage from '../admin/pages/PartnersOverviewPage'
import ClientsOverviewPage from '../admin/pages/ClientsOverviewPage'
import AgenciesOverviewPage from '../admin/pages/AgenciesOverviewPage'
import AuditLogPage from '../admin/pages/AuditLogPage'

import EmployeeLayout from '../components/layout/EmployeeLayout'
import EmployeeDashboard from '../employee/pages/EmployeeDashboard'
import FleetPage from '../employee/pages/FleetPage'
import TrackingPage from '../employee/pages/TrackingPage'
import ClientsPage from '../employee/pages/ClientsPage'
import AgenciesPage from '../employee/pages/AgenciesPage'
import PortsPage from '../employee/pages/PortsPage'
import CargoPage from '../employee/pages/CargoPage'
import ProductPage from '../employee/pages/ProductPage'
import VoyagesPage from '../employee/pages/VoyagesPage'
import ArrivalsPage from '../employee/pages/ArrivalsPage'
import ReservationsPage from '../employee/pages/ReservationsPage'
import PortDetailPage from '../employee/pages/PortDetailPage'
import MaintenancePage from '../employee/pages/MaintenancePage'
import PartnersManagementPage from '../employee/pages/PartnersManagementPage'

import FinanceLayout from '../components/layout/FinanceLayout'
import FinanceDashboard from '../features/finance/pages/FinanceDashboard'
import InvoicesPage from '../features/finance/pages/InvoicesPage'
import GenerateInvoicePage from '../features/finance/pages/GenerateInvoicePage'
import InvoiceDetailPage from '../features/finance/pages/InvoiceDetailPage'
import PaymentsPage from '../features/finance/pages/PaymentsPage'

export default function AppRouter() {
  return (
    <Routes>
      {/* ===== ROUTES PUBLIQUES ===== */}
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<AuthPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password/:uidb64/:token" element={<ResetPasswordPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Redirection automatique selon rôle après connexion */}
      <Route
        path="/dashboard"
        element={
          <RoleRoute>
            <DashboardRouter />
          </RoleRoute>
        }
      />

      {/* ===== ROUTE PROFIL (accessible à tous les rôles via /profile) ===== */}
      <Route
        path="/profile"
        element={
          <RoleRoute>
            <ProfileLayout />
          </RoleRoute>
        }
      >
        <Route index element={<ProfilePage />} />
      </Route>

      {/* ===== ESPACE ADMIN ===== */}
      <Route path="/admin/dashboard" element={<RoleRoute allowedRoles={['Administrateur Système']}><AdminLayout><AdminDashboard /></AdminLayout></RoleRoute>} />
      <Route path="/admin/users" element={<RoleRoute allowedRoles={['Administrateur Système']}><AdminLayout><UsersPage /></AdminLayout></RoleRoute>} />
      <Route path="/admin/roles" element={<RoleRoute allowedRoles={['Administrateur Système']}><AdminLayout><RolesPage /></AdminLayout></RoleRoute>} />
      <Route path="/admin/permissions" element={<RoleRoute allowedRoles={['Administrateur Système']}><AdminLayout><PermissionsPage /></AdminLayout></RoleRoute>} />
      <Route path="/admin/companies" element={<RoleRoute allowedRoles={['Administrateur Système']}><AdminLayout><CompaniesPage /></AdminLayout></RoleRoute>} />
      <Route path="/admin/partners-overview" element={<RoleRoute allowedRoles={['Administrateur Système']}><AdminLayout><PartnersOverviewPage /></AdminLayout></RoleRoute>} />
      <Route path="/admin/clients-overview" element={<RoleRoute allowedRoles={['Administrateur Système']}><AdminLayout><ClientsOverviewPage /></AdminLayout></RoleRoute>} />
      <Route path="/admin/agencies-overview" element={<RoleRoute allowedRoles={['Administrateur Système']}><AdminLayout><AgenciesOverviewPage /></AdminLayout></RoleRoute>} />
      <Route path="/admin/audit-logs" element={<RoleRoute allowedRoles={['Administrateur Système']}><AdminLayout><AuditLogPage /></AdminLayout></RoleRoute>} />
      <Route path="/admin/port-space" element={<RoleRoute allowedRoles={['Administrateur Système']}><AdminLayout><SpaceDashboard /></AdminLayout></RoleRoute>} />

      {/* ===== ESPACE EMPLOYÉ ===== */}
      <Route
        path="/employee"
        element={
          <RoleRoute allowedRoles={['Responsable Flotte', 'Coordinateur Opérations', 'Responsable Tracking', 'Gestionnaire Cargaisons', 'Gestionnaire Clients', 'Employé']} requiredPermissions={['view_ports', 'view_voyages', 'view_arrivals', 'view_boats', 'view_tracking', 'view_clients', 'view_agencies', 'view_cargo', 'manage_products', 'manage_maintenance', 'view_docks', 'view_owners', 'view_shipping_companies', 'manage_reservations']}>
            <EmployeeLayout />
          </RoleRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<EmployeeDashboard />} />
        <Route path="fleet" element={<RoleRoute requiredPermissions={['view_boats']}><FleetPage /></RoleRoute>} />
        <Route path="clients" element={<RoleRoute requiredPermissions={['view_clients']}><ClientsPage /></RoleRoute>} />
        <Route path="agencies" element={<RoleRoute requiredPermissions={['view_agencies']}><AgenciesPage /></RoleRoute>} />
        <Route path="ports" element={<RoleRoute requiredPermissions={['view_ports']}><PortsPage /></RoleRoute>} />
        <Route path="ports/:id" element={<RoleRoute requiredPermissions={['view_ports']}><PortDetailPage /></RoleRoute>} />
        <Route path="cargo" element={<RoleRoute requiredPermissions={['view_cargo']}><CargoPage /></RoleRoute>} />
        <Route path="products" element={<RoleRoute requiredPermissions={['manage_products']}><ProductPage /></RoleRoute>} />
        <Route path="voyages" element={<RoleRoute requiredPermissions={['view_voyages']}><VoyagesPage /></RoleRoute>} />
        <Route path="arrivals" element={<RoleRoute requiredPermissions={['view_arrivals']}><ArrivalsPage /></RoleRoute>} />
        <Route path="reservations" element={<RoleRoute requiredPermissions={['view_docks', 'manage_reservations']}><ReservationsPage /></RoleRoute>} />
        <Route path="port-space" element={<RoleRoute requiredPermissions={['view_docks']}><SpaceDashboard /></RoleRoute>} />
        <Route path="tracking" element={<RoleRoute requiredPermissions={['view_tracking']}><TrackingPage /></RoleRoute>} />
        <Route path="maintenances" element={<RoleRoute requiredPermissions={['manage_maintenance']}><MaintenancePage /></RoleRoute>} />
        <Route path="partners" element={<RoleRoute requiredPermissions={['view_owners', 'view_shipping_companies']}><PartnersManagementPage /></RoleRoute>} />
      </Route>

      {/* ===== ESPACE FINANCE ===== */}
      <Route path="/finance/dashboard" element={<RoleRoute requiredPermissions={['view_invoices']}><FinanceLayout><FinanceDashboard /></FinanceLayout></RoleRoute>} />
      <Route path="/finance/invoices" element={<RoleRoute requiredPermissions={['view_invoices']}><FinanceLayout><InvoicesPage /></FinanceLayout></RoleRoute>} />
      <Route path="/finance/invoices/new" element={<RoleRoute requiredPermissions={['generate_invoice']}><FinanceLayout><GenerateInvoicePage /></FinanceLayout></RoleRoute>} />
      <Route path="/finance/invoices/:id" element={<RoleRoute requiredPermissions={['view_invoices']}><FinanceLayout><InvoiceDetailPage /></FinanceLayout></RoleRoute>} />
      <Route path="/finance/payments" element={<RoleRoute requiredPermissions={['manage_payments']}><FinanceLayout><PaymentsPage /></FinanceLayout></RoleRoute>} />

      {/* ===== FALLBACKS ===== */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}