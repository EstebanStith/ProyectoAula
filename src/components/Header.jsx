import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, User, Search, Menu } from 'lucide-react';
import './Header.css';

const Header = () => {
  return (
    <header className="header">
      <div className="container header-container">
        <div className="header-left">
          <button className="mobile-menu-btn">
            <Menu size={24} />
          </button>
          <Link to="/" className="logo">
            Punto <span>Co</span>
          </Link>
        </div>

        <nav className="desktop-nav">
          <ul>
            <li><Link to="/">Inicio</Link></li>
            <li><Link to="/catalogo">Catálogo</Link></li>
            <li><Link to="/nosotros">Nosotros</Link></li>
          </ul>
        </nav>

        <div className="header-right">
          <div className="search-bar">
            <input type="text" placeholder="Buscar productos..." />
            <Search size={18} className="search-icon" />
          </div>
          <Link to="/cuenta" className="icon-btn">
            <User size={24} />
          </Link>
          <Link to="/carrito" className="icon-btn cart-btn">
            <ShoppingCart size={24} />
            <span className="cart-badge">2</span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;
