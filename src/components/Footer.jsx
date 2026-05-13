import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-col">
          <h3>Punto <span>Co</span></h3>
          <p>La mejor experiencia de compra en línea en Colombia. Encuentra todo lo que necesitas al mejor precio.</p>
          <div className="social-links">
            <a href="#"><Mail size={20} /></a>
            <a href="#"><Phone size={20} /></a>
            <a href="#"><MapPin size={20} /></a>
          </div>
        </div>
        
        <div className="footer-col">
          <h4>Enlaces Rápidos</h4>
          <ul>
            <li><Link to="/">Inicio</Link></li>
            <li><Link to="/catalogo">Catálogo</Link></li>
            <li><Link to="/nosotros">Nosotros</Link></li>
            <li><Link to="/contacto">Contacto</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Soporte</h4>
          <ul>
            <li><Link to="/faq">Preguntas Frecuentes</Link></li>
            <li><Link to="/politica-devoluciones">Política de Devoluciones</Link></li>
            <li><Link to="/cuenta">Mi Cuenta</Link></li>
            <li><Link to="/carrito">Carrito de Compras</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Boletín</h4>
          <p>Suscríbete para recibir ofertas y novedades.</p>
          <form className="newsletter-form">
            <input type="email" placeholder="Tu correo electrónico" />
            <button type="submit" className="btn btn-primary">Suscribir</button>
          </form>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          <p>&copy; 2026 Punto Co. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
