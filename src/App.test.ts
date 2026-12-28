import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.vue";
import { mockSpiget } from "./test/fixtures";

async function montar() {
  const w = mount(App);
  await flushPromises();
  return w;
}

function ultimaUrl(fetchMock: ReturnType<typeof mockSpiget>) {
  return new URL(String(fetchMock.mock.calls.at(-1)?.[0]));
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", mockSpiget());
  vi.stubGlobal("scrollTo", vi.fn());
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("App Spiget Plugins", () => {
  it("carrega os plugins mais baixados", async () => {
    const fetchMock = mockSpiget();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    expect(w.find("h1").text()).toBe("Spiget Plugins");
    expect(w.findAll(".plugin")).toHaveLength(6);
    expect(w.find(".plugin-titulo").text()).toBe("SkinsRestorer");
    expect(ultimaUrl(fetchMock).searchParams.get("sort")).toBe("-downloads");
    expect(w.find('[data-test="stat-exibidos"]').text()).toBe("6");
  });

  it("mostra carregamento", async () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    const w = mount(App);
    await w.vm.$nextTick();
    expect(w.find(".state-loading").exists()).toBe(true);
  });

  it("mostra erro e tenta novamente", async () => {
    vi.stubGlobal("fetch", mockSpiget({ falhar: true }));
    const w = await montar();
    expect(w.find(".state-error").exists()).toBe(true);
    vi.stubGlobal("fetch", mockSpiget());
    await w.find(".state-error button").trigger("click");
    await flushPromises();
    expect(w.findAll(".plugin")).toHaveLength(6);
  });

  it("mostra vazio e limpa filtros", async () => {
    vi.stubGlobal("fetch", mockSpiget({ vazio: true }));
    const w = await montar();
    expect(w.find(".state-empty").exists()).toBe(true);
    vi.stubGlobal("fetch", mockSpiget());
    await w.find(".state-empty button").trigger("click");
    await flushPromises();
    expect(w.findAll(".plugin")).toHaveLength(6);
  });

  it("ordena por avaliação e atualização", async () => {
    const fetchMock = mockSpiget();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    await w.find('select[aria-label="Ordenar plugins"]').setValue("-rating");
    await flushPromises();
    expect(ultimaUrl(fetchMock).searchParams.get("sort")).toBe("-rating");
    await w.find('select[aria-label="Ordenar plugins"]').setValue("-updateDate");
    await flushPromises();
    expect(ultimaUrl(fetchMock).searchParams.get("sort")).toBe("-updateDate");
  });

  it("busca com debounce usando o endpoint de busca", async () => {
    vi.useFakeTimers();
    const fetchMock = mockSpiget();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    await w.find("#busca").setValue("economia");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(450);
    await flushPromises();
    expect(ultimaUrl(fetchMock).pathname).toBe("/v2/search/resources/economia");
    expect(w.findAll(".plugin")).toHaveLength(2);
  });

  it("mostra vazio quando a busca não encontra nada", async () => {
    vi.useFakeTimers();
    const w = await montar();
    await w.find("#busca").setValue("zzz");
    await vi.advanceTimersByTimeAsync(450);
    await flushPromises();
    expect(w.find(".state-empty").text()).toContain("zzz");
  });

  it("filtra por versão testada", async () => {
    const w = await montar();
    const opcoes = w.find('select[aria-label="Filtrar por versão testada"]').findAll("option").map((o) => o.text());
    expect(opcoes[1]).toBe("Minecraft 26.1");
    await w.find('select[aria-label="Filtrar por versão testada"]').setValue("26.1");
    expect(w.findAll(".plugin")).toHaveLength(2);
  });

  it("filtra por categoria e somente gratuitos", async () => {
    const w = await montar();
    await w.find('select[aria-label="Filtrar por categoria"]').setValue("Economia");
    expect(w.findAll(".plugin")).toHaveLength(2);
    await w.find('.check input').setValue(true);
    expect(w.findAll(".plugin")).toHaveLength(1);
    expect(w.find(".plugin-titulo").text()).toBe("Jobs Reborn");
  });

  it("abre detalhes com versões testadas", async () => {
    const w = await montar();
    expect(w.find(".detalhe").text()).toContain("Selecione um plugin");
    await w.findAll(".plugin-corpo")[0].trigger("click");
    const d = w.find(".detalhe");
    expect(d.find("h3").text()).toBe("SkinsRestorer");
    expect(d.text()).toContain("18.864.598");
    expect(d.findAll(".versoes li")[0].text()).toBe("26.1");
    expect(d.findAll(".versoes li")).toHaveLength(4);
    await w.find('[aria-label="Fechar detalhes"]').trigger("click");
    expect(w.find(".detalhe h3").exists()).toBe(false);
  });

  it("mostra preço de plugin premium nos detalhes", async () => {
    const w = await montar();
    await w.findAll(".plugin-corpo")[4].trigger("click");
    expect(w.find(".detalhe").text()).toContain("Premium · 12.5 USD");
  });

  it("adiciona à lista do servidor e persiste", async () => {
    const w = await montar();
    await w.findAll(".btn-lista")[0].trigger("click");
    await w.findAll(".btn-lista")[1].trigger("click");
    expect(w.find('[data-test="stat-servidor"]').text()).toBe("2");
    expect(JSON.parse(localStorage.getItem("spiget-plugins:servidor") ?? "[]")).toHaveLength(2);
    expect(w.findAll(".servidor-lista li")).toHaveLength(2);
    expect(w.findAll(".btn-lista")[0].text()).toContain("Na lista");
    await w.findAll(".btn-lista")[0].trigger("click");
    expect(w.find('[data-test="stat-servidor"]').text()).toBe("1");
  });

  it("restaura lista salva, remove e limpa", async () => {
    localStorage.setItem(
      "spiget-plugins:servidor",
      JSON.stringify([
        { id: 28140, nome: "LuckPerms", icone: null, downloads: 9075572, premium: false },
        { id: 9089, nome: "EssentialsX", icone: null, downloads: 5935175, premium: false },
      ]),
    );
    const w = await montar();
    expect(w.find('[data-test="stat-servidor"]').text()).toBe("2");
    expect(w.find(".servidor-resumo").text()).toContain("2 plugins");
    await w.find('[aria-label="Remover EssentialsX da lista do servidor"]').trigger("click");
    expect(w.find('[data-test="stat-servidor"]').text()).toBe("1");
    await w.find(".servidor .btn-sm").trigger("click");
    expect(w.find('[data-test="stat-servidor"]').text()).toBe("0");
    expect(w.find(".servidor").text()).toContain("Nenhum plugin salvo");
  });

  it("adiciona pelo painel de detalhes", async () => {
    const w = await montar();
    await w.findAll(".plugin-corpo")[2].trigger("click");
    await w.find(".detalhe-acoes .btn").trigger("click");
    expect(w.find('[data-test="stat-servidor"]').text()).toBe("1");
    expect(w.find(".servidor-lista").text()).toContain("ViaVersion");
  });

  it("pagina resultados", async () => {
    const fetchMock = mockSpiget();
    vi.stubGlobal("fetch", fetchMock);
    const w = await montar();
    const botoes = w.findAll(".paginacao .btn");
    expect(botoes[0].attributes("disabled")).toBeDefined();
    expect(botoes[1].attributes("disabled")).toBeDefined();
  });
});
