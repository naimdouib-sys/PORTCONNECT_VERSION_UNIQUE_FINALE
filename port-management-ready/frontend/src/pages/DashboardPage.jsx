import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../features/auth/authSlice';

const DashboardPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const roleName = user?.role_detail?.name || user?.role || '—';

  return (
    <div className="d-flex vh-100">
      {/* Sidebar */}
      <nav className="d-flex flex-column bg-dark text-white p-3" style={{ width: 250 }}>
        <h4 className="mb-4">
          <i className="bi bi-water me-2"></i>
          Port Management
        </h4>

        <hr className="text-secondary" />

        <ul className="nav nav-pills flex-column">
          <li className="nav-item">
            <a className="nav-link text-white active" href="#">
              <i className="bi bi-speedometer2 me-2"></i>
              Dashboard
            </a>
          </li>
          <li className="nav-item">
            <a className="nav-link text-white" href="#">
              <i className="bi bi-building me-2"></i>
              Companies
            </a>
          </li>
          <li className="nav-item">
            <a className="nav-link text-white" href="#">
              <i className="bi bi-geo-alt me-2"></i>
              Ports
            </a>
          </li>
          <li className="nav-item">
            <a className="nav-link text-white" href="#">
              <i className="bi bi-people me-2"></i>
              Users
            </a>
          </li>
        </ul>

        <hr className="text-secondary mt-auto" />

        <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
          <i className="bi bi-box-arrow-left me-2"></i>
          Déconnexion
        </button>
      </nav>

      {/* Main content */}
      <main className="flex-grow-1 bg-light p-4 overflow-auto">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="mb-0">Dashboard</h2>
          <div className="text-end">
            <small className="text-muted">
              {user?.first_name} {user?.last_name}
            </small>
            <br />
            <span className="badge bg-primary">{roleName}</span>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-md-4">
            <div className="card text-white bg-primary">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="card-title mb-0">Companies</h6>
                    <h2 className="mt-2 mb-0">—</h2>
                  </div>
                  <i className="bi bi-building fs-1 opacity-50"></i>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card text-white bg-success">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="card-title mb-0">Ports</h6>
                    <h2 className="mt-2 mb-0">—</h2>
                  </div>
                  <i className="bi bi-geo-alt fs-1 opacity-50"></i>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card text-white bg-info">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="card-title mb-0">Users</h6>
                    <h2 className="mt-2 mb-0">—</h2>
                  </div>
                  <i className="bi bi-people fs-1 opacity-50"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card mt-4">
          <div className="card-header">
            <h5 className="mb-0">Bienvenue, {user?.username}!</h5>
          </div>
          <div className="card-body">
            <p className="card-text">
              Bienvenue dans le système de gestion portuaire. Utilisez la barre
              latérale pour naviguer entre les différentes sections.
            </p>
            <table className="table table-sm mt-3" style={{ maxWidth: 400 }}>
              <tbody>
                <tr>
                  <th scope="row">Nom d&apos;utilisateur</th>
                  <td>{user?.username}</td>
                </tr>
                <tr>
                  <th scope="row">Email</th>
                  <td>{user?.email || '—'}</td>
                </tr>
                <tr>
                  <th scope="row">Rôle</th>
                  <td>{roleName}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
