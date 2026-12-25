"use client";
import { KeyboardEvent, PointerEvent, useEffect, useRef, useState } from "react";

const NAVE = ["....c....","...ccc...","...cwc...",".p.ccc.p.",".pcccccp.","ppccpccpp","p..y.y..p"];
const BUG = ["r.....r",".r...r.",".rrrrr.","rrwrwrr","rrrrrrr","r.r.r.r"];
const CORES: Record<string, string> = { c: "#35e8ff", w: "#fff1e6", p: "#ff2bbd", y: "#f9ee36", r: "#ff3b4e" };
const W = 160;

type Estado = "demo" | "jogando" | "pausa" | "fim";
type Ponto = { x: number; y: number };
type Mundo = {
  estado: Estado; x: number; teclas: Record<string, boolean>; tiros: Ponto[]; bugs: (Ponto & { v: number })[];
  t: number; espera: number; spawn: number; pontos: number; vidas: number; alvo: number | null;
};

function desenhar(ctx: CanvasRenderingContext2D, sprite: string[], x: number, y: number) {
  sprite.forEach((linha, j) => [...linha].forEach((c, i) => {
    if (c === ".") return;
    ctx.fillStyle = CORES[c];
    ctx.fillRect(Math.round(x) + i * 2, Math.round(y) + j * 2, 2, 2);
  }));
}

