const fs = require("fs");
const path = require("path");
const { v4: uuid } = require("uuid");

const DATA_DIR = path.join(__dirname, "..", "data");
const DB_FILE = path.join(DATA_DIR, "database.json");

const defaults = {
  conversations: [],
  settings: {
    language: "ar",
    theme: "dark"
  }
};

function ensure() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaults, null, 2), "utf8");
  }
}

function read() {
  ensure();
  try {
    const data = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
    data.conversations ||= [];
    data.settings ||= { ...defaults.settings };
    return data;
  } catch {
    return JSON.parse(JSON.stringify(defaults));
  }
}

function write(data) {
  ensure();
  const temp = DB_FILE + ".tmp";
  fs.writeFileSync(temp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(temp, DB_FILE);
}

function sortConversations(list) {
  return [...list].sort((a, b) => {
    const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
    if (pinDiff !== 0) return pinDiff;
    const timeA = Date.parse(a.updatedAt || a.createdAt || 0) || 0;
    const timeB = Date.parse(b.updatedAt || b.createdAt || 0) || 0;
    return timeB - timeA;
  });
}

function getConversations() {
  return sortConversations(read().conversations);
}

function getConversation(id) {
  return read().conversations.find(x => x.id === id) || null;
}

function createConversation(title = "محادثة جديدة") {
  const data = read();
  const now = new Date().toISOString();
  const conversation = {
    id: uuid(),
    title,
    pinned: false,
    createdAt: now,
    updatedAt: now,
    messages: []
  };
  data.conversations.unshift(conversation);
  write(data);
  return conversation;
}

function updateConversation(id, updates = {}) {
  const data = read();
  const conv = data.conversations.find(x => x.id === id);
  if (!conv) return null;
  if (typeof updates.title === "string" && updates.title.trim()) {
    conv.title = updates.title.trim().slice(0, 60);
  }
  if (typeof updates.pinned === "boolean") {
    conv.pinned = updates.pinned;
  }
  conv.updatedAt = new Date().toISOString();
  write(data);
  return conv;
}

function addMessage(id, role, content, attachments = []) {
  const data = read();
  const conversation = data.conversations.find(x => x.id === id);
  if (!conversation) return null;

  const message = {
    id: uuid(),
    role,
    content,
    attachments,
    createdAt: new Date().toISOString()
  };

  conversation.messages.push(message);
  conversation.updatedAt = new Date().toISOString();

  if (
    role === "user" &&
    conversation.messages.length === 1 &&
    content.trim() &&
    (conversation.title === "محادثة جديدة" || conversation.title === "New chat" || !conversation.title)
  ) {
    conversation.title = content.trim().slice(0, 45);
  }

  write(data);
  return message;
}

function deleteConversation(id) {
  const data = read();
  const oldLength = data.conversations.length;
  data.conversations = data.conversations.filter(x => x.id !== id);
  write(data);
  return oldLength !== data.conversations.length;
}

function getSettings() {
  return read().settings;
}

function updateSettings(settings) {
  const data = read();
  data.settings = {
    ...data.settings,
    ...settings
  };
  write(data);
  return data.settings;
}

module.exports = {
  getConversations,
  getConversation,
  createConversation,
  updateConversation,
  addMessage,
  deleteConversation,
  getSettings,
  updateSettings
};
