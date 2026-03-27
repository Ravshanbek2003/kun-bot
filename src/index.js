const express = require("express");
const cron = require("node-cron");
const { Input, Telegraf } = require("telegraf");
const config = require("./config");
const {
  buildDailyTaskMessage,
  buildWorkoutCaption,
} = require("./content");
const { SubscriberStore } = require("./storage/subscribers");
const { createWorkoutScheduleImage } = require("./workoutImage");

const app = express();
const bot = new Telegraf(config.botToken);
const subscriberStore = new SubscriberStore(config.dataFilePath);

let server;

function log(message, error) {
  const timestamp = new Date().toISOString();

  if (error) {
    console.error(`[${timestamp}] ${message}`, error);
    return;
  }

  console.log(`[${timestamp}] ${message}`);
}

function isInactiveChatError(error) {
  const errorCode = error?.response?.error_code ?? error?.code;
  const description = String(
    error?.response?.description || error?.description || ""
  ).toLowerCase();

  return (
    errorCode === 403 ||
    description.includes("blocked") ||
    description.includes("chat not found") ||
    description.includes("user is deactivated")
  );
}

async function sendDailyTaskList(chatId) {
  await bot.telegram.sendMessage(chatId, buildDailyTaskMessage(), {
    disable_web_page_preview: true,
  });
}

async function sendWorkoutSchedule(chatId) {
  const imageBuffer = await createWorkoutScheduleImage();

  await bot.telegram.sendPhoto(
    chatId,
    Input.fromBuffer(imageBuffer, "haftalik-jadval.png"),
    {
      caption: buildWorkoutCaption(config.timezone),
    }
  );
}

async function broadcast(label, sender) {
  const subscribers = await subscriberStore.readAll();

  if (!subscribers.length) {
    log(`${label}: obunachilar topilmadi. Botga /start yuborilgach jo'natish boshlanadi.`);
    return;
  }

  for (const chatId of subscribers) {
    try {
      await sender(chatId);
      log(`${label}: ${chatId} chatiga yuborildi.`);
    } catch (error) {
      log(`${label}: ${chatId} chatiga yuborishda xatolik.`, error);

      if (isInactiveChatError(error)) {
        await subscriberStore.remove(chatId);
        log(`${label}: ${chatId} chat obunadan chiqarildi.`);
      }
    }
  }
}

function registerCommands() {
  bot.start(async (ctx) => {
    await subscriberStore.add(ctx.chat.id);

    await ctx.reply(
      [
        "Bot ishga tushdi.",
        "",
        "Endi sizga kunlik reja quyidagi vaqtlarda yuboriladi:",
        "00:01",
        "13:00",
        "19:00",
        "",
        "Mashg'ulot jadvali esa har kuni 16:00 da yuboriladi.",
        "",
        "Foydali buyruqlar:",
        "/send_list - kunlik rejani hozir yuboradi",
        "/send_workout - jadval rasmini hozir yuboradi",
        "/id - chat ID ni ko'rsatadi",
        "/stop - avtomatik yuborishni to'xtatadi",
      ].join("\n")
    );
  });

  bot.command("send_list", async (ctx) => {
    await sendDailyTaskList(ctx.chat.id);
  });

  bot.command("send_workout", async (ctx) => {
    await sendWorkoutSchedule(ctx.chat.id);
  });

  bot.command("id", async (ctx) => {
    await ctx.reply(`Sizning chat ID: ${ctx.chat.id}`);
  });

  bot.command("stop", async (ctx) => {
    await subscriberStore.remove(ctx.chat.id);
    await ctx.reply("Siz obunadan chiqarildingiz. Qayta yoqish uchun /start yuboring.");
  });

  bot.command("help", async (ctx) => {
    await ctx.reply(
      [
        "/start - botni yoqish",
        "/send_list - kunlik rejani yuborish",
        "/send_workout - mashg'ulot jadvalini yuborish",
        "/id - chat ID ni olish",
        "/stop - avtomatik jo'natishni to'xtatish",
      ].join("\n")
    );
  });
}

function scheduleJobs() {
  const jobs = [
    {
      expression: "1 0 * * *",
      label: "00:01 dagi kunlik reja",
      task: () => broadcast("00:01 dagi kunlik reja", sendDailyTaskList),
    },
    {
      expression: "0 13 * * *",
      label: "13:00 dagi kunlik reja",
      task: () => broadcast("13:00 dagi kunlik reja", sendDailyTaskList),
    },
    {
      expression: "0 19 * * *",
      label: "19:00 dagi kunlik reja",
      task: () => broadcast("19:00 dagi kunlik reja", sendDailyTaskList),
    },
    {
      expression: "0 16 * * *",
      label: "16:00 dagi mashg'ulot jadvali",
      task: () => broadcast("16:00 dagi mashg'ulot jadvali", sendWorkoutSchedule),
    },
  ];

  jobs.forEach(({ expression, label, task }) => {
    cron.schedule(
      expression,
      async () => {
        log(`${label} ishga tushdi.`);
        await task();
      },
      { timezone: config.timezone }
    );
  });
}

function registerHttpRoutes() {
  app.get("/", (req, res) => {
    res.json({
      message: "Kunlik bot ishlayapti.",
      timezone: config.timezone,
    });
  });

  app.get("/health", async (req, res) => {
    const subscribers = await subscriberStore.readAll();

    res.json({
      ok: true,
      timezone: config.timezone,
      subscribers: subscribers.length,
    });
  });
}

async function bootstrap() {
  await subscriberStore.seed(config.seededChatIds);

  registerCommands();
  registerHttpRoutes();
  scheduleJobs();

  bot.catch((error) => {
    log("Telegram bot xatoligi.", error);
  });

  await bot.launch();

  server = app.listen(config.port, () => {
    log(`Express server ${config.port}-portda ishga tushdi.`);
    log(`Vaqt zonasi: ${config.timezone}.`);
  });
}

function shutdown(signal) {
  log(`${signal} signali olindi. Dastur to'xtatilmoqda.`);
  bot.stop(signal);

  if (!server) {
    process.exit(0);
  }

  server.close(() => {
    process.exit(0);
  });
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

bootstrap().catch((error) => {
  log("Botni ishga tushirishda xatolik.", error);
  process.exit(1);
});

