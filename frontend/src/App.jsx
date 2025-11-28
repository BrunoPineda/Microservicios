import React, { useState, useEffect } from 'react'
import axios from 'axios'
import './index.css'
import Modal from './components/Modal'
import LoadingSpinner from './components/LoadingSpinner'
import AdminDashboard from './components/AdminDashboard'
import { validators, validateField } from './utils/validation'

// Usar directamente el API Gateway, no el proxy de Vite
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
const CLIENTS_DIRECT_URL = 'http://localhost:3001'
const QUOTES_DIRECT_URL = 'http://localhost:3002'

function App() {
  const [view, setView] = useState('client') // 'client', 'property', 'quote', 'admin'
  const [activeTab, setActiveTab] = useState('client')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const [clientId, setClientId] = useState(null)
  const [propertyId, setPropertyId] = useState(null)
  const [quote, setQuote] = useState(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [modalContent, setModalContent] = useState(null)
  const [validationErrors, setValidationErrors] = useState({})

  // Datos de ejemplo
  const datosEjemplo = {
    dni: '76455600',
    nombre: 'Bruno',
    apellido: 'Pineda',
    email: 'Brunoreto27@gmail.com',
    telefono: '972282310',
    fecha_nacimiento: '2025-11-25',
    ingresos_mensuales: '10000',
    deudas_actuales: '0',
  }

  // Formularios
  const [clientForm, setClientForm] = useState({
    dni: '',
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    fecha_nacimiento: '',
    ingresos_mensuales: '',
    deudas_actuales: '0',
  })

  const [propertyForm, setPropertyForm] = useState({
    direccion: '',
    ciudad: '',
    tipo_propiedad: 'casa',
    valor_avaluo: '',
    area_m2: '',
  })

  const [quoteForm, setQuoteForm] = useState({
    monto_solicitado: '',
    plazo_anos: '20',
  })

  // Breadcrumbs
  const getBreadcrumbs = () => {
    const breadcrumbs = [
      { label: 'Inicio', path: 'client' },
    ]
    
    if (activeTab === 'property' || activeTab === 'quote') {
      breadcrumbs.push({ label: 'Cliente', path: 'client' })
    }
    
    if (activeTab === 'quote') {
      breadcrumbs.push({ label: 'Propiedad', path: 'property' })
    }
    
    breadcrumbs.push({ 
      label: activeTab === 'client' ? 'Registrar Cliente' : 
             activeTab === 'property' ? 'Registrar Propiedad' : 
             'Solicitar Cotización',
      path: activeTab,
      current: true 
    })
    
    return breadcrumbs
  }

  // Inline Validation
  const validateInput = (name, value, validatorsList) => {
    const result = validateField(name, value, validatorsList)
    setValidationErrors(prev => ({
      ...prev,
      [name]: result
    }))
    return result.valid
  }

  const handleInputChange = (formType, field, value) => {
    if (formType === 'client') {
      setClientForm(prev => ({ ...prev, [field]: value }))
      
      // Validación en tiempo real
      if (field === 'dni') {
        validateInput('dni', value, [validators.dni])
      } else if (field === 'email') {
        validateInput('email', value, [validators.email])
      } else if (field === 'telefono') {
        validateInput('telefono', value, [validators.phone])
      } else if (field === 'fecha_nacimiento') {
        validateInput('fecha_nacimiento', value, [validators.date])
      } else if (['nombre', 'apellido'].includes(field)) {
        validateInput(field, value, [(v) => validators.required(v, field)])
      } else if (['ingresos_mensuales', 'deudas_actuales'].includes(field)) {
        validateInput(field, value, [(v) => validators.number(v, field)])
      }
    } else if (formType === 'property') {
      setPropertyForm(prev => ({ ...prev, [field]: value }))
      
      if (['direccion', 'ciudad'].includes(field)) {
        validateInput(field, value, [(v) => validators.required(v, field)])
      } else if (['valor_avaluo', 'area_m2'].includes(field)) {
        validateInput(field, value, [(v) => validators.number(v, field)])
      }
    } else if (formType === 'quote') {
      setQuoteForm(prev => ({ ...prev, [field]: value }))
      
      if (field === 'monto_solicitado') {
        validateInput(field, value, [(v) => validators.number(v, 'Monto solicitado')])
      }
    }
  }

  // Funciones de prueba
  const cargarDatosEjemplo = () => {
    setClientForm(datosEjemplo)
    setMessage({ type: 'success', text: 'Datos de ejemplo cargados.' })
  }

  const handleTestSubmit = async () => {
    setLoading(true)
    setMessage(null)

    try {
      let response;
      try {
        response = await axios.post(`${CLIENTS_DIRECT_URL}/clients/test`, {}, {
          timeout: 15000,
          headers: { 'Content-Type': 'application/json' }
        })
      } catch (directError) {
        response = await axios.post(`${API_URL}/clients/clients/test`, {}, {
          timeout: 15000,
          headers: { 'Content-Type': 'application/json' }
        })
      }
      
      if (response.data.client && response.data.client.id) {
        setClientId(response.data.client.id)
        setClientForm({
          dni: response.data.client.dni,
          nombre: response.data.client.nombre,
          apellido: response.data.client.apellido,
          email: response.data.client.email,
          telefono: response.data.client.telefono || '',
          fecha_nacimiento: response.data.client.fecha_nacimiento || '',
          ingresos_mensuales: response.data.client.ingresos_mensuales,
          deudas_actuales: response.data.client.deudas_actuales || '0',
        })
        setMessage({ type: 'success', text: response.data.message || 'Cliente de prueba creado exitosamente' })
        setTimeout(() => setActiveTab('property'), 2000)
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.details || error.message || 'Error al crear cliente de prueba'
      setMessage({ type: 'error', text: errorMessage })
    } finally {
      setLoading(false)
    }
  }

  const handleClientSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      let response;
      try {
        response = await axios.post(`${CLIENTS_DIRECT_URL}/clients`, clientForm, {
          timeout: 15000,
          headers: { 'Content-Type': 'application/json' }
        })
      } catch (directError) {
        response = await axios.post(`${API_URL}/clients/clients`, clientForm, {
          timeout: 15000,
          headers: { 'Content-Type': 'application/json' }
        })
      }
      
      setClientId(response.data.id)
      setMessage({ type: 'success', text: 'Cliente registrado exitosamente' })
      setTimeout(() => setActiveTab('property'), 1000)
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.details || error.message || 'Error al registrar cliente'
      setMessage({ type: 'error', text: errorMessage })
    } finally {
      setLoading(false)
    }
  }

  const handlePropertySubmit = async (e) => {
    e.preventDefault()
    if (!clientId) {
      setMessage({ type: 'error', text: 'Primero debe registrar un cliente' })
      return
    }

    setLoading(true)
    setMessage(null)

    try {
      let response;
      try {
        response = await axios.post(
          `${CLIENTS_DIRECT_URL}/clients/${clientId}/properties`,
          propertyForm,
          { timeout: 15000, headers: { 'Content-Type': 'application/json' } }
        )
      } catch (directError) {
        response = await axios.post(
          `${API_URL}/clients/clients/${clientId}/properties`,
          propertyForm,
          { timeout: 15000, headers: { 'Content-Type': 'application/json' } }
        )
      }
      
      setPropertyId(response.data.id)
      setMessage({ type: 'success', text: 'Propiedad registrada exitosamente' })
      setTimeout(() => setActiveTab('quote'), 1000)
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.details || error.message || 'Error al registrar propiedad'
      setMessage({ type: 'error', text: errorMessage })
    } finally {
      setLoading(false)
    }
  }

  const handleQuoteSubmit = async (e) => {
    e.preventDefault()
    if (!clientId) {
      setMessage({ type: 'error', text: 'Primero debe registrar un cliente' })
      return
    }

    setLoading(true)
    setMessage(null)
    setQuote(null)

    try {
      let response;
      try {
        response = await axios.post(
          `${QUOTES_DIRECT_URL}/quotes`,
          { client_id: clientId, property_id: propertyId, ...quoteForm },
          { timeout: 20000, headers: { 'Content-Type': 'application/json' } }
        )
      } catch (directError) {
        response = await axios.post(
          `${API_URL}/quotes/quotes`,
          { client_id: clientId, property_id: propertyId, ...quoteForm },
          { timeout: 20000, headers: { 'Content-Type': 'application/json' } }
        )
      }
      
      setQuote(response.data)
      setMessage({ type: 'success', text: 'Cotización solicitada. Procesando...' })
      pollQuoteStatus(response.data.id)
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.details || error.message || 'Error al solicitar cotización'
      setMessage({ type: 'error', text: errorMessage })
      setLoading(false)
    }
  }

  const pollQuoteStatus = async (quoteId) => {
    const maxAttempts = 30
    let attempts = 0

    const interval = setInterval(async () => {
      attempts++
      try {
        let response;
        try {
          response = await axios.get(`${QUOTES_DIRECT_URL}/quotes/${quoteId}`, { timeout: 5000 })
        } catch (directError) {
          response = await axios.get(`${API_URL}/quotes/quotes/${quoteId}`, { timeout: 5000 })
        }
        
        const updatedQuote = response.data

        if (updatedQuote.estado === 'COMPLETED' || updatedQuote.estado === 'REJECTED') {
          clearInterval(interval)
          setQuote(updatedQuote)
          setLoading(false)
          if (updatedQuote.estado === 'COMPLETED') {
            setMessage({ type: 'success', text: '¡Cotización completada exitosamente!' })
            setModalContent(
              <div>
                <h3 style={{ color: '#16a34a', marginBottom: '16px' }}>✅ Cotización Aprobada</h3>
                <div className="quote-result">
                  <div className="field"><span>Monto:</span><span className="value">S/ {parseFloat(updatedQuote.monto_solicitado).toLocaleString()}</span></div>
                  <div className="field"><span>Tasa:</span><span className="value">{updatedQuote.tasa_interes}%</span></div>
                  <div className="field"><span>TCEA:</span><span className="value">{updatedQuote.tcea}%</span></div>
                  <div className="field"><span>Cuota Mensual:</span><span className="value">S/ {parseFloat(updatedQuote.cuota_mensual).toLocaleString('es-PE', { minimumFractionDigits: 2 })}</span></div>
                </div>
              </div>
            )
            setShowModal(true)
          } else {
            setMessage({ type: 'error', text: `Cotización rechazada: ${updatedQuote.motivo_rechazo || 'No especificado'}` })
          }
        }
      } catch (error) {
        console.error(`[Poll ${attempts}] Error:`, error.message)
      }

      if (attempts >= maxAttempts) {
        clearInterval(interval)
        setLoading(false)
        setMessage({ type: 'error', text: 'Tiempo de espera agotado.' })
      }
    }, 2000)
  }

  const handleBreadcrumbClick = (path) => {
    if (path !== activeTab) {
      setActiveTab(path)
    }
  }

  return (
    <div>
      {/* Sticky Navigation con Logo */}
      <div className="sticky-nav">
        <div className="header">
          <div className="logo">
            <div className="logo-icon">B</div>
            <span>Brucorp</span>
          </div>
          <button 
            className={`hamburger ${mobileMenuOpen ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
        
        {/* Mobile Menu */}
        <div className={`mobile-menu ${mobileMenuOpen ? 'active' : ''}`}>
          <button className={`tab ${activeTab === 'admin' ? 'active' : ''}`} onClick={() => { setActiveTab('admin'); setMobileMenuOpen(false) }}>
            📊 Panel Admin
          </button>
          <button className={`tab ${activeTab === 'client' ? 'active' : ''}`} onClick={() => { setActiveTab('client'); setMobileMenuOpen(false) }}>
            1. Registrar Cliente
          </button>
          <button className={`tab ${activeTab === 'property' ? 'active' : ''}`} onClick={() => { setActiveTab('property'); setMobileMenuOpen(false) }} disabled={!clientId}>
            2. Registrar Propiedad
          </button>
          <button className={`tab ${activeTab === 'quote' ? 'active' : ''}`} onClick={() => { setActiveTab('quote'); setMobileMenuOpen(false) }} disabled={!clientId}>
            3. Solicitar Cotización
          </button>
        </div>
      </div>

      {/* Breadcrumbs */}
      {activeTab !== 'admin' && (
        <div className="breadcrumbs">
          {getBreadcrumbs().map((crumb, index) => (
            <React.Fragment key={index}>
              {index > 0 && <span> / </span>}
              {crumb.current ? (
                <span className="current">{crumb.label}</span>
              ) : (
                <a href="#" onClick={(e) => { e.preventDefault(); handleBreadcrumbClick(crumb.path) }}>
                  {crumb.label}
                </a>
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      <div className="container">
        <div className="card">
          <h1>🏠 Sistema de Cotización de Préstamos Hipotecarios</h1>
          
          {/* Navigation Tabs */}
          <div className="tabs">
            <button
              className={`tab ${activeTab === 'client' ? 'active' : ''}`}
              onClick={() => setActiveTab('client')}
            >
              1. Registrar Cliente
            </button>
            <button
              className={`tab ${activeTab === 'property' ? 'active' : ''}`}
              onClick={() => setActiveTab('property')}
              disabled={!clientId}
            >
              2. Registrar Propiedad
            </button>
            <button
              className={`tab ${activeTab === 'quote' ? 'active' : ''}`}
              onClick={() => setActiveTab('quote')}
              disabled={!clientId}
            >
              3. Solicitar Cotización
            </button>
            <button
              className={`tab ${activeTab === 'admin' ? 'active' : ''}`}
              onClick={() => setActiveTab('admin')}
            >
              📊 Panel Administración
            </button>
          </div>

          {message && (
            <div className={message.type === 'success' ? 'success' : 'error'}>
              {message.text}
            </div>
          )}

          {activeTab === 'admin' ? (
            <AdminDashboard />
          ) : (
            <>
              {activeTab === 'client' && (
            <form onSubmit={handleClientSubmit}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                <h2 style={{ margin: 0 }}>Datos del Cliente</h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="button" onClick={cargarDatosEjemplo} style={{ background: '#28a745', padding: '8px 16px', fontSize: '14px', marginBottom: 0 }}>
                    📝 Cargar Datos
                  </button>
                  <button type="button" onClick={handleTestSubmit} disabled={loading} style={{ background: '#17a2b8', padding: '8px 16px', fontSize: '14px', marginBottom: 0 }}>
                    🚀 Probar API
                  </button>
                </div>
              </div>
              
              <div className="form-group">
                <label>DNI *</label>
                <input
                  type="text"
                  value={clientForm.dni}
                  onChange={(e) => handleInputChange('client', 'dni', e.target.value)}
                  className={validationErrors.dni ? (validationErrors.dni.valid ? 'valid' : 'invalid') : ''}
                  required
                />
                {validationErrors.dni && (
                  <div className={`validation-message ${validationErrors.dni.valid ? 'valid' : 'invalid'}`}>
                    {validationErrors.dni.valid ? '✓' : '✗'} {validationErrors.dni.message}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Nombre *</label>
                <input
                  type="text"
                  value={clientForm.nombre}
                  onChange={(e) => handleInputChange('client', 'nombre', e.target.value)}
                  className={validationErrors.nombre ? (validationErrors.nombre.valid ? 'valid' : 'invalid') : ''}
                  required
                />
                {validationErrors.nombre && !validationErrors.nombre.valid && (
                  <div className="validation-message invalid">✗ {validationErrors.nombre.message}</div>
                )}
              </div>

              <div className="form-group">
                <label>Apellido *</label>
                <input
                  type="text"
                  value={clientForm.apellido}
                  onChange={(e) => handleInputChange('client', 'apellido', e.target.value)}
                  className={validationErrors.apellido ? (validationErrors.apellido.valid ? 'valid' : 'invalid') : ''}
                  required
                />
                {validationErrors.apellido && !validationErrors.apellido.valid && (
                  <div className="validation-message invalid">✗ {validationErrors.apellido.message}</div>
                )}
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={clientForm.email}
                  onChange={(e) => handleInputChange('client', 'email', e.target.value)}
                  className={validationErrors.email ? (validationErrors.email.valid ? 'valid' : 'invalid') : ''}
                  required
                />
                {validationErrors.email && (
                  <div className={`validation-message ${validationErrors.email.valid ? 'valid' : 'invalid'}`}>
                    {validationErrors.email.valid ? '✓' : '✗'} {validationErrors.email.message}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Teléfono</label>
                <input
                  type="text"
                  value={clientForm.telefono}
                  onChange={(e) => handleInputChange('client', 'telefono', e.target.value)}
                  className={validationErrors.telefono ? (validationErrors.telefono.valid ? 'valid' : 'invalid') : ''}
                />
                {validationErrors.telefono && (
                  <div className={`validation-message ${validationErrors.telefono.valid ? 'valid' : 'invalid'}`}>
                    {validationErrors.telefono.valid ? '✓' : '✗'} {validationErrors.telefono.message}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Fecha de Nacimiento</label>
                <input
                  type="date"
                  value={clientForm.fecha_nacimiento}
                  onChange={(e) => handleInputChange('client', 'fecha_nacimiento', e.target.value)}
                  className={validationErrors.fecha_nacimiento ? (validationErrors.fecha_nacimiento.valid ? 'valid' : 'invalid') : ''}
                />
                {validationErrors.fecha_nacimiento && !validationErrors.fecha_nacimiento.valid && (
                  <div className="validation-message invalid">✗ {validationErrors.fecha_nacimiento.message}</div>
                )}
              </div>

              <div className="form-group">
                <label>Ingresos Mensuales (S/) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={clientForm.ingresos_mensuales}
                  onChange={(e) => handleInputChange('client', 'ingresos_mensuales', e.target.value)}
                  className={validationErrors.ingresos_mensuales ? (validationErrors.ingresos_mensuales.valid ? 'valid' : 'invalid') : ''}
                  required
                />
                {validationErrors.ingresos_mensuales && !validationErrors.ingresos_mensuales.valid && (
                  <div className="validation-message invalid">✗ {validationErrors.ingresos_mensuales.message}</div>
                )}
              </div>

              <div className="form-group">
                <label>Deudas Actuales (S/)</label>
                <input
                  type="number"
                  step="0.01"
                  value={clientForm.deudas_actuales}
                  onChange={(e) => handleInputChange('client', 'deudas_actuales', e.target.value)}
                />
              </div>

              <button type="submit" disabled={loading}>
                {loading ? 'Registrando...' : 'Registrar Cliente'}
              </button>
            </form>
          )}

          {activeTab === 'property' && (
            <form onSubmit={handlePropertySubmit}>
              <h2>Datos de la Propiedad</h2>
              <div className="form-group">
                <label>Dirección *</label>
                <input
                  type="text"
                  value={propertyForm.direccion}
                  onChange={(e) => handleInputChange('property', 'direccion', e.target.value)}
                  className={validationErrors.direccion ? (validationErrors.direccion.valid ? 'valid' : 'invalid') : ''}
                  required
                />
                {validationErrors.direccion && !validationErrors.direccion.valid && (
                  <div className="validation-message invalid">✗ {validationErrors.direccion.message}</div>
                )}
              </div>
              <div className="form-group">
                <label>Ciudad *</label>
                <input
                  type="text"
                  value={propertyForm.ciudad}
                  onChange={(e) => handleInputChange('property', 'ciudad', e.target.value)}
                  className={validationErrors.ciudad ? (validationErrors.ciudad.valid ? 'valid' : 'invalid') : ''}
                  required
                />
                {validationErrors.ciudad && !validationErrors.ciudad.valid && (
                  <div className="validation-message invalid">✗ {validationErrors.ciudad.message}</div>
                )}
              </div>
              <div className="form-group">
                <label>Tipo de Propiedad *</label>
                <select
                  value={propertyForm.tipo_propiedad}
                  onChange={(e) => handleInputChange('property', 'tipo_propiedad', e.target.value)}
                  required
                >
                  <option value="casa">Casa</option>
                  <option value="departamento">Departamento</option>
                  <option value="terreno">Terreno</option>
                </select>
              </div>
              <div className="form-group">
                <label>Valor de Avalúo (S/) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={propertyForm.valor_avaluo}
                  onChange={(e) => handleInputChange('property', 'valor_avaluo', e.target.value)}
                  className={validationErrors.valor_avaluo ? (validationErrors.valor_avaluo.valid ? 'valid' : 'invalid') : ''}
                  required
                />
                {validationErrors.valor_avaluo && !validationErrors.valor_avaluo.valid && (
                  <div className="validation-message invalid">✗ {validationErrors.valor_avaluo.message}</div>
                )}
              </div>
              <div className="form-group">
                <label>Área (m²)</label>
                <input
                  type="number"
                  step="0.01"
                  value={propertyForm.area_m2}
                  onChange={(e) => handleInputChange('property', 'area_m2', e.target.value)}
                />
              </div>
              <button type="submit" disabled={loading}>
                {loading ? 'Registrando...' : 'Registrar Propiedad'}
              </button>
            </form>
          )}

          {activeTab === 'quote' && (
            <div>
              <form onSubmit={handleQuoteSubmit}>
                <h2>Solicitar Cotización</h2>
                <div className="form-group">
                  <label>Monto Solicitado (S/) *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={quoteForm.monto_solicitado}
                    onChange={(e) => handleInputChange('quote', 'monto_solicitado', e.target.value)}
                    className={validationErrors.monto_solicitado ? (validationErrors.monto_solicitado.valid ? 'valid' : 'invalid') : ''}
                    required
                  />
                  {validationErrors.monto_solicitado && !validationErrors.monto_solicitado.valid && (
                    <div className="validation-message invalid">✗ {validationErrors.monto_solicitado.message}</div>
                  )}
                </div>
                <div className="form-group">
                  <label>Plazo (años) *</label>
                  <select
                    value={quoteForm.plazo_anos}
                    onChange={(e) => handleInputChange('quote', 'plazo_anos', e.target.value)}
                    required
                  >
                    <option value="10">10 años</option>
                    <option value="15">15 años</option>
                    <option value="20">20 años</option>
                    <option value="25">25 años</option>
                    <option value="30">30 años</option>
                  </select>
                </div>
                <button type="submit" disabled={loading}>
                  {loading ? 'Procesando...' : 'Solicitar Cotización'}
                </button>
              </form>

              {loading && <LoadingSpinner text="Procesando cotización... Esto puede tomar unos momentos." />}

              {quote && quote.estado === 'COMPLETED' && (
                <div className="quote-result">
                  <h3>✅ Cotización Aprobada</h3>
                  <div className="field"><span>Monto Solicitado:</span><span className="value">S/ {parseFloat(quote.monto_solicitado).toLocaleString()}</span></div>
                  <div className="field"><span>Plazo:</span><span className="value">{quote.plazo_anos} años</span></div>
                  <div className="field"><span>Tasa de Interés:</span><span className="value">{quote.tasa_interes}%</span></div>
                  <div className="field"><span>TCEA:</span><span className="value">{quote.tcea}%</span></div>
                  <div className="field"><span>Cuota Mensual:</span><span className="value">S/ {parseFloat(quote.cuota_mensual).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
                  <div className="field"><span>Score de Riesgo:</span><span className="value">{quote.score_riesgo}</span></div>
                </div>
              )}

              {quote && quote.estado === 'REJECTED' && (
                <div className="quote-result" style={{ background: '#fee', borderLeftColor: '#c33' }}>
                  <h3>❌ Cotización Rechazada</h3>
                  <p><strong>Motivo:</strong> {quote.motivo_rechazo || 'No especificado'}</p>
                  {quote.score_riesgo && <p><strong>Score de Riesgo:</strong> {quote.score_riesgo}</p>}
                </div>
              )}
            </div>
          )}
            </>
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Cotización Completada">
        {modalContent}
      </Modal>
    </div>
  )
}

export default App
