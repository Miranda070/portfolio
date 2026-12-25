import "server-only";
import { ObjectId } from "mongodb";
import { db, temBanco } from "./db";
import { projetos as exemplos, type Projeto } from "@/data/portfolio";

type Doc = Omit<Projeto, "id"> & { criadoEm: Date };
const colecao = async () => (await db()).collection<Doc>("projetos");

export async function listarProjetos(): Promise<Projeto[]> {
  const docs = await (await colecao()).find().sort({ ordem: 1, criadoEm: -1 }).toArray();
  return docs.map(({ _id, criadoEm, ...p }) => ({ ...p, id: _id.toString() }));
}

// Para a página pública: sem banco mostra os exemplos; com erro não derruba o site.
export async function projetosDoSite(): Promise<Projeto[]> {
  if (!temBanco()) return exemplos;
  try {
    return await listarProjetos();
  } catch (erro) {
    console.error("Falha ao ler projetos:", erro);
    return [];
  }
}

export async function criarProjeto(p: Omit<Projeto, "id">) {
  const r = await (await colecao()).insertOne({ ...p, criadoEm: new Date() });
  return r.insertedId.toString();
}

export async function atualizarProjeto(id: string, p: Omit<Projeto, "id">) {
  if (!ObjectId.isValid(id)) return null;
  return (await colecao()).findOneAndUpdate({ _id: new ObjectId(id) }, { $set: p }, { returnDocument: "before" });
}

export async function excluirProjeto(id: string) {
  if (!ObjectId.isValid(id)) return null;
  return (await colecao()).findOneAndDelete({ _id: new ObjectId(id) });
}
