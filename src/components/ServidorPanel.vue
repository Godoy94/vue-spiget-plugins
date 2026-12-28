<script setup lang="ts">
import { computed } from "vue";
import type { ItemServidor } from "../types/plugin";
import { formatarCompacto, linkPlugin } from "../utils/plugins";

const props = defineProps<{ itens: ItemServidor[] }>();
const emit = defineEmits<{ remover: [id: number]; limpar: [] }>();

const downloads = computed(() => props.itens.reduce((s, i) => s + i.downloads, 0));
const premium = computed(() => props.itens.filter((i) => i.premium).length);
</script>

<template>
  <section class="painel servidor" aria-labelledby="servidor-titulo">
    <div class="painel-topo">
      <h2 id="servidor-titulo">Lista do servidor <span class="contador">{{ itens.length }}</span></h2>
      <button v-if="itens.length" type="button" class="btn btn-ghost btn-sm" @click="emit('limpar')">Limpar</button>
    </div>
    <p v-if="!itens.length" class="vazio-inline">
      Nenhum plugin salvo ainda. Use “+ Servidor” para montar a lista de plugins do seu servidor. Ela fica salva neste navegador.
    </p>
    <template v-else>
      <p class="servidor-resumo">
        {{ itens.length }} {{ itens.length === 1 ? "plugin" : "plugins" }} · {{ formatarCompacto(downloads) }} downloads somados
        <template v-if="premium"> · {{ premium }} premium</template>
      </p>
      <ul class="servidor-lista">
        <li v-for="item in itens" :key="item.id">
          <img v-if="item.icone" :src="item.icone" alt="" width="28" height="28" loading="lazy" />
          <span v-else class="mini-fallback" aria-hidden="true">⛏</span>
          <a :href="linkPlugin(item.id)" target="_blank" rel="noopener noreferrer">{{ item.nome }}</a>
          <button type="button" class="btn-icone" :aria-label="'Remover ' + item.nome + ' da lista do servidor'" @click="emit('remover', item.id)">✕</button>
        </li>
      </ul>
    </template>
  </section>
</template>
