import type { Projeto } from "@/data/portfolio";

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Só aceita links http(s); bloqueia coisas como "javascript:".
function link(v: unknown) {
  const s = texto(v, 500);
  if (!s) return "";
  try {
    return ["http:", "https:"].includes(new URL(s).protocol) ? s : null;
  } catch {
    return null;
  }
}

export function validarProjeto(corpo: unknown): { projeto: Omit<Projeto, "id"> } | { erro: string } {
  const c = (corpo ?? {}) as Record<string, unknown>;
  const nome = texto(c.nome, 80);
  const descricao = texto(c.descricao, 600);
  if (!nome || !descricao) return { erro: "Preencha o nome e a descrição." };

  const codigo = link(c.codigo);
  const demo = link(c.demo);
  if (codigo === null || demo === null) return { erro: "Os links precisam começar com http:// ou https://" };

  const imagem = texto(c.imagem, 500);
  if (imagem && !/^(https:\/\/|\/uploads\/|\/projetos\/)/.test(imagem)) return { erro: "Imagem inválida." };

  const tecnologias = Array.isArray(c.tecnologias)
    ? [...new Set(c.tecnologias.map((t) => texto(t, 30)).filter(Boolean))].slice(0, 15)
    : [];
  const ordem = Number.isFinite(Number(c.ordem)) ? Math.trunc(Number(c.ordem)) : 0;

  return { projeto: { nome, descricao, tecnologias, imagem, codigo, demo, ordem } };
}
