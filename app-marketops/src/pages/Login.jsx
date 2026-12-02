import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import heroImage from '../assets/login-bg.jpeg';

export default function Login() {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  async function iniciarSesion(event) {
    event.preventDefault();
    setError('');
    setCargando(true);

    try {
      const response = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre: usuario,
          contrasenia: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.mensaje || 'Credenciales incorrectas');
        setCargando(false);
        return;
      }

      localStorage.setItem('usuario_marketops', JSON.stringify(data));
      
      navigate('/dashboard');
    } catch (err) {
      setError('No se pudo conectar con el servidor');
    } finally {
      setCargando(false);
    }
  } // <-- Aquí termina iniciarSesion (se eliminó la llave extra que seguía)

  return (
    <div className="login-page">
      <section className="login-brand" style={{ backgroundImage: `linear-gradient(rgba(37, 99, 235, .86), rgba(29, 78, 216, .90)), url(${heroImage})` }}>
        <div className="brand-content">
          <p className="brand-name">MarketOps</p>
          <div>
            <p className="eyebrow">PLATAFORMA DE SOPORTE</p>
            <h1>Bienvenido al portal</h1>
            <p className="brand-description">Monitoreo y control de equipos en nuestras sucursales.</p>
          </div>
          <small>© Proyecto grupo 7, 2026</small>
        </div>
      </section>

      <section className="login-panel">
        <form className="login-form" onSubmit={iniciarSesion}>
          <div className="login-heading">
            <p className="eyebrow">MARKETOPS</p>
            <h2>Iniciar sesión</h2>
            <p>Ingresa tus datos para continuar.</p>
          </div>

          <label htmlFor="usuario">Usuario</label>
          <input
            id="usuario"
            name="usuario"
            type="text"
            placeholder="Ej: Camila Soto"
            autoComplete="username"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            required
          />

          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Ingrese la contraseña"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && <p style={{ color: '#dc2626', fontSize: '0.9rem', margin: '4px 0' }}>{error}</p>}

          <button className="primary-button" type="submit" disabled={cargando}>
            {cargando ? 'Validando...' : 'Ingresar'}
          </button>

          <div className="debug-links">
            <strong>Acceso de prueba</strong>
            <span>Para revisar las distintas pantallas:</span>
            <div>
              <Link to="/dashboard">Panel técnico</Link>
              <Link to="/admin">Panel administrador</Link>
              <Link to="/sucursal/maipu">Detalle de sucursal</Link>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}