import type { Plugin } from "vite";
import { database } from "./database.ts";
export function demo(): Plugin {
  return {
    name: "development-postgres",
    apply: "serve",
    configureServer(server) {
      const ready = database();
      ready.catch((e) => console.error(e.message, e.position));
      server.middlewares.use("/__demo", async (req, res) => {
        res.setHeader("Content-Type", "application/json");
        if (
          req.method !== "POST" ||
          req.headers["content-type"] !== "application/json" ||
          req.headers["sec-fetch-site"] === "cross-site"
        ) {
          res.statusCode = 403;
          res.end("{}");
          return;
        }
        try {
          let raw = "";
          for await (const chunk of req) {
            raw += chunk;
            if (raw.length > 70000) throw Error("Large request");
          }
          const { actor, action, p } = JSON.parse(raw);
          const { call } = await ready;
          res.end(JSON.stringify(await call(actor, action, p)));
        } catch (e) {
          res.statusCode = 400;
          const error = e as { code: string; message: string };
          console.error(error.message);
          res.end(
            JSON.stringify({
              error: error.code === "P0001" ? error.message : "Invalid request",
            }),
          );
        }
      });
      server.httpServer?.on(
        "close",
        () => void ready.then((d) => d.db.close()),
      );
    },
  };
}
