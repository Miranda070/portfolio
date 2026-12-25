import Intro from "@/components/Intro";
import Header from "@/components/Header";
import Vitrine from "@/components/Vitrine";
import Terminal from "@/components/Terminal";
import Efeitos from "@/components/Efeitos";
import AreaDev from "@/components/AreaDev";
import { projetosDoSite } from "@/lib/projetos";
import Mosaico from "@/components/Mosaico";
import { perfil, stack, contato } from "@/data/portfolio";

// os projetos vêm do banco a cada visita
export const dynamic = "force-dynamic";

export default async function Home() {
  const projetos = await projetosDoSite();

  return (
    <>
      <Intro nome={perfil.nome} />
      <Header />
      <Efeitos />
      <main>
        <Mosaico />

        <div className="faixa" aria-hidden="true">
          <div>
            {[0, 1].map((n) => (
              <span key={n}>{stack.flatMap((g) => g.itens).map((i) => <b key={i}>{i}</b>)}</span>
            ))}
          </div>
        </div>

        <section className="wrap bloco" id="sobre">
          <h2>Sobre mim<span className="kana" lang="ja" aria-hidden="true">自己紹介</span></h2>
          <div className="texto">
            {perfil.sobre.map((p) => <p key={p}>{p}</p>)}
          </div>
        </section>

        <Vitrine projetos={projetos} />

        <section className="wrap bloco" id="terminal">
          <h2>Terminal<span className="kana" lang="ja" aria-hidden="true">端末</span></h2>
          <Terminal projetos={projetos} />
        </section>

        <section className="wrap contato" id="contato">
          <h2>Vamos conversar?</h2>
          <p>Estou à disposição para falar sobre oportunidades e projetos.</p>
          <div className="acoes">
            {contato.email && <a className="botao" href={`mailto:${contato.email}`}>Enviar e-mail</a>}
            {contato.github && <a className="botao vazado" href={contato.github} target="_blank" rel="noreferrer">GitHub</a>}
            {contato.linkedin && <a className="botao vazado" href={contato.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
          </div>
        </section>
      </main>
      <footer className="wrap">© {new Date().getFullYear()} {perfil.nome}<AreaDev /></footer>
    </>
  );
}
