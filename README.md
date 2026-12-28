# Spiget Plugins

Catálogo de plugins para servidores Minecraft publicados no **SpigotMC**, construído com **Vue 3.5.48** (`<script setup lang="ts">`, Composition API + composables) e **TypeScript**, consumindo a **API Spiget v2** (pública, com CORS liberado e sem chave).

![Captura de tela do Spiget Plugins](docs/screenshot.png)

## Funcionalidades

- **Listagem dos plugins mais baixados** com ícone, descrição curta, downloads, avaliação em estrelas, categoria e versão mais recente testada.
- **Busca** por nome com debounce, usando o endpoint de busca da Spiget.
- **Ordenação** por downloads, avaliação ou atualização recente (no servidor).
- **Filtros locais** por versão testada do Minecraft, categoria e somente plugins gratuitos.
- **Paginação** dos resultados.
- **Detalhes do plugin**: downloads, curtidas, categoria, licença (gratuito ou premium com preço), datas de publicação e atualização e a lista completa de **versões testadas**.
- **Lista do servidor**: lista pessoal de plugins salva no `localStorage`, com resumo de downloads somados, remoção individual e limpeza.
- Estados de **carregamento, erro com nova tentativa e vazio**.
- Layout responsivo e interface em português (pt-BR).

## API utilizada

- `GET https://api.spiget.org/v2/resources?size=24&sort=-downloads&page=1`
- `GET https://api.spiget.org/v2/search/resources/{termo}?size=24&sort=-downloads`

## Stack

- **Vue 3.5.48** (Composition API + `<script setup lang="ts">` + composables)
- **TypeScript 6** (modo estrito + `vue-tsc`)
- **Vite 8** + `@vitejs/plugin-vue`
- **Vitest 5** + `@vue/test-utils` + jsdom (testes com `fetch` mockado, sem rede)
- **ESLint 10** + `eslint-plugin-vue` + `typescript-eslint`
- **GitHub Actions** (CI em Node 22: lint, testes e build)

## Estrutura de pastas

```text
src/
├── components/ (DetalhePlugin, PluginCard, ServidorPanel, StatePanel)
├── composables/ (useLocalStorage)
├── services/ (spigetApi, http)
├── types/ (plugin)
├── utils/ (plugins: mapeamento, versões, filtros, formatação)
├── test/ (fixtures)
├── App.vue
├── main.ts
└── style.css
```

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run lint     # ESLint
npm test         # testes unitários e de componente
npm run build    # checagem de tipos + build de produção
npm run preview  # pré-visualiza o build
```

Nenhuma chave de API é necessária. Minecraft é marca registrada da Mojang Studios.
