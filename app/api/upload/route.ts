import { NextResponse, type NextRequest } from "next/server";
import { salvarImagem } from "@/lib/imagens";
import { erro, protegida } from "@/lib/api";

const MAXIMO = 4 * 1024 * 1024; // a Vercel limita o corpo da requisição a 4,5 MB

// Confere o conteúdo do arquivo, não só o nome.
function tipoDa(b: Buffer): [string, string] | null {
  if (b.subarray(0, 4).toString("hex") === "89504e47") return ["png", "image/png"];
  if (b.subarray(0, 3).toString("hex") === "ffd8ff") return ["jpg", "image/jpeg"];
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return ["webp", "image/webp"];
  if (b.toString("ascii", 0, 4) === "GIF8") return ["gif", "image/gif"];
  return null;
}

export async function POST(req: NextRequest) {
  return protegida(req, async () => {
    const arquivo = (await req.formData()).get("arquivo");
    if (!(arquivo instanceof File)) return erro("Escolha uma imagem.", 400);
    if (arquivo.size > MAXIMO) return erro("A imagem precisa ter até 4 MB.", 413);
    const dados = Buffer.from(await arquivo.arrayBuffer());
    const tipo = tipoDa(dados);
    if (!tipo) return erro("Use PNG, JPG, WEBP ou GIF.", 415);
    return NextResponse.json({ url: await salvarImagem(dados, ...tipo) });
  });
}
