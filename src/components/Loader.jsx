export default function Loader({ name }) {
  return (
    <div className="loader">
      <div className="loader-orbit" aria-hidden="true">
        <span className="loader-dot" />
      </div>
      <div className="loader-logo">
        <span className="loader-mark">A&amp;M</span>
        <span className="loader-name">{name}</span>
      </div>
      <div className="loader-bar" aria-hidden="true">
        <div className="loader-bar-fill" />
      </div>
      <p className="loader-text">Preparando tu tienda...</p>
    </div>
  )
}
