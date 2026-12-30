import { gameOrder, scoreKeys, recentGames, continueGame } from "./collection";
import { processGame, prepareSource, initPython } from "./pythonEngine";
import { controls, tasks } from "./lessons";
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  lazy,
  Suspense,
} from "react";
import { motion, useReducedMotion, animate } from "framer-motion";
import {
  Play,
  Pause,
  X,
  ArrowRight,
  SlidersHorizontal,
  Box,
  Columns2,
  ChevronsLeftRight,
  RotateCcw,
  ZoomIn,
} from "lucide-react";
import { chapterData } from "./chapters";
import { titles, levels } from "./lessons";
import { loadSource } from "./pixels";


const Relief = lazy(() => import("./Relief"));
export function Counter({ value }) {
  let ref = useRef(null),
    quiet = useReducedMotion();
  useEffect(() => {
    if (quiet) return;
    const el = ref.current;
    let a = animate(0, value, {
      duration: 0.65,
      ease: "easeOut",
      onUpdate: (n) => (el.textContent = String(Math.round(n))),
    });
    return () => a.stop();
  }, [value, quiet]);
  return <span ref={ref}>{value}</span>;
}
export function Popup({ title, close, children }) {
  const el = useRef(null);
  useEffect(() => {
    const d = el.current,
      old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!d.open) d.showModal();
    return () => {
      if (d.open) d.close();
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog
      className="popup"
      ref={el}
      aria-label={title}
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === el.current) close();
      }}
    >
      <section>
        <div className="heading">
          <h3>{title}</h3>
          <button aria-label="Close" onClick={close}>
            <X size={18} />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