export default function Jogo() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const g = useRef<Mundo>({ estado: "demo", x: 71, teclas: {}, tiros: [], bugs: [], t: 0, espera: 0, spawn: 0, pontos: 0, vidas: 3, alvo: null });
  const [ui, setUi] = useState<{ estado: Estado; pontos: number; vidas: number; recorde: number }>({ estado: "demo", pontos: 0, vidas: 3, recorde: 0 });

  useEffect(() => {
    try { setUi((u) => ({ ...u, recorde: Number(localStorage.getItem("recorde-nave")) || 0 })); } catch {}
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let H = 200, quadro = 0, anterior = 0, visivel = true;
    const estrelas = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random(), v: 8 + Math.random() * 40 }));

    const medir = () => {
      if (!c.clientWidth) return;
      H = Math.round((W * c.clientHeight) / c.clientWidth);
      c.width = W; c.height = H;
      pintar();
    };

    function pintar() {
      const s = g.current;
      ctx.fillStyle = "#0a0312";
      ctx.fillRect(0, 0, W, H);
      estrelas.forEach((e, i) => {
        ctx.fillStyle = i % 3 ? "#7b2cff" : "#fff1e6";
        ctx.fillRect(Math.round(e.x), Math.round(e.y * H), 1, i % 3 ? 3 : 1);
      });
      ctx.fillStyle = "#f9ee36";
      s.tiros.forEach((t) => ctx.fillRect(Math.round(t.x), Math.round(t.y), 2, 6));
      s.bugs.forEach((b) => desenhar(ctx, BUG, b.x, b.y));
      desenhar(ctx, NAVE, s.x, H - 34);
    }

    function atualizar(dt: number) {
      const s = g.current;
      const jogando = s.estado === "jogando";
      s.t += dt;
      estrelas.forEach((e) => { e.y = (e.y + (e.v * dt) / H) % 1; });

      if (jogando) {
        const dir = (s.teclas.ArrowRight || s.teclas.d ? 1 : 0) - (s.teclas.ArrowLeft || s.teclas.a ? 1 : 0);
        s.x += dir * 110 * dt;
        if (s.alvo !== null) s.x += Math.max(-150 * dt, Math.min(150 * dt, s.alvo - 9 - s.x));
      } else {
        s.x = 71 + Math.sin(s.t) * 55; // modo demonstração
      }
      s.x = Math.max(2, Math.min(W - 20, s.x));

      s.espera -= dt;
      if (s.espera <= 0) { s.tiros.push({ x: s.x + 8, y: H - 38 }); s.espera = 0.32; }
      s.spawn -= dt;
      if (s.spawn <= 0) {
        s.bugs.push({ x: 4 + Math.random() * (W - 22), y: -12, v: 24 + Math.min(s.pontos / 8, 50) });
        s.spawn = Math.max(0.4, 1.1 - s.pontos / 600);
      }
      s.tiros.forEach((t) => { t.y -= 170 * dt; });
      s.bugs.forEach((b) => { b.y += b.v * dt; });

      let mudou = false;
      s.bugs = s.bugs.filter((b) => {
        const i = s.tiros.findIndex((t) => t.x + 2 > b.x && t.x < b.x + 14 && t.y < b.y + 12 && t.y + 6 > b.y);
        if (i >= 0) {
          s.tiros.splice(i, 1);
          if (jogando) { s.pontos += 10; mudou = true; }
          return false;
        }
        const bateu = b.y + 12 > H - 34 && b.x + 14 > s.x && b.x < s.x + 18;
        if (bateu || b.y > H) {
          if (jogando) { s.vidas -= 1; mudou = true; }
          return false;
        }
        return true;
      });
      s.tiros = s.tiros.filter((t) => t.y > -6);

      if (mudou) {
        if (s.vidas <= 0) s.estado = "fim";
        setUi((u) => {
          const recorde = Math.max(u.recorde, s.pontos);
          try { localStorage.setItem("recorde-nave", String(recorde)); } catch {}
          return { estado: s.estado, pontos: s.pontos, vidas: Math.max(s.vidas, 0), recorde };
        });
      }
    }

    function loop(agora: number) {
      const dt = Math.min((agora - anterior) / 1000 || 0, 0.05);
      anterior = agora;
      const s = g.current;
      // com "reduzir movimento" ativo, só anima depois de clicar em Jogar
      if (visivel && s.estado !== "pausa" && !(parado && s.estado !== "jogando")) { atualizar(dt); pintar(); }
      quadro = requestAnimationFrame(loop);
    }

    const tamanho = new ResizeObserver(medir);
    tamanho.observe(c);
    const tela = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; });
    tela.observe(c);
    quadro = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(quadro); tamanho.disconnect(); tela.disconnect(); };
  }, []);

  function mudarEstado(estado: Estado) {
    g.current.estado = estado;
    setUi((u) => ({ ...u, estado }));
  }

  function jogar() {
    if (g.current.estado !== "pausa") {
      Object.assign(g.current, { x: 71, tiros: [], bugs: [], spawn: 0.6, pontos: 0, vidas: 3 });
      setUi((u) => ({ ...u, pontos: 0, vidas: 3 }));
    }
    g.current.teclas = {};
    g.current.alvo = null;
    mudarEstado("jogando");
    caixa.current?.focus({ preventScroll: true });
  }

  function tecla(e: KeyboardEvent, apertada: boolean) {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!["ArrowLeft", "ArrowRight", "a", "d"].includes(k)) return;
    e.preventDefault();
    g.current.teclas[k] = apertada;
    g.current.alvo = null;
  }

  function apontar(e: PointerEvent) {
    const r = canvas.current!.getBoundingClientRect();
    g.current.alvo = ((e.clientX - r.left) / r.width) * W;
  }

  const rotulos: Record<Estado, string> = { jogando: "", demo: "Jogar", pausa: "Continuar", fim: "Jogar de novo" };

  return (
    <div
      ref={caixa} tabIndex={0} className="jogo-area"
      aria-label="Minijogo de nave. Use as setas ou as teclas A e D para mover."
      onKeyDown={(e) => tecla(e, true)}
      onKeyUp={(e) => tecla(e, false)}
      onBlur={(e) => {
        if (g.current.estado === "jogando" && !e.currentTarget.contains(e.relatedTarget as Node | null)) mudarEstado("pausa");
      }}
    >
      <canvas
        ref={canvas}
        onPointerDown={apontar}
        onPointerMove={(e) => (e.buttons || e.pointerType === "mouse") && apontar(e)}
      />
      <div className="placar">
        <span>{String(ui.pontos).padStart(5, "0")}</span>
        <span>vidas {ui.vidas}</span>
        <span>rec {ui.recorde}</span>
      </div>
      {ui.estado === "jogando" && (
        <div className="controles">
          {([["ArrowLeft", "◀", "esquerda"], ["ArrowRight", "▶", "direita"]] as const).map(([k, seta, lado]) => (
            <button
              key={k} type="button" aria-label={`Mover para a ${lado}`}
              onPointerDown={() => { g.current.alvo = null; g.current.teclas[k] = true; }}
              onPointerUp={() => { g.current.teclas[k] = false; }}
              onPointerLeave={() => { g.current.teclas[k] = false; }}
              onPointerCancel={() => { g.current.teclas[k] = false; }}
              onContextMenu={(e) => e.preventDefault()}
            >{seta}</button>
          ))}
        </div>
      )}
      {ui.estado !== "jogando" && (
        <div className="menu-jogo">
          <p>{ui.estado === "fim" ? "Fim de jogo" : ui.estado === "pausa" ? "Pausado" : "Bug Hunter"}</p>
          <button type="button" onClick={jogar}>{rotulos[ui.estado]}</button>
          <small>Setas, A/D, mouse ou dedo para mover. O tiro é automático.</small>
        </div>
      )}
    </div>
  );
}
