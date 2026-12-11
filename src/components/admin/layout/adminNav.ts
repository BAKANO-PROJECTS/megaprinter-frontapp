/** Secciones y enlaces del menú lateral del panel. */
// `tecnico: true` = también lo ve el técnico; el resto es solo para admins.
export interface AdminNavLink {
  to: string
  name: string
  label: string
  hint: string
  icon: string
  tecnico?: boolean
}

export const ADMIN_SECTIONS: Array<{ label: string; links: AdminNavLink[] }> = [
  {
    label: 'Operación',
    links: [
      { to: '/admin', name: 'AdminDashboard', label: 'Resumen', hint: 'Actividad y métricas', icon: 'fa-solid fa-chart-line' },
      { to: '/admin/orders', name: 'AdminOrders', label: 'Pedidos', hint: 'Estados y clientes', icon: 'fa-solid fa-receipt' },
      { to: '/admin/bot', name: 'AdminBot', label: 'Bot WhatsApp', hint: 'Conversaciones en vivo', icon: 'fa-brands fa-whatsapp' },
      { to: '/admin/atencion', name: 'AdminAttention', label: 'Atención', hint: 'Reporte diario', icon: 'fa-solid fa-headset' },
      { to: '/admin/tickets', name: 'AdminTickets', label: 'Servicio técnico', hint: 'Tickets y suministros', icon: 'fa-solid fa-screwdriver-wrench', tecnico: true },
      { to: '/admin/postulantes', name: 'AdminApplicants', label: 'Postulantes', hint: 'Hojas de vida recibidas', icon: 'fa-solid fa-id-card' },
      { to: '/admin/catalog', name: 'CatalogAdmin', label: 'Catálogo', hint: 'Productos y categorías', icon: 'fa-solid fa-boxes-stacked' },
    ],
  },
  {
    label: 'Sistema',
    links: [
      { to: '/admin/payments', name: 'AdminPayments', label: 'Pagos', hint: 'Transferencia bancaria', icon: 'fa-solid fa-building-columns' },
      { to: '/admin/sucursales', name: 'AdminStore', label: 'Sucursales', hint: 'Direcciones y horarios', icon: 'fa-solid fa-location-dot' },
      { to: '/admin/aprendizaje', name: 'AdminLearning', label: 'Aprendizaje', hint: 'Lo que Mila aprende', icon: 'fa-solid fa-brain' },
      { to: '/admin/users', name: 'AdminUsers', label: 'Usuarios', hint: 'Accesos al panel', icon: 'fa-solid fa-users' },
      { to: '/admin/tecnicos', name: 'AdminTechnicians', label: 'Técnicos', hint: 'Acceso a los tickets', icon: 'fa-solid fa-user-gear' },
    ],
  },
]
