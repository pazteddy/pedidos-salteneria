# Tickets pendientes

## TICKET-07 · Docena con yapa (práctica 2)

**Pedido de Doña Remedios:** «Los clientes siempre me piden yapa. Quiero que por cada docena de salteñas del mismo sabor, una vaya de regalo».

Reglas que ya están claras:
- Por cada 12 salteñas **del mismo sabor**, el cliente paga 11. Con 24 de pollo paga 22; con 13 paga 12.
- Las bebidas no tienen yapa.
- El resumen del pedido debe mostrar cuánto se descontó por la yapa.

Lo que todavía no está decidido (pregúntalo o decídelo, y déjalo escrito):
- ¿El envío gratis desde Bs 150 se calcula con el subtotal **antes** o **después** de la yapa?
- ¿Se pueden juntar sabores distintos para completar una docena?

**Decisiones tomadas (2026-12-16, con Teddy):**
- El envío gratis se calcula con el subtotal **después** de la yapa: cuenta lo que el cliente realmente paga en productos. Ej.: 17 de pollo suman Bs 153, pero tras la yapa son Bs 144 y se cobra envío.
- **No** se mezclan sabores: 6 de pollo + 6 de carne no tienen yapa, tal como lo pidió Doña Remedios («del mismo sabor»). Si el mismo sabor viene en varias líneas, se suman.
- En `ResumenPedido`, `subtotalCentavos` es el bruto (precio × cantidad) y `descuentoYapaCentavos` el descuento; `totalCentavos = subtotal − descuento + envío`.

## TICKET-05 · El cliente escribió la zona en minúsculas (reto extra)

Un cliente escribió «sopocachi» y el sistema respondió «No hacemos envíos a la zona: sopocachi». También falla si la zona trae espacios al final, como «Sopocachi ».

Criterio: la búsqueda de zona no distingue mayúsculas ni espacios al inicio y al final, y hay tests que lo prueban.
