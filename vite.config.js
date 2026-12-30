import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { api } from "./api.js";
export default {
  build: { outDir: "out" },
  plugins: [
    {
      name: "local",
      configureServer(server) {
        const db = new DatabaseSync(":memory:");
        db.exec(readFileSync("drizzle/0000_players.sql", "utf8"));
        server.middlewares.use("/api", async (req, res) => {
          let body = "";
          for await (let c of req) {
            body += c;
            if (body.length > 65536) {
              res.writeHead(413, { "Content-Type": "application/json" });
              return res.end(JSON.stringify({ error: "Request too large." }));
            }
          }
          let response;
          try {
            response = await api(
              new Request("https://localhost/api", {
                method: req.method || "POST",
                headers: {
                  "content-type": req.headers["content-type"] || "",
                  cookie: req.headers.cookie || "",
                },
                body: req.method === "GET" || req.method === "HEAD" ? undefined : body,
              }),
              {
                DB: {
                  prepare(sql) {
                    return {
                      bind(...p) {
                        const st = db.prepare(sql);
                        return {
                          first: () => st.get(...p),
                          run: () => st.run(...p),
                        };
                      },
                    };
                  },
                },
              },
            );
          } catch (err) {
            console.error("Local /api failed:", err);
            res.writeHead(500, { "Content-Type": "application/json" });
            return res.end(
              JSON.stringify({ error: "Account service unavailable. Try again." }),
            );
          }
          res.writeHead(response.status, Object.fromEntries(response.headers));
          res.end(await response.text());
        });
      },
    },
  ],
};
