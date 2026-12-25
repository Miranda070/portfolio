import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, DURACAO, configurado, logada, novaSessao, senhaCorreta } from "@/lib/auth";
import { db, temBanco } from "@/lib/db";
import { erro } from "@/lib/api";

const JANELA = 15 * 60; // segundos
const LIMITE = 5;

export async function GET(req: NextRequest) {
  return NextResponse.json({ logada: logada(req) });
}

export async function POST(req: NextRequest) {
  if (!configurado() || !temBanco()) return erro("Área da dev não configurada. Veja o README.", 503);
  try {
    const { senha } = await req.json().catch(() => ({}));
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
    const tentativas = (await db()).collection<{ ip: string; em: Date }>("tentativas");
    // apaga registros antigos sozinho; se falhar, o limite abaixo continua valendo
    await tentativas.createIndex({ em: 1 }, { expireAfterSeconds: JANELA }).catch(console.warn);
    const desde = new Date(Date.now() - JANELA * 1000);
    if ((await tentativas.countDocuments({ ip, em: { $gt: desde } })) >= LIMITE) {
      return erro("Muitas tentativas. Aguarde 15 minutos.", 429);
    }
    if (typeof senha !== "string" || !senhaCorreta(senha)) {
      await tentativas.insertOne({ ip, em: new Date() });
      return erro("Senha incorreta.", 401);
    }
    await tentativas.deleteMany({ ip });
    const res = NextResponse.json({ logada: true });
    res.cookies.set(COOKIE, novaSessao(), {
      httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DURACAO,
    });
    return res;
  } catch (e) {
    console.error(e);
    return erro("Não foi possível acessar o banco.", 500);
  }
}

export async function DELETE() {
  const res = NextResponse.json({ logada: false });
  res.cookies.delete(COOKIE);
  return res;
}
