import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { products } from '../data/mockData';
import { formatPrice } from '../utils/formatPrice';
import { ShoppingCart, Star, Share2, ArrowLeft } from 'lucide-react';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const product = products.find(p => p.id === id);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState({});

  if (!product) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h2>Producto no encontrado</h2>
        <Link to="/catalogo" className="btn btn-primary" style={{ marginTop: '1rem' }}>Volver al catálogo</Link>
      </div>
    );
  }

  const handleVariantChange = (variantName, option) => {
    setSelectedVariants(prev => ({ ...prev, [variantName]: option }));
  };

  const getRelatedProducts = () => {
    return products.filter(p => product.related.includes(p.id));
  };

  return (
    <div className="product-detail-page container">
      {/* Breadcrumb basically */}
      <Link to="/catalogo" className="back-link">
        <ArrowLeft size={16} /> Volver al catálogo
      </Link>

      <div className="product-main">
        {/* Image Gallery */}
        <div className="product-gallery">
          <div className="main-image">
            <img src={product.images[activeImage]} alt={product.name} />
          </div>
          {product.images.length > 1 && (
            <div className="thumbnails">
              {product.images.map((img, idx) => (
                <div 
                  key={idx} 
                  className={`thumbnail ${activeImage === idx ? 'active' : ''}`}
                  onClick={() => setActiveImage(idx)}
                >
                  <img src={img} alt={`${product.name} - ${idx}`} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="product-info-detail">
          <p className="brand">{product.brand}</p>
          <h1>{product.name}</h1>
          
          <div className="price-section">
            <h2 className="price">{formatPrice(product.price)}</h2>
            <p className={`stock-status ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
              {product.stock > 0 ? `En Stock (${product.stock} disponibles)` : 'Agotado'}
            </p>
          </div>

          <p className="description">{product.description}</p>

          <div className="features-list">
            <h3>Características clave</h3>
            <ul>
              {product.features.map((feat, idx) => (
                <li key={idx}>{feat}</li>
              ))}
            </ul>
          </div>

          {/* Variants */}
          {product.variants && product.variants.map(variant => (
            <div className="variant-selector" key={variant.name}>
              <h3>{variant.name}</h3>
              <div className="variant-options">
                {variant.options.map(opt => (
                  <button 
                    key={opt}
                    className={`variant-btn ${selectedVariants[variant.name] === opt ? 'active' : ''}`}
                    onClick={() => handleVariantChange(variant.name, opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Add to Cart Actions */}
          <div className="cart-actions">
            <div className="quantity-selector">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >-</button>
              <input type="number" readOnly value={quantity} />
              <button 
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                disabled={quantity >= product.stock}
              >+</button>
            </div>
            
            <button className="btn btn-primary btn-large btn-add" disabled={product.stock === 0}>
              <ShoppingCart size={20} />
              Agregar al Carrito
            </button>
          </div>

          <div className="extra-actions">
            <button className="btn-icontext"><Share2 size={16} /> Compartir</button>
          </div>
        </div>
      </div>

      {/* Tabs (Description, Reviews) */}
      <div className="product-tabs">
        <div className="tabs-header">
          <button className="tab-btn active">Reseñas ({product.reviews.length})</button>
        </div>
        <div className="tab-content">
          {product.reviews.length > 0 ? (
            <div className="reviews-list">
              {product.reviews.map((rev, idx) => (
                <div className="review-item" key={idx}>
                  <div className="review-header">
                    <h4>{rev.user}</h4>
                    <div className="stars">
                      {[1,2,3,4,5].map(star => (
                        <Star key={star} size={16} fill={star <= rev.rating ? "#f59e0b" : "none"} color={star <= rev.rating ? "#f59e0b" : "#cbd5e1"} />
                      ))}
                    </div>
                  </div>
                  <p>{rev.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-reviews">No hay reseñas para este producto todavía. ¡Sé el primero en opinar!</p>
          )}
        </div>
      </div>

      {/* Related Products */}
      {getRelatedProducts().length > 0 && (
        <section className="related-products">
          <h2>Productos Relacionados</h2>
          <div className="products-grid">
            {getRelatedProducts().map(prod => (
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
      )}
    </div>
  );
};

export default ProductDetail;
