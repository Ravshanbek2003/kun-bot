# Kunlik Telegram Bot

Bu loyiha `Express.js` ichida ishlaydigan Telegram bot. Bot quyidagilarni bajaradi:

- Har kuni `00:01`, `13:00`, `19:00` da sizning kunlik rejangizni yuboradi.
- Har kuni `16:00` da haftalik mashg'ulot jadvalini rasm ko'rinishida yuboradi.
- `/start` yuborgan chatlarni avtomatik obunaga qo'shadi.

## O'rnatish

1. `BotFather` orqali yangi Telegram bot yarating.
2. Tokenni oling.
3. `.env.example` fayldan nusxa olib `.env` yarating.
4. `.env` ichiga tokenni yozing:

```env
BOT_TOKEN=your_telegram_bot_token
PORT=3000
TIMEZONE=Asia/Tashkent
TELEGRAM_CHAT_IDS=
```

## Ishga tushirish

```bash
npm install
npm start
```

Server ishga tushgach:

1. Telegram ichida botga kiring.
2. `/start` yuboring.
3. Shundan keyin bot sizning chat ID ni saqlab qoladi va avtomatik yuborishni boshlaydi.

## Buyruqlar

- `/start` - obunani yoqadi
- `/send_list` - kunlik ro'yxatni hozir yuboradi
- `/send_workout` - mashg'ulot jadvalini hozir yuboradi
- `/id` - chat ID ni ko'rsatadi
- `/stop` - avtomatik yuborishni to'xtatadi

## Eslatma

- Vaqtlar `Asia/Tashkent` bo'yicha ishlaydi.
- Agar chat ID ni oldindan qo'shmoqchi bo'lsangiz, `.env` dagi `TELEGRAM_CHAT_IDS` ga vergul bilan yozishingiz mumkin.
- Sog'liq holatini tekshirish uchun `GET /health` endpoint mavjud.
