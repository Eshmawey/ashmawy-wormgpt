globalThis.__AW_CONVS__ = globalThis.__AW_CONVS__ || [];

export async function onRequestPost({ request, params, env }) {
  try {
    const list = globalThis.__AW_CONVS__;
    const conv = list.find(x => x.id === params.id);
    if (!conv) {
      return Response.json({ success: false, error: "المحادثة غير موجودة" }, { status: 404 });
    }

    const contentType = request.headers.get("content-type") || "";
    let content = "";
    let mode = "chat";
    const attachments = [];
    const fileTexts = [];

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      content = String(form.get("content") || "").trim();
      mode = String(form.get("mode") || "chat");
      for (const file of form.getAll("files")) {
        if (file && typeof file === "object" && file.name) {
          attachments.push({ name: file.name, size: file.size, mimetype: file.type });
          if (file.type.startsWith("text/") || /\.(txt|md|js|py|json|html|css|csv)$/i.test(file.name)) {
            const txt = await file.text().catch(() => "");
            if (txt) fileTexts.push(`--- ملف مرفق: ${file.name} ---\n${txt.slice(0, 12000)}`);
          }
        }
      }
    } else {
      const body = await request.json().catch(() => ({}));
      content = String(body.content || "").trim();
      mode = String(body.mode || "chat");
    }

    if (!content && attachments.length === 0) {
      return Response.json({ success: false, error: "اكتب رسالة أو أرفق ملفاً" }, { status: 400 });
    }

    const now = new Date().toISOString();
    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      attachments,
      createdAt: now
    };

    conv.messages.push(userMessage);
    if (conv.messages.length === 1 && content) {
      conv.title = content.slice(0, 45);
    }

    if (!env.AI_API_URL || !env.AI_API_KEY) {
      return Response.json({
        success: false,
        error: "يرجى إضافة AI_API_URL و AI_API_KEY في إعدادات Cloudflare Pages"
      }, { status: 500 });
    }

    const systemPrompt = mode === "code"
      ? "أنت مساعد برمجي خبير في منصة Ashmawy&WormGPT. قدّم أكواداً نظيفة ومباشرة مع شرح موجز وواضح."
      : "أنت مساعد ذكي متقدم في منصة Ashmawy&WormGPT. أجب بدقة ووضوح وبأسلوب احترافي.";

    const apiMessages = [
      { role: "system", content: systemPrompt },
      ...conv.messages.slice(-12).map(m => ({ role: m.role, content: m.content }))
    ];

    if (fileTexts.length > 0) {
      apiMessages[apiMessages.length - 1].content += "\n\n" + fileTexts.join("\n\n");
    }

    const aiRes = await fetch(env.AI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${env.AI_API_KEY}`
      },
      body: JSON.stringify({
        model: env.AI_MODEL || "gpt-4o-mini",
        messages: apiMessages
      })
    });

    const aiData = await aiRes.json().catch(() => ({}));
    if (!aiRes.ok) {
      const errMsg = aiData?.error?.message || `خطأ من مزود الذكاء الاصطناعي (${aiRes.status})`;
      return Response.json({ success: false, error: errMsg }, { status: 502 });
    }

    const aiReply = aiData?.choices?.[0]?.message?.content || "لم يتم استلام رد من النموذج.";

    const assistantMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: aiReply,
      createdAt: new Date().toISOString()
    };

    conv.messages.push(assistantMessage);
    conv.updatedAt = new Date().toISOString();

    return Response.json({
      success: true,
      userMessage,
      assistantMessage
    });
  } catch (err) {
    return Response.json({
      success: false,
      error: err.message || "خطأ داخلي في الخادم"
    }, { status: 500 });
  }
}
