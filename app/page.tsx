"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";

const SIZE = 10;
const TARGET = "MURILO";

/* Grade fixa: MURILO está escondido na diagonal. */
const GRID = [
  "AEHSREONRA",
  "EAPZZDAUDA",
  "DGSLSRWOPC",
  "GSERLALNMO",
  "MPMEDISECA",
  "RUERRNRMLN",
  "SHOULOEOEE",
  "RAMNEATOEF",
  "MSOTDPSRPE",
  "CRISCOCDEI",
];
const CELLS = GRID.flatMap((row) => [...row]);

const TILES = [
  "/assets/feed/post-fine-pen.webp",
  "/assets/feed/post-spfc.webp",
  "/assets/feed/post-sneakers.webp",
  "/assets/feed/post-sport.webp",
  "/assets/feed/post-citrus.webp",
  "/assets/feed/post-teatro.webp",
];

function lineBetween(a: number, b: number) {
  const ar = Math.floor(a / SIZE);
  const ac = a % SIZE;
  const br = Math.floor(b / SIZE);
  const bc = b % SIZE;
  const dr = Math.sign(br - ar);
  const dc = Math.sign(bc - ac);

  if (dr === 0 && dc === 0) return [a];

  const rowDist = Math.abs(br - ar);
  const colDist = Math.abs(bc - ac);
  if (!(dr === 0 || dc === 0 || rowDist === colDist)) return null;

  const steps = Math.max(rowDist, colDist);
  return Array.from({ length: steps + 1 }, (_, i) => (ar + dr * i) * SIZE + (ac + dc * i));
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function Home() {
  const [selected, setSelected] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [won, setWon] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [gameHidden, setGameHidden] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);

  const boardRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cellsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const pendingAnchor = useRef<number | null>(null);
  const drag = useRef<{ anchor: number; path: number[]; pointerId: number } | null>(null);
  const suppressClickUntil = useRef(0);
  const wrongTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const winTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const revealTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    document.body.classList.toggle("is-unlocked", unlocked);
  }, [unlocked]);

  useEffect(() => {
    if (gameHidden) titleRef.current?.focus({ preventScroll: true });
  }, [gameHidden]);

  useEffect(
    () => () => {
      clearTimeout(wrongTimer.current);
      clearTimeout(winTimer.current);
      clearTimeout(revealTimer.current);
      document.body.classList.remove("is-unlocked");
    },
    [],
  );

  function wrongAttempt() {
    setSelected([]);
    pendingAnchor.current = null;
    const frame = frameRef.current;
    if (!frame) return;
    frame.classList.remove("is-wrong");
    void frame.offsetWidth;
    frame.classList.add("is-wrong");
    clearTimeout(wrongTimer.current);
    wrongTimer.current = setTimeout(() => frame.classList.remove("is-wrong"), 430);
  }

  function win(path: number[]) {
    if (won) return;
    setWon(true);
    setSelected([]);
    setFound(path);
    pendingAnchor.current = null;
    drag.current = null;
    setFocusIndex(-1);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    winTimer.current = setTimeout(startReveal, prefersReducedMotion() ? 700 : 1400);
  }

  function startReveal() {
    setRevealing(true);
    setUnlocked(true);
    revealTimer.current = setTimeout(() => setGameHidden(true), prefersReducedMotion() ? 30 : 950);
  }

  function evaluate(path: number[]) {
    const word = path.map((index) => CELLS[index]).join("");
    const reversed = [...word].reverse().join("");
    if (word === TARGET || reversed === TARGET) win(path);
    else wrongAttempt();
  }

  function endDrag(pointerId: number, cancelled: boolean) {
    const current = drag.current;
    if (!current || pointerId !== current.pointerId) return;
    drag.current = null;
    try {
      boardRef.current?.releasePointerCapture(pointerId);
    } catch {}

    if (cancelled) {
      setSelected([]);
      pendingAnchor.current = null;
      return;
    }

    if (current.path.length <= 1) {
      pendingAnchor.current = current.anchor;
      setSelected([current.anchor]);
      return;
    }

    evaluate(current.path.slice());
  }

  function cellFromEvent(event: { target: EventTarget }) {
    return (event.target as HTMLElement).closest<HTMLButtonElement>(".cell");
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (won) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const cell = cellFromEvent(event);
    if (!cell) return;

    event.preventDefault();
    suppressClickUntil.current = performance.now() + 700;
    const index = Number(cell.dataset.index);
    cell.focus({ preventScroll: true });

    let startIndex = index;
    if (pendingAnchor.current !== null) {
      const joined = lineBetween(pendingAnchor.current, index);
      if (joined) startIndex = pendingAnchor.current;
      else pendingAnchor.current = null;
    }

    pendingAnchor.current = null;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {}
    const path = lineBetween(startIndex, index) ?? [startIndex];
    drag.current = { anchor: startIndex, path, pointerId: event.pointerId };
    setSelected(path);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointerId) return;
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    const cell = hit?.closest<HTMLButtonElement>(".cell");
    if (!cell) return;
    const line = lineBetween(current.anchor, Number(cell.dataset.index));
    if (!line) return;
    current.path = line;
    setSelected(line);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || event.pointerId !== current.pointerId) return;
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    const cell = hit?.closest<HTMLButtonElement>(".cell");
    if (cell) {
      const line = lineBetween(current.anchor, Number(cell.dataset.index));
      if (line) {
        current.path = line;
        setSelected(line);
      }
    }
    endDrag(event.pointerId, false);
  }

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    // Só ativa por teclado/leitores de tela. Toques já são tratados nos eventos de ponteiro.
    if (won || event.detail !== 0 || performance.now() < suppressClickUntil.current) return;
    const cell = cellFromEvent(event);
    if (!cell) return;

    const index = Number(cell.dataset.index);
    if (pendingAnchor.current === null) {
      pendingAnchor.current = index;
      setSelected([index]);
      return;
    }

    const line = lineBetween(pendingAnchor.current, index);
    if (!line) {
      pendingAnchor.current = index;
      setSelected([index]);
      return;
    }

    setSelected(line);
    evaluate(line.slice());
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const cell = cellFromEvent(event);
    if (!cell || won) return;

    const index = Number(cell.dataset.index);
    let row = Math.floor(index / SIZE);
    let col = index % SIZE;

    switch (event.key) {
      case "ArrowUp":
        row = Math.max(0, row - 1);
        break;
      case "ArrowDown":
        row = Math.min(SIZE - 1, row + 1);
        break;
      case "ArrowLeft":
        col = Math.max(0, col - 1);
        break;
      case "ArrowRight":
        col = Math.min(SIZE - 1, col + 1);
        break;
      case "Escape":
        setSelected([]);
        pendingAnchor.current = null;
        return;
      default:
        return;
    }

    event.preventDefault();
    const next = row * SIZE + col;
    setFocusIndex(next);
    cellsRef.current[next]?.focus();
  }

  return (
    <>
      {!gameHidden && (
        <section
          className={`game${won ? " is-won" : ""}${revealing ? " is-leaving" : ""}`}
          aria-labelledby="game-title"
        >
          <div className="game__brand">
            <span className="brand__dot" aria-hidden="true" />
            <span>Gabi Miranda</span>
          </div>

          <div className="game__inner">
            <header className="game__header">
              <p className="game__kicker">Caça-palavras</p>
              <div className="game__title-wrap">
                <h1 className="game__title" id="game-title">
                  Encontre o nome do <em>seu amorzinho</em>
                </h1>
                <svg className="game__stroke" viewBox="0 0 160 12" fill="none" aria-hidden="true">
                  <path
                    pathLength="1"
                    d="M3 8.5c18-4.7 30-1.2 46-2.7 16-1.6 24-4.3 39-2 13 1.8 24 4.6 40 1.8 8-1.5 16-2 26-1.2"
                  />
                </svg>
              </div>
            </header>

            <div className="board-frame" ref={frameRef}>
              <div
                ref={boardRef}
                className="board"
                role="group"
                aria-label="Grade de caça-palavras, 10 linhas e 10 colunas"
                aria-describedby="game-instructions game-status"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={(event) => endDrag(event.pointerId, true)}
                onClick={handleClick}
                onKeyDown={handleKeyDown}
              >
                {CELLS.map((letter, index) => (
                  <button
                    key={index}
                    ref={(el) => {
                      cellsRef.current[index] = el;
                    }}
                    type="button"
                    className={`cell${selected.includes(index) ? " is-selected" : ""}${
                      found.includes(index) ? " is-found" : ""
                    }`}
                    data-index={index}
                    aria-label={`Letra ${letter}, linha ${Math.floor(index / SIZE) + 1}, coluna ${
                      (index % SIZE) + 1
                    }`}
                    tabIndex={focusIndex === index && !won ? 0 : -1}
                    style={found.includes(index) ? ({ "--n": found.indexOf(index) } as CSSProperties) : undefined}
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>

            <p className="game__status" id="game-status" role="status" aria-live="polite">
              {won ? (
                <>
                  <span className="status-won">
                    Você encontrou!{" "}
                    <span className="heart" aria-hidden="true">
                      ♥
                    </span>
                  </span>
                  <span className="game__hint">Desbloqueando uma surpresa...</span>
                </>
              ) : (
                <>
                  <span>Arraste sobre as letras para marcar a palavra.</span>
                  <span className="game__hint">Dica: ela pode estar em qualquer direção.</span>
                </>
              )}
            </p>

            <p className="sr-only" id="game-instructions">
              Use as setas do teclado para navegar pela grade. Pressione Enter na primeira e na última letra da
              palavra.
            </p>

            <noscript>
              <p className="game__noscript">Ative o JavaScript para jogar e desbloquear o site.</p>
            </noscript>
          </div>
        </section>
      )}

      <div className="site" inert={!unlocked}>
        <div className="mosaic" aria-hidden="true">
          {TILES.map((src, index) => (
            <figure className="tile" style={{ "--i": index } as CSSProperties} key={src}>
              <Image src={src} alt="" fill sizes="(max-width: 899px) 50vw, 33vw" />
            </figure>
          ))}
        </div>

        <div className="veil" aria-hidden="true" />
        <div className="grain" aria-hidden="true" />

        <header className="brand">
          <span className="brand__dot" aria-hidden="true" />
          <span>Gabi Miranda</span>
        </header>

        <main className="hero">
          <h1 className="title" tabIndex={-1} ref={titleRef}>
            <span className="title__line">Site disponível</span>
            <span className="title__line title__line--second">
              em breve<span className="title__dots">...</span>
            </span>
            <svg className="title__stroke" viewBox="0 0 240 18" fill="none" aria-hidden="true">
              <path
                pathLength="1"
                d="M4 11.5c26-6.5 44-1.7 68-3.9 24-2.1 33-6.4 59-3.1 19 2.4 36 7.2 61 2.7 14-2.5 28-3.4 44-1.4"
              />
            </svg>
          </h1>
        </main>

        <footer className="footer">
          <a className="ig" href="https://www.instagram.com/gabimirandas/" target="_blank" rel="noopener noreferrer">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
              <circle cx="12" cy="12" r="4.2" />
              <circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none" />
            </svg>
            <span>@gabimirandas</span>
            <svg
              className="ig__arrow"
              width="11"
              height="11"
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" />
            </svg>
          </a>
        </footer>
      </div>
    </>
  );
}
