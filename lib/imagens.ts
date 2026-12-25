import "server-only";
import { del, put } from "@vercel/blob";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const usaBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

export async function salvarImagem(dados: Buffer, extensao: string, tipo: string) {
  const nome = `${randomUUID()}.${extensao}`;
  if (usaBlob()) return (await put(`projetos/${nome}`, dados, { access: "public", contentType: tipo })).url;
  if (process.env.VERCEL) throw new Error("Vercel Blob não configurado");
  // no seu computador, sem Blob, salva em public/uploads
  const pasta = path.join(process.cwd(), "public", "uploads");
  await mkdir(pasta, { recursive: true });
  await writeFile(path.join(pasta, nome), dados);
  return `/uploads/${nome}`;
}

export async function apagarImagem(url?: string) {
  try {
    if (!url) return;
    if (url.includes(".blob.vercel-storage.com/") && usaBlob()) await del(url);
    else if (url.startsWith("/uploads/")) await unlink(path.join(process.cwd(), "public", "uploads", path.basename(url)));
  } catch (erro) {
    console.error("Não foi possível apagar a imagem:", erro);
  }
}
