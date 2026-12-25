import "server-only";
import { MongoClient, type Db } from "mongodb";

const global_ = globalThis as typeof globalThis & { _mongo?: Promise<MongoClient> };

export const temBanco = () => Boolean(process.env.MONGODB_URI);

// Reaproveita a conexão entre requisições.
export async function db(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI não configurada");
  if (!global_._mongo) {
    global_._mongo = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 }).connect().catch((erro) => {
      global_._mongo = undefined;
      throw erro;
    });
  }
  return (await global_._mongo).db(process.env.MONGODB_DB || "portfolio");
}
