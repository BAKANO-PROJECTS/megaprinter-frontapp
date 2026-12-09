import type { BotEvent } from '@/services/bot'

export interface BotTurn {
  id: string
  at: string
  message: string
  mediaUrl: string
  decision?: BotEvent
  result?: BotEvent
}

/** Cada mensaje del cliente con la decisión de /brain y la respuesta del flujo, agrupados (lo último arriba). */
export function groupTurns(events: BotEvent[]): BotTurn[] {
  const groups: BotTurn[] = []
  for (const event of [...events].reverse()) {
    if (event.kind === 'decision') {
      groups.push({ id: event._id, at: event.createdAt, message: event.message, mediaUrl: event.mediaUrl, decision: event })
      continue
    }
    const open = groups.at(-1)
    if (open && !open.result && open.message === event.message) open.result = event
    else groups.push({ id: event._id, at: event.createdAt, message: event.message, mediaUrl: event.mediaUrl, result: event })
  }
  return groups.reverse()
}
