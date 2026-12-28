import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse, mockSpiget } from "../test/fixtures";
import type { ParametrosPlugins } from "../types/plugin";
import { buscarPlugins, ehOrdenacao, urlPlugins } from "./spigetApi";

const base: ParametrosPlugins = { busca: "", ordem: "-downloads", pagina: 1, porPagina: 24 };

afterEach(() => vi.unstubAllGlobals());

describe("spigetApi", () => {
  it("monta URL da listagem", () => {
    const url = new URL(urlPlugins({ ...base, pagina: 3, ordem: "-rating" }));
    expect(url.origin + url.pathname).toBe("https://api.spiget.org/v2/resources");
    expect(url.searchParams.get("sort")).toBe("-rating");
    expect(url.searchParams.get("page")).toBe("3");
    expect(url.searchParams.get("size")).toBe("24");
    expect(url.searchParams.get("fields")).toContain("icon.url");
  });

  it("monta URL de busca codificando o termo", () => {
    const url = new URL(urlPlugins({ ...base, busca: " jobs reborn ", porPagina: 20 }));
    expect(url.pathname).toBe("/v2/search/resources/jobs%20reborn");
  });

  it("valida ordenações", () => {
    expect(ehOrdenacao("-updateDate")).toBe(true);
    expect(ehOrdenacao("downloads")).toBe(false);
  });

  it("busca e mapeia plugins", async () => {
    vi.stubGlobal("fetch", mockSpiget());
    const r = await buscarPlugins(base);
    expect(r.plugins).toHaveLength(6);
    expect(r.plugins[1].nome).toBe("LuckPerms");
  });

  it("trata 404 da busca como lista vazia", async () => {
    vi.stubGlobal("fetch", mockSpiget());
    const r = await buscarPlugins({ ...base, busca: "zzz" });
    expect(r.plugins).toEqual([]);
  });

  it("trata falha de rede e erro HTTP", async () => {
    vi.stubGlobal("fetch", mockSpiget({ falhar: true }));
    await expect(buscarPlugins(base)).rejects.toThrow("Não foi possível conectar");
    vi.stubGlobal("fetch", mockSpiget({ status: 503 }));
    await expect(buscarPlugins(base)).rejects.toThrow("erro 503");
  });

  it("trata formato inesperado", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({})));
    await expect(buscarPlugins(base)).rejects.toThrow("formato inesperado");
  });
});
