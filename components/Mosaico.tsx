import Jogo from "./Jogo";
import CamadaDupla from "./CamadaDupla";
import { perfil, fotos } from "@/data/portfolio";

export default function Mosaico() {
  return (
    <section className="wrap mosaico" id="inicio">
      <div className="peca capa">
        <img src={fotos.capa} alt="" />
        <span className="kana vertical" lang="ja" aria-hidden="true">イザベラ</span>
        <div className="capa-texto">
          <h1 className="glitch" data-texto={perfil.nome}>{perfil.nome}</h1>
          <p className="cargo">{perfil.cargo}</p>
        </div>
      </div>

      <div className="peca jogo" id="jogo">
        <Jogo />
      </div>

      <div className="peca chamada">
        <span className="kana" lang="ja" aria-hidden="true">開発者</span>
        <p>{perfil.resumo}</p>
        <div className="acoes">
          <a className="botao" href="#projetos">Ver projetos</a>
          <a className="botao vazado" href="#contato">Falar comigo</a>
        </div>
      </div>

      <div className="peca cartao">
        <CamadaDupla nome={perfil.nome} />
      </div>
    </section>
  );
}
