import { Link } from 'react-router-dom'

export default function UnauthorizedPage() {
  return (
    <div className="d-flex flex-column justify-content-center align-items-center vh-100">
      <i className="bi bi-shield-lock display-1 text-danger mb-3"></i>
      <h2>Accès refusé</h2>
      <p className="text-muted">Vous n'avez pas l'autorisation d'accéder à cette page avec votre rôle actuel. Contactez un administrateur si vous avez besoin d'un accès.</p>
      <Link to="/dashboard" className="btn btn-primary">Retour au tableau de bord</Link>
    </div>
  )
}