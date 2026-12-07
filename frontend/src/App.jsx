import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  Menu,
  Plus,
  MessageSquare,
  Send,
  Paperclip,
  FileText,
  Trash2,
  Settings,
  X,
  Bot,
  Sparkles,
  Sun,
  Moon,
  Globe,
  Copy,
  Check,
  PanelLeftClose,
  AlertCircle,
  LoaderCircle,
  Volume2,
  Mic,
  Clock,
  Search,
  Pin,
  Edit3,
  Download,
  Code,
  Languages,
  FileSpreadsheet,
  Smartphone,
  RotateCcw,
  UserCheck,
  Bookmark,
  BookmarkCheck,
  Terminal,
  Upload,
  ShieldCheck,
  IdCard
} from "lucide-react";

const API = "/api";
const PROFILE_STORAGE_KEY = "ashmawy_wormgpt_profile_v1";
const SAVED_REPLIES_KEY = "ashmawy_wormgpt_saved_v1";
const ACTIVE_CHAT_STORAGE_KEY = "ashmawy_wormgpt_active_chat_v1";

const DEFAULT_AVATARS = [
  { id: "av1", label: "Shadow Crown", src: "/logo.svg" },
  {
    id: "av2",
    label: "Violet Core",
    src: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' rx='28' fill='%231c0e36'/%3E%3Ccircle cx='60' cy='46' r='20' fill='%23b56bff'/%3E%3Cpath d='M26 98c4-18 18-28 34-28s30 10 34 28' fill='%238b5cf6'/%3E%3C/svg%3E"
  },
  {
    id: "av3",
    label: "Rose Neon",
    src: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' rx='28' fill='%23290d28'/%3E%3Ccircle cx='60' cy='46' r='20' fill='%23f472b6'/%3E%3Cpath d='M26 98c4-18 18-28 34-28s30 10 34 28' fill='%23db2777'/%3E%3C/svg%3E"
  },
  {
    id: "av4",
    label: "Cyber Indigo",
    src: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' rx='28' fill='%23101838'/%3E%3Ccircle cx='60' cy='46' r='20' fill='%23818cf8'/%3E%3Cpath d='M26 98c4-18 18-28 34-28s30 10 34 28' fill='%236366f1'/%3E%3C/svg%3E"
  }
];

const PROMPT_TEMPLATES = [
  {
    id: "debug",
    arTitle: "اكتشاف وإصلاح خطأ كودي",
    enTitle: "Debug & Fix Code Error",
    arPrompt: "لدّي خطأ في الكود التالي. حدد السبب بدقة وقدم الكود الصحيح كاملاً مع شرح مختصر:\n\n```code\n\n```",
    enPrompt: "I have an error in the code below. Pinpoint the exact cause and give the complete fixed code:\n\n```code\n\n```"
  },
  {
    id: "optimize",
    arTitle: "تحسين الأداء وتنظيف الكود",
    enTitle: "Optimize & Clean Code",
    arPrompt: "راجع الكود التالي وحسّن سرعته وقراءته وبنيته بدون الإخلال بوظيفته:\n\n```code\n\n```",
    enPrompt: "Review and optimize this code for speed, readability, and clean structure:\n\n```code\n\n```"
  },
  {
    id: "plan",
    arTitle: "خطة تنفيذ عملية خطوة بخطوة",
    enTitle: "Step-by-Step Execution Plan",
    arPrompt: "ضع لي خطة تنفيذ عملية ومباشرة للمهمة التالية مع الأولويات والخطوات الواضحة: ",
    enPrompt: "Create a practical, step-by-step execution plan with clear priorities for: "
  },
  {
    id: "compare",
    arTitle: "مقارنة تقنية وعملية",
    enTitle: "Practical Technical Comparison",
    arPrompt: "قارن بين الخيارين التاليين من حيث الأداء، السهولة، والعيوب، واختر الأنسب لحالتي: ",
    enPrompt: "Compare these two options in performance, ease of use, and trade-offs: "
  }
];

const MODES = [
  { id: "chat", ar: "محادثة عامة", en: "General Chat", icon: MessageSquare },
  { id: "coder", ar: "وضع المبرمج", en: "Coder Mode", icon: Code },
  { id: "translator", ar: "وضع الترجمة", en: "Translator", icon: Languages },
  { id: "summarizer", ar: "وضع التلخيص", en: "Summarizer", icon: FileSpreadsheet }
];

function generateAccountId() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `AW-${num}`;
}

function createDefaultProfile() {
  return {
    name: "",
    gender: "male",
    accountId: generateAccountId(),
    avatar: "/logo.svg",
    completedOnboarding: false
  };
}

