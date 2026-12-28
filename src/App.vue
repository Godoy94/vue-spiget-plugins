<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import DetalhePlugin from "./components/DetalhePlugin.vue";
import PluginCard from "./components/PluginCard.vue";
import ServidorPanel from "./components/ServidorPanel.vue";
import StatePanel from "./components/StatePanel.vue";
import { useLocalStorage } from "./composables/useLocalStorage";
import { mensagemDeErro } from "./services/http";
import { buscarPlugins } from "./services/spigetApi";
import type { ItemServidor, OrdenacaoSpiget, Plugin } from "./types/plugin";
import { alternarServidor, categoriasDisponiveis, filtrarPlugins, formatarCompacto, versoesDisponiveis } from "./utils/plugins";

const POR_PAGINA = 24;

const plugins = ref<Plugin[]>([]);
const carregando = ref(true);
const erro = ref<string | null>(null);

const busca = ref("");
const buscaAplicada = ref("");
const ordem = ref<OrdenacaoSpiget>("-downloads");
const pagina = ref(1);
const versao = ref("todas");
const categoria = ref("todas");
const somenteGratuitos = ref(false);
const selecionadoId = ref<number | null>(null);

const servidor = useLocalStorage<ItemServidor[]>("spiget-plugins:servidor", []);
const idsServidor = computed(() => new Set(servidor.value.map((i) => i.id)));

let controlador: AbortController | null = null;
let temporizador: ReturnType<typeof setTimeout> | undefined;

async function carregar() {
  controlador?.abort();
  controlador = new AbortController();
  const signal = controlador.signal;
  carregando.value = true;
  erro.value = null;
  try {
    const r = await buscarPlugins(
      { busca: buscaAplicada.value, ordem: ordem.value, pagina: pagina.value, porPagina: POR_PAGINA },
      signal,
    );
    plugins.value = r.plugins;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return;
    erro.value = mensagemDeErro(err);
    plugins.value = [];
  } finally {
    if (!signal.aborted) carregando.value = false;
  }
}

onMounted(carregar);

watch(busca, (valor) => {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    if (valor.trim() === buscaAplicada.value) return;
    buscaAplicada.value = valor.trim();
    if (pagina.value !== 1) pagina.value = 1;
    else carregar();
  }, 400);
});

watch([ordem], () => {
  if (pagina.value !== 1) pagina.value = 1;
  else carregar();
});

watch(pagina, carregar);

const versoes = computed(() => versoesDisponiveis(plugins.value));
const categorias = computed(() => categoriasDisponiveis(plugins.value));
const visiveis = computed(() =>
  filtrarPlugins(plugins.value, { versao: versao.value, categoria: categoria.value, somenteGratuitos: somenteGratuitos.value }),
);
const selecionado = computed(() => plugins.value.find((p) => p.id === selecionadoId.value) ?? null);
const downloadsPagina = computed(() => visiveis.value.reduce((s, p) => s + p.downloads, 0));
const temProxima = computed(() => plugins.value.length >= POR_PAGINA);

function alternarLista(plugin: Plugin) {
  servidor.value = alternarServidor(servidor.value, plugin);
}

function remover(id: number) {
  servidor.value = servidor.value.filter((i) => i.id !== id);
}

function limparFiltros() {
  clearTimeout(temporizador);
  busca.value = "";
  buscaAplicada.value = "";
  versao.value = "todas";
  categoria.value = "todas";
  somenteGratuitos.value = false;
  ordem.value = "-downloads";
  if (pagina.value !== 1) pagina.value = 1;
  else carregar();
}

function irPara(p: number) {
  pagina.value = Math.max(1, p);
  window.scrollTo?.({ top: 0, behavior: "smooth" });
}
</script>

