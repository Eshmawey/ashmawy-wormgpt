export async function onRequestGet({ env }) {
  const configured = Boolean(env.AI_API_URL && env.AI_API_KEY);
  return Response.json({
    success: true,
    status: "ok",
    provider: {
      configured,
      model: env.AI_MODEL || "not-set"
    }
  });
}
