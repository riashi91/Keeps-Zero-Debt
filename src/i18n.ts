import { DebtType, ExpenseCategoryId, Language } from './types';

export interface Dictionary {
  appName: string;
  appSubtitle: string;
  clearDataBtn: string;
  confirmClearTitle: string;
  confirmClearCancel: string;
  confirmClearConfirm: string;
  toastCleared: string;
  toastDebtClosed: (name: string) => string;

  // Hero Card
  heroTitleNoDebts: string;
  heroTitleEmpty: string;
  heroZeroDebts: string;
  heroEmptyList: string;
  heroDescClosed: (count: number) => string;
  heroDescEmpty: string;
  heroAddDebt: string;
  heroBestFirst: string;
  heroRemainingDebt: string;
  heroPaidPercent: (pct: number) => string;
  heroPlanLabel: (plan: string, mandatory?: string) => string;
  heroMinSuffix: string;
  heroRecommended: (amt: string) => string;
  heroYourGoal: string;
  heroGoalLine1: string;
  heroGoalLine2: string;
  heroCardZeroPlanWarning: string;
  heroInterestWarning: string;
  heroCloseIn: (months: number, unit: string, dateLabel: string) => string;
  heroClosedBtn: string;
  heroAllDebtsClosedLabel: string;

  // Strategy Switcher
  strategySnowball: string;
  strategyAvalanche: string;
  strategySnowballHint: string;
  strategyAvalancheHint: string;

  // Debt Cards Grid
  debtsSectionTitle: string;
  extraBudgetChipActive: (amt: string) => string;
  extraBudgetChipIdle: string;
  extraBudgetTitle: string;
  extraBudgetHint: string;
  extraBudgetNoExtra: string;
  priorityBadge: string;
  perMonth: string;
  planPrefix: string;
  monthsShort: string;
  mandatoryShort: string;
  dayOfMonthSuffix: string;
  addDebtBtn: string;
  closedDebtsTitle: (count: number) => string;
  hide: string;
  show: string;
  restore: string;

  // Expenses Section
  expensesSectionTitle: string;
  expensesEmpty: string;
  addExpenseBtn: string;

  // Monthly Summary
  monthlyBudgetTitle: string;
  forDebtsLabel: string;
  mandatoryExpensesLabel: string;
  totalMinimumLabel: string;
  shareInstagram: string;

  // Footer
  footerTelegram: string;
  footerSupport: string;

  // Safe Modal Hint
  backdropHint: string;
  closeAria: string;

  // Debt Modal
  editDebtTitle: (name: string) => string;
  addDebtTitle: string;
  quickPayTitle: string;
  quickPayRemaining: (amt: string) => string;
  quickPayPlaceholder: string;
  quickPaySubmit: string;
  debtNameLabel: string;
  debtNamePlaceholders: Record<DebtType, string>;
  monthlyRateLabel: string;
  mandatoryPaymentLabel: string;
  autoRateBtn: (amt: string) => string;
  autoRateLabel: (rate: number) => string;
  mandatoryHint: string;
  billingDayLabel: string;
  targetMonthLabel: string;
  estimatedNoCascade: string;
  specifyPlannedAmount: string;
  totalThisMonthCreditCard: string;
  saveChangesBtn: string;
  addToPlanBtn: string;
  deleteBtn: string;
  errDebtName: string;
  errDebtBalance: string;
  errDebtPayment: string;
  errCreditCardAmounts: string;

  // Expense Modal
  editExpenseTitle: string;
  addExpenseTitle: string;
  quickPresetsLabel: string;
  expenseNameLabel: string;
  expenseNamePlaceholder: string;
  expenseAmountLabel: string;
  updateExpenseBtn: string;
  saveExpenseBtn: string;
  deleteExpenseBtn: string;
  errExpenseName: string;
  errExpenseAmount: string;

  // Breakdown Modal
  breakdownTitle: string;
  breakdownStrategy: string;
  totalDebtKpi: string;
  debtFreeKpi: string;
  inMonths: (months: number, unit: string) => string;
  forDebtsSplit: string;
  expensesSplit: string;
  extraIncludedNote: (amt: string) => string;
  payoffQueueTitle: string;
  estimatedInterestTotal: (amt: string) => string;
  remainingPrefix: string;
  planWord: string;
  minWord: string;
  paymentWord: string;
  daySuffixFull: string;
  insufficientFunds: string;

