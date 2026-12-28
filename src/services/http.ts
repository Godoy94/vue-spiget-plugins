export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function fetchJson(url: string, fonte: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError(`Não foi possível conectar à ${fonte}. Verifique sua internet e tente novamente.`);
  }
  if (!response.ok) {
    throw new ApiError(`A ${fonte} respondeu com erro ${response.status}. Tente novamente em instantes.`, response.status);
  }
  try {
    return await response.json();
  } catch {
    throw new ApiError(`A ${fonte} devolveu uma resposta inválida.`);
  }
}

export function mensagemDeErro(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  return "Ocorreu um erro inesperado.";
}
