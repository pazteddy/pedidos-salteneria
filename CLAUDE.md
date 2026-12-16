# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Proyecto

Repo de práctica (sesión 3 del curso «Desarrollo de Software con IA y Claude Code»). Calcula pedidos de delivery de una salteñería ficticia de Sopocachi, La Paz: subtotal, envío por zona y total, con validación del celular. Solo hay lógica de dominio en TypeScript puro: no hay UI, API, base de datos ni paso de build.

## Comandos

Requiere Node.js 22 o superior.

```bash
npm install
npm test                                      # todos los tests (vitest run)
npm run test:watch                            # modo watch
npm run typecheck                             # tsc --noEmit en modo strict
npx vitest run src/domain/pedido.test.ts      # un archivo
npx vitest run -t "el envío es gratis"        # un test por nombre
```

Antes de dar un cambio por terminado, deben pasar `npm test` y `npm run typecheck`.

## Arquitectura

Todo está en `src/domain/`. `pedido.ts` orquesta y depende de los demás módulos:

- `calcularResumen(pedido)` primero llama a `validarPedido`, que lanza `Error` con un mensaje en español ante el primer problema. Luego calcula el subtotal bruto, el descuento por yapa (`calcularDescuentoYapa`: 1 de regalo por cada 12 salteñas del mismo sabor), el envío (que se basa en el subtotal menos la yapa) y por último el total.
- `catalogo.ts`: `CATALOGO` fijo y `buscarProducto(id)`, que lanza un error si el id no existe.
- `zonas.ts`: `TARIFAS_ENVIO` por zona y `ENVIO_GRATIS_DESDE` (Bs 150). Una zona desconocida lanza «No hacemos envíos a la zona: …».
- `celular.ts`: celular boliviano de 8 dígitos que empieza con 6 o 7. Acepta espacios y guiones.
- `dinero.ts`: tipo `Centavos` y `formatearBs` (formato `Bs 1.130,50`).

Convenciones que hay que respetar:

- **Montos siempre en centavos enteros** (`Centavos = number`): Bs 9,00 se guarda como `900`. Nunca uses decimales para dinero. Los resultados usan el sufijo `Centavos` (`subtotalCentavos`, `precioCentavos`).
- Los errores de negocio se lanzan con `throw new Error("…")` y mensaje en español. Los tests los verifican con `toThrow("fragmento del mensaje")`, así que cambiar un mensaje puede romper un test.
- Este repo usa identificadores en español (`calcularEnvio`, `ItemPedido`). Mantén esa convención.
- `tsconfig` tiene `noUncheckedIndexedAccess`: un acceso por índice o clave (por ejemplo, `TARIFAS_ENVIO[zona]`) devuelve `T | undefined` y hay que manejar ese caso.
- Cada test va junto a su módulo (`x.ts` → `x.test.ts`) y usa Vitest con `describe`, `it` e `it.each`.

## Tickets

`docs/tickets.md` tiene los pedidos pendientes de la dueña (TICKET-07: yapa por docena; TICKET-05: búsqueda de zona sin distinguir mayúsculas ni espacios). Algunos tienen decisiones abiertas: pregúntalas o decídelas, y deja la decisión escrita en el ticket.
