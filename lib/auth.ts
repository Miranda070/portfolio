import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export const COOKIE = "sessao_dev";
export const DURACAO = 60 * 60 * 2; // 2 horas

export const configurado = () =>
  Boolean(process.env.DEV_PASSWORD && (process.env.SESSION_SECRET?.length ?? 0) >= 32);

const igual = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

// A senha entra na assinatura: trocar a senha encerra as sessões antigas.
const assinar = (expira: string) =>
  createHmac("sha256", `${process.env.SESSION_SECRET}:${process.env.DEV_PASSWORD}`).update(expira).digest("hex");

export const senhaCorreta = (senha: string) => configurado() && igual(senha, process.env.DEV_PASSWORD!);

export function novaSessao() {
  const expira = String(Date.now() + DURACAO * 1000);
  return `${expira}.${assinar(expira)}`;
}

export function logada(req: NextRequest) {
  const [expira, assinatura] = req.cookies.get(COOKIE)?.value.split(".") ?? [];
  return configurado() && Boolean(expira && assinatura) && Number(expira) > Date.now() && igual(assinatura, assinar(expira));
}
