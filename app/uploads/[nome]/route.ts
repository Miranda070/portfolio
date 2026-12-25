import { readFile } from "node:fs/promises";
import path from "node:path";

const tipos: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif" };

// Só usada no seu computador (sem Vercel Blob).
export async function GET(_req: Request, { params }: { params: Promise<{ nome: string }> }) {
  const nome = path.basename((await params).nome);
  const tipo = tipos[path.extname(nome)];
  if (!tipo) return new Response(null, { status: 404 });
  try {
    const dados = await readFile(path.join(process.cwd(), "public", "uploads", nome));
    return new Response(new Uint8Array(dados), { headers: { "Content-Type": tipo, "X-Content-Type-Options": "nosniff" } });
  } catch {
    return new Response(null, { status: 404 });
  }
}
