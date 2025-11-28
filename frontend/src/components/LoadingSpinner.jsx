import React from 'react'

function LoadingSpinner({ text = 'Cargando...' }) {
  return (
    <div className="loading">
      <div className="loading-spinner"></div>
      <span className="loading-text">{text}</span>
    </div>
  )
}

export default LoadingSpinner

