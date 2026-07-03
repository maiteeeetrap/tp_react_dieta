import { useState, useEffect } from 'preact/hooks'
import './app.css'

const API_URL = 'http://localhost/backend/api.php'

export function App() {
  const [activeTab, setActiveTab] = useState('inicio')
  const [ejercicios, setEjercicios] = useState([])
  const [nuevoEjercicio, setNuevoEjercicio] = useState({ nombre: '', series: '', repeticiones: '', musculo: '' })
  const [comidas, setComidas] = useState([])
  const [nuevaComida, setNuevaComida] = useState({ nombre: '', calorias: '', proteinas: '', momento: 'Desayuno' })

  // Efecto para consultar los listados a tu API conectada a MySQL
  useEffect(() => {
    if (activeTab === 'ejercicios') obtenerEjercicios()
    if (activeTab === 'dieta') obtenerComidas()
  }, [activeTab])

  // ==========================================
  // ABM 1: ENTRENAMIENTOS / EJERCICIOS
  // ==========================================
  const obtenerEjercicios = async () => {
    try {
      const res = await fetch(`${API_URL}/ejercicios`)
      const data = await res.json()
      setEjercicios(data)
    } catch (err) { 
      console.error("Error al listar ejercicios desde MySQL:", err) 
    }
  }

  const guardarEjercicio = async (e) => {
    e.preventDefault()
    try {
      await fetch(`${API_URL}/ejercicios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevoEjercicio)
      })
      setNuevoEjercicio({ nombre: '', series: '', repeticiones: '', musculo: '' })
      obtenerEjercicios()
    } catch (err) { console.error(err) }
  }

  // ==========================================
  // ABM 2: DIETA / COMIDAS
  // ==========================================
  const obtenerComidas = async () => {
    try {
      const res = await fetch(`${API_URL}/comidas`)
      const data = await res.json()
      setComidas(data)
    } catch (err) { 
      console.error("Error al listar comidas desde MySQL:", err) 
    }
  }

  const guardarComida = async (e) => {
    e.preventDefault()
    try {
      await fetch(`${API_URL}/comidas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevaComida)
      })
      setNuevaComida({ nombre: '', calorias: '', proteinas: '', momento: 'Desayuno' })
      obtenerComidas()
    } catch (err) { console.error(err) }
  }

  return (
    <div className="sun-background">
      <div className="light-ray-1"></div>
      <div className="light-ray-2"></div>
      
      <div className="wrapper-centered">
        <div className="app-container">
          <header className="main-header">
            <nav className="nav-tabs">
              <button className={activeTab === 'inicio' ? 'active' : ''} onClick={() => setActiveTab('inicio')}>
                ☀️ <br /><span>Inicio</span>
              </button>
              <button className={activeTab === 'ejercicios' ? 'active' : ''} onClick={() => setActiveTab('ejercicios')}>
                🏃‍♂️ <br /><span>Entrenamientos</span>
              </button>
              <button className={activeTab === 'dieta' ? 'active' : ''} onClick={() => setActiveTab('dieta')}>
                🥗 <br /><span>Dieta y Comidas</span>
              </button>
            </nav>
            <h1>Definición Muscular Pro</h1>
          </header>

          <main className="content-area">
            {activeTab === 'inicio' && (
              <div className="card text-center animate-fade">
                <h2>¡Tu Plan de Definición!</h2>
                <p>Para definir músculo necesitas combinar un <strong>déficit calórico controlado</strong> con un <strong>entrenamiento de fuerza intenso</strong>.</p>
                <div className="stats-grid">
                  <div className="stat-box"><strong>Meta:</strong> <br/> Bajar % de grasa</div>
                  <div className="stat-box"><strong>Déficit:</strong> <br/> -300 a -500 kcal</div>
                  <div className="stat-box"><strong>Proteína:</strong> <br/> ~2g x kg</div>
                </div>
              </div>
            )}

            {/* MÓDULO LISTADO Y REGISTRO - ABM EQUIPO 1 */}
            {activeTab === 'ejercicios' && (
              <div className="animate-fade dynamic-grid">
                <div className="card">
                  <h2>Registrar Nuevo Ejercicio</h2>
                  <form onSubmit={guardarEjercicio} className="grid-form">
                    <input type="text" placeholder="Ej: Press de Banca" value={nuevoEjercicio.nombre} onChange={e => setNuevoEjercicio({...nuevoEjercicio, nombre: e.target.value})} required />
                    <input type="text" placeholder="Grupo Muscular" value={nuevoEjercicio.musculo} onChange={e => setNuevoEjercicio({...nuevoEjercicio, musculo: e.target.value})} required />
                    <input type="number" placeholder="Series" value={nuevoEjercicio.series} onChange={e => setNuevoEjercicio({...nuevoEjercicio, series: e.target.value})} required />
                    <input type="number" placeholder="Reps" value={nuevoEjercicio.repeticiones} onChange={e => setNuevoEjercicio({...nuevoEjercicio, repeticiones: e.target.value})} required />
                    <button type="submit" className="btn-block">Agregar al Plan</button>
                  </form>
                </div>

                <div className="card">
                  <h2>Tu Rutina Actual (MySQL)</h2>
                  {ejercicios.length === 0 ? <p className="empty-text">No hay ejercicios registrados aún.</p> : (
                    <ul className="data-list">
                      {ejercicios.map((ej, index) => (
                        <li key={ej.id || index} className="list-item">
                          <div>
                            <strong>{ej.nombre}</strong> <span className="tag">{ej.musculo}</span>
                          </div>
                          <span className="badge">{ej.series}x{ej.repeticiones}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* MÓDULO LISTADO Y REGISTRO - ABM EQUIPO 2 */}
            {activeTab === 'dieta' && (
              <div className="animate-fade dynamic-grid">
                <div className="card">
                  <h2>Registrar Alimento / Comida</h2>
                  <form onSubmit={guardarComida} className="grid-form">
                    <input type="text" placeholder="Ej: Pechuga con arroz" value={nuevaComida.nombre} onChange={e => setNuevaComida({...nuevaComida, nombre: e.target.value})} required />
                    <input type="number" placeholder="Calorías (kcal)" value={nuevaComida.calorias} onChange={e => setNuevaComida({...nuevaComida, calorias: e.target.value})} required />
                    <input type="number" placeholder="Proteínas (g)" value={nuevaComida.proteinas} onChange={e => setNuevaComida({...nuevaComida, proteinas: e.target.value})} required />
                    <select value={nuevaComida.momento} onChange={e => setNuevaComida({...nuevaComida, momento: e.target.value})}>
                      <option value="Desayuno">Desayuno</option>
                      <option value="Almuerzo">Almuerzo</option>
                      <option value="Merienda">Merienda</option>
                      <option value="Cena">Cena</option>
                    </select>
                    <button type="submit" className="btn-block variant">Agregar Comida</button>
                  </form>
                </div>

                <div className="card">
                  <h2>Tu Registro de Comidas (MySQL)</h2>
                  {comidas.length === 0 ? <p className="empty-text">No has agregado comidas hoy.</p> : (
                    <ul className="data-list">
                      {comidas.map((com, index) => (
                        <li key={com.id || index} className="list-item">
                          <div>
                            <strong>{com.nombre}</strong> <span className="tag break">{com.momento}</span>
                          </div>
                          <div className="badges-group">
                            <span className="badge kcal">{com.calorias} kcal</span>
                            <span className="badge prot">{com.proteinas}g P</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}