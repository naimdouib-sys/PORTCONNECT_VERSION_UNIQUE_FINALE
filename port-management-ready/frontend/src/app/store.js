import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import fleetReducer from '../features/fleet/fleetSlice'
import positionReducer from '../features/fleet/positionSlice'
import partnersReducer from '../features/partners/partnersSlice'
import clientsReducer from '../features/clients/clientsSlice'
import cargoReducer from '../features/cargo/cargoSlice'
import operationsReducer from '../features/operations/operationsSlice'
import financeReducer from '../features/finance/financeSlice'
import adminStatsReducer from '../features/admin/adminStatsSlice'
import employeeStatsReducer from '../features/operations/employeeStatsSlice'
import companyReducer from '../features/company/companySlice'
import companiesReducer from '../features/companies/companiesSlice'
import portsReducer from '../features/companies/portsSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    fleet: fleetReducer,
    positions: positionReducer,
    partners: partnersReducer,
    clients: clientsReducer,
    cargo: cargoReducer,
    operations: operationsReducer,
    finance: financeReducer,
    adminStats: adminStatsReducer,
    employeeStats: employeeStatsReducer,
    company: companyReducer,
    companies: companiesReducer,
    ports: portsReducer,
  },
})