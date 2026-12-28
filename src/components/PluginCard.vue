<script setup lang="ts">
import { ref } from "vue";
import type { Plugin } from "../types/plugin";
import { estrelas, formatarCompacto, formatarData, iniciais, nomeCategoria, versaoMaisRecente } from "../utils/plugins";

defineProps<{
  plugin: Plugin;
  naLista: boolean;
  selecionado: boolean;
}>();

const emit = defineEmits<{ abrir: [id: number]; lista: [plugin: Plugin] }>();
const falhou = ref(false);
</script>

<template>
  <article class="plugin" :class="{ selecionado, 'na-lista': naLista }">
    <button type="button" class="plugin-corpo" :aria-label="'Ver detalhes de ' + plugin.nome" @click="emit('abrir', plugin.id)">
      <span class="icone">
        <img
          v-if="plugin.icone && !falhou"
          :src="plugin.icone"
          :alt="''"
          width="56"
          height="56"
          loading="lazy"
          @error="falhou = true"
        />
        <span v-else class="icone-fallback" aria-hidden="true">{{ iniciais(plugin.nome) }}</span>
      </span>
      <span class="plugin-info">
        <span class="plugin-topo">
          <span class="plugin-titulo">{{ plugin.nome }}</span>
          <span v-if="plugin.premium" class="badge badge-premium">Premium</span>
        </span>
        <span class="plugin-desc">{{ plugin.descricao || "Sem descrição curta." }}</span>
        <span class="plugin-meta">
          <span title="Downloads">⬇ {{ formatarCompacto(plugin.downloads) }}</span>
          <span class="nota" :title="plugin.avaliacoes + ' avaliações'">
            <span aria-hidden="true">{{ estrelas(plugin.nota) }}</span>
            {{ plugin.avaliacoes ? plugin.nota.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : "—" }}
          </span>
          <span>{{ nomeCategoria(plugin.categoriaId) }}</span>
        </span>
        <span class="plugin-versoes">
          <span v-if="versaoMaisRecente(plugin.versoes)" class="badge">MC {{ versaoMaisRecente(plugin.versoes) }}</span>
          <span v-else class="badge badge-muted">Versões não informadas</span>
          <span class="plugin-data">Atualizado em {{ formatarData(plugin.atualizadoEm) }}</span>
        </span>
      </span>
    </button>
    <button
      type="button"
      class="btn-lista"
      :class="{ ativo: naLista }"
      :aria-pressed="naLista"
      :aria-label="(naLista ? 'Remover ' : 'Adicionar ') + plugin.nome + (naLista ? ' da lista do servidor' : ' à lista do servidor')"
      @click="emit('lista', plugin)"
    >
      {{ naLista ? "✓ Na lista" : "+ Servidor" }}
    </button>
  </article>
</template>
