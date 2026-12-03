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

    const placeId = String(body.placeId || "").trim();
    const jobId = String(body.jobId || "").trim();

    if (!/^\d+$/.test(placeId)) return new Response("Invalid placeId", { status: 400 });
    if (jobId && !/^[0-9a-fA-F-]{36}$/.test(jobId)) return new Response("Invalid jobId", { status: 400 });

    await store.setJSON("target", { placeId, jobId });
    return Response.json({ ok: true });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config = { path: "/api/target" };
