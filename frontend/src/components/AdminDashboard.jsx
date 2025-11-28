import React, { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { io } from 'socket.io-client'
import Modal from './Modal'
import LoadingSpinner from './LoadingSpinner'
import './AdminDashboard.css'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
)

const API_URL = 'http://localhost:3005'
const WS_URL = 'http://localhost:3005'

function AdminDashboard() {
  const [clients, setClients] = useState([])
  const [filteredClients, setFilteredClients] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedClient, setSelectedClient] = useState(null)
  const [showNotifyModal, setShowNotifyModal] = useState(false)
  const [notificationEmail, setNotificationEmail] = useState('')
  const [notificationMessage, setNotificationMessage] = useState('')
  const [selectedQuote, setSelectedQuote] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const socketRef = useRef(null)

  useEffect(() => {
    // Conectar WebSocket
    socketRef.current = io(WS_URL, {
      transports: ['websocket', 'polling']
    })

    socketRef.current.on('connect', () => {
      console.log('✅ Conectado a WebSocket')
      socketRef.current.emit('join-admin')
    })

    socketRef.current.on('notification-sent', (data) => {
      console.log('📧 Notificación enviada:', data)
      // Actualizar datos en tiempo real
      loadData()
    })

    socketRef.current.on('client-created', (data) => {
      console.log('👤 Nuevo cliente:', data)
      loadData()
    })

    socketRef.current.on('quote-completed', (data) => {
      console.log('💼 Cotización completada:', data)
      loadData()
    })

    loadData()

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
      }
    }
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [clientsRes, statsRes] = await Promise.all([
        axios.get(`${API_URL}/admin/clients`),
        axios.get(`${API_URL}/admin/stats`),
      ])
      setClients(clientsRes.data)
      setFilteredClients(clientsRes.data)
      setStats(statsRes.data)
    } catch (error) {
      console.error('Error cargando datos:', error)
      // Si falla, intentar cada 5 segundos
      setTimeout(loadData, 5000)
    } finally {
      setLoading(false)
    }
  }

  const handleNotifyApproval = async () => {
    if (!selectedClient || !selectedQuote) return

    try {
      await axios.post(`${API_URL}/admin/notify-approval`, {
        clientId: selectedClient.id,
        quoteId: selectedQuote.id,
        email: notificationEmail,
        customMessage: notificationMessage,
      })
      alert('✅ Notificación enviada exitosamente')
      setShowNotifyModal(false)
      setSelectedClient(null)
      setSelectedQuote(null)
      setNotificationEmail('')
      setNotificationMessage('')
    } catch (error) {
      console.error('Error enviando notificación:', error)
      alert('❌ Error al enviar notificación')
    }
  }

  const openNotifyModal = (client, quote) => {
    setSelectedClient(client)
    setSelectedQuote(quote)
    setNotificationEmail(client.email)
    setNotificationMessage(
      `Su préstamo de S/ ${quote.monto_solicitado} ha sido aprobado.\n\n` +
      `Detalles:\n` +
      `- Monto: S/ ${quote.monto_solicitado}\n` +
      `- Tasa de Interés: ${quote.tasa_interes}%\n` +
      `- TCEA: ${quote.tcea}%\n` +
      `- Cuota Mensual: S/ ${quote.cuota_mensual}\n` +
      `- Plazo: ${quote.plazo_anos} años\n\n` +
      `¡Felicidades! Su crédito ha sido aprobado.`
    )
    setShowNotifyModal(true)
  }

  // Datos para gráficos
  const lineChartData = stats ? {
    labels: ['Clientes', 'Cotizaciones', 'Propiedades', 'Aprobados'],
    datasets: [{
      label: 'Estadísticas Generales',
      data: [
        stats.totalClients,
        stats.totalQuotes,
        stats.totalProperties,
        stats.approvedQuotes,
      ],
      borderColor: '#22c55e',
      backgroundColor: 'rgba(34, 197, 94, 0.1)',
      tension: 0.4,
    }],
  } : null

  const barChartData = stats ? {
    labels: ['Aprobados', 'Pendientes'],
    datasets: [{
      label: 'Estado de Cotizaciones',
      data: [stats.approvedQuotes, stats.pendingQuotes],
      backgroundColor: ['#22c55e', '#f59e0b'],
    }],
  } : null

  const doughnutData = stats ? {
    labels: ['Aprobados', 'Pendientes', 'Rechazados'],
    datasets: [{
      data: [
        stats.approvedQuotes || 0,
        stats.pendingQuotes || 0,
        stats.rejectedQuotes || 0,
      ],
      backgroundColor: ['#22c55e', '#f59e0b', '#ef4444'],
    }],
  } : null

  if (loading) {
    return (
      <div className="admin-container">
        <LoadingSpinner text="Cargando dashboard..." />
      </div>
    )
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>🏦 Dashboard Administrativo - Brucorp</h1>
        <button onClick={loadData} className="refresh-btn">🔄 Actualizar</button>
      </div>

      {/* Estadísticas */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <h3>{stats.totalClients}</h3>
              <p>Total Clientes</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💼</div>
            <div className="stat-info">
              <h3>{stats.totalQuotes}</h3>
              <p>Cotizaciones</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏠</div>
            <div className="stat-info">
              <h3>{stats.totalProperties}</h3>
              <p>Propiedades</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <h3>{stats.approvedQuotes}</h3>
              <p>Aprobados</p>
            </div>
          </div>
        </div>
      )}

      {/* Gráficos */}
      {stats && (
        <div className="charts-grid">
          <div className="chart-card">
            <h3>Estadísticas Generales</h3>
            {lineChartData && <Line data={lineChartData} options={{ responsive: true, maintainAspectRatio: false }} />}
          </div>
          <div className="chart-card">
            <h3>Estado de Cotizaciones</h3>
            {barChartData && <Bar data={barChartData} options={{ responsive: true, maintainAspectRatio: false }} />}
          </div>
          <div className="chart-card">
            <h3>Distribución de Cotizaciones</h3>
            {doughnutData && <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false }} />}
          </div>
        </div>
      )}

      {/* Tabla de Clientes */}
      <div className="clients-table-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <h2>📋 Lista de Clientes ({filteredClients.length})</h2>
          <input
            type="text"
            placeholder="🔍 Buscar por DNI, nombre o email..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => {
              const term = e.target.value.toLowerCase()
              setSearchTerm(e.target.value)
              if (term === '') {
                setFilteredClients(clients)
              } else {
                const filtered = clients.filter(c => 
                  c.dni.toLowerCase().includes(term) ||
                  c.nombre.toLowerCase().includes(term) ||
                  c.apellido.toLowerCase().includes(term) ||
                  c.email.toLowerCase().includes(term)
                )
                setFilteredClients(filtered)
              }
            }}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '2px solid #e5e7eb', width: '300px', fontSize: '14px' }}
          />
        </div>
        <div className="table-wrapper">
          <table className="clients-table">
            <thead>
              <tr>
                <th>DNI</th>
                <th>Nombre Completo</th>
                <th>Email</th>
                <th>Ingresos Mensuales</th>
                <th>Propiedades</th>
                <th>Cotizaciones</th>
                <th>Aprobadas</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                    {searchTerm ? 'No se encontraron clientes con ese criterio' : 'No hay clientes registrados aún'}
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => (
                <tr key={client.id}>
                  <td><strong>{client.dni}</strong></td>
                  <td>{client.nombre} {client.apellido}</td>
                  <td>{client.email}</td>
                  <td>S/ {parseFloat(client.ingresos_mensuales || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}</td>
                  <td><span className="badge">{client.total_properties || 0}</span></td>
                  <td><span className="badge">{client.total_quotes || 0}</span></td>
                  <td><span className="badge success">{client.approved_quotes || 0}</span></td>
                  <td>
                    <button
                      className="action-btn view-btn"
                      onClick={async () => {
                        try {
                          let quotesRes;
                          try {
                            quotesRes = await axios.get(`http://localhost:3002/quotes/client/${client.id}`)
                          } catch (directError) {
                            quotesRes = await axios.get(`http://localhost:3000/api/quotes/quotes/client/${client.id}`)
                          }
                          const quotes = quotesRes.data
                          const approvedQuote = quotes.find(q => q.estado === 'COMPLETED')
                          if (approvedQuote) {
                            openNotifyModal(client, approvedQuote)
                          } else {
                            alert('Este cliente no tiene cotizaciones aprobadas')
                          }
                        } catch (error) {
                          console.error('Error obteniendo cotizaciones:', error)
                          alert('Error al obtener cotizaciones del cliente')
                        }
                      }}
                    >
                      📧 Notificar Crédito
                    </button>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Notificación */}
      <Modal
        isOpen={showNotifyModal}
        onClose={() => setShowNotifyModal(false)}
        title="Enviar Notificación de Crédito Aprobado"
      >
        {selectedClient && selectedQuote && (
          <div className="notify-modal-content">
            <div className="form-group">
              <label>Email del Cliente:</label>
              <input
                type="email"
                value={notificationEmail}
                onChange={(e) => setNotificationEmail(e.target.value)}
                placeholder="email@ejemplo.com"
              />
            </div>
            <div className="form-group">
              <label>Mensaje Personalizado:</label>
              <textarea
                value={notificationMessage}
                onChange={(e) => setNotificationMessage(e.target.value)}
                rows="10"
                placeholder="Escribe el mensaje de notificación..."
              />
            </div>
            <div className="quote-preview">
              <h4>Detalles de la Cotización:</h4>
              <div className="preview-item">
                <span>Monto:</span>
                <strong>S/ {parseFloat(selectedQuote.monto_solicitado).toLocaleString()}</strong>
              </div>
              <div className="preview-item">
                <span>Tasa:</span>
                <strong>{selectedQuote.tasa_interes}%</strong>
              </div>
              <div className="preview-item">
                <span>Cuota Mensual:</span>
                <strong>S/ {parseFloat(selectedQuote.cuota_mensual).toLocaleString('es-PE', { minimumFractionDigits: 2 })}</strong>
              </div>
            </div>
            <div className="modal-actions">
              <button 
                onClick={() => {
                  setShowNotifyModal(false)
                  setSelectedClient(null)
                  setSelectedQuote(null)
                  setNotificationEmail('')
                  setNotificationMessage('')
                }} 
                className="cancel-btn"
              >
                Cancelar
              </button>
              <button onClick={handleNotifyApproval} className="send-btn">
                📧 Enviar Notificación
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default AdminDashboard
