import { useState } from "react";
import { useNavigate } from "react-router-dom";
import EstadoCarga from "./EstadoCarga";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { crearPedido } from "../servicios/api";
import { formatearPrecio, imagenDe } from "../utils/formato";
import "./Carrito.css";

function Carrito({ onSeguirComprando }) {
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();
  const { carrito, vaciar, total, cambiarCantidad, quitar } = useCart();

  const [confirmando, setConfirmando] = useState(false);
  const [errorCompra, setErrorCompra] = useState(null);

  async function finalizarCompra() {
    // Comprar requiere sesión: al login, y después vuelve al carrito
    if (!usuario) {
      navigate("/login", { state: { desde: "/carrito" } });
      return;
    }
    if (carrito.length === 0) return;

    setConfirmando(true);
    setErrorCompra(null);
    try {
      // Solo mandamos id y cantidad: el backend toma nombre y precio de la base
      const pedido = await crearPedido(
        carrito.map(({ producto, cantidad }) => ({ producto: producto.id, cantidad }))
      );
      vaciar();
      navigate("/mis-pedidos", { state: { pedidoNuevo: pedido.id } });
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        logout();
        navigate("/login", { state: { desde: "/carrito" } });
        return;
      }
      setErrorCompra(err.message);
      setConfirmando(false);
    }
  }

  return (
    <div className="contenedor seccion">
      <h1 className="titulo-seccion">Tu carrito</h1>

      {carrito.length === 0 ? (
        <>
          <EstadoCarga tipo="vacio" mensaje="Todavía no agregaste productos." />
          <button className="boton boton--principal carrito__seguir" onClick={onSeguirComprando}>
            Ver productos
          </button>
        </>
      ) : (
        <div className="carrito">
          <ul className="carrito__lista">
            {carrito.map(({ producto, cantidad }) => (
              <li key={producto.id} className="carrito__item">
                <img src={imagenDe(producto)} alt="" />
                <div className="carrito__info">
                  <h3>{producto.nombre}</h3>
                  <p>{formatearPrecio(producto.precio)} c/u</p>
                </div>
                <div className="cantidad" aria-label={`Cantidad de ${producto.nombre}`}>
                  <button onClick={() => cambiarCantidad(producto.id, cantidad - 1)} aria-label="Restar uno">−</button>
                  <span>{cantidad}</span>
                  <button onClick={() => cambiarCantidad(producto.id, cantidad + 1)} aria-label="Sumar uno">+</button>
                </div>
                <p className="carrito__subtotal">{formatearPrecio(producto.precio * cantidad)}</p>
                <button className="carrito__quitar" onClick={() => quitar(producto.id)} aria-label={`Quitar ${producto.nombre}`}>
                  ×
                </button>
              </li>
            ))}
          </ul>

          <aside className="carrito__resumen">
            <div className="carrito__total">
              <span>Total</span>
              <strong>{formatearPrecio(total)}</strong>
            </div>
            <button
              type="button"
              className="boton boton--principal boton--grande"
              onClick={finalizarCompra}
              disabled={confirmando}
            >
              {confirmando ? "Confirmando..." : usuario ? "Finalizar compra" : "Ingresá para comprar"}
            </button>
            {errorCompra && (
              <p className="carrito__error" role="alert">{errorCompra}</p>
            )}
            <button className="boton boton--secundario" onClick={onSeguirComprando}>
              Seguir comprando
            </button>
            <button className="boton boton--link" onClick={vaciar}>
              Vaciar carrito
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}

export default Carrito;
