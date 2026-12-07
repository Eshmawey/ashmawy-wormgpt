let settings = { language: "ar", theme: "dark" };

export async function onRequest({ request, env }) {
  if (request.method === "PUT") {
    const body = await request.json().catch(() => ({}));
    settings = { ...settings, ...body };
  }
  return Response.json({
    success: true,
    settings,
    provider: {
      configured: Boolean(env.AI_API_URL && env.AI_API_KEY),
      model: env.AI_MODEL || "not-set"
    }
  });
}
