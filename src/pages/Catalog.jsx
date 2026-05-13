import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { products, categories } from '../data/mockData';
import { formatPrice } from '../utils/formatPrice';
import { Filter, ShoppingCart } from 'lucide-react';
import './Catalog.css';

const Catalog = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 5000000 });
  const [sortOption, setSortOption] = useState('relevance');

  // Add more dynamic extraction for brands, colors, sizes from products if needed, 
  // but for brevity we hardcode some common ones or simplify.
  const allBrands = useMemo(() => Array.from(new Set(products.map(p => p.brand))), []);
  const [selectedBrands, setSelectedBrands] = useState([]);

  // Filtering Logic
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      // Category filter
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      
      // Price filter
      if (p.price < priceRange.min || p.price > priceRange.max) return false;

      // Brand filter
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;

      return true;
    }).sort((a, b) => {
      if (sortOption === 'price-asc') return a.price - b.price;
      if (sortOption === 'price-desc') return b.price - a.price;
      return 0; // relevance or default
    });
  }, [selectedCategory, priceRange, sortOption, selectedBrands]);

  const handleBrandToggle = (brand) => {
    setSelectedBrands(prev => 
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );
  };

  return (
    <div className="catalog-page container">
      <div className="catalog-header">
        <h1>Catálogo de Productos</h1>
        <div className="catalog-actions">
          <button className="btn btn-outline mobile-filter-btn" onClick={() => setShowFilters(!showFilters)}>
            <Filter size={18} /> Filtros
          </button>
          <select 
            className="input sort-select" 
            value={sortOption} 
            onChange={(e) => setSortOption(e.target.value)}
          >
            <option value="relevance">Relevancia</option>
            <option value="price-asc">Menor Precio</option>
            <option value="price-desc">Mayor Precio</option>
          </select>
        </div>
      </div>

      <div className="catalog-layout">
        {/* Sidebar Filters */}
        <aside className={`catalog-sidebar ${showFilters ? 'show' : ''}`}>
          <div className="filter-group">
            <h3>Categorías</h3>
            <ul>
              <li>
                <label>
                  <input 
                    type="radio" 
                    name="category" 
                    checked={selectedCategory === 'all'} 
                    onChange={() => setSelectedCategory('all')} 
                  /> 
                  Todas
                </label>
              </li>
              {categories.map(cat => (
                <li key={cat.id}>
                  <label>
                    <input 
                      type="radio" 
                      name="category" 
                      checked={selectedCategory === cat.id} 
                      onChange={() => setSelectedCategory(cat.id)} 
                    /> 
                    {cat.name}
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <div className="filter-group">
            <h3>Rango de Precio</h3>
            <div className="price-inputs">
              <input 
                type="number" 
                className="input" 
                value={priceRange.min} 
                onChange={(e) => setPriceRange({...priceRange, min: Number(e.target.value)})}
                placeholder="Min"
              />
              <span>-</span>
              <input 
                type="number" 
                className="input" 
                value={priceRange.max} 
                onChange={(e) => setPriceRange({...priceRange, max: Number(e.target.value)})}
                placeholder="Max"
              />
            </div>
          </div>

          <div className="filter-group">
            <h3>Marcas</h3>
            <ul>
              {allBrands.map(brand => (
                <li key={brand}>
                  <label>
                    <input 
                      type="checkbox" 
                      checked={selectedBrands.includes(brand)}
                      onChange={() => handleBrandToggle(brand)}
                    /> 
                    {brand}
                  </label>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Product Grid */}
        <main className="catalog-content">
          <p className="results-count">Mostrando {filteredProducts.length} productos</p>
          
          {filteredProducts.length === 0 ? (
            <div className="no-results">
              <p>No se encontraron productos con los filtros seleccionados.</p>
              <button className="btn btn-outline" onClick={() => {
                setSelectedCategory('all');
                setPriceRange({ min: 0, max: 5000000 });
                setSelectedBrands([]);
              }}>Restablecer Filtros</button>
            </div>
          ) : (
            <div className="products-grid">
              {filteredProducts.map(prod => (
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
          )}
        </main>
      </div>
    </div>
  );
};

export default Catalog;
