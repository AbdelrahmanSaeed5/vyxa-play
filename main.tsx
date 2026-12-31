import {
  gameOrder,
  activeGame,
  scoreKeys,
  recentGames,
  continueGame,
} from "./collection";
import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
  lazy,
  Suspense,
} from "react";
import { createRoot } from "react-dom/client";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  ArrowRight,
  ArrowUpRight,
  Play,
  ChevronLeft,
  ChevronRight,
  Pause,
  Menu,
  X,
  Gamepad2,
  Layers,
  ScanLine,
  Trophy,
  UserRound,
  Upload,
  X as CloseIcon,
} from "lucide-react";
import { savedPicture, savePicture } from "./pixels";
import "./style.css";
import "./interactive.css";
import "./redesign.css";
import { titles, topics, levels } from "./lessons";
import {
  Tutor,
  CardFilm,
  Ambient,
  Loading,
  Progress,
  Popup,
} from "./Interactive";
import Game from "./Game";
import SecretSignal from "./SecretSignal";
const Scene = lazy(() => import("./Scene"));
gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const Logo = () => (
  <a className="logo" href="#home">
    <img src="/logo.svg" alt="" />
    VYXA <b>PLAY</b>
  </a>
);
const Start = ({ children = "Start Playing" }) => (
  <a href="#dashboard" className="primary btn">
    {children}
    <ArrowRight size={19} />
  </a>
);
const PICTURES = [
  ["/hero.webp", "Snow leopard", "Snow leopard dissolving into blue and violet voxels"],
  ["/picture-astronaut.webp", "Astronaut", "Robot astronaut floating among colorful planets"],
  ["/picture-fox.webp", "Fox", "Red fox in a golden autumn forest"],
  ["/picture-turtle.webp", "Turtle", "Sea turtle swimming over a coral reef"],
  ["/picture-balloons.webp", "Balloons", "Hot air balloons over Cappadocia at sunrise"],
];
function Hero() {
  const [i, F] = state(0),
    [auto, U] = state(!reduced),
    [show, S] = state(false),
    [pic, setPic] = state(() => savedPicture() || "/hero.webp"),
    [picError, setPicError] = state("");
  const isUpload = pic.startsWith("data:");
  const picAlt =
    PICTURES.find(([src]) => src === pic)?.[2] || "Your uploaded picture";
  function choose(src) {
    setPic(src);
    setPicError("");
    savePicture(src === "/hero.webp" ? "" : src);
  }
  async function uploadPicture(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/"))
      return setPicError("Choose an image file (PNG, JPEG, WebP…).");
    if (file.size > 20000000)
      return setPicError("Choose an image under 20 MB.");
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close?.();
      const dataUrl = canvas.toDataURL("image/jpeg", 0.86);
      setPic(dataUrl);
      setPicError(
        savePicture(dataUrl)
          ? ""
          : "Picture applied for this visit, but it was too large to save.",
      );
    } catch {
      setPicError("Cannot read that image. Try PNG or JPEG.");
    }
  }
  effect(() => {
    if (auto) {
      let t = setInterval(() => F((j) => (j + 1) % 4), 9500);
      return () => clearInterval(t);
    }
  }, [auto]);
  effect(() => {
    if (show) {
      const close = (e) => e.key === "Escape" && S(false);
      window.addEventListener("keydown", close);
      return () => window.removeEventListener("keydown", close);
    }
  }, [show]);
  const step = (n) => {
    U(false);
    F((i + 4 + n) % 4);
  };
  return (
    <section className="hero">
      <div className="visual">
        <img className={"cat v" + i} src={pic} alt={picAlt} />
        {pic === "/hero.webp" && (
          <Ambient src="/sweep.mp4" className={"cat v" + i} run={auto && !show} />
        )}
        <Suspense fallback={null}>
          <Scene paused={!auto || show} />
        </Suspense>
      </div>
      <span className="hero-badge badge-a">PYTHON + NUMPY</span>
      <span className="hero-badge badge-b">REAL PIXELS</span>
      <div className="intro">
        <small>
          <i /> Interactive image processing
        </small>
        <h1>
          Don't Just
          <br />
          Learn Images.
          <br />
          <span>Transform Them.</span>
        </h1>
        <p>
          Master image processing through seven Python-powered interactive games. Experiment
          with real images and see every change in real time.
        </p>
        <div className="row">
          <Start />
          <button className="secondary" onClick={() => S(true)}>
            <Play size={16} fill="currentColor" /> Watch Demo
          </button>
        </div>
        <div className="hero-stats" aria-label="VYXA PLAY at a glance">
          <div><strong>7</strong><span>Games</span></div>
          <div><strong>21</strong><span>Missions</span></div>
          <div><strong>100%</strong><span>In-browser</span></div>
        </div>
        <div className="picture-picker">
          <span className="picker-label">Try a picture — it becomes your game image</span>
          <div className="picker-row" role="group" aria-label="Choose a picture">
            {PICTURES.map(([src, name]) => (
              <button
                key={src}
                type="button"
                className={"thumb" + (pic === src ? " thumb-active" : "")}
                aria-pressed={pic === src}
                aria-label={"Use the " + name + " picture"}
                title={name}
                onClick={() => choose(src)}
              >
                <img src={src} alt="" loading="lazy" />
              </button>
            ))}
            {isUpload && (
              <span className="thumb thumb-active" title="Your picture">
                <img src={pic} alt="" />
              </span>
            )}
            <label className="thumb upload-thumb" title="Upload your own picture">
              <Upload size={18} />
              <span>Upload</span>
              <input type="file" accept="image/*" onChange={uploadPicture} />
            </label>
            {isUpload && (
              <button
                type="button"
                className="remove-picture"
                onClick={() => choose("/hero.webp")}
              >
                <CloseIcon size={14} /> Remove mine
              </button>
            )}
          </div>
          <span className="picker-note" role="status">
            {picError ||
              (isUpload
                ? "Your picture is saved in this browser and used in every game."
                : "Or upload your own — it stays in your browser, never uploaded to a server.")}
          </span>
        </div>
      </div>
      <div className="switch">
        <button aria-label="Previous effect" onClick={() => step(-1)}>
          <ChevronLeft />
        </button>
        <div>
          <small>0{i + 1} / 04</small>
          {["Original", "Grayscale", "Hue shift", "High contrast"][i]}
        </div>
        <button aria-label="Next effect" onClick={() => step(1)}>
          <ChevronRight />
        </button>
        <button aria-label={auto ? "Pause" : "Play"} onClick={() => U(!auto)}>
          {auto ? <Pause /> : <Play />}
        </button>
      </div>
      {show && (
        <Popup title="From pixels to contours" close={() => S(false)}>
          <video autoPlay controls playsInline src="/demo.mp4" />
        </Popup>
      )}
    </section>
  );
}
function Library({ stats, all = false }) {
  let [start, J] = state(0),
    [preview, Q] = state(-1);
  return (
    <section className="library" id="games">
      <div className="heading">
        <div>
          <small>
            <i /> {all ? "7 games · 21 missions" : "Play to learn"}
          </small>
          <h2>{all ? "Game Collection" : "Game Library"}</h2>
        </div>
        {!all && (
          <div className="row">
            <a href="#games">
              View all games <ArrowUpRight size={17} />
            </a>
            <button
              aria-label="Previous games"
              onClick={() =>
                J((start + gameOrder.length - 1) % gameOrder.length)
              }
            >
              <ChevronLeft />
            </button>
            <button
              aria-label="Next games"
              onClick={() => J((start + 1) % gameOrder.length)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      <div className={"cards " + (all ? "" : "limited")}>
        {Array.from({ length: all ? gameOrder.length : 4 }, (_, j) => {
          let index = (start + j) % gameOrder.length,
            n = gameOrder[index],
            count = levels.filter((_, l) => stats.scores?.[n + "-" + l]).length;
          return (
            <motion.article
              key={n}
              layout={false}
              className="card"

              onPointerMove={(e) => {
                if (reduced) return;
                let el = e.currentTarget,
                  b = el.getBoundingClientRect();
                el.style.transform =
                  "perspective(700px) rotateY(" +
                  ((e.clientX - b.left) / b.width - 0.5) * 13 +
                  "deg) rotateX(" +
                  (0.5 - (e.clientY - b.top) / b.height) * 12 +
                  "deg)";
              }}
              onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
            >
              <a className="cardlink" href={"#game" + n}>
                <CardFilm id={n} />
                <small>{String(index + 1).padStart(2, "0")}</small>
                <div>
                  <ArrowUpRight size={19} />
                  <h3>{titles[n]}</h3>
                  <p>{topics[n]}</p>
                  <progress value={count} max="3" aria-label={count + " of 3 missions complete"} />
                  <span className="card-meta">
                    <span>{count} / 3 missions</span>
                    <b>{count === 3 ? "Replay →" : count ? "Continue →" : "Play →"}</b>
                  </span>
                </div>
              </a>
              <button
                className="preview"
                onClick={() => Q(n)}
                aria-label={"Preview " + titles[n]}
              >
                <Play fill="currentColor" size={13} /> Preview
              </button>
            </motion.article>
          );
        })}
      </div>
      {preview >= 0 && <Tutor id={preview} close={() => Q(-1)} />}{" "}
    </section>
  );
}
function Landing({ stats }) {
  effect(() => {
    if (reduced) return;
    let lenis = new Lenis({ autoRaf: true, lerp: 0.14 });
    let ctx = gsap.context(() => {
      gsap.to(".visual", {
        yPercent: 12,
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.from(".split video", {
        scale: 0.9,
        opacity: 0.5,
        scrollTrigger: {
          trigger: ".split",
          start: "top 98%",
          end: "center 65%",
          scrub: 0.5,
        },
      });
      gsap.utils.toArray(".step").forEach((el) =>
        gsap.from(el, {
          opacity: 0,
          y: 35,
          scrollTrigger: { trigger: el, start: "top 94%" },
        }),
      );
    });
    return () => {
      ctx.revert();
      lenis.destroy();
    };
  }, []);
  return (
    <>
      <Hero />
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((copy) => (
            <span key={copy}>
              BIT PLANES ✦ COLOR MODELS ✦ HISTOGRAMS ✦ MORPHOLOGY ✦ FILTERS ✦
              EDGE DETECTION ✦ FREQUENCY FILTERING ✦ PYTHON IN YOUR BROWSER ✦&nbsp;
            </span>
          ))}
        </div>
      </div>
      <Library stats={stats} />
      <section id="how" className="band">
        <small>
          <i /> The process
        </small>
        <h2>How it works</h2>
        <div className="steps">
          {[Gamepad2, ScanLine, Trophy].map((Icon, i) => (
            <div key={i} className="step">
              <span className="step-num" aria-hidden="true">0{i + 1}</span>
              <Icon />
              <h3>
                {["Pick a game", "Work with pixels", "Beat the target"][i]}
              </h3>
              <p>
                {
                  [
                    "Explore a concept at your own pace across three difficulty levels.",
                    "Upload a photo or use the sample. Adjust each parameter and compare the result.",
                    "Recreate the target, earn XP and keep your best score on each mission.",
                  ][i]
                }
              </p>
            </div>
          ))}
        </div>
      </section>
      <section id="about" className="split band">
        <video
          controls
          muted
          loop
          playsInline
          src="/demo.mp4"
          preload="none"
          poster="/hero.webp"
        />
        <div>
          <small>
            <i /> Why VYXA PLAY
          </small>
          <h2>See the math in motion.</h2>
          <p>
            Learn to read a histogram, repair noisy photos and trace boundaries.
            Work directly with real pixel values, then export your results. Your
            photos stay on your device.
          </p>
          <div className="chips">
            <span>Real pixel values</span>
            <span>Upload your photo</span>
            <span>Export your result</span>
            <span>Photos stay on your device</span>
          </div>
          <Start>Start Your Experience</Start>
        </div>
      </section>
    </>
  );
}
async function api(action, data = {}) {
  let r;
  try {
    r = await fetch("/api", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...data }),
    });
  } catch {
    throw Error("Account service unavailable. Check your connection and try again.");
  }
  if (!r.headers.get("content-type")?.includes("json"))
    throw Error("Account service unavailable. Try again.");
  let d = await r.json().catch(() => null);
  if (!d) throw Error("Account service unavailable. Try again.");
  if (d.error) throw Error(d.error);
  if (!r.ok) throw Error("Account service unavailable. Try again.");
  return d;
}
function Account({ page, user, setUser, save }) {
  let [error, E] = state(""),
    [busy, B] = state(false),
    [code, C] = state("");
  async function submit(e) {
    e.preventDefault();
    B(true);
    E("");
    let data = Object.fromEntries(new FormData(e.target));
    try {
      if (page === "profile") {
        await save(user.stats, data.name);
        E("Profile updated.");
      } else {
        let d = await api(page, data);
        setUser(d.user);
        if (d.recovery) C(d.recovery);
        else location.hash = "dashboard";
      }
    } catch (err) {
      E(err.message);
    } finally {
      B(false);
    }
  }
  return (
    <main className="auth">
      <form className="panel" onSubmit={submit}>
        <small>VYXA PLAY</small>
        {code ? (
          <>
            <h2>Save your recovery key</h2>
            <p>
              This is the only way to reset your password. Store it privately.
            </p>
            <code>{code}</code>
            <br />
            <br />
            <Start />
          </>
        ) : (
          <>
            <h2>
              {
                {
                  profile: "Your profile",
                  login: "Welcome back",
                  signup: "Create account",
                  reset: "Reset password",
                }[page]
              }
            </h2>
            {["profile", "signup"].includes(page) && (
              <label>
                Display name
                <input
                  required
                  name="name"
                  maxLength={40}
                  defaultValue={user?.name}
                />
              </label>
            )}
            <label>
              Email
              <input
                name="email"
                type="email"
                required
                defaultValue={user?.email}
                disabled={page === "profile"}
              />
            </label>
            {page === "reset" && (
              <label>
                Recovery key
                <input required name="code" />
              </label>
            )}
            {page !== "profile" && (
              <label>
                {page === "reset" ? "New password" : "Password"}
                <input
                  required
                  minLength={8}
                  maxLength={128}
                  placeholder="At least 8 characters"
                  type="password"
                  name="password"
                />
              </label>
            )}
            <button className="primary" disabled={busy}>
              {busy
                ? "Saving…"
                : {
                    profile: "Save changes",
                    signup: "Sign up",
                    login: "Log in",
                    reset: "Reset password",
                  }[page]}
            </button>
            <div className="row">
              {page === "profile" ? (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await api("logout");
                      setUser(null);
                      location.hash = "home";
                    } catch (e) {
                      E(e.message);
                    }
                  }}
                >
                  Log out
                </button>
              ) : page === "login" ? (
                <>
                  <a href="#reset">Forgot password?</a>
                  <a href="#signup">Sign up</a>
                </>
              ) : (
                <a href="#login">Back to login</a>
              )}
            </div>
          </>
        )}
        <p role="status">{error}</p>
      </form>
    </main>
  );
}
function Dashboard({ user, stats }) {
  const scores = stats.scores || {},
    keys = scoreKeys(stats),
    recent = recentGames(stats),
    n = continueGame(stats);
  return (
    <main>
      <small>
        <i /> Player dashboard
      </small>
      <h2>Welcome, {user?.name || "Explorer"}</h2>
      {!user && (
        <p>
          Guest progress stays in this browser.{" "}
          <a href="#signup">Create an account</a> to start a synced profile.
        </p>
      )}
      <section className="continue-banner">
        <div>
          <small><i /> {recent.length ? "Pick up where you left off" : "Start here"}</small>
          <h3>{titles[n]}</h3>
          <p>{topics[n]} · 3 missions · Python in your browser</p>
        </div>
        <a className="primary btn" href={"#game" + n}>
          {recent.length ? "Continue mission" : "Play first mission"} <ArrowRight size={18} />
        </a>
      </section>
      <Progress stats={stats} />
      <h3>Achievements</h3>
      <div className="row">
        {keys.length ? (
          keys.map((k) => (
            <a className="btn" href={"#game" + k.split("-")[0]} key={k}>
              <Trophy size={15} />
              {titles[k.split("-")[0]]} · {levels[k.split("-")[1]]} ·{" "}
              {scores[k]} XP
            </a>
          ))
        ) : (
          <p>Complete a mission to unlock your first badge.</p>
        )}
      </div>
      {recent.length > 0 && (
        <>
          <h3>Recently played</h3>
          <div className="row">
            {recent.slice(0, 3).map((j) => (
              <a key={j} href={"#game" + j}>
                {titles[j]} ↗
              </a>
            ))}
          </div>
        </>
      )}
      <Library stats={stats} all />
    </main>
  );
}
// Progress must never go backwards: merge two progress records keeping the
// best score per mission. This stops a stale save (e.g. "next mission"
// clicked right after winning), a guest-to-account switch, or a failed
// account sync from wiping completed missions back to 0 / 3.
function mergeProgress(current = {}, next = {}) {
  const scores = { ...(current.scores || {}) };
  for (const [mission, score] of Object.entries(next.scores || {}))
    if (Number.isFinite(score))
      scores[mission] = Math.max(scores[mission] || 0, score);
  return {
    ...current,
    ...next,
    scores,
    recent: [...new Set([...(next.recent || []), ...(current.recent || [])])],
    last: next.last || current.last,
  };
}
function App() {
  const route = () => location.hash.slice(1) || "home";
  const [page, R] = state(route()),
    [user, U] = state(undefined),
    [guest, G] = state(() => {
      try {
        const saved = JSON.parse(localStorage.getItem("vx") || "{}");
        return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
      } catch {
        return {};
      }
    }),
    [menu, M] = state(false),
    [err, E] = state("");
  const stats = user?.stats || guest,
    statsRef = ref(stats),
    candidate = /^game\d+$/.test(page) ? +page.slice(4) : -1,
    id = activeGame(candidate) ? candidate : -1;
  effect(() => {
    statsRef.current = stats;
  }, [stats]);
  // Signing in (or restoring a session) merges browser progress into the
  // account instead of replacing it, then syncs the merged record back.
  function adoptUser(nextUser) {
    if (!nextUser) return U(null);
    const merged = mergeProgress(guest, nextUser.stats || {});
    statsRef.current = merged;
    G(merged);
    try {
      localStorage.setItem("vx", JSON.stringify(merged));
    } catch {}
    U({ ...nextUser, stats: merged });
    if (JSON.stringify(merged.scores) !== JSON.stringify(nextUser.stats?.scores || {}))
      api("save", { stats: merged, name: nextUser.name }).catch(() =>
        E("Progress is saved in this browser; account sync will retry later."),
      );
  }
  effect(() => {
    api("me")
      .then((d) => adoptUser(d.user))
      .catch(() => {
        U(null);
        E("Account service unavailable. Playing locally.");
      });
    function nav() {
      R(route());
      M(false);
      scrollTo(0, 0);
    }
    window.addEventListener("hashchange", nav);
    return () => window.removeEventListener("hashchange", nav);
  }, []);
  async function save(next, name = user?.name) {
    // Always merge with the latest progress and mirror it in this browser,
    // so completed missions survive stale saves, logout, and sync failures.
    const merged = mergeProgress(statsRef.current, next);
    statsRef.current = merged;
    G(merged);
    try {
      localStorage.setItem("vx", JSON.stringify(merged));
    } catch {}
    if (!user) return;
    U({ ...user, name, stats: merged });
    try {
      await api("save", { stats: merged, name });
      E("");
    } catch (e) {
      E("Progress saved in this browser. Account sync failed: " + e.message);
      throw e;
    }
  }
  effect(() => {
    if (user === undefined) return;
    if (id >= 0)
      save({
        ...stats,
        last: [id, stats.last?.[0] === id ? stats.last[1] : 0],
        recent: [id, ...(stats.recent || []).filter((n) => n !== id)],
      }).catch(() => {});
    if (["how", "about"].includes(page))
      requestAnimationFrame(() =>
        document.getElementById(page)?.scrollIntoView(),
      );
  }, [page, user?.email, user === undefined]);
  const links = (
    <>
      {["Home", "Games", "How It Works", "Dashboard"].map((l, i) => {
        let slug = ["home", "games", "how", "dashboard"][i];
        return (
          <a
            className={slug === page ? "selected" : ""}
            key={l}
            href={"#" + slug}
            onClick={() => M(false)}
          >
            {l}
          </a>
        );
      })}
    </>
  );
  return (
    <>
      <header>
        <div className="wrap">
          <Logo />
          <nav className={menu ? "open" : ""}>{links}</nav>
          <div className="row">
            {user ? (
              <a href="#profile" onClick={() => M(false)}>
                <UserRound /> Profile
              </a>
            ) : (
              <>
                <a href="#login" onClick={() => M(false)}>Log In</a>
                <a href="#signup" className="btn signup" onClick={() => M(false)}>
                  Sign Up <ArrowUpRight size={17} />
                </a>
              </>
            )}
            <button
              className="burger"
              aria-label={menu ? "Close menu" : "Open menu"}
              aria-expanded={menu}
              onClick={() => M(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {err && <p className="wrap app-alert" role="alert">{err}</p>}
      <motion.div
        key={page}
        className="wrap body"
        initial={{ opacity: reduced ? 1 : 0.45 }}
        animate={{ opacity: 1 }}
      >
        {user === undefined ? (
          <Loading text="Loading player profile" />
        ) : id >= 0 ? (
          id === 12 ? <SecretSignal stats={stats} save={save} /> : <Game id={id} stats={stats} save={save} />
        ) : page === "dashboard" ? (
          <Dashboard user={user} stats={stats} />
        ) : page === "games" || candidate >= 0 ? (
          <main>
            <Library all stats={stats} />
          </main>
        ) : ["signup", "login", "profile", "reset"].includes(page) ? (
          <Account
            page={page === "profile" && !user ? "login" : page}
            user={user}
            setUser={adoptUser}
            save={save}
          />
        ) : (
          <Landing stats={stats} />
        )}
      </motion.div>
      <footer className="wrap">
        <Logo />
        <p>Learn It. Play It. Transform It. · 7 games · 21 missions · Python in your browser</p>
        <a href="#games">Games</a>
        <a href="#about">About</a>
        <a
          href={
            "https://www.linkedin.com/sharing/share-offsite/?url=" +
            encodeURIComponent(location.origin)
          }
          target="_blank"
          rel="noopener"
        >
          Share on LinkedIn ↗
        </a>
        <a
          href={
            "https://twitter.com/intent/tweet?url=" +
            encodeURIComponent(location.origin)
          }
          target="_blank"
          rel="noopener"
        >
          Share on X ↗
        </a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
