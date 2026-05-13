import React, { useState } from 'react';
import { Mail, Phone, MapPin, Search } from 'lucide-react';
import './InfoPages.css';

export const About = () => (
  <div className="info-page container">
    <div className="info-header">
      <h1>Acerca de Nosotros</h1>
      <p>Conoce la historia detrás de Punto Co y nuestra misión de transformar el e-commerce.</p>
    </div>
    <div className="about-content">
      <div className="about-text">
        <h2>Nuestra Historia</h2>
        <p>Fundada en 2026, Punto Co nació con la visión de ofrecer una experiencia de compra en línea limpia, rápida y confiable en Colombia. Nos dimos cuenta de que la simplicidad y el diseño intuitivo eran fundamentales para cambiar la forma en que las personas compran.</p>
        <h2>Nuestros Valores</h2>
        <ul>
          <li><strong>Simplicidad:</strong> Creemos que menos es más.</li>
          <li><strong>Confianza:</strong> Garantizamos la seguridad de tus datos y compras.</li>
          <li><strong>Innovación:</strong> Buscamos constantemente mejorar tu experiencia.</li>
        </ul>
      </div>
      <div className="about-image">
        <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800" alt="Nuestro equipo" />
      </div>
    </div>
  </div>
);

export const Contact = () => (
  <div className="info-page container">
    <div className="info-header">
      <h1>Contáctanos</h1>
      <p>Estamos aquí para ayudarte. Escríbenos o llámanos si tienes alguna duda.</p>
    </div>
    <div className="contact-layout">
      <div className="contact-info">
        <div className="contact-card card">
          <Mail className="contact-icon" />
          <h3>Correo Electrónico</h3>
          <p>soporte@puntoco.com</p>
          <p>ventas@puntoco.com</p>
        </div>
        <div className="contact-card card">
          <Phone className="contact-icon" />
          <h3>Teléfono</h3>
          <p>+57 (601) 123 4567</p>
          <p>+57 300 123 4567</p>
        </div>
        <div className="contact-card card">
          <MapPin className="contact-icon" />
          <h3>Oficina Principal</h3>
          <p>Carrera 15 # 85-30</p>
          <p>Bogotá, Colombia</p>
        </div>
      </div>
      <div className="contact-form card">
        <h2>Envíanos un mensaje</h2>
        <form onSubmit={(e) => e.preventDefault()}>
          <div className="input-group">
            <label>Nombre Completo</label>
            <input type="text" className="input" placeholder="Tu nombre" />
          </div>
          <div className="input-group">
            <label>Correo Electrónico</label>
            <input type="email" className="input" placeholder="Tu correo" />
          </div>
          <div className="input-group">
            <label>Mensaje</label>
            <textarea className="textarea" rows="5" placeholder="¿En qué podemos ayudarte?"></textarea>
          </div>
          <button type="submit" className="btn btn-primary btn-large" style={{ width: '100%' }}>Enviar Mensaje</button>
        </form>
      </div>
    </div>
  </div>
);

export const FAQ = () => {
  const [openIdx, setOpenIdx] = useState(null);
  
  const faqs = [
    { q: '¿Cuáles son los métodos de pago aceptados?', a: 'Aceptamos tarjetas de crédito, débito, PSE y pagos contra entrega en ciudades seleccionadas.' },
    { q: '¿Cuánto tiempo tarda el envío?', a: 'Los envíos toman de 2 a 5 días hábiles a ciudades principales y hasta 8 días a otras regiones.' },
    { q: '¿Tienen tiendas físicas?', a: 'Actualmente operamos exclusivamente en línea para ofrecerte los mejores precios.' }
  ];

  return (
    <div className="info-page container">
      <div className="info-header">
        <h1>Preguntas Frecuentes (FAQ)</h1>
        <p>Encuentra respuestas rápidas a las preguntas más comunes de nuestros clientes.</p>
        <div className="search-bar" style={{ margin: '2rem auto 0', maxWidth: '500px', display: 'flex' }}>
          <input type="text" placeholder="Buscar preguntas..." style={{ width: '100%' }} />
          <Search size={18} className="search-icon" style={{ left: '1.2rem', top: '50%', transform: 'translateY(-50%)' }} />
        </div>
      </div>
      <div className="faq-list">
        {faqs.map((faq, idx) => (
          <div className={`faq-item card ${openIdx === idx ? 'open' : ''}`} key={idx}>
            <div className="faq-question" onClick={() => setOpenIdx(openIdx === idx ? null : idx)}>
              <h3>{faq.q}</h3>
              <span className="toggle-icon">{openIdx === idx ? '-' : '+'}</span>
            </div>
            {openIdx === idx && (
              <div className="faq-answer">
                <p>{faq.a}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const ReturnPolicy = () => (
  <div className="info-page container">
    <div className="info-header">
      <h1>Política de Devoluciones</h1>
      <p>Queremos que estés completamente satisfecho con tu compra.</p>
    </div>
    <div className="policy-content card">
      <h2>Términos Generales</h2>
      <p>Tienes hasta 30 días calendario desde la recepción de tu producto para solicitar una devolución. El producto debe estar en su empaque original, sin uso y con todas las etiquetas.</p>
      
      <h2>Proceso de Devolución</h2>
      <ol>
        <li>Contacta a nuestro equipo de soporte iniciando sesión en tu cuenta.</li>
        <li>Generaremos una guía de envío para que nos regreses el paquete de manera gratuita.</li>
        <li>Una vez recibido y verificado el producto, procesaremos tu reembolso en un plazo de 3 a 5 días hábiles.</li>
      </ol>
      
      <h2>Excepciones</h2>
      <p>No se aceptan devoluciones en productos de uso personal, ropa interior o artículos en liquidación final, a menos que presenten defectos de fábrica.</p>
    </div>
  </div>
);
