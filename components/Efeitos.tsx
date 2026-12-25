"use client";
import { useEffect } from "react";

// Barra de progresso da rolagem + inclinação e brilho que seguem o mouse.
export default function Efeitos() {
  useEffect(() => {
    const raiz = document.documentElement;
    const rolar = () => {
      const total = raiz.scrollHeight - window.innerHeight;
      raiz.style.setProperty("--progresso", String(total > 0 ? window.scrollY / total : 0));
    };
    rolar();
    window.addEventListener("scroll", rolar, { passive: true });
    window.addEventListener("resize", rolar);

    // seções aparecem ao entrar na tela
    const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revelar = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.remove("oculto");
        revelar.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    if (!semMovimento) {
      document.querySelectorAll(".bloco > *, .contato > *").forEach((el) => {
        el.classList.add("revela", "oculto");
        revelar.observe(el);
      });
    }

    const animar = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
    let atual: HTMLElement | null = null;
    const soltar = () => {
      atual?.style.removeProperty("--rx");
      atual?.style.removeProperty("--ry");
      atual = null;
    };
    const mover = (e: PointerEvent) => {
      raiz.style.setProperty("--mx", `${e.clientX}px`);
      raiz.style.setProperty("--my", `${e.clientY}px`);
      const alvo = (e.target as Element).closest<HTMLElement>(".inclina");
      if (alvo !== atual) soltar();
      if (!alvo) return;
      atual = alvo;
      const r = alvo.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      alvo.style.setProperty("--ry", `${x * 8}deg`);
      alvo.style.setProperty("--rx", `${-y * 8}deg`);
    };
    if (animar) window.addEventListener("pointermove", mover);

    return () => {
      revelar.disconnect();
      window.removeEventListener("scroll", rolar);
      window.removeEventListener("resize", rolar);
      window.removeEventListener("pointermove", mover);
    };
  }, []);

  return (
    <>
      <div className="progresso" aria-hidden="true" />
      <div className="brilho" aria-hidden="true" />
    </>
  );
}
