export type OrdenacaoSpiget = "-downloads" | "-rating" | "-updateDate";

export interface RecursoApi {
  id: number;
  name: string;
  tag?: string;
  downloads?: number;
  likes?: number;
  rating?: { count?: number; average?: number };
  updateDate?: number;
  releaseDate?: number;
  testedVersions?: string[];
  icon?: { url?: string };
  premium?: boolean;
  price?: number;
  currency?: string;
  category?: { id?: number };
  author?: { id?: number };
  external?: boolean;
}

export interface Plugin {
  id: number;
  nome: string;
  descricao: string;
  downloads: number;
  curtidas: number;
  nota: number;
  avaliacoes: number;
  atualizadoEm: number | null;
  publicadoEm: number | null;
  versoes: string[];
  icone: string | null;
  premium: boolean;
  preco: number | null;
  moeda: string | null;
  categoriaId: number | null;
  autorId: number | null;
  externo: boolean;
}

export interface ParametrosPlugins {
  busca: string;
  ordem: OrdenacaoSpiget;
  pagina: number;
  porPagina: number;
}

export interface ResultadoPlugins {
  plugins: Plugin[];
  paginas: number | null;
}

export interface ItemServidor {
  id: number;
  nome: string;
  icone: string | null;
  downloads: number;
  premium: boolean;
}
