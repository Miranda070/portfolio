import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { logada } from "./auth";

export const erro = (mensagem: string, status: number) => NextResponse.json({ erro: mensagem }, { status });

// Toda rota que altera dados passa por aqui.
export async function protegida(req: NextRequest, acao: () => Promise<Response>) {
  if (!logada(req)) return erro("Faça login novamente.", 401);
  try {
    return await acao();
  } catch (e) {
    console.error(e);
    return erro("Erro no servidor. Confira o banco e as variáveis de ambiente.", 500);
  }
}
