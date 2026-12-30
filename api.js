const hex = (b) =>
  Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join(
    "",
  );
const enc = (s) => new TextEncoder().encode(s);
const digest = async (s) => hex(await crypto.subtle.digest("SHA-256", enc(s)));
async function derive(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return hex(
    await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt: enc(salt), iterations: 100000 },
      key,
      256,
    ),
  );
}
function mergeProgress(saved, incoming) {
  const progress = { ...saved, ...incoming };
  if (saved?.scores || incoming.scores) {
    const scores = new Map(Object.entries(saved?.scores ?? {}));
    for (const [mission, score] of Object.entries(incoming.scores ?? {})) {
      const previous = scores.get(mission);
      scores.set(mission, Number.isFinite(previous) ? Math.max(previous, score) : score);
    }
    progress.scores = Object.fromEntries(scores);
  }
  if (Array.isArray(saved?.recent) || incoming.recent) {
    const previous = Array.isArray(saved?.recent) ? saved.recent : [];
    progress.recent = [...new Set([...(incoming.recent ?? []), ...previous])];
  }
  return progress;
}

export async function api(req, env) {
  const error = (error, status = 400) => Response.json({ error }, { status });
  if (
    req.method !== "POST" ||
    !(req.headers.get("content-type") || "").startsWith("application/json")
  )
    return error("Invalid request");
  let body;
  try {
    body = await req.json();
  } catch {
    return error("Invalid request");
  }
  if (!body || typeof body !== "object" || Array.isArray(body))
    return error("Invalid request");
  const { action, stats } = body;
  // Non-string fields (numbers, objects, …) used to crash .trim() below.
  const text = (value) => (typeof value === "string" ? value : "");
  const email = text(body.email),
    password = text(body.password),
    name = text(body.name),
    code = text(body.code);
  if (!["me", "save", "logout", "signup", "login", "reset"].includes(action))
    return error("Invalid request");
  const query = (sql, ...p) => env.DB.prepare(sql).bind(...p);
  const token =
    req.headers.get("cookie")?.match(/(?:^|; *)vxsession=([^;]+)/)?.[1] || "";
  const sid = await digest(token);
  const findSession = () =>
    query("SELECT * FROM players WHERE sid=? AND expires>?", sid, Date.now()).first();
  let user = await findSession();
  const profile = (u) =>
    u ? { name: u.name, email: u.email, stats: JSON.parse(u.stats) } : null;
  if (action === "me") return Response.json({ user: profile(user) });
  if (action === "save" || action === "logout") {
    if (!user) return error("Session expired. Please log in again.");
    if (action === "save") {
      const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
      if (
        !isRecord(stats) ||
        JSON.stringify(stats).length > 8000 ||
        typeof name !== "string" || !name.trim() || name.length > 40 ||
        (stats.scores != null &&
          (!isRecord(stats.scores) ||
            Object.keys(stats.scores).length > 100 ||
            !Object.values(stats.scores).every(
              (v) => Number.isFinite(v) && v >= 0 && v <= 100000,
            ))) ||
        (stats.recent != null &&
          (!Array.isArray(stats.recent) ||
            stats.recent.length > 50 ||
            !stats.recent.every(Number.isFinite)))
      ) return error("Check your profile details.");

      for (let attempt = 0; user && attempt < 5; attempt++) {
        const data = JSON.stringify(mergeProgress(JSON.parse(user.stats), stats));
        if (data.length > 8000) return error("Check your profile details.");
        // If another save changed the stored progress, reload it and merge again.
        const updated = await query(
          "UPDATE players SET stats=?, name=? WHERE sid=? AND expires>? AND stats IS ? RETURNING 1 AS updated",
          data, name.trim(), sid, Date.now(), user.stats,
        ).first();
        if (updated) return Response.json({ ok: true });
        user = await findSession();
      }
      return user
        ? error("Progress changed in another tab. Please try saving again.", 409)
        : error("Session expired. Please log in again.");
    } else await query("UPDATE players SET sid=NULL WHERE sid=?", sid).run();
    return Response.json({ ok: true });
  }
  let e = email.trim().toLowerCase();
  if (
    !/^\S+@\S+\.\S+$/.test(e) ||
    e.length > 254 ||
    password.length < 8 ||
    password.length > 128
  )
    return error("Enter a valid email and 8–128 character password.");
  user = await query("SELECT * FROM players WHERE email=?", e).first();
  let recovery = null;
  if (action === "signup" || action === "reset") {
    if (action === "signup" && (user || !name.trim() || name.length > 40))
      return error("Check your name or try another email.");
    if (
      action === "reset" &&
      (!user || user.recovery !== (await digest(code.trim())))
    )
      return error("Invalid recovery details.");
    let salt = crypto.randomUUID(),
      pass = await derive(password, salt);
    recovery = crypto.randomUUID();
    let hash = await digest(recovery);
    if (user)
      await query(
        "UPDATE players SET pass=?,salt=?,recovery=?,sid=NULL WHERE email=?",
        pass,
        salt,
        hash,
        e,
      ).run();
    else
      await query(
        "INSERT INTO players(email,name,salt,pass,recovery) VALUES(?,?,?,?,?)",
        e,
        name.trim(),
        salt,
        pass,
        hash,
      ).run();
    user = await query("SELECT * FROM players WHERE email=?", e).first();
  } else if (
    action !== "login" ||
    !user ||
    user.pass !== (await derive(password, user.salt))
  )
    return error("Incorrect email or password.");
  let session = crypto.randomUUID();
  await query(
    "UPDATE players SET sid=?,expires=? WHERE email=?",
    await digest(session),
    Date.now() + 2592000000,
    e,
  ).run();
  return Response.json(
    { user: profile(user), recovery },
    {
      headers: {
        "Set-Cookie":
          "vxsession=" +
          session +
          "; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000; Path=/",
      },
    },
  );
}
