import { buscarProducto } from "./catalogo";
import { esCelularValido } from "./celular";
import type { Centavos } from "./dinero";
import { ENVIO_GRATIS_DESDE, obtenerTarifaEnvio } from "./zonas";

export interface ItemPedido {
  productoId: string;
  cantidad: number;
}

export interface Pedido {
  cliente: string;
  celular: string;
  zona: string;
  items: ItemPedido[];
}

export interface ResumenPedido {
  /** Precio × cantidad, antes de la yapa. */
  subtotalCentavos: Centavos;
  /** Salteñas de regalo por docena del mismo sabor. */
  descuentoYapaCentavos: Centavos;
  envioCentavos: Centavos;
  totalCentavos: Centavos;
}

/** Por cada docena de salteñas del mismo sabor, una es de regalo. */
export const SALTENAS_POR_YAPA = 12;

export function validarPedido(pedido: Pedido): void {
  if (pedido.cliente.trim().length < 2) {
    throw new Error("Falta el nombre del cliente");
  }
  if (!esCelularValido(pedido.celular)) {
    throw new Error("El celular debe tener 8 dígitos y empezar con 6 o 7");
  }
  if (pedido.items.length === 0) {
    throw new Error("El pedido no tiene productos");
  }
  for (const item of pedido.items) {
    if (!Number.isInteger(item.cantidad) || item.cantidad <= 0) {
      throw new Error(`Cantidad inválida para ${item.productoId}`);
    }
    buscarProducto(item.productoId);
  }
}

export function calcularSubtotal(items: readonly ItemPedido[]): Centavos {
  return items.reduce(
    (total, item) => total + buscarProducto(item.productoId).precioCentavos * item.cantidad,
    0,
  );
}

/**
 * Yapa: por cada 12 salteñas del mismo sabor, una va de regalo.
 * No se mezclan sabores; líneas repetidas del mismo producto sí se suman.
 * Las bebidas no tienen yapa.
 */
export function calcularDescuentoYapa(items: readonly ItemPedido[]): Centavos {
  const cantidadPorProducto = new Map<string, number>();
  for (const item of items) {
    cantidadPorProducto.set(
      item.productoId,
      (cantidadPorProducto.get(item.productoId) ?? 0) + item.cantidad,
    );
  }
  let descuento: Centavos = 0;
  for (const [productoId, cantidad] of cantidadPorProducto) {
    const producto = buscarProducto(productoId);
    if (producto.categoria !== "salteña") continue;
    descuento += Math.floor(cantidad / SALTENAS_POR_YAPA) * producto.precioCentavos;
  }
  return descuento;
}

export function calcularEnvio(zona: string, subtotalCentavos: Centavos): Centavos {
  const tarifa = obtenerTarifaEnvio(zona);
  return subtotalCentavos >= ENVIO_GRATIS_DESDE ? 0 : tarifa;
}

export function calcularResumen(pedido: Pedido): ResumenPedido {
  validarPedido(pedido);
  const subtotalCentavos = calcularSubtotal(pedido.items);
  const descuentoYapaCentavos = calcularDescuentoYapa(pedido.items);
  // El envío gratis se calcula con lo que se paga después de la yapa.
  const productosCentavos = subtotalCentavos - descuentoYapaCentavos;
  const envioCentavos = calcularEnvio(pedido.zona, productosCentavos);
  return {
    subtotalCentavos,
    descuentoYapaCentavos,
    envioCentavos,
    totalCentavos: productosCentavos + envioCentavos,
  };
}
