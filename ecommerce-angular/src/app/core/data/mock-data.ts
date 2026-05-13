// Importamos los tipos desde product.service (única fuente de verdad)
import type { Category, Review, Variant, Product } from '../services/product.service';

// Re-exportamos para que otros archivos puedan seguir importando desde aquí
export type { Category, Review, Variant, Product };

export const CATEGORIES: Category[] = [
  { id: 'electrodomesticos', name: 'Electrodomésticos', image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&q=80&w=400' },
  { id: 'tecnologia', name: 'Tecnología', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&q=80&w=400' },
  { id: 'hogar', name: 'Hogar y Muebles', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=400' },
  { id: 'deportes', name: 'Deportes', image: 'https://images.unsplash.com/photo-1517438322307-e67111335449?auto=format&fit=crop&q=80&w=400' },
  { id: 'moda', name: 'Moda', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&q=80&w=400' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Smart TV 55" 4K UHD',
    category: 'electrodomesticos',
    brand: 'Samsung',
    price: 1850000,
    description: 'Experimenta detalles impresionantes y colores vibrantes con este televisor inteligente 4K UHD.',
    features: ['Resolución 4K Ultra HD', 'Tizen OS', 'Control remoto solar', 'Wi-Fi / Bluetooth integrados'],
    stock: 15,
    images: [
      'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1509281373149-e957c6296406?auto=format&fit=crop&q=80&w=800'
    ],
    variants: [
      { name: 'Tamaño', options: ['50"', '55"', '65"'] }
    ],
    reviews: [
      { user: 'Carlos M.', rating: 5, comment: 'Excelente calidad de imagen, muy recomendado.' }
    ],
    related: ['prod-2', 'prod-3']
  },
  {
    id: 'prod-2',
    name: 'Portátil Gamer 15.6" RTX 3060',
    category: 'tecnologia',
    brand: 'Asus',
    price: 4300000,
    description: 'Rendimiento superior para juegos y tareas exigentes con la última generación de procesadores y gráficos.',
    features: ['Procesador i7 12va Gen', '16GB RAM DDR5', 'SSD 512GB', 'Tarjeta Gráfica RTX 3060 6GB'],
    stock: 8,
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&q=80&w=800'
    ],
    variants: [
      { name: 'Color', options: ['Negro', 'Gris Espacial'] }
    ],
    reviews: [],
    related: ['prod-1']
  },
  {
    id: 'prod-3',
    name: 'Sofá de 3 Puestos Tela Antifluidos',
    category: 'hogar',
    brand: 'Muebles y Diseños',
    price: 1200000,
    description: 'Confort y elegancia en un solo producto. Tela fácil de limpiar y estructura resistente.',
    features: ['Estructura en madera de pino', 'Espuma de alta densidad', 'Garantía de 5 años'],
    stock: 5,
    images: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=800'
    ],
    variants: [
      { name: 'Color', options: ['Gris Claro', 'Beige', 'Azul Marino'] }
    ],
    reviews: [
      { user: 'Ana P.', rating: 4, comment: 'Muy cómodo, aunque el color es ligeramente distinto a la foto.' }
    ],
    related: []
  },
  {
    id: 'prod-4',
    name: 'Audífonos Inalámbricos con Cancelación de Ruido',
    category: 'tecnologia',
    brand: 'Sony',
    price: 950000,
    description: 'Aísla el ruido del mundo exterior con la mejor tecnología de cancelación de ruido activa.',
    features: ['Batería de 30 horas', 'Bluetooth 5.0', 'Carga rápida'],
    stock: 22,
    images: [
      'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&q=80&w=800'
    ],
    variants: [
      { name: 'Color', options: ['Negro', 'Plata'] }
    ],
    reviews: [],
    related: ['prod-2']
  },
  {
    id: 'prod-5',
    name: 'Bicicleta de Montaña Aro 29',
    category: 'deportes',
    brand: 'GW',
    price: 850000,
    description: 'Ideal para iniciar en el ciclismo de montaña, con marco en aluminio y cambios Shimano.',
    features: ['Marco 100% Aluminio', 'Frenos de disco mecánicos', 'Suspensión delantera'],
    stock: 12,
    images: [
      'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&q=80&w=800'
    ],
    variants: [
      { name: 'Talla', options: ['M', 'L'] },
      { name: 'Color', options: ['Rojo/Negro', 'Verde/Negro'] }
    ],
    reviews: [],
    related: []
  },
  {
    id: 'prod-6',
    name: 'Chaqueta Impermeable para Hombre',
    category: 'moda',
    brand: 'The North Face',
    price: 450000,
    description: 'Protección ligera y transpirable contra el viento y la lluvia.',
    features: ['Tecnología DryVent', 'Costuras selladas', 'Capucha ajustable'],
    stock: 30,
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=800'
    ],
    variants: [
      { name: 'Talla', options: ['S', 'M', 'L', 'XL'] },
      { name: 'Color', options: ['Negro', 'Azul'] }
    ],
    reviews: [],
    related: []
  }
];

export const USER_ORDERS = [
  {
    id: 'ORD-2023-001',
    date: '2023-10-15',
    status: 'Delivered',
    total: 950000,
    items: [
      { name: 'Audífonos Inalámbricos con Cancelación de Ruido', quantity: 1, price: 950000 }
    ]
  },
  {
    id: 'ORD-2023-002',
    date: '2023-11-20',
    status: 'In Transit',
    total: 1200000,
    trackingSteps: [
      { date: '2023-11-20', text: 'Orden confirmada' },
      { date: '2023-11-21', text: 'Preparado para envío' },
      { date: '2023-11-22', text: 'En tránsito' }
    ],
    items: [
      { name: 'Sofá de 3 Puestos Tela Antifluidos', quantity: 1, price: 1200000 }
    ]
  }
];

export const USER_ADDRESSES = [
  {
    id: 'addr-1',
    name: 'Juan Pérez',
    street: 'Carrera 15 # 85-30',
    city: 'Bogotá',
    department: 'Cundinamarca',
    zip: '110221',
    isDefault: true
  },
  {
    id: 'addr-2',
    name: 'Juan Pérez',
    street: 'Calle 10 # 35-12, Apto 402',
    city: 'Medellín',
    department: 'Antioquia',
    zip: '050021',
    isDefault: false
  }
];
