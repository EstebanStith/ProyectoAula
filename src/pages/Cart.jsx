import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { products } from '../data/mockData';
import { formatPrice } from '../utils/formatPrice';
import { Trash2, ArrowRight } from 'lucide-react';
import './Cart.css';

const Cart = () => {
  // Using some mock logic for cart items, just to show functionality
  const [cartItems, setCartItems] = useState([
    { ...products[0], quantity: 1 },
    { ...products[2], quantity: 2 }
  ]);

  const updateQuantity = (id, delta) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQ = item.quantity + delta;
        return { ...item, quantity: Math.max(1, newQ) };
      }
      return item;
    }));
  };

  const removeItem = (id) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = subtotal * 0.19; // 19% IVA in Colombia
  const total = subtotal + tax;

  if (cartItems.length === 0) {
    return (
      <div className="container empty-cart">
        <h2>Tu carrito está vacío</h2>
        <p>Parece que no has agregado ningún producto a tu carrito de compras.</p>
        <Link to="/catalogo" className="btn btn-primary">Ir al catálogo</Link>
      </div>
    );
  }

  return (
    <div className="cart-page container">
      <h1>Carrito de Compras</h1>
      
      <div className="cart-layout">
        <div className="cart-items">
          <div className="cart-header">
            <span>Producto</span>
            <span>Cantidad</span>
            <span>Subtotal</span>
            <span></span>
          </div>
          
          {cartItems.map(item => (
            <div className="cart-item" key={item.id}>
              <div className="item-info">
                <img src={item.images[0]} alt={item.name} />
                <div>
                  <h3><Link to={`/producto/${item.id}`}>{item.name}</Link></h3>
                  <p className="item-price">{formatPrice(item.price)}</p>
                </div>
              </div>
              
              <div className="item-quantity">
                <button onClick={() => updateQuantity(item.id, -1)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, 1)}>+</button>
              </div>
              
              <div className="item-subtotal">
                {formatPrice(item.price * item.quantity)}
              </div>
              
              <button className="btn-remove" onClick={() => removeItem(item.id)}>
                <Trash2 size={20} />
              </button>
            </div>
          ))}
        </div>

        <div className="cart-summary card">
          <h2>Resumen de Orden</h2>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Envío</span>
            <span>Gratos</span>
          </div>
          <div className="summary-row">
            <span>Impuestos (IVA 19%)</span>
            <span>{formatPrice(tax)}</span>
          </div>
          
          <div className="promo-code">
            <input type="text" className="input" placeholder="Código de descuento" />
            <button className="btn btn-outline">Aplicar</button>
          </div>
          
          <div className="summary-total">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          
          <button className="btn btn-primary btn-large btn-checkout">
            Proceder al Pago <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
