import { describe, expect, it } from "vitest";
import {
  calcularDescuentoYapa,
  calcularEnvio,
  calcularResumen,
  calcularSubtotal,
  type Pedido,
} from "./pedido";

const base: Pedido = {
  cliente: "Rosa Mamani",
  celular: "71234567",
  zona: "Sopocachi",
  items: [
    { productoId: "saltena-pollo", cantidad: 3 },
    { productoId: "mocochinchi", cantidad: 2 },
  ],
};

describe("calcularSubtotal", () => {
  it("suma precio por cantidad de cada producto", () => {
    expect(calcularSubtotal(base.items)).toBe(3900); // 3 × 9 + 2 × 6
  });
});

describe("calcularDescuentoYapa", () => {
  const pollo = (cantidad: number) => ({ productoId: "saltena-pollo", cantidad });

  it.each([
    { caso: "11 de pollo no tienen yapa", items: [pollo(11)], esperado: 0 },
    { caso: "12 de pollo: 1 de regalo", items: [pollo(12)], esperado: 900 },
    { caso: "13 de pollo: paga 12", items: [pollo(13)], esperado: 900 },
    { caso: "24 de pollo: paga 22", items: [pollo(24)], esperado: 1800 },
    {
      caso: "usa el precio del sabor (picante)",
      items: [{ productoId: "saltena-picante", cantidad: 12 }],
      esperado: 1000,
    },
    {
      caso: "no se mezclan sabores (6 pollo + 6 carne)",
      items: [pollo(6), { productoId: "saltena-carne", cantidad: 6 }],
      esperado: 0,
    },
    { caso: "suma líneas repetidas del mismo sabor", items: [pollo(6), pollo(6)], esperado: 900 },
    {
      caso: "las bebidas no tienen yapa",
      items: [{ productoId: "refresco", cantidad: 12 }],
      esperado: 0,
    },
  ])("$caso", ({ items, esperado }) => {
    expect(calcularDescuentoYapa(items)).toBe(esperado);
  });
});

describe("calcularEnvio", () => {
  it("cobra la tarifa de la zona si el subtotal es menor a Bs 150", () => {
    expect(calcularEnvio("Calacoto", 14999)).toBe(1500);
  });

  it("el envío es gratis desde Bs 150", () => {
    expect(calcularEnvio("Calacoto", 15000)).toBe(0);
  });

  it("rechaza zonas sin delivery", () => {
    expect(() => calcularEnvio("El Alto", 5000)).toThrow("No hacemos envíos");
  });
});

describe("calcularResumen", () => {
  it("devuelve subtotal, envío y total", () => {
    expect(calcularResumen(base)).toEqual({
      subtotalCentavos: 3900,
      descuentoYapaCentavos: 0,
      envioCentavos: 1000,
      totalCentavos: 4900,
    });
  });

  it("muestra el descuento por yapa y lo resta del total", () => {
    const items = [{ productoId: "saltena-pollo", cantidad: 13 }];
    expect(calcularResumen({ ...base, items })).toEqual({
      subtotalCentavos: 11700,
      descuentoYapaCentavos: 900,
      envioCentavos: 1000,
      totalCentavos: 11800,
    });
  });

  it("el envío gratis se calcula después de la yapa", () => {
    // 17 × Bs 9 = Bs 153, pero tras la yapa son Bs 144: cobra envío.
    const items = [{ productoId: "saltena-pollo", cantidad: 17 }];
    const resumen = calcularResumen({ ...base, items });
    expect(resumen.envioCentavos).toBe(1000);
    expect(resumen.totalCentavos).toBe(15400);
  });

  it("da envío gratis si después de la yapa llega a Bs 150", () => {
    const items = [{ productoId: "saltena-pollo", cantidad: 24 }];
    expect(calcularResumen({ ...base, items })).toEqual({
      subtotalCentavos: 21600,
      descuentoYapaCentavos: 1800,
      envioCentavos: 0,
      totalCentavos: 19800,
    });
  });

  it("rechaza un celular inválido", () => {
    expect(() => calcularResumen({ ...base, celular: "21234567" })).toThrow("8 dígitos");
  });

  it("rechaza un pedido vacío", () => {
    expect(() => calcularResumen({ ...base, items: [] })).toThrow("no tiene productos");
  });

  it("rechaza cantidades no enteras o negativas", () => {
    const items = [{ productoId: "saltena-carne", cantidad: 1.5 }];
    expect(() => calcularResumen({ ...base, items })).toThrow("Cantidad inválida");
  });

  it("rechaza productos que no están en el catálogo", () => {
    const items = [{ productoId: "api-morado", cantidad: 1 }];
    expect(() => calcularResumen({ ...base, items })).toThrow("Producto no encontrado");
  });
});
