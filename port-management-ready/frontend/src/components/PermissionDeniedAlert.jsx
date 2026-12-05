import { useEffect, useState } from 'react'

// Visible feedback whenever an API rejects an unauthorized employee action.
// The backend remains the authority; this component cannot grant permissions.
export default function PermissionDeniedAlert() {
  const [notice, setNotice] = useState(null)
  useEffect(() => {
    let timeout
    const handleDenied = (event) => {
      setNotice(event.detail?.message || "Vous n'avez pas l'autorisation d'effectuer cette action.")
      window.clearTimeout(timeout)
      timeout = window.setTimeout(() => setNotice(null), 6500)
    }
    window.addEventListener('port-management:permission-denied', handleDenied)
    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener('port-management:permission-denied', handleDenied)
    }
  }, [])

  if (!notice) return null
  return (
    <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 1080, maxWidth: 'min(460px, 100%)' }} role="status" aria-live="assertive">
      <div className="alert alert-warning alert-dismissible shadow-sm mb-0" role="alert">
        <i className="bi bi-shield-lock-fill me-2" aria-hidden="true"></i>
        {notice}
        <button type="button" className="btn-close" aria-label="Fermer" onClick={() => setNotice(null)}></button>
      </div>
    </div>
  )
}