<template>
  <div class="app">
    <header class="hero">
      <div class="hero-texto">
        <p class="eyebrow">⛏️ Minecraft · SpigotMC · Spiget</p>
        <h1>Spiget Plugins</h1>
        <p class="subtitulo">
          Catálogo de plugins para servidores Minecraft publicados no SpigotMC. Busque, ordene por downloads, avaliação ou
          atualização, confira as versões testadas e monte a lista do seu servidor.
        </p>
        <form class="busca-grande" role="search" @submit.prevent>
          <label class="sr-only" for="busca">Buscar plugins</label>
          <input id="busca" v-model="busca" type="search" placeholder="Buscar plugins: LuckPerms, economia, chat…" autocomplete="off" />
        </form>
      </div>
      <dl class="hero-stats" aria-label="Resumo">
        <div><dt>Exibidos</dt><dd data-test="stat-exibidos">{{ visiveis.length }}</dd></div>
        <div><dt>Downloads</dt><dd data-test="stat-downloads">{{ formatarCompacto(downloadsPagina) }}</dd></div>
        <div><dt>No servidor</dt><dd data-test="stat-servidor">{{ servidor.length }}</dd></div>
      </dl>
    </header>

    <section class="filtros" aria-label="Filtros">
      <label>
        <span>Ordenar por</span>
        <select v-model="ordem" aria-label="Ordenar plugins">
          <option value="-downloads">Mais baixados</option>
          <option value="-rating">Melhor avaliados</option>
          <option value="-updateDate">Atualizados recentemente</option>
        </select>
      </label>
      <label>
        <span>Versão testada</span>
        <select v-model="versao" aria-label="Filtrar por versão testada">
          <option value="todas">Todas</option>
          <option v-for="v in versoes" :key="v" :value="v">Minecraft {{ v }}</option>
        </select>
      </label>
      <label>
        <span>Categoria</span>
        <select v-model="categoria" aria-label="Filtrar por categoria">
          <option value="todas">Todas</option>
          <option v-for="c in categorias" :key="c" :value="c">{{ c }}</option>
        </select>
      </label>
      <label class="check">
        <input v-model="somenteGratuitos" type="checkbox" />
        <span>Somente gratuitos</span>
      </label>
    </section>

    <main class="layout">
      <section class="resultados" aria-live="polite" aria-label="Plugins">
        <StatePanel v-if="carregando" kind="loading" message="Carregando plugins do SpigotMC…" />
        <StatePanel v-else-if="erro" kind="error" :message="erro" @retry="carregar" />
        <StatePanel
          v-else-if="!visiveis.length"
          kind="empty"
          :message="buscaAplicada ? 'Nenhum plugin encontrado para “' + buscaAplicada + '” com esses filtros.' : 'Nenhum plugin corresponde aos filtros escolhidos.'"
          @retry="limparFiltros"
        />
        <template v-else>
          <div class="grade">
            <PluginCard
              v-for="p in visiveis"
              :key="p.id"
              :plugin="p"
              :na-lista="idsServidor.has(p.id)"
              :selecionado="p.id === selecionadoId"
              @abrir="selecionadoId = $event"
              @lista="alternarLista"
            />
          </div>
          <nav class="paginacao" aria-label="Paginação">
            <button type="button" class="btn" :disabled="pagina <= 1" @click="irPara(pagina - 1)">← Anterior</button>
            <span>Página {{ pagina }}</span>
            <button type="button" class="btn" :disabled="!temProxima" @click="irPara(pagina + 1)">Próxima →</button>
          </nav>
        </template>
      </section>

      <aside class="lateral">
        <DetalhePlugin
          :plugin="selecionado"
          :na-lista="selecionado ? idsServidor.has(selecionado.id) : false"
          @fechar="selecionadoId = null"
          @lista="alternarLista"
        />
        <ServidorPanel :itens="servidor" @remover="remover" @limpar="servidor = []" />
      </aside>
    </main>

    <footer class="rodape">
      Dados da <a href="https://spiget.org" target="_blank" rel="noopener noreferrer">API Spiget</a>, espelho público do
      SpigotMC. Minecraft é marca registrada da Mojang Studios.
    </footer>
  </div>
</template>
