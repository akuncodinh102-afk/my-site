import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore("roblox");

  if (req.method === "GET") {
    const data = await store.get("target", { type: "json" });
    return Response.json(data || {}, { headers: { "Cache-Control": "no-store" } });
  }

  if (req.method === "POST") {
    let body;
    try { body = await req.json(); } catch { return new Response("Bad JSON", { status: 400 }); }

    if (body.password !== Netlify.env.get("ADMIN_PASSWORD")) {
      return new Response("Unauthorized", { status: 401 });
    }

    // login check only, saves nothing
    if (body.check) return Response.json({ ok: true });

    const link = String(body.link || "").trim();

    if (!link) return new Response("Invalid link", { status: 400 });

    await store.setJSON("target", { link });
    return Response.json({ ok: true });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config = { path: "/api/target" };
