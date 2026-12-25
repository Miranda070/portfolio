"use client";
import { useEffect, useState } from "react";

const links = [
  ["sobre", "Sobre"],
  ["stack", "Stack"],
  ["projetos", "Projetos"],
  ["terminal", "Terminal"],
  ["contato", "Contato"],
];

export default function Header() {
  const [aberto, setAberto] = useState(false);
  const [atual, setAtual] = useState("inicio");

  useEffect(() => {
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setAtual(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("main section[id]").forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  return (
    <header>
      <div className="wrap barra">
        <a href="#inicio" className="logo" aria-label="Início">IM <span>&lt;/&gt;</span></a>
        <button className="menu" aria-expanded={aberto} aria-controls="nav" onClick={() => setAberto(!aberto)}>
          {aberto ? "Fechar" : "Menu"}
        </button>
        <nav id="nav" className={aberto ? "aberto" : ""}>
          {links.map(([id, rotulo]) => (
            <a key={id} href={`#${id}`} aria-current={atual === id ? "true" : undefined} onClick={() => setAberto(false)}>{rotulo}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}
