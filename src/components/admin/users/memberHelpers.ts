/** Iniciales (máximo dos) para el avatar de una persona. */
export const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()

export const formatShortDate = (value: string) =>
  new Date(value).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric' })

// Color estable por persona (tintas CMYK) para distinguir avatares de un vistazo.
const AVATAR_TONES = ['cyan', 'magenta', 'yellow', 'key']
export const avatarTone = (email: string) =>
  AVATAR_TONES[[...email].reduce((sum, char) => sum + char.charCodeAt(0), 0) % AVATAR_TONES.length]
