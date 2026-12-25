"use client";
import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { stack, type Projeto } from "@/data/portfolio";

const vazio = { id: "", nome: "", descricao: "", tecnologias: "", imagem: "", codigo: "", demo: "", ordem: 0 };

async function api(url: string, init?: RequestInit) {
  const r = await fetch(url, init);
  const dados = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(dados.erro || "Algo deu errado."), { status: r.status });
  return dados;
}
const json = (method: string, corpo: unknown): RequestInit => ({
  method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo),
});

export default function AreaDev() {
  const janela = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [logada, setLogada] = useState(false);
  const [senha, setSenha] = useState("");
  const [lista, setLista] = useState<Projeto[]>([]);
  const [form, setForm] = useState(vazio);
  const [aviso, setAviso] = useState("");
  const [ocupada, setOcupada] = useState(false);

  async function tentar(acao: () => Promise<void>) {
    setAviso("");
    setOcupada(true);
    try {
      await acao();
    } catch (e) {
      if ((e as { status?: number }).status === 401) setLogada(false);
      setAviso((e as Error).message);
    } finally {
      setOcupada(false);
    }
  }

  const carregar = async () => setLista(await api("/api/projetos", { cache: "no-store" }));

  function abrir() {
    janela.current?.showModal();
    tentar(async () => {
      const r = await api("/api/login");
      setLogada(r.logada);
      if (r.logada) await carregar();
    });
  }

  function entrar(e: FormEvent) {
    e.preventDefault();
    tentar(async () => {
      await api("/api/login", json("POST", { senha }));
      setSenha("");
      setLogada(true);
      await carregar();
    });
  }

  function enviarImagem(arquivo?: File) {
    if (!arquivo) return;
    tentar(async () => {
      const corpo = new FormData();
      corpo.append("arquivo", arquivo);
      const { url } = await api("/api/upload", { method: "POST", body: corpo });
      setForm((f) => ({ ...f, imagem: url }));
      setAviso("Imagem enviada. Agora salve o projeto.");
    });
  }

  function salvar(e: FormEvent) {
    e.preventDefault();
    tentar(async () => {
      const { id, tecnologias, ...resto } = form;
      const corpo = { ...resto, tecnologias: tecnologias.split(",") };
      await api(id ? `/api/projetos/${id}` : "/api/projetos", json(id ? "PUT" : "POST", corpo));
      setForm(vazio);
      await carregar();
      router.refresh();
      setAviso("Projeto salvo.");
    });
  }

  function excluir(p: Projeto) {
    if (!window.confirm(`Excluir "${p.nome}"?`)) return;
    tentar(async () => {
      await api(`/api/projetos/${p.id}`, { method: "DELETE" });
      if (form.id === p.id) setForm(vazio);
      await carregar();
      router.refresh();
      setAviso("Projeto excluído.");
    });
  }

  function sair() {
    tentar(async () => {
      await api("/api/login", { method: "DELETE" });
      setLogada(false);
      setForm(vazio);
      janela.current?.close();
    });
  }

  const marcadas = form.tecnologias.split(",").map((t) => t.trim()).filter(Boolean);
  const alternar = (t: string) =>
    setForm({ ...form, tecnologias: (marcadas.includes(t) ? marcadas.filter((m) => m !== t) : [...marcadas, t]).join(", ") });
  const campo = (chave: keyof typeof vazio) => ({
    value: form[chave],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [chave]: e.target.value })),
  });

  return (
    <>
      <button type="button" className="porta" onClick={abrir}>área da dev</button>
      <dialog ref={janela} className="dev" aria-labelledby="titulo-dev">
        <div className="dev-topo">
          <h2 id="titulo-dev">Área da dev</h2>
          <button type="button" onClick={() => janela.current?.close()}>Fechar</button>
        </div>
        <p className="aviso" role="status">{aviso}</p>

        {!logada ? (
          <form onSubmit={entrar} className="campos">
            <label>Senha
              <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" required />
            </label>
            <button className="botao" disabled={ocupada}>Entrar</button>
          </form>
        ) : (
          <>
            <form onSubmit={salvar} className="campos">
              <label>Nome do projeto <input {...campo("nome")} maxLength={80} required /></label>
              <label>Descrição <textarea {...campo("descricao")} maxLength={600} rows={4} required /></label>
              <label>Tecnologias (separadas por vírgula) <input {...campo("tecnologias")} /></label>
              <div className="sugestoes">
                {stack.flatMap((g) => g.itens).map((t) => (
                  <button key={t} type="button" className="chip" aria-pressed={marcadas.includes(t)} onClick={() => alternar(t)}>{t}</button>
                ))}
              </div>
              <label>Foto (até 4 MB)
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => { enviarImagem(e.target.files?.[0]); e.target.value = ""; }} />
              </label>
              {form.imagem && (
                <div className="previa">
                  <img src={form.imagem} alt="Prévia da foto" />
                  <button type="button" onClick={() => setForm({ ...form, imagem: "" })}>Remover foto</button>
                </div>
              )}
              <label>Link do código <input type="url" {...campo("codigo")} placeholder="https://github.com/..." /></label>
              <label>Link do site <input type="url" {...campo("demo")} placeholder="https://..." /></label>
              <label>Posição (menor aparece primeiro) <input type="number" {...campo("ordem")} /></label>
              <div className="acoes">
                <button className="botao" disabled={ocupada}>{form.id ? "Salvar alterações" : "Adicionar projeto"}</button>
                {form.id && <button type="button" className="botao vazado" onClick={() => setForm(vazio)}>Cancelar edição</button>}
              </div>
            </form>

            <ul className="dev-lista">
              {lista.map((p) => (
                <li key={p.id}>
                  <span>{p.nome}</span>
                  <button type="button" onClick={() => setForm({ ...vazio, ...p, id: p.id!, tecnologias: p.tecnologias.join(", ") })}>Editar</button>
                  <button type="button" onClick={() => excluir(p)}>Excluir</button>
                </li>
              ))}
            </ul>
            <button type="button" className="limpar" onClick={sair}>Sair da área da dev</button>
          </>
        )}
      </dialog>
    </>
  );
}
