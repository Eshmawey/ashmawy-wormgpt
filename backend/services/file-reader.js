const path = require("path");

const TEXT_TYPES = new Set([
  ".txt", ".md", ".json", ".csv",
  ".js", ".jsx", ".ts", ".tsx",
  ".py", ".html", ".css", ".xml",
  ".yaml", ".yml", ".log", ".sql",
  ".java", ".c", ".cpp", ".h",
  ".php", ".rb", ".go", ".rs"
]);

const IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif"
]);

function processFile(file) {
  const extension = path.extname(file.originalname).toLowerCase();

  const result = {
    name: file.originalname.slice(0, 200),
    size: file.size,
    mimeType: file.mimetype,
    extracted: false,
    text: "",
    image: null
  };

  if (TEXT_TYPES.has(extension)) {
    result.text = file.buffer
      .toString("utf8")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
      .slice(0, 30000);
    result.extracted = true;
  }

  if (IMAGE_TYPES.has(file.mimetype)) {
    result.image = `data:${file.mimetype};base64,` + file.buffer.toString("base64");
  }

  return result;
}

module.exports = { processFile };
