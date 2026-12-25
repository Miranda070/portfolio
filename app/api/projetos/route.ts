import { NextResponse, type NextRequest } from "next/server";
import { criarProjeto, projetosDoSite } from "@/lib/projetos";
import { validarProjeto } from "@/lib/validar";
import { erro, protegida } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await projetosDoSite());
}

export async function POST(req: NextRequest) {
  return protegida(req, async () => {
    const r = validarProjeto(await req.json().catch(() => null));
    if ("erro" in r) return erro(r.erro, 400);
    return NextResponse.json({ id: await criarProjeto(r.projeto) }, { status: 201 });
  });
}
