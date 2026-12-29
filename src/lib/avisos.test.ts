import { describe, expect, it } from "vitest";
import { clasificarAvisos, construirCorreo, type PermisoAviso } from "./avisos";
import { diasEntre, estadoPermiso, formatearFecha, hoyEn, textoRestante } from "./fechas";

const base: PermisoAviso = {
  id: 1,
  cliente: "Panadería <Sol>",
  institucion: "Alcaldía de Chacao",
  tipo: "Licencia de actividades",
  numero: "A-123",
  fechaVencimiento: "2027-03-31",
  diasAviso: 15,
  avisoAnticipadoEnviadoAt: null,
  avisoVencimientoEnviadoAt: null,
};
const ids = (ps: PermisoAviso[]) => ps.map((p) => p.id);

describe("fechas", () => {
  it("calcula hoy según la zona horaria", () => {
    const instante = new Date("2027-01-01T02:30:00Z");
    expect(hoyEn("America/Caracas", instante)).toBe("2026-12-31");
    expect(hoyEn("UTC", instante)).toBe("2027-01-01");
  });

  it("cuenta días entre fechas, cruzando meses y años bisiestos", () => {
    expect(diasEntre("2027-03-16", "2027-03-31")).toBe(15);
    expect(diasEntre("2027-03-31", "2027-03-16")).toBe(-15);
    expect(diasEntre("2028-02-28", "2028-03-01")).toBe(2);
  });

  it("deriva estado y texto", () => {
    expect(estadoPermiso("2027-03-31", 15, "2027-03-15")).toBe("vigente");
    expect(estadoPermiso("2027-03-31", 15, "2027-03-16")).toBe("por_vencer");
    expect(estadoPermiso("2027-03-31", 15, "2027-03-31")).toBe("por_vencer");
    expect(estadoPermiso("2027-03-31", 15, "2027-04-01")).toBe("vencido");
    expect(textoRestante("2027-03-31", "2027-03-31")).toBe("Vence hoy");
    expect(textoRestante("2027-03-31", "2027-04-03")).toBe("Venció hace 3 días");
    expect(formatearFecha("2027-03-05")).toBe("05/03/2027");
  });
});

describe("clasificarAvisos", () => {
  it("no avisa antes de la ventana", () => {
    const r = clasificarAvisos([base], "2027-03-15");
    expect(r.anticipados).toEqual([]);
    expect(r.vencimientos).toEqual([]);
  });

  it("avisa justo al cumplirse los días de anticipación", () => {
    expect(ids(clasificarAvisos([base], "2027-03-16").anticipados)).toEqual([1]);
  });

  it("recupera el aviso si el cron falló el primer día de la ventana", () => {
    expect(ids(clasificarAvisos([base], "2027-03-20").anticipados)).toEqual([1]);
  });

  it("no repite el aviso anticipado ya enviado", () => {
    const enviado = { ...base, avisoAnticipadoEnviadoAt: new Date() };
    const r = clasificarAvisos([enviado], "2027-03-20");
    expect(r.anticipados).toEqual([]);
    expect(r.vencimientos).toEqual([]);
  });

  it("el día de vencimiento manda aviso de vencimiento, aunque ya hubo anticipado", () => {
    const enviado = { ...base, avisoAnticipadoEnviadoAt: new Date() };
    const r = clasificarAvisos([enviado], "2027-03-31");
    expect(r.anticipados).toEqual([]);
    expect(ids(r.vencimientos)).toEqual([1]);
  });

  it("un permiso ya vencido avisa una sola vez", () => {
    expect(ids(clasificarAvisos([base], "2027-04-10").vencimientos)).toEqual([1]);
    const enviado = { ...base, avisoVencimientoEnviadoAt: new Date() };
    expect(clasificarAvisos([enviado], "2027-04-10").vencimientos).toEqual([]);
  });

  it("ordena por fecha de vencimiento", () => {
    const otro = { ...base, id: 2, fechaVencimiento: "2027-03-25" };
    expect(ids(clasificarAvisos([base, otro], "2027-03-20").anticipados)).toEqual([2, 1]);
  });
});

describe("construirCorreo", () => {
  it("incluye ambos grupos y escapa HTML", () => {
    const vencido = { ...base, id: 2, fechaVencimiento: "2027-03-20" };
    const correo = construirCorreo(clasificarAvisos([base, vencido], "2027-03-20"), "2027-03-20", "https://app.test");
    expect(correo.subject).toContain("1 vencido");
    expect(correo.text).toContain("Por vencer");
    expect(correo.text).toContain("vence el 31/03/2027 (faltan 11 días)");
    expect(correo.html).toContain("Panadería &lt;Sol&gt;");
    expect(correo.html).not.toContain("<Sol>");
    expect(correo.html).toContain("https://app.test");
  });
});
