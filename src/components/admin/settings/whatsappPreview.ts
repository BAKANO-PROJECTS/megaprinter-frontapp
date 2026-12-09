import type { BankAccount } from '@/services/settings'
import type { Branch } from '@/services/store'

/** Burbuja del chat (`bubble`) o nota centrada entre mensajes (`note`). */
export interface PreviewMessage {
  kind: 'bubble' | 'note'
  text: string
}

/** Escapa el HTML y convierte *texto* en negrita, como lo muestra WhatsApp. */
export const boldWhatsapp = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`).replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>')

/** Lo que manda el bot cuando el cliente elige transferencia. */
export const transferPreview = (accounts: BankAccount[]): PreviewMessage[] => {
  const account = accounts[0]
  if (!account) return []
  const messages: PreviewMessage[] = []
  if (accounts.length > 1) {
    messages.push({
      kind: 'bubble',
      text: `A qué banco te queda mejor transferir? 🏦✨\n${accounts.map((item, index) => `*${index + 1}.* ${item.bank}`).join('\n')}\n\nRespóndeme con el número o el nombre del banco 😊`,
    })
    messages.push({ kind: 'note', text: 'Cuando elige, recibe solo esa cuenta:' })
  }
  messages.push({
    kind: 'bubble',
    text: [
      `🏦 *${account.bank}*`,
      account.accountType && `Cuenta ${account.accountType}`,
      `N.º *${account.accountNumber}*`,
      account.accountHolder && `A nombre de: ${account.accountHolder}`,
      account.holderId && `RUC/Cédula: ${account.holderId}`,
    ]
      .filter(Boolean)
      .join('\n'),
  })
  return messages
}

/** Lo que manda el bot cuando el cliente pregunta por las sucursales. */
export const branchesPreview = (branches: Branch[], city: string): PreviewMessage[] => {
  const place = city.trim()
  const text = branches
    .map((branch) =>
      [
        `📍 *${branch.name || 'Sucursal'}*`,
        branch.address && `📌 ${branch.address}${place ? `, ${place}` : ''}`,
        branch.mapsUrl,
        ...branch.hours.filter((slot) => slot.days || slot.time).map((slot) => `🕒 ${slot.days}: ${slot.time}`),
      ]
        .filter(Boolean)
        .join('\n'),
    )
    .join('\n\n')
  return text ? [{ kind: 'bubble', text }] : []
}
