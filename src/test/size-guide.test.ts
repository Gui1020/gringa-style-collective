import { describe, expect, it } from "vitest";
import {
  CLOTHING_SIZES,
  SHOE_SIZES,
  isSizeOptionName,
  rangeLabel,
} from "@/lib/size-guide";

describe("guia de medidas — roupas", () => {
  it("traz P, M, G, GG e XGG nesta ordem", () => {
    expect(CLOTHING_SIZES.map((s) => s.size)).toEqual(["P", "M", "G", "GG", "XGG"]);
  });

  it("usa faixas de peito contínuas, sem sobreposição nem buraco", () => {
    for (let i = 1; i < CLOTHING_SIZES.length; i++) {
      const prev = CLOTHING_SIZES[i - 1];
      const current = CLOTHING_SIZES[i];
      if (!prev || !current) continue;
      expect(current.chestMin).toBe(prev.chestMax + 1);
      expect(current.waistMin).toBe(prev.waistMax + 1);
    }
  });

  it("tem P com peito de 92 a 99 cm e comprimento 69 cm", () => {
    const p = CLOTHING_SIZES[0];
    expect(p?.chestMin).toBe(92);
    expect(p?.chestMax).toBe(99);
    expect(p?.lengthCm).toBe(69);
  });

  it("mostra a faixa como 92–99", () => {
    expect(rangeLabel(92, 99)).toBe("92\u201399");
  });
});

describe("guia de medidas — calçados", () => {
  it("traz do BR 37 ao BR 44", () => {
    expect(SHOE_SIZES[0]?.br).toBe("37");
    expect(SHOE_SIZES[SHOE_SIZES.length - 1]?.br).toBe("44");
  });

  it("cruza BR 40 com US 7,5, EU 42 e palmilha de 26,0 cm", () => {
    const forty = SHOE_SIZES.find((s) => s.br === "40");
    expect(forty).toEqual({ br: "40", us: "7,5", eu: "42", insoleCm: 26.0 });
  });

  it("aumenta a palmilha a cada número", () => {
    for (let i = 1; i < SHOE_SIZES.length; i++) {
      const prev = SHOE_SIZES[i - 1];
      const current = SHOE_SIZES[i];
      if (!prev || !current) continue;
      expect(current.insoleCm).toBeGreaterThan(prev.insoleCm);
    }
  });
});

describe("detecção da opção de tamanho", () => {
  it("reconhece Tamanho e Número, e ignora Cor", () => {
    expect(isSizeOptionName("Tamanho")).toBe(true);
    expect(isSizeOptionName("Número")).toBe(true);
    expect(isSizeOptionName("Cor")).toBe(false);
  });
});
