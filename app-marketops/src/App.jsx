import { useState, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import DetalleSucursal from './pages/DetalleSucursal.jsx';

export default function App() {
  const [sucursales, setSucursales] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  useEffect(() => {
    setCargando(true);
    setErrorCarga('');

    fetch('http://localhost:3000/api/sucursales')
      .then(async (res) => {
        const dato = await res.json();
        if (!res.ok) throw new Error(dato.error || `Error HTTP: ${res.status}`);
        return dato;
      })
      .then((dato) => {
        setSucursales(dato);
      })
      .catch((err) => {
        console.error('Error en fetch:', err);
        setErrorCarga('No se pudieron cargar las sucursales desde el servidor.');
      })
      .finally(() => {
        setCargando(false);
      });
  }, []);

  if (cargando) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Cargando información de sucursales...</p>
      </div>
    );
  }

  if (errorCarga) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#dc2626' }}>
        <p>{errorCarga}</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard rol="Técnico" sucursales={sucursales} />} />
      <Route path="/admin" element={<Dashboard rol="Administrador" sucursales={sucursales} />} />
      <Route
        path="/sucursal/:slug"
        element={<DetalleSucursal sucursales={sucursales} setSucursales={setSucursales} />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}