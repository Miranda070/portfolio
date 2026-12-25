"use client";
import { useEffect, useState } from "react";

export default function Intro({ nome }: { nome: string }) {
  const texto = `${nome} </>`;
  const [n, setN] = useState(0);
  const [fase, setFase] = useState<"digitando" | "saindo" | "fim">("digitando");

  useEffect(() => {
    const pular = () => setFase((f) => (f === "digitando" ? "saindo" : f));
    window.addEventListener("keydown", pular);
    return () => window.removeEventListener("keydown", pular);
  }, []);

  useEffect(() => {
    if (fase !== "digitando") return;
    const acabou = n >= texto.length;
    const t = setTimeout(
      () => (acabou ? setFase("saindo") : setN(n + 1)),
      acabou ? 900 : n === 0 ? 450 : 70 + Math.random() * 90
    );
    return () => clearTimeout(t);
  }, [n, fase, texto]);

  useEffect(() => {
    if (fase !== "digitando") document.documentElement.dataset.pronto = "1";
    document.body.style.overflow = fase === "digitando" ? "hidden" : "";
    if (fase !== "saindo") return;
    const t = setTimeout(() => setFase("fim"), 800);
    return () => clearTimeout(t);
  }, [fase]);

  if (fase === "fim") return null;

  return (
    <div className={`intro ${fase}`} onClick={() => setFase("saindo")}>
      <noscript><style>{`.intro{display:none}`}</style></noscript>
      <p aria-label={texto}>
        <span aria-hidden="true">
          {texto.slice(0, Math.min(n, nome.length))}
          <b>{texto.slice(nome.length, n)}</b>
          <i className="cursor" />
        </span>
      </p>
      <div className="carregando" role="progressbar" aria-label="Carregando" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((n / texto.length) * 100)}>
        <div style={{ transform: `scaleX(${n / texto.length})` }} />
      </div>
      <button type="button">Pular animação</button>
    </div>
  );
}
