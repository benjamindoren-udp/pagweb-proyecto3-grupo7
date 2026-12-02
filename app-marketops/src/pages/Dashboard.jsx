import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header.jsx';
import SucursalCard from '../components/SucursalCard.jsx';

function normalizarSlug(texto) {
  if (!texto) return '';
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export default function Dashboard({ sucursales = [] }) {
  const navigate = useNavigate();
  const [filtro, setFiltro] = useState('todas');

  const usuarioLogueado = useMemo(() => {
    const guardado = localStorage.getItem('usuario_marketops');
    return guardado ? JSON.parse(guardado) : null;
  }, []);

  // Redirección si no hay sesión activa
  useEffect(() => {
    if (!usuarioLogueado) {
      navigate('/');
    }
  }, [usuarioLogueado, navigate]);

  const rolActual = (usuarioLogueado?.rol || 'Técnico').toLowerCase();
  const esAdmin = rolActual === 'administrador' || rolActual === 'admin';
  const sucursalUsuarioSlug = normalizarSlug(usuarioLogueado?.sucursal);

  // Filtramos las sucursales: Administrador ve todas; Encargado y Técnico ven solo la suya
  const sucursalesPermitidas = useMemo(() => {
    if (esAdmin) return sucursales;
    if (sucursalUsuarioSlug) {
      return sucursales.filter(
        (sucursal) => sucursal.slug.toLowerCase() === sucursalUsuarioSlug
      );
    }
    return sucursales;
  }, [esAdmin, sucursalUsuarioSlug, sucursales]);

  const sucursalesVisibles = useMemo(() => {
    if (filtro === 'fallas') return sucursalesPermitidas.filter((s) => s.failures.length > 0);
    if (filtro === 'ok') return sucursalesPermitidas.filter((s) => s.failures.length === 0);
    return sucursalesPermitidas;
  }, [filtro, sucursalesPermitidas]);

  if (!usuarioLogueado) return null;

  const sucursalesConFallas = sucursalesPermitidas.filter((s) => s.failures.length > 0);
  const totalFallas = sucursalesPermitidas.reduce((total, s) => total + s.failures.length, 0);
  const totalOperativos = sucursalesPermitidas.reduce((total, s) => total + s.working.length, 0);
  const fallasConsolidadas = sucursalesPermitidas.flatMap((s) =>
    s.failures.map((f) => ({ ...f, branch: s }))
  );

  function cerrarSesion() {
    localStorage.removeItem('usuario_marketops');
    navigate('/');
  }

  return (
    <>
      <Header
        title="MarketOps — Dashboard de Equipos"
        subtitle={`Hola, ${usuarioLogueado.nombre} (${usuarioLogueado.rol} · ${usuarioLogueado.sucursal})`}
      />
      <main>
        <h2>Resumen general</h2>
        <section className="resumen">
          <div className="tarjeta-resumen"><div className="valor">{sucursalesPermitidas.length}</div><div className="etiqueta">Sucursales monitoreadas</div></div>
          <div className="tarjeta-resumen alerta"><div className="valor">{sucursalesConFallas.length}</div><div className="etiqueta">Sucursales con fallas</div></div>
          <div className="tarjeta-resumen ok"><div className="valor">{sucursalesPermitidas.length - sucursalesConFallas.length}</div><div className="etiqueta">Sucursales sin fallas</div></div>
          <div className="tarjeta-resumen alerta"><div className="valor">{totalFallas}</div><div className="etiqueta">Equipos con fallas</div></div>
          <div className="tarjeta-resumen ok"><div className="valor">{totalOperativos}</div><div className="etiqueta">Equipos funcionando</div></div>
        </section>

        <h2>Equipos con fallas (consolidado)</h2>
        {fallasConsolidadas.length > 0 ? (
          <div className="table-scroll">
            <table className="fallas">
              <thead><tr><th>Sucursal</th><th>Equipo (ID)</th><th>Falla reportada</th></tr></thead>
              <tbody>{fallasConsolidadas.map((f) => <tr key={`${f.branch.slug}-${f.id}`}><td><Link to={`/sucursal/${f.branch.slug}`}>{f.branch.id}. {f.branch.name}</Link></td><td>{f.id}</td><td>{f.description}</td></tr>)}</tbody>
            </table>
          </div>
        ) : <p>No hay equipos con fallas reportadas.</p>}

        <div className="section-heading">
          <h2>Equipos por sucursal</h2>
          <span>{sucursalesVisibles.length} de {sucursalesPermitidas.length} sucursales</span>
        </div>
        <div className="filtros" aria-label="Filtrar sucursales">
          <button type="button" className={filtro === 'todas' ? 'activo' : ''} aria-pressed={filtro === 'todas'} onClick={() => setFiltro('todas')}>Todas ({sucursalesPermitidas.length})</button>
          <button type="button" className={filtro === 'fallas' ? 'activo' : ''} aria-pressed={filtro === 'fallas'} onClick={() => setFiltro('fallas')}>Con fallas ({sucursalesConFallas.length})</button>
          <button type="button" className={filtro === 'ok' ? 'activo' : ''} aria-pressed={filtro === 'ok'} onClick={() => setFiltro('ok')}>Sin fallas ({sucursalesPermitidas.length - sucursalesConFallas.length})</button>
        </div>
        <section className="sucursales" id="lista-sucursales">
          {sucursalesVisibles.map((sucursal) => <SucursalCard key={sucursal.slug} sucursal={sucursal} />)}
        </section>
      </main>
      <footer>
        MarketOps · Proyecto Grupo 7 ·{' '}
        <button
          type="button"
          onClick={cerrarSesion}
          style={{ background: 'none', border: 'none', color: 'inherit', textDecoration: 'underline', cursor: 'pointer' }}
        >
          Cerrar sesión
        </button>
      </footer>
    </>
  );
}