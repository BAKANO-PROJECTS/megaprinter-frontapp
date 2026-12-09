/**
 * Formas de pago (pedido de Diego, 9-dic-2026): los precios publicados son para
 * pago en EFECTIVO o TRANSFERENCIA. Con tarjeta (Payphone) se suma un 8% a todo
 * el pedido. El backend calcula el monto final; aquí solo se muestra.
 */
export const CARD_SURCHARGE_RATE = 0.08
export const CARD_SURCHARGE_LABEL = '8%'
export const CASH_PRICE_LABEL = 'Efectivo o transferencia'

export const cardTotal = (amount: number) => Math.round(amount * (1 + CARD_SURCHARGE_RATE) * 100) / 100