const translations = {
  ar: {
    newChat: "محادثة جديدة",
    welcome: "Ashmawy&WormGPT",
    subtitle: "مساحة عمل ذكية وعملية • حفظ تلقائي وأدوات جاهزة",
    placeholder: "اكتب رسالتك هنا أو استخدم المايكروفون...",
    send: "إرسال",
    chats: "المحادثات",
    savedTab: "المحفوظات",
    templatesTab: "قوالب",
    settings: "الإعدادات",
    profileBtn: "ملف الحساب",
    thinking: "جاري توليد الرد...",
    error: "حدث خطأ أثناء الاتصال",
    language: "اللغة",
    theme: "المظهر",
    dark: "داكن",
    light: "فاتح",
    provider: "حالة مزود الذكاء الاصطناعي",
    ready: "متصل ومربوط",
    offline: "غير مربوط",
    upload: "إرفاق ملف",
    delete: "حذف",
    rename: "تسمية",
    pin: "تثبيت",
    exportMd: "تصدير MD",
    installApp: "تثبيت التطبيق",
    searchChats: "ابحث في المحادثات...",
    noHistory: "لا توجد محادثات محفوظة بعد",
    noSaved: "لا توجد ردود محفوظة بعد",
    fileLimit: "الحد الأقصى 5 ملفات • حتى 10 MB لكل ملف",
    close: "إغلاق",
    listen: "استماع للرد",
    voice: "إملاء صوتي",
    regenerate: "إعادة الرد",
    saveReply: "حفظ الرد",
    savedReply: "محفوظ",
    onboardingTitle: "إعداد حسابك قبل البدء",
    onboardingDesc: "اختر النوع، صورة البروفايل، وآي دي الحساب الخاص بك",
    genderLabel: "النوع",
    male: "ذكر",
    female: "أنثى",
    accountIdLabel: "آي دي الحساب (ID)",
    avatarLabel: "صورة البروفايل",
    uploadAvatar: "رفع صورة من الجهاز",
    saveProfile: "حفظ والبدء"
  },
  en: {
    newChat: "New chat",
    welcome: "Ashmawy&WormGPT",
    subtitle: "Fast & practical AI workspace • Auto-saved history & tools",
    placeholder: "Type a message or use microphone...",
    send: "Send",
    chats: "Chats",
    savedTab: "Saved",
    templatesTab: "Templates",
    settings: "Settings",
    profileBtn: "Account ID",
    thinking: "Generating response...",
    error: "Connection error",
    language: "Language",
    theme: "Appearance",
    dark: "Dark",
    light: "Light",
    provider: "AI provider status",
    ready: "Connected",
    offline: "Not connected",
    upload: "Attach file",
    delete: "Delete",
    rename: "Rename",
    pin: "Pin",
    exportMd: "Export MD",
    installApp: "Install App",
    searchChats: "Search chats...",
    noHistory: "No saved conversations yet",
    noSaved: "No saved replies yet",
    fileLimit: "Max 5 files • up to 10 MB each",
    close: "Close",
    listen: "Listen to reply",
    voice: "Voice input",
    regenerate: "Regenerate",
    saveReply: "Save reply",
    savedReply: "Saved",
    onboardingTitle: "Set up your account",
    onboardingDesc: "Choose your gender, profile picture, and account ID",
    genderLabel: "Gender",
    male: "Male",
    female: "Female",
    accountIdLabel: "Account ID",
    avatarLabel: "Profile Avatar",
    uploadAvatar: "Upload image",
    saveProfile: "Save & Continue"
  }
};

async function api(path, options = {}) {
  const response = await fetch(API + path, options);

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("استجابة الخادم غير صالحة");
  }

  if (!response.ok || data.success === false) {
    throw new Error(data.error || "حدث خطأ");
  }

  return data;
}

