import React from 'react';
import { Link } from 'react-router-dom';
import { categories, products } from '../data/mockData';
import { formatPrice } from '../utils/formatPrice';
import { ArrowRight, ShoppingCart } from 'lucide-react';
import './Home.css';

const Home = () => {
  const featuredProducts = products.slice(0, 4);

  return (
    <div className="home-page">
      {/* Hero Banner */}
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-text">
            <span className="badge">Nueva Colección</span>
            <h1>Descubre la Última Tecnología y Moda</h1>
            <p>Renueva tu hogar y tu estilo con nuestras ofertas exclusivas en cientos de productos seleccionados para ti.</p>
            <Link to="/catalogo" className="btn btn-primary btn-large">
              Ver Catálogo <ArrowRight size={20} />
            </Link>
          </div>
          <div className="hero-image">
            <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=600" alt="Promoción" />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section container">
        <div className="section-header">
          <h2>Categorías Principales</h2>
          <Link to="/catalogo" className="view-all">Ver todas</Link>
        </div>
        <div className="categories-grid">
          {categories.map(cat => (
            <Link to={`/catalogo?category=${cat.id}`} key={cat.id} className="category-card">
              <img src={cat.image} alt={cat.name} />
              <div className="category-overlay">
                <h3>{cat.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured-section container">
        <div className="section-header">
          <h2>Productos Destacados</h2>
        </div>
        <div className="products-grid">
          {featuredProducts.map(prod => (
            <div key={prod.id} className="product-card card">
              <div className="product-image">
                <Link to={`/producto/${prod.id}`}>
                  <img src={prod.images[0]} alt={prod.name} />
                </Link>
              </div>
              <div className="product-info">
                <p className="product-brand">{prod.brand}</p>
                <Link to={`/producto/${prod.id}`}>
                  <h3 className="product-name">{prod.name}</h3>
                </Link>
                <div className="product-footer">
                  <span className="product-price">{formatPrice(prod.price)}</span>
                  <button className="btn-add-cart" aria-label="Agregar al carrito">
                    <ShoppingCart size={20} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
