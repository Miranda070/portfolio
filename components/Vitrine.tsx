"use client";
import { useState } from "react";
import { stack, type Projeto } from "@/data/portfolio";

// Stack e projetos ligados: escolher uma tecnologia filtra os projetos.
export default function Vitrine({ projetos }: { projetos: Projeto[] }) {
  const [filtro, setFiltro] = useState<string | null>(null);
  const visiveis = filtro ? projetos.filter((p) => p.tecnologias.includes(filtro)) : projetos;

  return (
    <>
      <section className="wrap bloco" id="stack">
        <h2>Stack<span className="kana" lang="ja" aria-hidden="true">技術</span></h2>
        <div>
          <p className="dica">Escolha uma tecnologia para filtrar os projetos.</p>
          <dl className="stack">
            {stack.map((g) => (
              <div key={g.area}>
                <dt>{g.area}</dt>
                <dd>
                  {g.itens.map((i) => (
                    <button key={i} type="button" className="chip" aria-pressed={filtro === i} onClick={() => setFiltro(filtro === i ? null : i)}>
                      {i}
                      {i === "TypeScript" && <small>principal</small>}
                    </button>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="wrap bloco" id="projetos">
        <h2>Projetos<span className="kana" lang="ja" aria-hidden="true">作品</span></h2>
        <div>
          <p className="dica" aria-live="polite">
            {filtro ? `${visiveis.length} com ${filtro}. ` : "Mostrando todos os projetos."}
            {filtro && <button type="button" className="limpar" onClick={() => setFiltro(null)}>Mostrar todos</button>}
          </p>
          <div className="projetos">
            {visiveis.map((p) => (
              <article key={p.id ?? p.nome} className="inclina">
                {p.imagem ? <img src={p.imagem} alt={`Tela do ${p.nome}`} /> : <div className="sem-foto">Foto do projeto</div>}
                <h3>{p.nome}</h3>
                <p>{p.descricao}</p>
                <p className="tec">{p.tecnologias.join(", ")}</p>
                {(p.codigo || p.demo) && (
                  <p className="links">
                    {p.codigo && <a href={p.codigo} target="_blank" rel="noreferrer">Ver código</a>}
                    {p.demo && <a href={p.demo} target="_blank" rel="noreferrer">Abrir site</a>}
                  </p>
                )}
              </article>
            ))}
            {visiveis.length === 0 && <p>{filtro ? `Nenhum projeto com ${filtro} ainda.` : "Novos projetos em breve."}</p>}
          </div>
        </div>
      </section>
    </>
  );
}