export function Ambient({ src, run = true, className = "", label = "" }) {
  const vid = useRef(null),
    quiet = useReducedMotion(),
    [ready, set] = useState(false);
  useEffect(() => {
    const v = vid.current;
    if (!run || quiet || navigator.connection?.saveData) {
      v.pause();
      return;
    }
    let inside = false;
    const play = () => {
      if (inside && !document.hidden) {
        if (!v.src) v.src = src;
        v.play().catch(() => {});
      } else v.pause();
    };
    const io = new IntersectionObserver(([e]) => {
      inside = e.isIntersecting;
      play();
    });
    io.observe(v);
    document.addEventListener("visibilitychange", play);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", play);
      v.pause();
    };
  }, [run, src, quiet]);
  return (
    <video
      aria-label={label}
      aria-hidden={!label}
      className={className + " ambient " + (ready && run ? "ready" : "")}
      ref={vid}
      muted
      playsInline
      loop
      preload="none"
      onPlaying={() => set(true)}
    />
  );
}
export function CardFilm({ id }) {
  let [hover, set] = useState(false),
    quiet = useReducedMotion();
  return (
    <span
      className="cardfilm"
      onPointerEnter={(e) => e.pointerType === "mouse" && set(true)}
      onPointerLeave={() => set(false)}
    >
      <img loading="lazy" src={"/" + id + ".webp"} alt="" />
      {hover && !quiet && (
        <Ambient
          src={"/lesson" + id + ".mp4"}
          label={titles[id] + " preview"}
        />
      )}
    </span>
  );
}
export function Loading({ text = "Preparing your workspace" }) {
  return (
    <div role="status" className="loading">
      <img width="40" src="/logo.svg" alt="" />
      {text}…
    </div>
  );
}
function Pixels({ data, zoom, focus }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current
      .getContext("2d")
      .putImageData(new ImageData(data, 256, 256), 0, 0);
  }, [data]);
  return (
    <canvas
      ref={ref}
      width="256"
      height="256"
      style={{ transform: "scale(" + zoom + ")", transformOrigin: focus }}
    />
  );
}
export function Compare({ a, b, left = "Original", right = "Processed" }) {
  let [pos, set] = useState(48),
    [zoom, Z] = useState(1),
    [focus, F] = useState("50% 50%"),
    [depth, D] = useState(false);
  function move(e) {
    let rect = e.currentTarget.getBoundingClientRect();
    set(
      Math.max(
        0,
        Math.min(100, Math.round(((e.clientX - rect.left) * 100) / rect.width)),
      ),
    );
  }
  return (
    <div className="compare">
      {depth ? (
        <Suspense fallback={<Loading />}>
          <Relief data={b} />
        </Suspense>
      ) : (
        <>
          <div
            className="splitview"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              move(e);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
            }}
            role="slider"
            tabIndex={0}
            aria-label="Compare images"
            aria-valuenow={pos}
            aria-valuemin={0}
            aria-valuemax={100}
            onKeyDown={(e) => {
              let n = {
                ArrowLeft: pos - 2,
                ArrowRight: pos + 2,
                Home: 0,
                End: 100,
              }[e.key];
              if (n != null) {
                e.preventDefault();
                set(Math.min(100, Math.max(0, n)));
              }
            }}
          >
            <Pixels data={b} zoom={zoom} focus={focus} />
            <div style={{ clipPath: "inset(0 " + (100 - pos) + "% 0 0)" }}>
              <Pixels data={a} zoom={zoom} focus={focus} />
            </div>
            <span>{left}</span>
            <span>{right}</span>
            <i style={{ left: pos + "%" }}>
              <ChevronsLeftRight size={34} />
            </i>
          </div>
        </>
      )}
      <div className="row zoom">
        {!depth && (
          <>
            <ZoomIn size={17} />
            {[1, 2, 4].map((n) => (
              <button key={n} aria-pressed={zoom === n} onClick={() => Z(n)}>
                {n}×
              </button>
            ))}
          </>
        )}
        <button onClick={() => D(!depth)}>
          {depth ? <Columns2 size={16} /> : <Box size={16} />}
          {depth ? "Compare" : "3D relief"}
        </button>
      </div>
      {!depth && zoom > 1 && (
        <div className="row">
          <label>
            Focus
            <select value={focus} onChange={(e) => F(e.target.value)}>
              {[
                "Center",
                "Top left",
                "Top right",
                "Bottom left",
                "Bottom right",
              ].map((x, i) => (
                <option
                  key={x}
                  value={
                    ["50% 50%", "10% 10%", "90% 10%", "10% 90%", "90% 90%"][i]
                  }
                >
                  {x}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
    </div>
  );
}
function Sandbox({ id, step }) {
  const [pair, set] = useState(null),
    [p, P] = useState(chapterData[id][step][1]),
    [error, E] = useState(false);
  useEffect(() => {
    let live=true;
    Promise.all([loadSource(),initPython()]).then(([a])=>{
      if(live)set(prepareSource(id,a,step));
    }).catch(()=>live&&E(true));
    return ()=>{live=false};
  }, [id,step]);
  let result=useMemo(()=>pair&&processGame(id,pair,p),[pair,p,id]);
  if(!pair)return error?<p>Python runtime unavailable. Reload and try again.</p>:<Loading text="Starting Python engine"/>;
  return (
    <div className="cinema">
      <Compare a={pair} b={result} />
      <div>
        <small>Live experiment</small>
        <h3>{chapterData[id][step][2]}</h3>
        {controls[id].map(([label, min, max], i) => (
          <label key={label} className="setting">
            {label}
            {Array.isArray(min) ? (
              <select
                value={p[i]}
                onChange={(e) =>
                  P(
                    p.map((x, j) =>
                      i === j ? min[e.target.selectedIndex] : x,
                    ),
                  )
                }
              >
                {min.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            ) : min === undefined ? (
              <input
                type="checkbox"
                checked={p[i]}
                onChange={(e) =>
                  P(p.map((x, j) => (j === i ? e.target.checked : x)))
                }
              />
            ) : (
              <>
                <strong>{p[i]}</strong>
                <input
                  type="range"
                  min={min}
                  max={max}
                  value={p[i]}
                  onChange={(e) =>
                    P(p.map((x, j) => (i === j ? +e.target.value : x)))
                  }
                />
              </>
            )}
          </label>
        ))}
        <p>{chapterData[id][step][3]}</p>
        <a className="btn primary" href={"#game" + id}>
          Play game <ArrowRight size={18} />
        </a>
      </div>
    </div>
  );
}
export function Tutor({ id, close, apply = null, from = 0 }) {
  const v = useRef(null),
    [step, S] = useState(from),
    [play, P] = useState(false),
    [trial, T] = useState(false),
    [time, U] = useState(from * 4),
    [error, E] = useState(false),
    quiet = useReducedMotion();
  const chapters = chapterData[id],
    [, p, label, explain] = chapters[step];
  const objective = tasks[id][step];
  function seek(t) {
    v.current.currentTime = t;
    U(t);
    S(Math.min(2, Math.floor(t / 4)));
  }
  function start() {
    v.current.play().catch(() => P(false));
  }
  return (
    <Popup title={titles[id] || "Morphology Rescue"} close={close}>
      {trial ? (
        <>
          <button className="return" onClick={() => T(false)}>
            ← Video guide
          </button>
          <Sandbox id={id} step={step} />
        </>
      ) : (
        <div className="cinema">
          <div className="screen">
            {error ? (
              <p>Video unavailable. Select a chapter to try the example.</p>
            ) : (
              <video
                ref={v}
                playsInline
                muted
                src={"/lesson" + id + ".mp4"}
                onLoadedMetadata={() => {
                  seek(from * 4);
                  if (!quiet) start();
                }}
                onPlay={() => P(true)}
                onPause={() => P(false)}
                onTimeUpdate={(e) => {
                  let t = e.currentTarget.currentTime;
                  U(t);
                  S(Math.min(2, Math.floor(t / 4)));
                }}
                onError={() => E(true)}
                onClick={() => (play ? v.current.pause() : start())}
              />
            )}
            {!error && (
              <div className="row scrub">
                <button
                  aria-label={play ? "Pause lesson" : "Play lesson"}
                  onClick={() => (play ? v.current.pause() : start())}
                >
                  {play ? <Pause /> : time >= 11.99 ? <RotateCcw /> : <Play />}
                </button>
                <input
                  aria-label="Lesson time"
                  type="range"
                  min="0"
                  max="12"
                  step=".05"
                  value={time}
                  onChange={(e) => seek(+e.target.value)}
                />
                <span>
                  0:{String(Math.floor(time)).padStart(2, "0")} / 0:12
                </span>
              </div>
            )}
          </div>
          <div>
            <small>Quick guide · 0{step + 1} / 03</small>
            <p>{objective}</p>
            <div className="row chapters">
              {chapters.map(([name], i) => (
                <button
                  aria-pressed={i === step}
                  key={i}
                  onClick={() => {
                    if (error) return S(i);
                    v.current.pause();
                    seek(i * 4 + 2.2);
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
            <motion.div
              aria-live="polite"
              key={step}
              initial={{ opacity: quiet ? 1 : 0.45 }}
              animate={{ opacity: 1 }}
            >
              <h3>{label}</h3>
              <p>{explain}</p>
            </motion.div>
            {apply ? (
              <button
                className="primary"
                onClick={() => {
                  apply(p);
                  close();
                }}
              >
                <SlidersHorizontal size={17} /> Apply to my image
              </button>
            ) : (
              <div className="row">
                <button className="primary" onClick={() => T(true)}>
                  Try it live <ArrowRight size={16} />
                </button>
                <a href={"#game" + id}>Play game ↗</a>
              </div>
            )}
          </div>
        </div>
      )}
    </Popup>
  );
}
export function Progress({ stats }) {
  const [view, V] = useState(1),
    scores = stats.scores || {},
    keys = scoreKeys(stats),
    recent = recentGames(stats),
    n = continueGame(stats);
  const quiet = useReducedMotion();
  return (
    <section className="panel progressPanel">
      <div className="dash">
        {[
          ["Best scores", keys.reduce((a, k) => a + scores[k], 0), "XP"],
          ["Missions", keys.length, "/ 21"],
          ["Games played", recent.length, "/ 7"],
        ].map(([name, count, end], i) => (
          <button key={name} aria-pressed={view === i} onClick={() => V(i)}>
            <small>{name}</small>
            <strong>
              <Counter value={count} /> {end}
            </strong>
          </button>
        ))}
        <a className="btn primary" href={"#game" + n}>
          {recent.length ? "Continue learning" : "Play Secret Signal"}{" "}
          <ArrowRight size={17} />
        </a>
      </div>
      <p>
        {
          [
            "Your highest XP per mission, up to 450 per game.",
            "Completed missions by game. Select a game to practice.",
            "Games you’ve opened. Choose a new topic to explore.",
          ][view]
        }
      </p>
      <div className="trackers">
        {gameOrder.map((i) => {
          let name = titles[i];
          let per = levels.map((_, j) => scores[i + "-" + j] || 0);
          let x = [
              per.reduce((a, b) => a + b, 0),
              per.filter(Boolean).length,
              Number(recent.includes(i)),
            ][view],
            max = [450, 3, 1][view];
          return (
            <a key={i} href={"#game" + i}>
              <img src={"/" + i + ".webp"} alt="" />
              <span>
                {name}
                <i>
                  <motion.b
                    initial={{ width: quiet ? (x / max) * 100 + "%" : "0%" }}
                    animate={{ width: (x / max) * 100 + "%" }}
                    transition={{ duration: quiet ? 0 : 0.7 }}
                  />
                </i>
              </span>
              {view === 2
                ? x
                  ? "Played"
                  : "New"
                : view === 1
                  ? x + "/3"
                  : x + " XP"}
            </a>
          );
        })}
      </div>
    </section>
  );
}
