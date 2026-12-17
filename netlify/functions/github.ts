export const config = {
  path: "/api/github/*",
};

export default async (req: Request) => {
  const url = new URL(req.url);
  // Strip either /api/github or /.netlify/functions/github prefix
  const targetPath = url.pathname
    .replace(/^\/api\/github\/?/, "")
    .replace(/^\/\.netlify\/functions\/github\/?/, "");
  const targetUrl = `https://api.github.com/${targetPath}${url.search}`;

  const token = process.env.GITHUB_TOKEN || "";
  const clientAuth = req.headers.get("authorization");
  const authHeader = clientAuth || (token ? `Bearer ${token}` : "");

  const headers: Record<string, string> = {
    "User-Agent": "gitcon-proxy",
    Accept: req.headers.get("accept") || "application/vnd.github+json",
  };
  if (authHeader) {
    headers.Authorization = authHeader;
  }
  if (req.method !== "GET" && req.method !== "HEAD") {
    headers["Content-Type"] = "application/json";
  }

  try {
    const body =
      req.method !== "GET" && req.method !== "HEAD" ? await req.text() : undefined;

    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
    });

    const responseHeaders = new Headers();
    responseHeaders.set(
      "Content-Type",
      upstream.headers.get("content-type") || "application/json"
    );
    const linkHeader = upstream.headers.get("link");
    if (linkHeader) {
      responseHeaders.set("Link", linkHeader);
    }

    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (err) {
    console.error("GitHub proxy error:", err);
    return new Response(JSON.stringify({ message: "Failed to reach GitHub API" }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }
};
