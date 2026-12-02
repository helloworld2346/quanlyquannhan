// vite.config.ts
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs/promises";
import path from "node:path";

const unitsFile = (): Plugin => ({
  name: "units-file-api",
  configureServer(server) {
    const filePath = path.resolve(__dirname, "src/data/units.json");

    server.middlewares.use("/api/units", async (req, res) => {
      res.setHeader("Content-Type", "application/json");
      try {
        if (req.method === "GET") {
          const content = await fs
            .readFile(filePath, "utf-8")
            .catch(() => "[]");
          res.end(content);
        } else if (req.method === "POST") {
          let body = "";
          req.on("data", (c) => (body += c));
          req.on("end", async () => {
            await fs.writeFile(filePath, body, "utf-8");
            res.end(JSON.stringify({ success: true }));
          });
        } else {
          res.statusCode = 405;
          res.end("{}");
        }
      } catch (e) {
        res.statusCode = 500;
        res.end(JSON.stringify({ success: false }));
      }
    });
  },
});

export default defineConfig({
  plugins: [react(), unitsFile()],
});
