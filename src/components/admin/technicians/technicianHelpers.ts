import { formatPhone } from '@/services/technicians'
import type { InternalUser } from '@/services/users'

export interface AccessLine {
  icon: string
  text: string
}

/** Con qué puede entrar: lo que se le dice al técnico. */
export const accessLines = (tech: InternalUser) =>
  [
    tech.phone && { icon: 'fa-brands fa-whatsapp', text: formatPhone(tech.phone) },
    tech.cedula && { icon: 'fa-solid fa-id-card', text: tech.cedula },
    tech.email && { icon: 'fa-solid fa-envelope', text: tech.email },
  ].filter(Boolean) as AccessLine[]

// Sin 0/O ni 1/l para que se pueda dictar por teléfono sin confusiones.
export const generatePassword = () => {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789'
  const values = crypto.getRandomValues(new Uint32Array(8))
  return Array.from(values, (value) => alphabet[value % alphabet.length]).join('')
}
