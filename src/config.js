const path = require("path");
const dotenv = require("dotenv");

dotenv.config();

const config = {
  botToken: process.env.BOT_TOKEN,
  port: Number(process.env.PORT || 3000),
  timezone: process.env.TIMEZONE || "Asia/Tashkent",
  dataFilePath: path.join(process.cwd(), "data", "subscribers.json"),
  seededChatIds: (process.env.TELEGRAM_CHAT_IDS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean),
};

if (!config.botToken) {
  throw new Error("BOT_TOKEN topilmadi. .env faylga Telegram bot tokenini yozing.");
}

module.exports = config;

