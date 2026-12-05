import './AuthLayout.css'

export default function AuthLayout({ children }) {
  return (
    <div className="auth-layout-root">
      {/* Full Screen Background Video */}
      <video className="bg-video" autoPlay loop muted playsInline>
        <source src="\video.mp4" type="video/mp4" />
      </video>

      {/* Dark Overlay for Contrast */}
      <div className="video-overlay"></div>

      {/* Auth Content Wrapper */}
      <div className="auth-layout-content">
        {children}
      </div>
    </div>
  )
}