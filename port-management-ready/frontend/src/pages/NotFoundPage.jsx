import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="d-flex flex-column justify-content-center align-items-center vh-100">
      <i className="bi bi-emoji-frown display-1 text-muted mb-3"></i>
      <h2>Page introuvable</h2>
      <p className="text-muted">La page que vous recherchez n'existe pas.</p>
      <Link to="/dashboard" className="btn btn-primary">Retour au tableau de bord</Link>
    </div>
  )
}
