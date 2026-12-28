import { vi } from "vitest";
import type { RecursoApi } from "../types/plugin";

function recurso(
  id: number,
  name: string,
  downloads: number,
  nota: number,
  avaliacoes: number,
  categoria: number,
  versoes: string[],
  extra: Partial<RecursoApi> = {},
): RecursoApi {
  return {
    id,
    name,
    tag: "Descrição de " + name,
    downloads,
    likes: Math.round(downloads / 10000),
    rating: { count: avaliacoes, average: nota },
    updateDate: 1796935111,
    releaseDate: 1490821714,
    testedVersions: versoes,
    icon: { url: "data/resource_icons/" + (id % 100) + "/" + id + ".jpg" },
    premium: false,
    category: { id: categoria },
    author: { id: 1000 + id },
    external: false,
    ...extra,
  };
}

export const POPULARES: RecursoApi[] = [
  recurso(2124, "SkinsRestorer", 18864598, 4.3, 1031, 21, ["1.8", "1.20", "1.21", "26.1"]),
  recurso(28140, "LuckPerms", 9075572, 4.7, 640, 7, ["1.8", "1.12", "1.21"]),
  recurso(19254, "ViaVersion", 8247274, 4.7, 410, 21, ["1.21", "26.1"]),
  recurso(9089, "EssentialsX", 5935175, 4.5, 980, 15, ["1.8", "1.20.6", "1.21"]),
  recurso(69927, "EconomyShopGUI", 2492875, 4.6, 300, 23, ["1.16", "1.20"], { premium: true, price: 12.5, currency: "USD" }),
  recurso(4216, "Jobs Reborn", 827938, 4.4, 520, 23, ["1.12", "1.20"]),
];

export const BUSCA_ECONOMIA: RecursoApi[] = [
  recurso(69927, "EconomyShopGUI", 2492875, 4.6, 300, 23, ["1.16", "1.20"], { premium: true }),
  recurso(4216, "Jobs Reborn", 827938, 4.4, 520, 23, ["1.12", "1.20"]),
];

export function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });
}

export function mockSpiget(opts: { falhar?: boolean; status?: number; vazio?: boolean } = {}) {
  return vi.fn(async (input: RequestInfo | URL) => {
    if (opts.falhar) throw new TypeError("Failed to fetch");
    if (opts.status) return jsonResponse({ error: "erro" }, opts.status);
    const url = new URL(String(input));
    if (opts.vazio) return jsonResponse([]);
    const m = url.pathname.match(/\/search\/resources\/(.+)$/);
    if (m) {
      const termo = decodeURIComponent(m[1]).toLowerCase();
      if (termo.includes("zzz")) return jsonResponse({ error: "not found" }, 404);
      const lista = termo.includes("econ") ? BUSCA_ECONOMIA : POPULARES.filter((p) => p.name.toLowerCase().includes(termo));
      return jsonResponse(lista);
    }
    return jsonResponse(POPULARES);
  });
}
