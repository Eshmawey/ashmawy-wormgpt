globalThis.__AW_CONVS__ = globalThis.__AW_CONVS__ || [];

export async function onRequest({ request }) {
  const list = globalThis.__AW_CONVS__;
  const url = new URL(request.url);

  if (request.method === "GET") {
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    let filtered = [...list].sort((a, b) => {
      const p = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
      if (p !== 0) return p;
      return (Date.parse(b.updatedAt || 0) || 0) - (Date.parse(a.updatedAt || 0) || 0);
    });
    if (q) {
      filtered = filtered.filter(c =>
        (c.title || "").toLowerCase().includes(q) ||
        (c.messages || []).some(m => (m.content || "").toLowerCase().includes(q))
      );
    }
    return Response.json({ success: true, conversations: filtered });
  }

  if (request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const now = new Date().toISOString();
    const conv = {
      id: crypto.randomUUID(),
      title: body.title || "محادثة جديدة",
      pinned: false,
      createdAt: now,
      updatedAt: now,
      messages: []
    };
    list.unshift(conv);
    return Response.json({ success: true, conversation: conv });
  }

  return Response.json({ success: false, error: "Method not allowed" }, { status: 405 });
}
