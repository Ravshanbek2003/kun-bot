const DAILY_TASKS = [
  { title: "Ezoza teacher dars" },
  {
    title: "Liguabarno speaking kurs",
    link: "https://t.me/c/1875113488/3",
  },
  {
    title: "Liguabarno kurs",
    link: "https://t.me/c/2453151399/2",
  },
  { title: "English film: Friends" },
  {
    title: "Algoritm video and docs",
    link: "https://walker.uz/algoritmlar-va-malumot-tuzilmalari-nazariyasi/",
  },
  {
    title: "Javascript interview questions",
    link: "https://github.com/sudheerj/javascript-interview-questions",
  },
  {
    title: "LeetCode ishlash",
    link: "https://leetcode.com/problemset/",
  },
  { title: "AI va ML larni o'rganish, Python va Go tillarini" },
  {
    title: "Ixtiyoriy CCNA",
    link: "https://www.youtube.com/playlist?list=PLIhvC56v63IJVXv0GJcl9vO5Z6znCVb1P",
  },
];

const WORKOUT_SCHEDULE = [
  {
    dayKey: "monday",
    day: "Dushanba",
    activity: "Zal (Og'irlik)",
    recommendation: "Butun tanani ishlash (bazaviy mashqlar)",
  },
  {
    dayKey: "tuesday",
    day: "Seshanba",
    activity: "Yugurish (Kechki)",
    recommendation: "20-30 daqiqa yengil yugurish",
  },
  {
    dayKey: "wednesday",
    day: "Chorshanba",
    activity: "Zal (Og'irlik)",
    recommendation: "Butun tanani ishlash",
  },
  {
    dayKey: "thursday",
    day: "Payshanba",
    activity: "Dam olish",
    recommendation: "Mushaklar tiklanishi uchun",
  },
  {
    dayKey: "friday",
    day: "Juma",
    activity: "Zal (Og'irlik)",
    recommendation: "Butun tanani ishlash",
  },
  {
    dayKey: "saturday",
    day: "Shanba",
    activity: "Yugurish (Kechki)",
    recommendation: "30-40 daqiqa yugurish (yoki interval)",
  },
  {
    dayKey: "sunday",
    day: "Yakshanba",
    activity: "Dam olish",
    recommendation: "To'liq hordiq",
  },
];

function buildDailyTaskMessage() {
  const lines = ["Kunlik reja:", ""];

  DAILY_TASKS.forEach((task, index) => {
    lines.push(`${index + 1}. ${task.title}`);

    if (task.link) {
      lines.push(`Link: ${task.link}`);
    }

    lines.push("");
  });

  return lines.join("\n").trim();
}

function getTodayWorkout(timezone, date = new Date()) {
  const weekday = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: timezone,
  })
    .format(date)
    .toLowerCase();

  return WORKOUT_SCHEDULE.find((item) => item.dayKey === weekday);
}

function buildWorkoutCaption(timezone, date = new Date()) {
  const todayWorkout = getTodayWorkout(timezone, date);

  if (!todayWorkout) {
    return "Haftalik mashg'ulot jadvali";
  }

  return [
    "Haftalik mashg'ulot jadvali",
    "",
    `Bugun: ${todayWorkout.day}`,
    `Mashg'ulot turi: ${todayWorkout.activity}`,
    `Tavsiya: ${todayWorkout.recommendation}`,
  ].join("\n");
}

module.exports = {
  DAILY_TASKS,
  WORKOUT_SCHEDULE,
  buildDailyTaskMessage,
  buildWorkoutCaption,
};

