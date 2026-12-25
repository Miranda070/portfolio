"use client";
import { useState } from "react";

// O mesmo perfil visto pelos dois lados: interface (front) e resposta da API (back).
export default function CamadaDupla({ nome }: { nome: string }) {
  const [visao, setVisao] = useState<"front" | "back">("front");
  return (
    <figure className="dupla">
      <div className={`palco ver-${visao}`}>
        <div className="camada back" aria-hidden={visao !== "back"}>
          <pre>{`GET /api/dev/isabela
200 OK

{
  "nome": "${nome}",
  "cargo": "fullstack",
  "linguagem": "TypeScript",
  "front": ["React", "Next.js", "Vite"],
  "back": ["Node.js", "Express"],
  "bancos": ["MySQL", "MongoDB"],
  "disponivel": true
}`}</pre>
        </div>
        <div className="camada front" aria-hidden={visao !== "front"}>
          <div className="avatar">&lt;/&gt;</div>
          <strong>{nome}</strong>
          <span>Desenvolvedora Full Stack</span>
          <div className="chips"><em>TypeScript</em><em>React</em><em>Next.js</em><em>Node.js</em><em>MySQL</em><em>MongoDB</em></div>
          <div className="status">Disponível para projetos</div>
        </div>
      </div>
      <figcaption>
        {(["front", "back"] as const).map((id) => (
          <button key={id} type="button" aria-pressed={visao === id} onClick={() => setVisao(id)}>
            {id === "front" ? "Front-end" : "Back-end"}
          </button>
        ))}
      </figcaption>
    </figure>
  );
}