function App() {
  const [profile, setProfile] = useState(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...createDefaultProfile(),
          ...parsed,
          accountId: parsed.accountId || generateAccountId()
        };
      }
    } catch {}
    return createDefaultProfile();
  });

  const [profileModalOpen, setProfileModalOpen] = useState(() => !profile.completedOnboarding);
  const [draftGender, setDraftGender] = useState(profile.gender || "male");
  const [draftAccountId, setDraftAccountId] = useState(profile.accountId || generateAccountId());
  const [draftAvatar, setDraftAvatar] = useState(profile.avatar || "/logo.svg");

  const [savedReplies, setSavedReplies] = useState(() => {
    try {
      const raw = localStorage.getItem(SAVED_REPLIES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [sidebarTab, setSidebarTab] = useState("chats");
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(() => {
    try {
      return localStorage.getItem(ACTIVE_CHAT_STORAGE_KEY) || null;
    } catch {
      return null;
    }
  });
  const [messages, setMessages] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [mode, setMode] = useState("chat");
  const [input, setInput] = useState("");
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const [language, setLanguage] = useState("ar");
  const [theme, setTheme] = useState("dark");
  const [provider, setProvider] = useState(null);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);
  const [listening, setListening] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);

  const fileInput = useRef(null);
  const avatarFileInput = useRef(null);
  const messageEnd = useRef(null);
  const recognitionRef = useRef(null);

  const t = translations[language] || translations.ar;
  const isArabic = language === "ar";

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
    document.body.dataset.theme = theme;
  }, [language, theme, isArabic]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {}
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_REPLIES_KEY, JSON.stringify(savedReplies));
    } catch {}
  }, [savedReplies]);

  useEffect(() => {
    try {
      if (activeId) {
        localStorage.setItem(ACTIVE_CHAT_STORAGE_KEY, activeId);
      } else {
        localStorage.removeItem(ACTIVE_CHAT_STORAGE_KEY);
      }
    } catch {}
  }, [activeId]);

  useEffect(() => {
    loadInitialData();

    const onBeforeInstall = e => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  useEffect(() => {
    messageEnd.current?.scrollIntoView({
      behavior: "smooth",
      block: "end"
    });
  }, [messages, loading]);

  async function loadInitialData() {
    try {
      const [chatData, settingsData] = await Promise.all([
        api("/conversations"),
        api("/settings")
      ]);

      const list = chatData.conversations || [];
      setConversations(list);

      const saved = settingsData.settings || {};
      setLanguage(saved.language || "ar");
      setTheme(saved.theme || "dark");
      setProvider(settingsData.provider || null);

      const storedChatId = localStorage.getItem(ACTIVE_CHAT_STORAGE_KEY);
      const targetChat =
        list.find(c => c.id === storedChatId) || (list.length > 0 ? list[0] : null);

      if (targetChat) {
        const detail = await api(`/conversations/${targetChat.id}`);
        setActiveId(targetChat.id);
        setMessages(detail.conversation.messages || []);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function refreshConversations(q = searchQuery) {
    const queryStr = q ? `?q=${encodeURIComponent(q)}` : "";
    const data = await api(`/conversations${queryStr}`);
    setConversations(data.conversations || []);
  }

  function openProfileModal() {
    setDraftGender(profile.gender || "male");
    setDraftAccountId(profile.accountId || generateAccountId());
    setDraftAvatar(profile.avatar || "/logo.svg");
    setProfileModalOpen(true);
  }

  function handleAvatarUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError(
        isArabic
          ? "حجم صورة البروفايل يجب أن يكون أقل من 2 ميجابايت"
          : "Avatar must be under 2 MB"
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDraftAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function commitProfile(e) {
    e?.preventDefault();
    const cleanId = (draftAccountId || "").trim() || generateAccountId();
    setProfile({
      ...profile,
      gender: draftGender,
      accountId: cleanId,
      avatar: draftAvatar || "/logo.svg",
      completedOnboarding: true
    });
    setProfileModalOpen(false);
  }

  async function handleInstallPwa() {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;

    if (isStandalone) {
      setError(
        isArabic
          ? "التطبيق مثبت ويعمل بالفعل في نافذة مستقلة"
          : "App is already installed in standalone mode"
      );
      return;
    }

    if (installPrompt) {
      try {
        installPrompt.prompt();
        const choice = await installPrompt.userChoice;
        setInstallPrompt(null);
        if (choice?.outcome === "accepted") {
          setError("");
          return;
        }
      } catch {}
    }

    const isLocalHttp =
      window.location.protocol === "http:" &&
      (window.location.hostname === "127.0.0.1" ||
        window.location.hostname === "localhost" ||
        /^\d+\.\d+\.\d+\.\d+$/.test(window.location.hostname));

    setError(
      isArabic
        ? isLocalHttp
          ? "المتصفح على رابط محلي (HTTP) لا يفتح نافذة التثبيت التلقائية؛ افتح قائمة المتصفح (⋮) واضغط «إضافة إلى الشاشة الرئيسية»."
          : "لتثبيت التطبيق: افتح قائمة المتصفح (⋮) واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»."
        : "To install, open browser menu (⋮) and choose 'Install app' or 'Add to Home screen'."
    );
  }

  function speakMessage(msg) {
    if (!("speechSynthesis" in window) || !msg?.content) return;
    if (speakingId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const cleanText = msg.content.replace(/[#*`_~>-]/g, " ");
    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = isArabic ? "ar-SA" : "en-US";
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utter);
  }

  function toggleVoiceInput() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError(isArabic ? "المتصفح لا يدعم الإملاء الصوتي" : "Speech recognition not supported");
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = isArabic ? "ar-SA" : "en-US";
    rec.interimResults = false;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.onresult = event => {
      const spoken = event.results?.[0]?.[0]?.transcript || "";
      if (spoken) {
        setInput(prev => (prev ? `${prev} ${spoken}` : spoken));
      }
    };
    recognitionRef.current = rec;
    rec.start();
  }

  function toggleSaveReply(msg) {
    if (!msg?.content) return;
    const exists = savedReplies.some(item => item.id === msg.id);
    if (exists) {
      setSavedReplies(prev => prev.filter(item => item.id !== msg.id));
    } else {
      setSavedReplies(prev => [
        {
          id: msg.id,
          title: msg.content.trim().slice(0, 55),
          content: msg.content,
          savedAt: new Date().toISOString()
        },
        ...prev
      ]);
    }
  }

  async function createChat() {
    try {
      const data = await api("/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: t.newChat })
      });
      setConversations(old => [data.conversation, ...old]);
      setActiveId(data.conversation.id);
      setMessages([]);
      setInput("");
      setFiles([]);
      setError("");
      setSidebarTab("chats");
      if (window.innerWidth < 760) setSidebarOpen(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function openChat(id) {
    try {
      const data = await api(`/conversations/${id}`);
      setActiveId(id);
      setMessages(data.conversation.messages || []);
      setError("");
      if (window.innerWidth < 760) setSidebarOpen(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function renameChat(chat) {
    const nextTitle = window.prompt(
      isArabic ? "أدخل اسماً جديداً للمحادثة:" : "Enter a new title:",
      chat.title || ""
    );
    if (!nextTitle || !nextTitle.trim()) return;
    try {
      await api(`/conversations/${chat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: nextTitle.trim() })
      });
      await refreshConversations();
    } catch (err) {
      setError(err.message);
    }
  }

  async function togglePinChat(chat) {
    try {
      await api(`/conversations/${chat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: !chat.pinned })
      });
      await refreshConversations();
    } catch (err) {
      setError(err.message);
    }
  }

  function exportCurrentChat() {
    if (!messages.length) return;
    const md = [
      `# Ashmawy&WormGPT`,
      `Account ID: \`${profile.accountId}\` | Gender: \`${profile.gender}\``,
      "",
      ...messages.map(
        m =>
          `### ${
            m.role === "user"
              ? `${isArabic ? "المستخدم" : "User"} (${profile.accountId})`
              : "Ashmawy&WormGPT"
          }\n\n${m.content || ""}\n`
      )
    ].join("\n---\n\n");
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ashmawy-wormgpt-${profile.accountId}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function deleteChat(id) {
    if (!window.confirm(isArabic ? "هل تريد حذف هذه المحادثة؟" : "Delete this conversation?")) {
      return;
    }
    try {
      await api(`/conversations/${id}`, { method: "DELETE" });
      const remaining = conversations.filter(x => x.id !== id);
      setConversations(remaining);
      if (activeId === id) {
        if (remaining.length > 0) {
          await openChat(remaining[0].id);
        } else {
          setActiveId(null);
          setMessages([]);
        }
      }
    } catch (err) {
      setError(err.message);
    }
  }

  function selectFiles(event) {
    const selected = Array.from(event.target.files || []);
    if (!selected.length) return;

    const next = [...files];
    for (const file of selected) {
      if (next.length >= 5) break;
      if (file.size > 10 * 1024 * 1024) {
        setError(
          isArabic ? `الملف ${file.name} أكبر من 10 ميجابايت` : `${file.name} exceeds 10 MB`
        );
        continue;
      }
      if (!next.some(x => x.name === file.name && x.size === file.size)) {
        next.push(file);
      }
    }

    setFiles(next.slice(0, 5));
    event.target.value = "";
  }

  function removeFile(index) {
    setFiles(old => old.filter((_, i) => i !== index));
  }

  async function dispatchPrompt(promptText, selectedFiles = [], existingConvId = activeId) {
    let conversationId = existingConvId;
    const startedAt = performance.now();

    try {
      setError("");

      if (!conversationId) {
        const created = await api("/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: promptText.slice(0, 45) || t.newChat })
        });
        conversationId = created.conversation.id;
        setActiveId(conversationId);
      }

      setLoading(true);

      const temporaryMessage = {
        id: "temp-" + Date.now(),
        role: "user",
        content: promptText,
        attachments: selectedFiles.map(file => ({ name: file.name, size: file.size }))
      };

      setMessages(old => [...old, temporaryMessage]);

      const form = new FormData();
      form.append("content", promptText);
      form.append("mode", mode);
      form.append("userId", profile.accountId || "");
      form.append("gender", profile.gender || "male");
      selectedFiles.forEach(file => form.append("files", file));

      const result = await api(`/conversations/${conversationId}/messages`, {
        method: "POST",
        body: form
      });

      const elapsedSec = ((performance.now() - startedAt) / 1000).toFixed(1);
      const assistantWithTime = {
        ...result.assistantMessage,
        elapsedSec
      };

      setMessages(old => [
        ...old.filter(x => !String(x.id).startsWith("temp-")),
        result.userMessage,
        assistantWithTime
      ]);

      await refreshConversations();
    } catch (err) {
      setError(err.message || t.error);
      setMessages(old => old.filter(x => !String(x.id).startsWith("temp-")));
    } finally {
      setLoading(false);
    }
  }

  async function sendMessage(event) {
    event?.preventDefault();
    if (loading || (!input.trim() && !files.length)) return;

    const text = input.trim();
    const selectedFiles = [...files];
    setInput("");
    setFiles([]);
    await dispatchPrompt(text, selectedFiles, activeId);
  }

  async function regenerateLastReply() {
    if (loading || !activeId) return;
    const lastUser = [...messages].reverse().find(m => m.role === "user" && m.content);
    if (!lastUser) return;
    await dispatchPrompt(lastUser.content, [], activeId);
  }

  async function saveSetting(key, value) {
    try {
      await api("/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: value })
      });
      if (key === "language") setLanguage(value);
      if (key === "theme") setTheme(value);
    } catch (err) {
      setError(err.message);
    }
  }

  async function copyMessage(message) {
    try {
      await navigator.clipboard.writeText(message.content || "");
      setCopiedId(message.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      setError(isArabic ? "تعذر النسخ" : "Copy failed");
    }
  }

  function handleKeyDown(event) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      sendMessage();
    }
  }

  return (
    <div className={`app-shell ${theme}`} dir={isArabic ? "rtl" : "ltr"}>
      {sidebarOpen && (
        <div className="mobile-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
        {/* 1. الهوية والشعار */}
        <div className="brand-card">
          <img src="/logo.svg" alt="Ashmawy&WormGPT" className="brand-avatar" />
          <div className="brand-text">
            <strong className="ornate-title">Ashmawy&amp;WormGPT</strong>
            <span>ID: {profile.accountId}</span>
          </div>
          <button
            className="icon-button sidebar-close"
            onClick={() => setSidebarOpen(false)}
            title={t.close}
          >
            <PanelLeftClose size={19} />
          </button>
        </div>

        {/* 2. ملف الحساب والآي دي والنوع */}
        <button className="user-profile-strip" type="button" onClick={openProfileModal}>
          <img src={profile.avatar || "/logo.svg"} alt="Profile" className="mini-user-avatar" />
          <div className="mini-user-meta">
            <strong>{profile.accountId}</strong>
            <span>{profile.gender === "female" ? t.female : t.male}</span>
          </div>
          <IdCard size={16} />
        </button>

        {/* 3. إنشاء محادثة جديدة */}
        <button className="new-chat-button" onClick={createChat}>
          <Plus size={19} />
          <span>{t.newChat}</span>
        </button>

        {/* 4. أوضاع التشغيل */}
        <div className="mode-cards">
          {MODES.map(m => {
            const IconComp = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                className={`mode-card-btn ${mode === m.id ? "active" : ""}`}
                onClick={() => setMode(m.id)}
              >
                <IconComp size={15} />
                <span>{isArabic ? m.ar : m.en}</span>
              </button>
            );
          })}
        </div>

        {/* 5. تبويبات المحادثات والقوالب والمحفوظات */}
        <div className="sidebar-tabs">
          <button
            type="button"
            className={`sidebar-tab-btn ${sidebarTab === "chats" ? "active" : ""}`}
            onClick={() => setSidebarTab("chats")}
          >
            {t.chats} ({conversations.length})
          </button>
          <button
            type="button"
            className={`sidebar-tab-btn ${sidebarTab === "templates" ? "active" : ""}`}
            onClick={() => setSidebarTab("templates")}
          >
            {t.templatesTab}
          </button>
          <button
            type="button"
            className={`sidebar-tab-btn ${sidebarTab === "saved" ? "active" : ""}`}
            onClick={() => setSidebarTab("saved")}
          >
            {t.savedTab} ({savedReplies.length})
          </button>
        </div>

        {sidebarTab === "chats" && (
          <>
            <div className="sidebar-search-box">
              <Search size={15} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  refreshConversations(val).catch(() => {});
                }}
                placeholder={t.searchChats}
              />
            </div>

            <div className="conversation-list">
              {conversations.length === 0 && (
                <div className="empty-history">{t.noHistory}</div>
              )}

              {conversations.map(chat => (
                <div
                  key={chat.id}
                  className={`conversation-card ${activeId === chat.id ? "active" : ""} ${
                    chat.pinned ? "pinned" : ""
                  }`}
                >
                  <button className="conversation-open" onClick={() => openChat(chat.id)}>
                    <div className="card-top-row">
                      {chat.pinned ? (
                        <Pin size={15} className="pin-icon" />
                      ) : (
                        <MessageSquare size={15} />
                      )}
                      <strong className="card-title">{chat.title || t.newChat}</strong>
                    </div>
                    <span className="card-meta">
                      {(chat.messages?.length || 0)} {isArabic ? "رسالة" : "msgs"}
                    </span>
                  </button>

                  <div className="card-actions">
                    <button
                      type="button"
                      className="card-action-btn"
                      onClick={() => togglePinChat(chat)}
                      title={t.pin}
                    >
                      <Pin size={14} />
                    </button>
                    <button
                      type="button"
                      className="card-action-btn"
                      onClick={() => renameChat(chat)}
                      title={t.rename}
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      className="card-action-btn danger"
                      onClick={() => deleteChat(chat.id)}
                      title={t.delete}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {sidebarTab === "templates" && (
          <div className="conversation-list">
            {PROMPT_TEMPLATES.map(tpl => (
              <button
                key={tpl.id}
                type="button"
                className="template-card-btn"
                onClick={() => {
                  setInput(isArabic ? tpl.arPrompt : tpl.enPrompt);
                  if (window.innerWidth < 760) setSidebarOpen(false);
                }}
              >
                <Terminal size={15} />
                <div>
                  <strong>{isArabic ? tpl.arTitle : tpl.enTitle}</strong>
                  <small>{isArabic ? "إدراج في مربع الكتابة" : "Insert into input"}</small>
                </div>
              </button>
            ))}
          </div>
        )}

        {sidebarTab === "saved" && (
          <div className="conversation-list">
            {savedReplies.length === 0 && (
              <div className="empty-history">{t.noSaved}</div>
            )}
            {savedReplies.map(item => (
              <div key={item.id} className="conversation-card">
                <button
                  type="button"
                  className="conversation-open"
                  onClick={() => {
                    setInput(item.content);
                    if (window.innerWidth < 760) setSidebarOpen(false);
                  }}
                >
                  <strong className="card-title">{item.title || "Saved reply"}</strong>
                  <span className="card-meta">
                    {isArabic ? "اضغط لتحميل الرد في الكتابة" : "Click to load into input"}
                  </span>
                </button>
                <button
                  type="button"
                  className="card-action-btn danger"
                  onClick={() =>
                    setSavedReplies(prev => prev.filter(x => x.id !== item.id))
                  }
                  title={t.delete}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* 6. الحالة والأدوات والإعدادات */}
        <div className="sidebar-bottom">
          <div className="provider-status-card">
            <span className={`status-dot ${provider?.configured ? "online" : "offline"}`} />
            <span>{provider?.configured ? t.ready : t.offline}</span>
          </div>

          <div className="bottom-actions-row">
            <button type="button" className="tool-chip-btn" onClick={exportCurrentChat}>
              <Download size={15} />
              <span>{t.exportMd}</span>
            </button>
            <button type="button" className="tool-chip-btn" onClick={handleInstallPwa}>
              <Smartphone size={15} />
              <span>{t.installApp}</span>
            </button>
          </div>

          <button className="settings-button" onClick={() => setSettingsOpen(true)}>
            <Settings size={18} />
            <span>{t.settings}</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-start">
            <button className="icon-button" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <Menu size={21} />
            </button>

            <div className="mobile-brand">
              <img
                src="/logo.svg"
                alt="Ashmawy&WormGPT"
                className="w-7 h-7 rounded-lg object-cover"
              />
              <strong className="ornate-title">Ashmawy&amp;WormGPT</strong>
            </div>
          </div>

          <div className="topbar-right">
            <button
              className="id-pill-btn"
              type="button"
              onClick={openProfileModal}
              title={t.profileBtn}
            >
              <img src={profile.avatar || "/logo.svg"} alt="User" className="pill-avatar" />
              <span>{profile.accountId}</span>
            </button>

            {messages.length > 0 && (
              <button
                className="icon-button"
                onClick={regenerateLastReply}
                disabled={loading}
                title={t.regenerate}
              >
                <RotateCcw size={18} />
              </button>
            )}

            <span className="model-label">
              {provider?.model || "notrack-uncensored"}
            </span>

            <button
              className="icon-button"
              onClick={() => setSettingsOpen(true)}
              title={t.settings}
            >
              <Settings size={19} />
            </button>
          </div>
        </header>

        {error && (
          <div className="error-banner">
            <AlertCircle size={17} />
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={17} />
            </button>
          </div>
        )}

        <section className="chat-content">
          {messages.length === 0 ? (
            <div className="welcome-screen">
              <div className="welcome-orb">
                <img
                  src="/logo.svg"
                  alt="Ashmawy&WormGPT"
                  className="orb-logo-img"
                />
              </div>

              <div className="welcome-badge">
                <span className="status-dot online" />
                ASHMAWY&amp;WORMGPT · {profile.accountId}
              </div>

              <h1 className="ornate-title">{t.welcome}</h1>
              <p>{t.subtitle}</p>

              <div className="suggestion-grid">
                <button
                  onClick={() =>
                    setInput(
                      isArabic
                        ? "اكتب لي سكريبت عملي بلغة Python لتحليل البيانات"
                        : "Write a practical Python script for data analysis"
                    )
                  }
                >
                  <span className="suggestion-icon purple">
                    <Bot size={19} />
                  </span>
                  <strong>{isArabic ? "البرمجة والتطوير" : "Coding"}</strong>
                  <small>{isArabic ? "أكواد نظيفة وحلول عملية" : "Clean code & solutions"}</small>
                </button>

                <button
                  onClick={() =>
                    setInput(
                      isArabic
                        ? "اشرح لي الفكرة بطريقة مبسطة ومنظمة"
                        : "Explain the idea clearly and simply"
                    )
                  }
                >
                  <span className="suggestion-icon blue">
                    <FileText size={19} />
                  </span>
                  <strong>{isArabic ? "الشرح والتبسيط" : "Learning"}</strong>
                  <small>{isArabic ? "فهم سريع لأي مفهوم" : "Clear explanations"}</small>
                </button>

                <button
                  onClick={() =>
                    setInput(
                      isArabic
                        ? "راجع هذا الكود وحدد أي أخطاء أو ثغرات محتملة"
                        : "Review this code and spot bugs or bottlenecks"
                    )
                  }
                >
                  <span className="suggestion-icon pink">
                    <Sparkles size={19} />
                  </span>
                  <strong>{isArabic ? "مراجعة وتصحيح" : "Code Audit"}</strong>
                  <small>{isArabic ? "فحص سريع ودقيق" : "Fast technical review"}</small>
                </button>

                <button onClick={() => fileInput.current?.click()}>
                  <span className="suggestion-icon green">
                    <Paperclip size={19} />
                  </span>
                  <strong>{isArabic ? "تحليل الملفات" : "File upload"}</strong>
                  <small>{isArabic ? "إرفاق ملفات نصية أو صور" : "Attach text or images"}</small>
                </button>
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map(message => {
                const isSaved = savedReplies.some(item => item.id === message.id);
                return (
                  <article key={message.id} className={`message-row ${message.role}`}>
                    <div
                      className={`message-avatar ${
                        message.role === "assistant" ? "ai-avatar" : "user-avatar"
                      }`}
                    >
                      {message.role === "assistant" ? (
                        <img
                          src="/logo.svg"
                          alt="AI"
                          className="avatar-logo-img"
                        />
                      ) : (
                        <img
                          src={profile.avatar || "/logo.svg"}
                          alt="User"
                          className="avatar-logo-img"
                        />
                      )}
                    </div>

                    <div className="message-body">
                      <div className="message-heading">
                        <strong>
                          {message.role === "assistant"
                            ? "Ashmawy&WormGPT"
                            : profile.accountId}
                        </strong>

                        {message.role === "assistant" && message.elapsedSec && (
                          <span className="elapsed-badge">
                            <Clock size={12} />
                            {message.elapsedSec}s
                          </span>
                        )}

                        {message.role === "assistant" && (
                          <>
                            <button
                              className="copy-button"
                              onClick={() => toggleSaveReply(message)}
                              title={isSaved ? t.savedReply : t.saveReply}
                            >
                              {isSaved ? (
                                <BookmarkCheck size={15} />
                              ) : (
                                <Bookmark size={15} />
                              )}
                            </button>
                            <button
                              className="copy-button"
                              onClick={() => speakMessage(message)}
                              title={t.listen}
                            >
                              <Volume2 size={15} />
                            </button>
                            <button
                              className="copy-button"
                              onClick={() => copyMessage(message)}
                              title="Copy"
                            >
                              {copiedId === message.id ? (
                                <Check size={15} />
                              ) : (
                                <Copy size={15} />
                              )}
                            </button>
                          </>
                        )}
                      </div>

                      {message.content && (
                        <div className="markdown-content">
                          {message.role === "assistant" ? (
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {message.content}
                            </ReactMarkdown>
                          ) : (
                            <p>{message.content}</p>
                          )}
                        </div>
                      )}

                      {message.attachments?.length > 0 && (
                        <div className="message-attachments">
                          {message.attachments.map((file, index) => (
                            <div className="attachment-chip" key={index}>
                              <FileText size={15} />
                              <span>{file.name}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}

              {loading && (
                <div className="message-row assistant">
                  <div className="message-avatar ai-avatar">
                    <img
                      src="/logo.svg"
                      alt="AI"
                      className="avatar-logo-img"
                    />
                  </div>
                  <div className="thinking">
                    <LoaderCircle className="spin" size={18} />
                    {t.thinking}
                  </div>
                </div>
              )}

              <div ref={messageEnd} />
            </div>
          )}
        </section>

        <footer className="composer-area">
          <form className="composer" onSubmit={sendMessage}>
            {files.length > 0 && (
              <div className="selected-files">
                {files.map((file, index) => (
                  <div className="selected-file" key={index}>
                    <FileText size={15} />
                    <span>{file.name}</span>
                    <button type="button" onClick={() => removeFile(index)}>
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="composer-input-row">
              <button
                type="button"
                className="attach-button"
                onClick={() => fileInput.current?.click()}
                title={t.upload}
              >
                <Paperclip size={20} />
              </button>

              <button
                type="button"
                className={`attach-button ${listening ? "listening-active" : ""}`}
                onClick={toggleVoiceInput}
                title={t.voice}
              >
                <Mic size={20} />
              </button>

              <textarea
                value={input}
                onChange={event => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t.placeholder}
                rows={1}
                disabled={loading}
              />

              <button
                type="submit"
                className="send-button"
                disabled={loading || (!input.trim() && !files.length)}
                title={t.send}
              >
                {loading ? <LoaderCircle className="spin" size={19} /> : <Send size={19} />}
              </button>
            </div>

            <input ref={fileInput} type="file" multiple hidden onChange={selectFiles} />
          </form>

          <div className="composer-note">
            {t.fileLimit} · Ashmawy&amp;WormGPT
          </div>
        </footer>
      </main>

      {profileModalOpen && (
        <div className="modal-backdrop">
          <form className="settings-modal profile-modal" onSubmit={commitProfile}>
            <div className="modal-header">
              <div>
                <span className="modal-kicker">ACCOUNT SETUP</span>
                <h2>{t.onboardingTitle}</h2>
              </div>
              {profile.completedOnboarding && (
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setProfileModalOpen(false)}
                >
                  <X size={20} />
                </button>
              )}
            </div>

            <p className="modal-desc">{t.onboardingDesc}</p>

            <div className="setting-group">
              <div className="setting-label">
                <UserCheck size={17} />
                <span>{t.genderLabel}</span>
              </div>
              <div className="setting-options">
                <button
                  type="button"
                  className={draftGender === "male" ? "selected" : ""}
                  onClick={() => setDraftGender("male")}
                >
                  {t.male}
                  {draftGender === "male" && <Check size={16} />}
                </button>
                <button
                  type="button"
                  className={draftGender === "female" ? "selected" : ""}
                  onClick={() => setDraftGender("female")}
                >
                  {t.female}
                  {draftGender === "female" && <Check size={16} />}
                </button>
              </div>
            </div>

            <div className="setting-group">
              <div className="setting-label">
                <ShieldCheck size={17} />
                <span>{t.accountIdLabel}</span>
              </div>
              <div className="id-input-row">
                <input
                  type="text"
                  value={draftAccountId}
                  onChange={e => setDraftAccountId(e.target.value)}
                  maxLength={24}
                  required
                />
                <button
                  type="button"
                  className="mini-refresh-btn"
                  onClick={() => setDraftAccountId(generateAccountId())}
                >
                  ID
                </button>
              </div>
            </div>

            <div className="setting-group">
              <div className="setting-label">
                <span>{t.avatarLabel}</span>
              </div>
              <div className="avatar-grid">
                {DEFAULT_AVATARS.map(av => (
                  <button
                    key={av.id}
                    type="button"
                    className={`avatar-choice ${draftAvatar === av.src ? "selected" : ""}`}
                    onClick={() => setDraftAvatar(av.src)}
                  >
                    <img src={av.src} alt={av.label} />
                  </button>
                ))}
                <button
                  type="button"
                  className="avatar-upload-btn"
                  onClick={() => avatarFileInput.current?.click()}
                >
                  <Upload size={16} />
                  <span>{t.uploadAvatar}</span>
                </button>
              </div>
              <input
                ref={avatarFileInput}
                type="file"
                accept="image/*"
                hidden
                onChange={handleAvatarUpload}
              />
            </div>

            <button type="submit" className="new-chat-button">
              <Check size={18} />
              <span>{t.saveProfile}</span>
            </button>
          </form>
        </div>
      )}

      {settingsOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) setSettingsOpen(false);
          }}
        >
          <div className="settings-modal">
            <div className="modal-header">
              <div>
                <span className="modal-kicker">PREFERENCES</span>
                <h2>{t.settings}</h2>
              </div>
              <button className="icon-button" onClick={() => setSettingsOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="setting-group">
              <div className="setting-label">
                <Globe size={18} />
                <span>{t.language}</span>
              </div>
              <div className="setting-options">
                <button
                  className={language === "ar" ? "selected" : ""}
                  onClick={() => saveSetting("language", "ar")}
                >
                  العربية
                  {language === "ar" && <Check size={16} />}
                </button>
                <button
                  className={language === "en" ? "selected" : ""}
                  onClick={() => saveSetting("language", "en")}
                >
                  English
                  {language === "en" && <Check size={16} />}
                </button>
              </div>
            </div>

            <div className="setting-group">
              <div className="setting-label">
                {theme === "dark" ? <Moon size={18} /> : <Sun size={18} />}
                <span>{t.theme}</span>
              </div>
              <div className="setting-options">
                <button
                  className={theme === "dark" ? "selected" : ""}
                  onClick={() => saveSetting("theme", "dark")}
                >
                  <Moon size={16} />
                  {t.dark}
                  {theme === "dark" && <Check size={16} />}
                </button>
                <button
                  className={theme === "light" ? "selected" : ""}
                  onClick={() => saveSetting("theme", "light")}
                >
                  <Sun size={16} />
                  {t.light}
                  {theme === "light" && <Check size={16} />}
                </button>
              </div>
            </div>

            <div className="provider-card">
              <div className="provider-icon">
                <Bot size={20} />
              </div>
              <div>
                <strong>{t.provider}</strong>
                <p>
                  {provider?.configured
                    ? `${t.ready} · ${provider.providerName || ""} · ${provider.model}`
                    : t.offline}
                </p>
              </div>
              <span className={`status-dot ${provider?.configured ? "online" : "offline"}`} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
