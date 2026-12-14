# Keeps: Zero Debt

Мобайл-ферст вебзастосунок для планування закриття боргів (**Снігова куля ❄️** та **Лавина ⚡**) і контролю обов’язкових щомісячних витрат.

Mobile-first personal debt payoff (**Snowball ❄️** & **Avalanche ⚡**) and mandatory monthly expenses tracker.

---

## 🇺🇦 Українською

### Можливості
- **Ціль №1 у фокусі:** картка пріоритетного боргу з кільцем прогресу, рекомендованим платежем та орієнтовною датою закриття.
- **Дві стратегії погашення:**
  - **Снігова куля ❄️** — спершу найменший баланс для швидких перемог.
  - **Лавина ⚡** — спершу борг із найбільшим щомісячним відсотковим навантаженням.
- **Окрема логіка для кредиток:** автоматичний розрахунок обов’язкового щомісячного платежу за ставкою (з можливістю ручного редагування) та окрема планова сума для реального закриття тіла боргу.
- **Точність до копійок:** підтримка 2 знаків після коми у всіх розрахунках (на старті суми заокруглюються вгору до цілих гривень, а в деталях видно точні копійки).
- **Обов’язкові витрати та місячний мінімум:** швидкі шаблони витрат, розрахунок загального фінансового мінімуму на місяць та генерація картки для **Instagram Stories**.
- **Двомовний інтерфейс:** миттєве перемикання **UA / EN**.

### Приватність
Застосунок працює **на 100% на стороні клієнта** без серверів, реєстрації та API-ключів. Усі ваші цифри зберігаються виключно у `localStorage` вашого браузера.

---

## 🇬🇧 English

### Features
- **#1 Priority Focus:** Gradient hero card highlighting the next debt to pay off, progress ring, recommended monthly payment, and payoff timeline.
- **Snowball ❄️ & Avalanche ⚡ Strategies:** Automatic cascade rollover of freed-up monthly payments plus optional extra payoff capacity.
- **Smart Credit Card Handling:** Distinguishes mandatory monthly interest/service fees (auto-calculated from rate or overridden manually) from your planned principal payoff amount.
- **2-Decimal Precision:** Full kopeck/cent accuracy inside details and calculations, with clean whole-number rounding on the main dashboard.
- **Mandatory Expenses & Monthly Minimum:** Quick expense presets, combined monthly minimum summary, detailed payoff roadmap, and Instagram Story PNG export.
- **Bilingual UI:** Instant **UA / EN** language switcher.

### Privacy
**Keeps: Zero Debt** runs **100% client-side** with zero backend servers or API keys. All entries stay private inside your browser's `localStorage`.

---

## 🚀 Local Development & Build

```bash
# Install dependencies
npm install

# Start development server (port 3000)
npm run dev

# Type-check and build for production (dist/)
npm run lint
npm run build
```

### Deployment (GitHub Pages / Vercel / Netlify)
- Built static files are output to `dist/` with relative asset paths (`base: './'` in `vite.config.ts`).
- Place or replace your custom app icon at `public/icon.png`.
- Update the Telegram feedback and Monobank support URLs in `src/App.tsx` (`TELEGRAM_FEEDBACK_URL` and `MONOBANK_JAR_URL`) before publishing if needed.
