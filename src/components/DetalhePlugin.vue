<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Plugin } from "../types/plugin";
import {
  estrelas,
  formatarData,
  formatarNota,
  formatarNumero,
  iniciais,
  linkPlugin,
  nomeCategoria,
  ordenarVersoes,
} from "../utils/plugins";

const props = defineProps<{ plugin: Plugin | null; naLista: boolean }>();
const emit = defineEmits<{ fechar: []; lista: [plugin: Plugin] }>();
const falhou = ref(false);
watch(
  () => props.plugin?.id,
  () => {
    falhou.value = false;
  },
);
const versoes = computed(() => (props.plugin ? ordenarVersoes(props.plugin.versoes).reverse() : []));
</script>

<template>
  <section class="painel detalhe" aria-labelledby="detalhe-titulo">
    <template v-if="plugin">
      <div class="painel-topo">
        <h2 id="detalhe-titulo">Detalhes do plugin</h2>
        <button type="button" class="btn-icone" aria-label="Fechar detalhes" @click="emit('fechar')">✕</button>
      </div>
      <div class="detalhe-cabecalho">
        <span class="icone icone-grande">
          <img v-if="plugin.icone && !falhou" :src="plugin.icone" alt="" width="72" height="72" @error="falhou = true" />
          <span v-else class="icone-fallback" aria-hidden="true">{{ iniciais(plugin.nome) }}</span>
        </span>
        <div>
          <h3>{{ plugin.nome }}</h3>
          <p class="detalhe-desc">{{ plugin.descricao || "Sem descrição curta." }}</p>
        </div>
      </div>
      <p class="detalhe-nota"><span aria-hidden="true">{{ estrelas(plugin.nota) }}</span> {{ formatarNota(plugin.nota, plugin.avaliacoes) }}</p>
      <dl class="detalhe-dados">
        <div><dt>Downloads</dt><dd>{{ formatarNumero(plugin.downloads) }}</dd></div>
        <div><dt>Curtidas</dt><dd>{{ formatarNumero(plugin.curtidas) }}</dd></div>
        <div><dt>Categoria</dt><dd>{{ nomeCategoria(plugin.categoriaId) }}</dd></div>
        <div><dt>Licença</dt><dd>{{ plugin.premium ? "Premium" + (plugin.preco ? " · " + plugin.preco + " " + (plugin.moeda ?? "") : "") : "Gratuito" }}</dd></div>
        <div><dt>Publicado</dt><dd>{{ formatarData(plugin.publicadoEm) }}</dd></div>
        <div><dt>Atualizado</dt><dd>{{ formatarData(plugin.atualizadoEm) }}</dd></div>
      </dl>
      <h4>Versões testadas ({{ versoes.length }})</h4>
      <ul v-if="versoes.length" class="versoes" aria-label="Versões testadas">
        <li v-for="v in versoes" :key="v">{{ v }}</li>
      </ul>
      <p v-else class="vazio-inline">O autor não informou versões testadas.</p>
      <div class="detalhe-acoes">
        <button type="button" class="btn" :class="naLista ? 'btn-ativo' : 'btn-primary'" @click="emit('lista', plugin)">
          {{ naLista ? "✓ Na lista do servidor" : "+ Adicionar à lista do servidor" }}
        </button>
        <a class="btn btn-ghost" :href="linkPlugin(plugin.id)" target="_blank" rel="noopener noreferrer">Ver no SpigotMC ↗</a>
      </div>
    </template>
    <template v-else>
      <h2 id="detalhe-titulo">Detalhes do plugin</h2>
      <p class="vazio-inline">Selecione um plugin para ver downloads, avaliação e versões testadas do Minecraft.</p>
    </template>
  </section>
</template>
