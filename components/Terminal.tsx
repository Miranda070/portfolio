"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import { contato, perfil, stack, type Projeto } from "@/data/portfolio";

type Linha = { texto: string; comando?: boolean; link?: string };

const comandos = ["ajuda", "sobre", "stack", "projetos", "contato", "jogar", "limpar"];

function responder(c: string, projetos: Projeto[]): Linha[] {
  switch (c) {
    case "ajuda":
      return [{ texto: `Comandos: ${comandos.join(", ")}` }];
    case "sobre":
      return perfil.sobre.map((texto) => ({ texto }));
    case "stack":
      return stack.map((g) => ({ texto: `${g.area}: ${g.itens.join(", ")}` }));
    case "projetos":
      return projetos.map((p) => ({ texto: `${p.nome}: ${p.tecnologias.join(", ")}` }));
    case "contato":
      return [
        ...(contato.email ? [{ texto: contato.email, link: `mailto:${contato.email}` }] : []),
        { texto: "GitHub", link: contato.github },
        { texto: "LinkedIn", link: contato.linkedin },
      ];
    case "jogar":
      return [{ texto: "Abrindo o Bug Hunter. Aperte Jogar para começar." }];
    default:
      return [{ texto: `Comando "${c}" não existe. Digite ajuda para ver a lista.` }];
  }
}

export default function Terminal({ projetos }: { projetos: Projeto[] }) {
  const [linhas, setLinhas] = useState<Linha[]>([{ texto: "Digite ajuda ou toque em um comando." }]);
  const [valor, setValor] = useState("");
  const tela = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tela.current) tela.current.scrollTop = tela.current.scrollHeight;
  }, [linhas]);

  function rodar(entrada: string) {
    const c = entrada.trim().toLowerCase();
    if (!c) return;
    setValor("");
    if (c === "limpar") return setLinhas([]);
    setLinhas((l) => [...l, { texto: c, comando: true }, ...responder(c, projetos)]);
    if (c === "jogar") document.getElementById("jogo")?.scrollIntoView({ block: "center" });
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    rodar(valor);
  }

  return (
    <div className="terminal">
      <div className="terminal-barra" aria-hidden="true"><i /><i /><i /><span>isabela@portfolio</span></div>
      <div className="terminal-tela" ref={tela} role="log" aria-live="polite">
        {linhas.map((l, i) => (
          <p key={i} className={l.comando ? "cmd" : ""}>
            {l.link ? <a href={l.link} target="_blank" rel="noreferrer">{l.texto}</a> : l.texto}
          </p>
        ))}
      </div>
      <form onSubmit={enviar}>
        <span aria-hidden="true">&gt;</span>
        <input
          value={valor} onChange={(e) => setValor(e.target.value)}
          aria-label="Comando do terminal" placeholder="ajuda" autoComplete="off" autoCapitalize="off" spellCheck={false}
        />
      </form>
      <div className="atalhos">
        {comandos.map((c) => <button key={c} type="button" onClick={() => rodar(c)}>{c}</button>)}
      </div>
    </div>
  );
}
