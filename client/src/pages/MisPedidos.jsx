import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { obtenerMisPedidos } from "../servicios/api";
import { formatearPrecio, imagenDe } from "../utils/formato";
import EstadoCarga from "../componentes/EstadoCarga";
import "./Cuenta.css";

const formatoFecha = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium", timeStyle: "short" });

const ESTADOS = {
  pendiente: "Pendiente",
  enviado: "Enviado",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

// Página protegida: App.jsx la envuelve en <ProtectedRoute>
export default function MisPedidos() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [pedidos, setPedidos] = useState(null);
  const [error, setError] = useState(null);
  // Si venimos de confirmar una compra en el carrito, mostramos el aviso
  const pedidoNuevo = location.state?.pedidoNuevo;

  useEffect(() => {
    const controlador = new AbortController();

    obtenerMisPedidos(controlador.signal)
      .then(setPedidos)
      .catch((err) => {
        if (err.name === "AbortError") return;
        // Token vencido o inválido: cerramos la sesión y volvemos al login
        if (err.status === 401 || err.status === 403) {
          logout();
          navigate("/login", { replace: true, state: { desde: location.pathname } });
          return;
        }
        setError(err.message);
      });

    return () => controlador.abort();
  }, [logout, navigate, location.pathname]);

  return (
    <div className="contenedor seccion">
      <h1 className="titulo-seccion">Mis pedidos</h1>

      {pedidoNuevo && (
        <p className="cuenta__aviso" role="status">
          ¡Gracias por tu compra! Registramos tu pedido.
        </p>
      )}

      {error && <EstadoCarga tipo="error" mensaje={error} />}
      {!error && !pedidos && <EstadoCarga tipo="cargando" mensaje="Cargando tus pedidos..." />}

      {pedidos?.length === 0 && (
        <>
          <EstadoCarga tipo="vacio" mensaje="Todavía no hiciste ningún pedido." />
          <Link to="/productos" className="boton boton--principal cuenta__accion">
            Ver productos
          </Link>
        </>
      )}

      {pedidos?.length > 0 && (
        <ul className="pedidos">
          {pedidos.map((pedido) => (
            <li
              key={pedido.id}
              className={`pedido ${pedido.id === pedidoNuevo ? "pedido--nuevo" : ""}`}
            >
              <header className="pedido__encabezado">
                <div>
                  <p className="pedido__numero">Pedido #{pedido.id.slice(-6).toUpperCase()}</p>
                  <p className="pedido__fecha">{formatoFecha.format(new Date(pedido.createdAt))}</p>
                </div>
                <span className={`pedido__estado pedido__estado--${pedido.estado}`}>
                  {ESTADOS[pedido.estado] ?? pedido.estado}
                </span>
              </header>

              <ul className="pedido__items">
                {pedido.items.map((item) => (
                  <li key={item.producto} className="pedido__item">
                    <img src={imagenDe(item)} alt="" />
                    <span className="pedido__item-nombre">
                      {item.nombre} <span className="pedido__cantidad">× {item.cantidad}</span>
                    </span>
                    <span>{formatearPrecio(item.precio * item.cantidad)}</span>
                  </li>
                ))}
              </ul>

              <footer className="pedido__total">
                <span>Total</span>
                <strong>{formatearPrecio(pedido.total)}</strong>
              </footer>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
