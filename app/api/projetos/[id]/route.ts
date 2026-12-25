import { NextResponse, type NextRequest } from "next/server";
import { atualizarProjeto, excluirProjeto } from "@/lib/projetos";
import { validarProjeto } from "@/lib/validar";
import { apagarImagem } from "@/lib/imagens";
import { erro, protegida } from "@/lib/api";

type Contexto = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: Contexto) {
  return protegida(req, async () => {
    const r = validarProjeto(await req.json().catch(() => null));
    if ("erro" in r) return erro(r.erro, 400);
    const anterior = await atualizarProjeto((await params).id, r.projeto);
    if (!anterior) return erro("Projeto não encontrado.", 404);
    if (anterior.imagem !== r.projeto.imagem) await apagarImagem(anterior.imagem);
    return NextResponse.json({ ok: true });
  });
}

export async function DELETE(req: NextRequest, { params }: Contexto) {
  return protegida(req, async () => {
    const removido = await excluirProjeto((await params).id);
    if (!removido) return erro("Projeto não encontrado.", 404);
    await apagarImagem(removido.imagem);
    return NextResponse.json({ ok: true });
  });
}
