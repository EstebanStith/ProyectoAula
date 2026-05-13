import React, { useState } from 'react';
import { userOrders, userAddresses } from '../data/mockData';
import { formatPrice } from '../utils/formatPrice';
import { Package, MapPin, User, LogOut, CheckCircle } from 'lucide-react';
import './Account.css';

const Account = () => {
  const [activeTab, setActiveTab] = useState('orders');

  const renderContent = () => {
    switch (activeTab) {
      case 'orders':
        return (
          <div className="tab-section">
            <h2>Historial de Órdenes</h2>
            {userOrders.map(order => (
              <div className="order-card card" key={order.id}>
                <div className="order-header">
                  <div>
                    <span className="order-id">Orden #{order.id}</span>
                    <span className="order-date">Realizada el {order.date}</span>
                  </div>
                  <div className="order-status badge">{order.status === 'Delivered' ? 'Entregado' : 'En Tránsito'}</div>
                </div>
                
                <div className="order-items">
                  {order.items.map((item, idx) => (
                    <div className="order-item" key={idx}>
                      <span>{item.quantity}x {item.name}</span>
                      <span>{formatPrice(item.price)}</span>
                    </div>
                  ))}
                </div>
                
                <div className="order-footer">
                  <span className="order-total-label">Total:</span>
                  <span className="order-total">{formatPrice(order.total)}</span>
                </div>

                {order.trackingSteps && (
                  <div className="tracking-timeline">
                    <h4>Rastreo del Envío</h4>
                    <div className="timeline">
                      {order.trackingSteps.map((step, idx) => (
                        <div className="timeline-step" key={idx}>
                          <div className="step-icon"><CheckCircle size={16} /></div>
                          <div className="step-info">
                            <span className="step-date">{step.date}</span>
                            <span className="step-text">{step.text}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        );
      case 'addresses':
        return (
          <div className="tab-section">
            <div className="section-header-row">
              <h2>Mis Direcciones</h2>
              <button className="btn btn-primary btn-small">Nueva Dirección</button>
            </div>
            <div className="addresses-grid">
              {userAddresses.map(addr => (
                <div className={`address-card card ${addr.isDefault ? 'default' : ''}`} key={addr.id}>
                  {addr.isDefault && <span className="default-badge">Predeterminada</span>}
                  <h3>{addr.name}</h3>
                  <p>{addr.street}</p>
                  <p>{addr.city}, {addr.department}</p>
                  <p>{addr.zip}</p>
                  <div className="address-actions">
                    <button className="btn btn-outline btn-small">Editar</button>
                    {!addr.isDefault && <button className="btn btn-outline btn-small btn-danger">Eliminar</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'profile':
        return (
          <div className="tab-section profile-section">
            <h2>Configuración de Perfil</h2>
            <div className="card profile-form">
              <div className="input-group">
                <label>Nombre Completo</label>
                <input type="text" className="input" defaultValue="Juan Pérez" />
              </div>
              <div className="input-group">
                <label>Correo Electrónico</label>
                <input type="email" className="input" defaultValue="juan.perez@email.com" />
              </div>
              <div className="input-group">
                <label>Teléfono</label>
                <input type="tel" className="input" defaultValue="+57 320 123 4567" />
              </div>
              <button className="btn btn-primary">Guardar Cambios</button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="account-page container">
      <h1>Mi Cuenta</h1>
      
      <div className="account-layout">
        <aside className="account-sidebar">
          <nav className="account-nav">
            <button 
              className={`account-nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <Package size={20} /> Historial de Órdenes
            </button>
            <button 
              className={`account-nav-btn ${activeTab === 'addresses' ? 'active' : ''}`}
              onClick={() => setActiveTab('addresses')}
            >
              <MapPin size={20} /> Mis Direcciones
            </button>
            <button 
              className={`account-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <User size={20} /> Perfil y Configuración
            </button>
            <button className="account-nav-btn logout">
              <LogOut size={20} /> Cerrar Sesión
            </button>
          </nav>
        </aside>

        <main className="account-content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default Account;
