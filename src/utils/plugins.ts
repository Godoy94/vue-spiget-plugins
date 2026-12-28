import type { ItemServidor, Plugin, RecursoApi } from "../types/plugin";

export const CATEGORIAS: Record<number, string> = {
  2: "Bungee - Spigot",
  3: "Bungee - Proxy",
  4: "Spigot",
  5: "Transporte",
  6: "Chat",
  7: "Ferramentas e utilidades",
  8: "Diversos",
  9: "Bibliotecas / APIs",
  10: "Transporte",
  11: "Chat",
  12: "Ferramentas e utilidades",
  13: "Diversos",
  14: "Chat",
  15: "Ferramentas e utilidades",
  16: "Diversos",
  17: "Diversão",
  18: "Gerenciamento de mundo",
  19: "Standalone",
  20: "Premium",
  21: "Universal",
  22: "Mecânicas",
  23: "Economia",
  24: "Modo de jogo",
  25: "Skript",
  26: "Bibliotecas / APIs",
  27: "Web",
  28: "Sem avaliação",
  29: "Data Pack",
};

export function nomeCategoria(id: number | null): string {
  if (id === null) return "Sem categoria";
  return CATEGORIAS[id] ?? "Outros";
}

export function urlIcone(caminho: string | undefined): string | null {
  if (!caminho) return null;
  if (/^https?:\/\//.test(caminho)) return caminho;
  return `https://www.spigotmc.org/${caminho.replace(/^\/+/, "")}`;
}

export function mapearPlugin(r: RecursoApi): Plugin {
  return {
    id: r.id,
    nome: r.name,
    descricao: (r.tag ?? "").trim(),
    downloads: typeof r.downloads === "number" ? r.downloads : 0,
    curtidas: typeof r.likes === "number" ? r.likes : 0,
    nota: typeof r.rating?.average === "number" ? r.rating.average : 0,
    avaliacoes: typeof r.rating?.count === "number" ? r.rating.count : 0,
    atualizadoEm: typeof r.updateDate === "number" ? r.updateDate : null,
    publicadoEm: typeof r.releaseDate === "number" ? r.releaseDate : null,
    versoes: Array.isArray(r.testedVersions) ? r.testedVersions.filter((v) => typeof v === "string") : [],
    icone: urlIcone(r.icon?.url),
    premium: r.premium === true,
    preco: typeof r.price === "number" ? r.price : null,
    moeda: r.currency ?? null,
    categoriaId: typeof r.category?.id === "number" ? r.category.id : null,
    autorId: typeof r.author?.id === "number" ? r.author.id : null,
    externo: r.external === true,
  };
}

const numero = new Intl.NumberFormat("pt-BR");
const compacto = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });

export function formatarNumero(n: number): string {
  return numero.format(n);
}

export function formatarCompacto(n: number): string {
  return compacto.format(n);
}

export function formatarData(segundos: number | null): string {
  if (!segundos) return "—";
  return new Date(segundos * 1000).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatarNota(nota: number, avaliacoes: number): string {
  if (!avaliacoes) return "Sem avaliações";
  return `${nota.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ★ (${numero.format(avaliacoes)})`;
}

export function estrelas(nota: number): string {
  const cheias = Math.max(0, Math.min(5, Math.round(nota)));
  return "★".repeat(cheias) + "☆".repeat(5 - cheias);
}

/** Compara versões do Minecraft como "1.20.6" e "26.1" numericamente. */
export function compararVersoes(a: string, b: string): number {
  const pa = a.split(".").map((p) => Number.parseInt(p, 10) || 0);
  const pb = b.split(".").map((p) => Number.parseInt(p, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

export function ordenarVersoes(versoes: string[]): string[] {
  return [...new Set(versoes)].sort(compararVersoes);
}

export function versaoMaisRecente(versoes: string[]): string | null {
  const ord = ordenarVersoes(versoes);
  return ord.length ? ord[ord.length - 1] : null;
}

export function versoesDisponiveis(plugins: Plugin[]): string[] {
  return ordenarVersoes(plugins.flatMap((p) => p.versoes)).reverse();
}

/** Categorias presentes, agrupadas pelo nome (a Spiget repete nomes em ids diferentes). */
export function categoriasDisponiveis(plugins: Plugin[]): string[] {
  const nomes = new Set<string>();
  for (const p of plugins) if (p.categoriaId !== null) nomes.add(nomeCategoria(p.categoriaId));
  return [...nomes].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export interface FiltrosLocais {
  versao: string;
  categoria: string;
  somenteGratuitos: boolean;
}

export function filtrarPlugins(plugins: Plugin[], f: FiltrosLocais): Plugin[] {
  return plugins.filter((p) => {
    if (f.versao !== "todas" && !p.versoes.includes(f.versao)) return false;
    if (f.categoria !== "todas" && nomeCategoria(p.categoriaId) !== f.categoria) return false;
    if (f.somenteGratuitos && p.premium) return false;
    return true;
  });
}

export function alternarServidor(lista: ItemServidor[], p: Plugin): ItemServidor[] {
  if (lista.some((i) => i.id === p.id)) return lista.filter((i) => i.id !== p.id);
  return [...lista, { id: p.id, nome: p.nome, icone: p.icone, downloads: p.downloads, premium: p.premium }];
}

export function totalDownloads(lista: { downloads: number }[]): number {
  return lista.reduce((s, p) => s + p.downloads, 0);
}

export function linkPlugin(id: number): string {
  return `https://www.spigotmc.org/resources/${id}/`;
}

export function iniciais(nome: string): string {
  const limpo = nome.replace(/[^\p{L}\p{N} ]/gu, " ").trim();
  const partes = limpo.split(/\s+/).filter(Boolean);
  if (!partes.length) return "MC";
  return partes
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}
