import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { obtenerPerfil } from "../servicios/api";
import EstadoCarga from "../componentes/EstadoCarga";
import "./Cuenta.css";

const formatoFecha = new Intl.DateTimeFormat("es-AR", { dateStyle: "long" });

// Página protegida: App.jsx la envuelve en <ProtectedRoute>
export default function Perfil() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [perfil, setPerfil] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controlador = new AbortController();

    obtenerPerfil(controlador.signal)
      .then((datos) => setPerfil(datos.usuario))
      .catch((err) => {
        if (err.name === "AbortError") return;
        // Token vencido o inválido: cerramos la sesión y volvemos al login
        if (err.status === 401 || err.status === 403) {
          logout();
          navigate("/login", { replace: true, state: { desde: pathname } });
          return;
        }
        setError(err.message);
      });

    return () => controlador.abort();
  }, [logout, navigate, pathname]);

  return (
    <div className="contenedor seccion">
      <h1 className="titulo-seccion">Mi perfil</h1>

      {error && <EstadoCarga tipo="error" mensaje={error} />}
      {!error && !perfil && <EstadoCarga tipo="cargando" mensaje="Cargando tu perfil..." />}

      {perfil && (
        <div className="cuenta__tarjeta">
          <dl className="cuenta__datos">
            <div>
              <dt>Usuario</dt>
              <dd>{perfil.username}</dd>
            </div>
            <div>
              <dt>Correo electrónico</dt>
              <dd>{perfil.email}</dd>
            </div>
            <div>
              <dt>Tipo de cuenta</dt>
              <dd>{perfil.rol === "admin" ? "Administrador" : "Cliente"}</dd>
            </div>
            {perfil.createdAt && (
              <div>
                <dt>Cliente desde</dt>
                <dd>{formatoFecha.format(new Date(perfil.createdAt))}</dd>
              </div>
            )}
          </dl>
          <Link to="/mis-pedidos" className="boton boton--principal">
            Ver mis pedidos
          </Link>
        </div>
      )}
    </div>
  );
}
