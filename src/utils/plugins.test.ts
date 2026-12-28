import { describe, expect, it } from "vitest";
import { POPULARES } from "../test/fixtures";
import type { ItemServidor } from "../types/plugin";
import {
  alternarServidor,
  categoriasDisponiveis,
  compararVersoes,
  estrelas,
  filtrarPlugins,
  formatarCompacto,
  formatarData,
  formatarNota,
  formatarNumero,
  iniciais,
  linkPlugin,
  mapearPlugin,
  nomeCategoria,
  ordenarVersoes,
  totalDownloads,
  urlIcone,
  versaoMaisRecente,
  versoesDisponiveis,
} from "./plugins";

const plugins = POPULARES.map(mapearPlugin);

describe("mapeamento", () => {
  it("mapeia campos da Spiget", () => {
    const p = plugins[0];
    expect(p.nome).toBe("SkinsRestorer");
    expect(p.downloads).toBe(18864598);
    expect(p.nota).toBe(4.3);
    expect(p.avaliacoes).toBe(1031);
    expect(p.categoriaId).toBe(21);
    expect(p.icone).toBe("https://www.spigotmc.org/data/resource_icons/24/2124.jpg");
  });

  it("usa padrões para campos ausentes", () => {
    const p = mapearPlugin({ id: 1, name: "X" });
    expect(p.downloads).toBe(0);
    expect(p.versoes).toEqual([]);
    expect(p.icone).toBeNull();
    expect(p.categoriaId).toBeNull();
    expect(p.premium).toBe(false);
  });

  it("mantém URLs absolutas de ícone", () => {
    expect(urlIcone("https://exemplo.com/i.png")).toBe("https://exemplo.com/i.png");
    expect(urlIcone(undefined)).toBeNull();
  });
});

describe("formatação", () => {
  it("formata números em pt-BR", () => {
    expect(formatarNumero(18864598)).toBe("18.864.598");
    expect(formatarCompacto(9075572)).toMatch(/9,1/);
  });

  it("formata datas em segundos", () => {
    expect(formatarData(null)).toBe("—");
    expect(formatarData(1796935111)).toMatch(/2026/);
  });

  it("formata nota e estrelas", () => {
    expect(formatarNota(4.7, 640)).toBe("4,7 ★ (640)");
    expect(formatarNota(0, 0)).toBe("Sem avaliações");
    expect(estrelas(4.3)).toBe("★★★★☆");
    expect(estrelas(0)).toBe("☆☆☆☆☆");
  });

  it("gera iniciais e link", () => {
    expect(iniciais("LuckPerms")).toBe("L");
    expect(iniciais("Jobs Reborn")).toBe("JR");
    expect(iniciais("⭐")).toBe("MC");
    expect(linkPlugin(28140)).toBe("https://www.spigotmc.org/resources/28140/");
  });

  it("traduz categorias", () => {
    expect(nomeCategoria(23)).toBe("Economia");
    expect(nomeCategoria(null)).toBe("Sem categoria");
    expect(nomeCategoria(999)).toBe("Outros");
  });
});

describe("versões", () => {
  it("compara versões numericamente", () => {
    expect(compararVersoes("1.20.6", "1.21")).toBeLessThan(0);
    expect(compararVersoes("26.1", "1.21")).toBeGreaterThan(0);
    expect(compararVersoes("1.20", "1.20.0")).toBe(0);
  });

  it("ordena e remove duplicadas", () => {
    expect(ordenarVersoes(["1.21", "1.8", "26.1", "1.8", "1.20.6"])).toEqual(["1.8", "1.20.6", "1.21", "26.1"]);
    expect(versaoMaisRecente(["1.8", "26.1", "1.21"])).toBe("26.1");
    expect(versaoMaisRecente([])).toBeNull();
  });

  it("lista versões disponíveis da mais nova para a mais antiga", () => {
    expect(versoesDisponiveis(plugins)).toEqual(["26.1", "1.21", "1.20.6", "1.20", "1.16", "1.12", "1.8"]);
  });
});

describe("filtros e lista", () => {
  it("lista categorias disponíveis", () => {
    expect(categoriasDisponiveis(plugins)).toEqual(["Economia", "Ferramentas e utilidades", "Universal"]);
  });

  it("filtra por versão, categoria e gratuidade", () => {
    expect(filtrarPlugins(plugins, { versao: "26.1", categoria: "todas", somenteGratuitos: false }).map((p) => p.nome)).toEqual([
      "SkinsRestorer",
      "ViaVersion",
    ]);
    expect(filtrarPlugins(plugins, { versao: "todas", categoria: "Economia", somenteGratuitos: false })).toHaveLength(2);
    expect(filtrarPlugins(plugins, { versao: "todas", categoria: "Economia", somenteGratuitos: true }).map((p) => p.nome)).toEqual(["Jobs Reborn"]);
  });

  it("alterna itens da lista do servidor", () => {
    const lista: ItemServidor[] = [];
    const com = alternarServidor(lista, plugins[1]);
    expect(com).toHaveLength(1);
    expect(com[0].nome).toBe("LuckPerms");
    expect(alternarServidor(com, plugins[1])).toHaveLength(0);
    expect(totalDownloads(plugins)).toBe(45443432);
  });
});
