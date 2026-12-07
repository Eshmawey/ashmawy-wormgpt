globalThis.__AW_CONVS__ = globalThis.__AW_CONVS__ || [];

export async function onRequest({ request, params }) {
  const list = globalThis.__AW_CONVS__;
  const conv = list.find(x => x.id === params.id);

  if (!conv) {
    return Response.json({ success: false, error: "المحادثة غير موجودة" }, { status: 404 });
  }

  if (request.method === "GET") {
    return Response.json({ success: true, conversation: conv });
  }

  if (request.method === "PATCH") {
    const body = await request.json().catch(() => ({}));
    if (typeof body.title === "string" && body.title.trim()) {
      conv.title = body.title.trim().slice(0, 60);
    }
    if (typeof body.pinned === "boolean") {
      conv.pinned = body.pinned;
    }
    conv.updatedAt = new Date().toISOString();
    return Response.json({ success: true, conversation: conv });
  }

  if (request.method === "DELETE") {
    const idx = list.findIndex(x => x.id === params.id);
    if (idx !== -1) list.splice(idx, 1);
    return Response.json({ success: true });
  }

  return Response.json({ success: false, error: "Method not allowed" }, { status: 405 });
}
