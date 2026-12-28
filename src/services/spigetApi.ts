import type { OrdenacaoSpiget, ParametrosPlugins, RecursoApi, ResultadoPlugins } from "../types/plugin";
import { mapearPlugin } from "../utils/plugins";
import { ApiError, fetchJson } from "./http";

export const SPIGET_BASE = "https://api.spiget.org/v2";
export const CAMPOS = "id,name,tag,downloads,likes,rating,updateDate,releaseDate,testedVersions,icon.url,premium,price,currency,category,author,external";

export function urlPlugins(p: ParametrosPlugins): string {
  const params = new URLSearchParams();
  params.set("size", String(p.porPagina));
  params.set("sort", p.ordem);
  params.set("page", String(Math.max(1, p.pagina)));
  params.set("fields", CAMPOS);
  const termo = p.busca.trim();
  const caminho = termo ? `/search/resources/${encodeURIComponent(termo)}` : "/resources";
  return `${SPIGET_BASE}${caminho}?${params.toString()}`;
}

export function ehOrdenacao(valor: string): valor is OrdenacaoSpiget {
  return valor === "-downloads" || valor === "-rating" || valor === "-updateDate";
}

export async function buscarPlugins(p: ParametrosPlugins, signal?: AbortSignal): Promise<ResultadoPlugins> {
  let data: unknown;
  try {
    data = await fetchJson(urlPlugins(p), "API Spiget", signal);
  } catch (err) {
    // A Spiget responde 404 quando a busca não encontra nenhum recurso.
    if (err instanceof ApiError && err.status === 404 && p.busca.trim()) return { plugins: [], paginas: null };
    throw err;
  }
  if (!Array.isArray(data)) throw new ApiError("A API Spiget devolveu um formato inesperado.");
  const plugins = (data as RecursoApi[])
    .filter((r) => r && typeof r.id === "number" && typeof r.name === "string")
    .map(mapearPlugin);
  return { plugins, paginas: null };
}
