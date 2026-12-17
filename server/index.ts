import "dotenv/config";
import express, { type Request, type Response } from "express";
import cors from "cors";

const app = express();
const PORT = Number(process.env.PORT || 3001);
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.all("/api/github/*", async (req: Request, res: Response) => {
  const targetPath = (req.params[0] as string) || "";
  const queryIndex = req.originalUrl.indexOf("?");
  const queryString = queryIndex !== -1 ? req.originalUrl.slice(queryIndex) : "";
  const targetUrl = `https://api.github.com/${targetPath}${queryString}`;

  const clientAuth = req.headers.authorization;
  const authHeader = clientAuth || (GITHUB_TOKEN ? `Bearer ${GITHUB_TOKEN}` : "");

  const headers: Record<string, string> = {
    "User-Agent": "gitcon-proxy",
    Accept: req.headers.accept || "application/vnd.github+json",
  };
  if (authHeader) {
    headers.Authorization = authHeader;
  }
  if (req.method !== "GET" && req.method !== "HEAD") {
    headers["Content-Type"] = "application/json";
  }

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body:
        req.method !== "GET" && req.method !== "HEAD"
          ? JSON.stringify(req.body)
          : undefined,
    });

    const contentType = upstream.headers.get("content-type") || "application/json";
    const text = await upstream.text();

    const linkHeader = upstream.headers.get("link");
    if (linkHeader) {
      res.setHeader("Link", linkHeader);
      res.setHeader("Access-Control-Expose-Headers", "Link");
    }

    res.status(upstream.status).setHeader("Content-Type", contentType).send(text);
  } catch (err) {
    console.error("GitHub proxy error:", err);
    res.status(502).json({ message: "Failed to reach GitHub API" });
  }
});

app.listen(PORT, () => {
  console.log(`GitHub proxy server listening on http://localhost:${PORT}`);
});
