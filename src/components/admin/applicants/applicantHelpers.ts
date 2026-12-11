import type { ApplicationStatus, JobApplication } from '@/services/careers'

export const STATUS_META: Record<ApplicationStatus, { label: string; icon: string }> = {
  nuevo: { label: 'Nuevo', icon: 'fa-solid fa-circle' },
  revisado: { label: 'Revisado', icon: 'fa-solid fa-eye' },
  contactado: { label: 'Contactado', icon: 'fa-solid fa-phone' },
  descartado: { label: 'Descartado', icon: 'fa-solid fa-ban' },
}

export const STATUS_ORDER: ApplicationStatus[] = ['nuevo', 'revisado', 'contactado', 'descartado']

export const fullName = (app: JobApplication) => `${app.firstName} ${app.lastName}`.trim()

/** Celular ecuatoriano a formato internacional para WhatsApp (0991234567 -> 593991234567). */
export const waNumber = (phone: string) => {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('593')) return digits
  if (digits.startsWith('0')) return `593${digits.slice(1)}`
  return digits
}

export const whatsappLink = (app: JobApplication) =>
  `https://wa.me/${waNumber(app.phone)}?text=${encodeURIComponent(
    `Hola ${app.firstName}, te escribimos de Megaprinter por tu postulación a ${app.position}.`,
  )}`

export const formatDate = (value: string) =>
  new Date(value).toLocaleString('es-EC', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
