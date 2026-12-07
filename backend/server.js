require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const db = require("./database/db");
const { askAI, getProviderInfo } = require("./services/ai");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "25mb" }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5
  }
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "ok",
    provider: getProviderInfo()
  });
});

app.get("/api/settings", (req, res) => {
  res.json({
    success: true,
    settings: db.getSettings(),
    provider: getProviderInfo()
  });
});

app.put("/api/settings", (req, res) => {
  const updated = db.updateSettings(req.body || {});
  res.json({
    success: true,
    settings: updated
  });
});

app.get("/api/conversations", (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  let list = db.getConversations();
  if (q) {
    list = list.filter(c => {
      const titleMatch = (c.title || "").toLowerCase().includes(q);
      const msgMatch = (c.messages || []).some(m =>
        (m.content || "").toLowerCase().includes(q)
      );
      return titleMatch || msgMatch;
    });
  }
  res.json({
    success: true,
    conversations: list
  });
});

app.post("/api/conversations", (req, res) => {
  const title = req.body?.title || "محادثة جديدة";
  const conversation = db.createConversation(title);
  res.json({
    success: true,
    conversation
  });
});

app.get("/api/conversations/:id", (req, res) => {
  const conversation = db.getConversation(req.params.id);
  if (!conversation) {
    return res.status(404).json({
      success: false,
      error: "المحادثة غير موجودة"
    });
  }
  res.json({
    success: true,
    conversation
  });
});

app.patch("/api/conversations/:id", (req, res) => {
  const updated = db.updateConversation(req.params.id, req.body || {});
  if (!updated) {
    return res.status(404).json({
      success: false,
      error: "المحادثة غير موجودة"
    });
  }
  res.json({
    success: true,
    conversation: updated
  });
});

app.delete("/api/conversations/:id", (req, res) => {
  const deleted = db.deleteConversation(req.params.id);
  if (!deleted) {
    return res.status(404).json({
      success: false,
      error: "المحادثة غير موجودة"
    });
  }
  res.json({ success: true });
});

app.post("/api/conversations/:id/messages", upload.array("files", 5), async (req, res) => {
  try {
    const conversationId = req.params.id;
    const conversation = db.getConversation(conversationId);
    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: "المحادثة غير موجودة"
      });
    }

    const content = String(req.body?.content || "").trim();
    const mode = String(req.body?.mode || "chat");
    const uploadedFiles = req.files || [];

    if (!content && uploadedFiles.length === 0) {
      return res.status(400).json({
        success: false,
        error: "اكتب رسالة أو أرفق ملفاً"
      });
    }

    const attachmentMeta = uploadedFiles.map(f => ({
      name: f.originalname,
      size: f.size,
      mimetype: f.mimetype
    }));

    const userMessage = db.addMessage(
      conversationId,
      "user",
      content,
      attachmentMeta
    );

    const aiReply = await askAI({
      history: conversation.messages,
      prompt: content,
      files: uploadedFiles,
      mode
    });

    const assistantMessage = db.addMessage(
      conversationId,
      "assistant",
      aiReply
    );

    res.json({
      success: true,
      userMessage,
      assistantMessage
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message || "حدث خطأ أثناء معالجة الطلب"
    });
  }
});

const frontendDist = path.join(__dirname, "..", "frontend", "dist");
app.use(express.static(frontendDist));

app.get("*", (req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ success: false, error: "المسار غير موجود" });
  }
  const indexFile = path.join(frontendDist, "index.html");
  if (require("fs").existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }
  res.json({ success: true, service: "Ashmawy&WormGPT Backend Running" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
