/* eslint-disable no-unused-vars -- archived legacy menu, not used by app router */
const adminMenus = [
  { label: 'Dashboard', icon: 'bi-grid-1x2', path: '/admin/dashboard' },
  {
    label: 'Storage',
    icon: 'bi-box-seam',
    children: [
      { label: 'Warehouse Map', path: '/admin/warehouse-map' },
      { label: 'Shipments', path: '/admin/storage-shipments' },
    ],
  },
  {
    label: 'Shipments',
    icon: 'bi-boxes',
    children: [
      { label: 'Register Cargo', path: '/admin/register-cargo' },
      { label: 'Cargo Management', path: '/admin/cargo-management' },
      { label: 'Warehouse Ops', path: '/admin/warehouse-ops' },
    ],
  },
  {
    label: 'Equipment',
    icon: 'bi-truck',
    children: [
      { label: 'Assets', path: '/admin/assets' },
      { label: 'Maintenance', path: '/admin/maintenance' },
    ],
  },
  { label: 'Reports', icon: 'bi-file-earmark-text', path: '/admin/reports' },
  { label: 'Companies', icon: 'bi-diagram-3-fill', path: '/admin/companies' },
  { label: 'Settings', icon: 'bi-gear', path: '/admin/settings' },
]