  // Share Modal
  shareTitle: string;
  shareCardHeader: string;
  shareGoal1: string;
  shareCloseIn: (months: number, unit: string, dateLabel: string) => string;
  shareAllClosed: string;
  shareMonthlyMin: string;
  shareDebtFree: string;
  downloadStoryBtn: string;
  copyLink: string;
  linkCopied: string;
  copySummary: string;
  summaryCopied: string;
  nativeShareBtn: string;
  storyCanvasTitle: string;
  storyCanvasStrategy: string;
  storyCanvasGoal1: string;
  storyCanvasMinTitle: string;
  storyCanvasDebts: string;
  storyCanvasExpenses: string;
  storyCanvasFinish: string;

  // Calculations
  alreadyDebtFree: string;
  over20Years: string;
  months: string[];

  // Templates & Presets
  debtTypes: Record<
    DebtType,
    {
      label: string;
      shortLabel: string;
      paymentLabel: string;
      balanceLabel: string;
      description: string;
    }
  >;
  expensePresets: Record<ExpenseCategoryId, string>;
}

export const TRANSLATIONS: Record<Language, Dictionary> = {
  uk: {
    appName: 'Keeps: Zero Debt',
    appSubtitle: 'Трекер закриття боргів та місячного мінімуму',
    clearDataBtn: 'Очистити дані',
    confirmClearTitle: 'Ви справді хочете очистити всі ваші дані?',
    confirmClearCancel: 'Скасувати',
    confirmClearConfirm: 'Так, очистити',
    toastCleared: 'Усі дані очищено. Можеш вносити свої цифри з нуля!',
    toastDebtClosed: (name) => `🎉 Борг «${name}» закрито! Наступна ціль активована.`,

    heroTitleNoDebts: '🎉 Усі борги закрито!',
    heroTitleEmpty: '🚀 Почни свій фінансовий план',
    heroZeroDebts: '0 ₴ боргів',
    heroEmptyList: 'Список боргів порожній',
    heroDescClosed: (count) =>
      `Ти вже закрив ${count} ${count === 1 ? 'борг' : 'боргів'}. Твій фінансовий мінімум тепер працює тільки на тебе.`,
    heroDescEmpty:
      'Додай свою першу кредитку, оплату частинами або позику, щоб отримати точний план закриття.',
    heroAddDebt: 'Додати борг',
    heroBestFirst: 'Найкраще закрити першим',
    heroRemainingDebt: 'Залишок боргу',
    heroPaidPercent: (pct) => `сплачено ${pct}%`,
    heroPlanLabel: (plan, mandatory) =>
      mandatory ? `План: ${plan} / міс (+${mandatory} мін.)` : `План: ${plan} / міс`,
    heroMinSuffix: 'мін.',
    heroRecommended: (amt) => `Рекомендовано: ${amt} / міс`,
    heroYourGoal: 'Твоя ціль №1',
    heroGoalLine1: '🎯 Твоя',
    heroGoalLine2: 'ціль №1',
    heroCardZeroPlanWarning: 'Вкажи планову суму — сам мін. платіж не закриє борг',
    heroInterestWarning: 'Збільш платіж — поточний не перекриває відсотки',
    heroCloseIn: (m, unit, dateLabel) => `Закриєш за ${m} ${unit}! (${dateLabel})`,
    heroClosedBtn: 'Закрито 🎉',
    heroAllDebtsClosedLabel: 'Усі борги будуть закриті:',

    strategySnowball: 'Снігова куля',
    strategyAvalanche: 'Лавина',
    strategySnowballHint: '❄️ Спочатку найменший залишок — для швидких психологічних перемог',
    strategyAvalancheHint:
      '⚡ Спочатку найдорожчий борг за щомісячними відсотками — мінімум переплат',

    debtsSectionTitle: 'Борги та позики',
    extraBudgetChipActive: (amt) => `Додатково: +${amt}`,
    extraBudgetChipIdle: '+ Додатковий платіж',
    extraBudgetTitle: 'Додаткова сума на погашення в місяць',
    extraBudgetHint: 'Повністю йде на ціль №1, прискорюючи закриття всіх боргів',
    extraBudgetNoExtra: 'Без доплати',
    priorityBadge: 'Пріоритет #1',
    perMonth: '/ міс',
    planPrefix: 'План',
    monthsShort: 'міс.',
    mandatoryShort: 'обов’язк. / міс',
    dayOfMonthSuffix: '-го',
    addDebtBtn: 'Додати борг',
    closedDebtsTitle: (count) => `Закриті борги · ${count} 🎉`,
    hide: 'Сховати',
    show: 'Показати',
    restore: 'Відновити',

    expensesSectionTitle: "Обов'язкові витрати",
    expensesEmpty:
      'Додай комуналку, інтернет, підписки або каву, щоб бачити реальний щомісячний мінімум.',
    addExpenseBtn: 'Додати витрату',

    monthlyBudgetTitle: 'Мій щомісячний бюджет',
    forDebtsLabel: 'На борги',
    mandatoryExpensesLabel: "Обов'язкові витрати",
    totalMinimumLabel: 'Загальний мінімум',
    shareInstagram: 'Поділитися в Instagram',

    footerTelegram: "Зворотний зв'язок у Telegram",
    footerSupport: 'Підтримати автора',

    backdropHint: 'Натисни ✕ або ще раз поза вікном, щоб закрити',
    closeAria: 'Закрити вікно',

    editDebtTitle: (name) => `Редагувати · ${name}`,
    addDebtTitle: 'Додати новий борг',
    quickPayTitle: 'Внести платіж у тіло боргу',
    quickPayRemaining: (amt) => `Залишок: ${amt}`,
    quickPayPlaceholder: 'Сума, ₴ (напр. 500.50)',
    quickPaySubmit: 'Списати',
    debtNameLabel: 'Назва (банк, сервіс або кому винен)',
    debtNamePlaceholders: {
      credit_card: 'Наприклад, Monobank',
      installment: 'Наприклад, iPhone 15',
      microloan: 'Наприклад, ШвидкоГроші',
      personal_loan: 'Наприклад, Куму (без %)',
    },
    monthlyRateLabel: 'Ставка / % на місяць',
    mandatoryPaymentLabel: 'Обов’язковий платіж (₴/міс)',
    autoRateBtn: (amt) => `Авто (${amt})`,
    autoRateLabel: (rate) => `Авто за ставкою ${rate}%`,
    mandatoryHint:
      'Щомісячна сума за користування кредитом (відсотки/мінімум) — не закриває тіло боргу і зменшується, коли зменшується залишок.',
    billingDayLabel: 'День списання (1–31)',
    targetMonthLabel: 'Цільовий місяць закриття',
    estimatedNoCascade: 'Орієнтовний термін закриття без каскаду:',
    specifyPlannedAmount: 'Вкажи планову суму',
    totalThisMonthCreditCard: 'Разом витрат цього місяця (план + обов’язковий):',
    saveChangesBtn: 'Зберегти зміни',
    addToPlanBtn: 'Додати в план',
    deleteBtn: 'Видалити',
    errDebtName: 'Вкажи назву боргу (наприклад, Monobank або Позика)',
    errDebtBalance: 'Залишок боргу має бути більшим за 0 ₴',
    errDebtPayment: 'Вкажи щомісячний платіж більший за 0 ₴',
    errCreditCardAmounts: 'Вкажи планову суму для закриття або обов’язковий платіж',

    editExpenseTitle: 'Редагувати витрату',
    addExpenseTitle: 'Нова обов’язкова витрата',
    quickPresetsLabel: 'Швидкі шаблони',
    expenseNameLabel: 'Назва категорії або платежу',
    expenseNamePlaceholder: 'Наприклад, Комуналка або Проїзний',
    expenseAmountLabel: 'Щомісячна сума (₴)',
    updateExpenseBtn: 'Оновити витрату',
    saveExpenseBtn: 'Додати витрату',
    deleteExpenseBtn: 'Видалити витрату',
    errExpenseName: 'Вкажи назву витрати',
    errExpenseAmount: 'Сума витрати має бути більшою за 0 ₴',

    breakdownTitle: 'Детальний фінансовий план',
    breakdownStrategy: 'Стратегія:',
    totalDebtKpi: 'Загальний борг',
    debtFreeKpi: 'Повністю без боргів',
    inMonths: (m, unit) => `за ${m} ${unit}`,
    forDebtsSplit: 'На борги',
    expensesSplit: 'Витрати',
    extraIncludedNote: (amt) => `Включено додатковий платіж +${amt} / міс на ціль №1`,
    payoffQueueTitle: 'Черга закриття боргів',
    estimatedInterestTotal: (amt) => `Відсотки за весь час: ~${amt}`,
    remainingPrefix: 'Залишок',
    planWord: 'план',
    minWord: 'мін.',
    paymentWord: 'платіж',
    daySuffixFull: '-го числа',
    insufficientFunds: 'Мало коштів',

    shareTitle: 'Поділитися в Instagram',
    shareCardHeader: 'Мій фінансовий план',
    shareGoal1: '🎯 Ціль №1',
    shareCloseIn: (m, unit, dateLabel) => `✨ Закрию за ${m} ${unit} (${dateLabel})`,
    shareAllClosed: '🎉 0 ₴ боргів!',
    shareMonthlyMin: 'Щомісячний мінімум',
    shareDebtFree: 'Без боргів',
    downloadStoryBtn: 'Зберегти картинку для Stories',
    copyLink: 'Копіювати лінк',
    linkCopied: 'Лінк скопійовано',
    copySummary: 'Копіювати текст',
    summaryCopied: 'Скопійовано',
    nativeShareBtn: 'Надіслати через меню пристрою',
    storyCanvasTitle: 'МІЙ ПЛАН ВИХОДУ З БОРГІВ',
    storyCanvasStrategy: 'Стратегія:',
    storyCanvasGoal1: '🔥 МОЯ ЦІЛЬ №1',
    storyCanvasMinTitle: 'МІЙ ЩОМІСЯЧНИЙ МІНІМУМ',
    storyCanvasDebts: 'На борги:',
    storyCanvasExpenses: "Обов'язкові витрати:",
    storyCanvasFinish: 'Фініш без боргів:',

    alreadyDebtFree: 'Вже без боргів!',
    over20Years: 'Понад 20 років',
    months: [
      'Січень',
      'Лютий',
      'Березень',
      'Квітень',
      'Травень',
      'Червень',
      'Липень',
      'Серпень',
      'Вересень',
      'Жовтень',
      'Листопад',
      'Грудень',
    ],

    debtTypes: {
      credit_card: {
        label: 'Кредитка',
        shortLabel: 'Кредитка',
        paymentLabel: 'Планова сума для закриття (₴/міс)',
        balanceLabel: 'Поточний борг (₴)',
        description:
          'Обов’язковий платіж утримує картку без штрафів, а планова сума реально зменшує борг',
      },
      installment: {
        label: 'Оплата частинами',
        shortLabel: 'Оплата частинами',
        paymentLabel: 'Фіксований платіж (₴/міс)',
        balanceLabel: 'Залишок до виплати (₴)',
        description: 'Автоматично порахує кількість місяців',
      },
      microloan: {
        label: 'Мікрокредит',
        shortLabel: 'Мікрокредит',
        paymentLabel: 'Фіксований платіж (₴/міс)',
        balanceLabel: 'Загальна сума боргу (₴)',
        description: 'Високе щомісячне навантаження — варто гасити швидко',
      },
      personal_loan: {
        label: 'Особиста позика',
        shortLabel: 'Позика',
        paymentLabel: 'Бажаний платіж (₴/міс)',
        balanceLabel: 'Сума позики (₴)',
        description: 'Борг друзям, родичам або безвідсоткова позика',
      },
    },
    expensePresets: {
      utilities: 'Комуналка',
      subscriptions: 'Підписки',
      telecom: "Зв'язок & Інтернет",
      coffee: 'Дрібниці & Кава',
      transport: 'Транспорт',
      household: 'Побут / Інше',
    },
  },

  en: {
    appName: 'Keeps: Zero Debt',
    appSubtitle: 'Debt payoff & monthly budget tracker',
    clearDataBtn: 'Clear data',
    confirmClearTitle: 'Are you sure you want to clear all your data?',
    confirmClearCancel: 'Cancel',
    confirmClearConfirm: 'Yes, clear',
    toastCleared: 'All data cleared. You can start entering your own numbers!',
    toastDebtClosed: (name) => `🎉 "${name}" marked as paid off! Next target promoted.`,

    heroTitleNoDebts: '🎉 All debts paid off!',
    heroTitleEmpty: '🚀 Start your payoff plan',
    heroZeroDebts: '0 ₴ debt',
    heroEmptyList: 'No active debts yet',
    heroDescClosed: (count) =>
      `You have already closed ${count} ${count === 1 ? 'debt' : 'debts'}. Your monthly budget now works only for you.`,
    heroDescEmpty:
      'Add your first credit card, installment plan, or loan to calculate your debt-free date.',
    heroAddDebt: 'Add debt',
    heroBestFirst: 'Best to pay off first',
    heroRemainingDebt: 'Remaining balance',
    heroPaidPercent: (pct) => `${pct}% paid`,
    heroPlanLabel: (plan, mandatory) =>
      mandatory ? `Plan: ${plan} / mo (+${mandatory} min)` : `Plan: ${plan} / mo`,
    heroMinSuffix: 'min',
    heroRecommended: (amt) => `Recommended: ${amt} / mo`,
    heroYourGoal: 'Goal #1',
    heroGoalLine1: '🎯 Your',
    heroGoalLine2: 'Goal #1',
    heroCardZeroPlanWarning: 'Set a planned payment — minimum fee alone won’t close it',
    heroInterestWarning: 'Increase payment — current amount doesn’t cover interest',
    heroCloseIn: (m, unit, dateLabel) => `Debt-free in ${m} ${unit}! (${dateLabel})`,
    heroClosedBtn: 'Paid off 🎉',
    heroAllDebtsClosedLabel: 'All debts paid off by:',

    strategySnowball: 'Snowball',
    strategyAvalanche: 'Avalanche',
    strategySnowballHint: '❄️ Smallest balance first — for fast psychological wins',
    strategyAvalancheHint: '⚡ Highest monthly interest burden first — save the most money',

    debtsSectionTitle: 'Debts & Loans',
    extraBudgetChipActive: (amt) => `Extra: +${amt}`,
    extraBudgetChipIdle: '+ Extra payoff',
    extraBudgetTitle: 'Extra monthly payoff capacity',
    extraBudgetHint: 'Goes directly to Goal #1, accelerating every debt payoff',
    extraBudgetNoExtra: 'No extra',
    priorityBadge: 'Priority #1',
    perMonth: '/ mo',
    planPrefix: 'Plan',
    monthsShort: 'mo',
    mandatoryShort: 'min / mo',
    dayOfMonthSuffix: 'th',
    addDebtBtn: 'Add debt',
    closedDebtsTitle: (count) => `Closed debts · ${count} 🎉`,
    hide: 'Hide',
    show: 'Show',
    restore: 'Restore',

    expensesSectionTitle: 'Mandatory Expenses',
    expensesEmpty:
      'Add utilities, internet, subscriptions, or daily habits to see your true monthly minimum.',
    addExpenseBtn: 'Add expense',

    monthlyBudgetTitle: 'My Monthly Budget',
    forDebtsLabel: 'For debts',
    mandatoryExpensesLabel: 'Mandatory expenses',
    totalMinimumLabel: 'Total minimum',
    shareInstagram: 'Share to Instagram',

    footerTelegram: 'Feedback on Telegram',
    footerSupport: 'Support the creator',

    backdropHint: 'Click ✕ or click outside again to close',
    closeAria: 'Close modal',

    editDebtTitle: (name) => `Edit · ${name}`,
    addDebtTitle: 'Add new debt',
    quickPayTitle: 'Log a principal payment',
    quickPayRemaining: (amt) => `Remaining: ${amt}`,
    quickPayPlaceholder: 'Amount, ₴ (e.g. 500.50)',
    quickPaySubmit: 'Apply',
    debtNameLabel: 'Name (bank, store, or person)',
    debtNamePlaceholders: {
      credit_card: 'e.g. Monobank',
      installment: 'e.g. iPhone 15',
      microloan: 'e.g. QuickLoan',
      personal_loan: 'e.g. Friend (0%)',
    },
    monthlyRateLabel: 'Monthly rate (%)',
    mandatoryPaymentLabel: 'Mandatory fee / min payment (₴/mo)',
    autoRateBtn: (amt) => `Auto (${amt})`,
    autoRateLabel: (rate) => `Auto at ${rate}%/mo`,
    mandatoryHint:
      'Monthly fee to service the credit card — does not reduce principal and shrinks as your balance drops.',
    billingDayLabel: 'Billing day (1–31)',
    targetMonthLabel: 'Target payoff month',
    estimatedNoCascade: 'Est. payoff without rollover cascade:',
    specifyPlannedAmount: 'Enter planned payoff',
    totalThisMonthCreditCard: 'Total outflow this month (plan + mandatory):',
    saveChangesBtn: 'Save changes',
    addToPlanBtn: 'Add to plan',
    deleteBtn: 'Delete',
    errDebtName: 'Enter a name for this debt (e.g. Monobank or Loan)',
    errDebtBalance: 'Remaining balance must be greater than 0 ₴',
    errDebtPayment: 'Monthly payment must be greater than 0 ₴',
    errCreditCardAmounts: 'Enter a planned payoff or mandatory monthly payment',

    editExpenseTitle: 'Edit expense',
    addExpenseTitle: 'New mandatory expense',
    quickPresetsLabel: 'Quick presets',
    expenseNameLabel: 'Category or item name',
    expenseNamePlaceholder: 'e.g. Utilities or Transit pass',
    expenseAmountLabel: 'Monthly amount (₴)',
    updateExpenseBtn: 'Update expense',
    saveExpenseBtn: 'Add expense',
    deleteExpenseBtn: 'Delete expense',
    errExpenseName: 'Enter an expense name',
    errExpenseAmount: 'Expense amount must be greater than 0 ₴',

    breakdownTitle: 'Detailed Payoff Plan',
    breakdownStrategy: 'Strategy:',
    totalDebtKpi: 'Total Debt',
    debtFreeKpi: 'Debt-Free Date',
    inMonths: (m, unit) => `in ${m} ${unit}`,
    forDebtsSplit: 'Debts',
    expensesSplit: 'Expenses',
    extraIncludedNote: (amt) => `Includes +${amt} / mo extra capacity on Goal #1`,
    payoffQueueTitle: 'Payoff Queue',
    estimatedInterestTotal: (amt) => `Est. total interest: ~${amt}`,
    remainingPrefix: 'Bal.',
    planWord: 'plan',
    minWord: 'min',
    paymentWord: 'payment',
    daySuffixFull: 'th of mo',
    insufficientFunds: 'Too low',

    shareTitle: 'Share to Instagram',
    shareCardHeader: 'My Financial Plan',
    shareGoal1: '🎯 Goal #1',
    shareCloseIn: (m, unit, dateLabel) => `✨ Paid off in ${m} ${unit} (${dateLabel})`,
    shareAllClosed: '🎉 0 ₴ debt!',
    shareMonthlyMin: 'Monthly Minimum',
    shareDebtFree: 'Debt-free by',
    downloadStoryBtn: 'Save image for Stories',
    copyLink: 'Copy link',
    linkCopied: 'Link copied',
    copySummary: 'Copy summary',
    summaryCopied: 'Copied',
    nativeShareBtn: 'Share via device menu',
    storyCanvasTitle: 'MY DEBT PAYOFF PLAN',
    storyCanvasStrategy: 'Strategy:',
    storyCanvasGoal1: '🔥 MY GOAL #1',
    storyCanvasMinTitle: 'MY MONTHLY MINIMUM',
    storyCanvasDebts: 'For debts:',
    storyCanvasExpenses: 'Mandatory expenses:',
    storyCanvasFinish: 'Debt-free by:',

    alreadyDebtFree: 'Already debt-free!',
    over20Years: 'Over 20 years',
    months: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],

    debtTypes: {
      credit_card: {
        label: 'Credit Card',
        shortLabel: 'Credit Card',
        paymentLabel: 'Planned payoff (₴/mo)',
        balanceLabel: 'Current balance (₴)',
        description:
          'Mandatory fee avoids penalties, while your planned payoff actually reduces the balance',
      },
      installment: {
        label: 'Installment Plan',
        shortLabel: 'Installment',
        paymentLabel: 'Fixed payment (₴/mo)',
        balanceLabel: 'Remaining balance (₴)',
        description: 'Automatically calculates remaining months',
      },
      microloan: {
        label: 'Microloan',
        shortLabel: 'Microloan',
        paymentLabel: 'Fixed payment (₴/mo)',
        balanceLabel: 'Total debt (₴)',
        description: 'High monthly fee burden — best to pay down quickly',
      },
      personal_loan: {
        label: 'Personal Loan',
        shortLabel: 'Personal Loan',
        paymentLabel: 'Desired payment (₴/mo)',
        balanceLabel: 'Loan amount (₴)',
        description: 'Money owed to friends, family, or 0% personal loans',
      },
    },
    expensePresets: {
      utilities: 'Utilities',
      subscriptions: 'Subscriptions',
      telecom: 'Mobile & Internet',
      coffee: 'Coffee & Habits',
      transport: 'Transport',
      household: 'Household / Other',
    },
  },
};
