export type Language = 'ru' | 'en' | 'tg';

export const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'ru', label: 'Русский' },
  { code: 'tg', label: 'Тоҷикӣ' },
  { code: 'en', label: 'English' },
];

export type TranslationKey =
  | 'appName'
  | 'appSubtitle'
  | 'email'
  | 'password'
  | 'nameInChat'
  | 'login'
  | 'loggingIn'
  | 'register'
  | 'registering'
  | 'logout'
  | 'noAccount'
  | 'hasAccount'
  | 'or'
  | 'welcome'
  | 'welcomeDesc'
  | 'startSearch'
  | 'searching'
  | 'searchingDesc'
  | 'cancel'
  | 'chatWith'
  | 'partnerLeft'
  | 'partnerDisconnected'
  | 'next'
  | 'stop'
  | 'you'
  | 'send'
  | 'messagePlaceholder'
  | 'matchedWith'
  | 'invalidCredentials'
  | 'emailPasswordRequired'
  | 'useGoogleLogin'
  | 'emailExists'
  | 'passwordTooShort'
  | 'fillAllFields'
  | 'loginError'
  | 'registerError'
  | 'connectionError'
  | 'googleNotConfigured'
  | 'googleCancelled'
  | 'invalidGoogleToken'
  | 'googleAuthError'
  | 'googleLoginError'
  | 'loginWithGoogle'
  | 'registerWithGoogle'
  | 'googleRegistrationError'
  | 'yourName'
  | 'passwordMin'
  | 'profileSetup'
  | 'profileSetupDesc'
  | 'myGender'
  | 'searchGenderLabel'
  | 'myAge'
  | 'ageFrom'
  | 'ageTo'
  | 'male'
  | 'female'
  | 'any'
  | 'saveAndContinue'
  | 'profileError'
  | 'filtersTitle'
  | 'saveFilters'
  | 'filtersSaved';

const translations: Record<Language, Record<TranslationKey, string>> = {
  ru: {
    appName: 'РандомЧат',
    appSubtitle: 'Текстовый чат со случайными людьми',
    email: 'Email',
    password: 'Пароль',
    nameInChat: 'Имя в чате',
    login: 'Войти',
    loggingIn: 'Вход...',
    register: 'Зарегистрироваться',
    registering: 'Регистрация...',
    logout: 'Выйти',
    noAccount: 'Нет аккаунта? Зарегистрироваться',
    hasAccount: 'Уже есть аккаунт? Войти',
    or: 'или',
    welcome: 'Добро пожаловать!',
    welcomeDesc: 'Нажмите кнопку, чтобы найти случайного собеседника для текстового чата.',
    startSearch: 'Начать поиск',
    searching: 'Поиск собеседника...',
    searchingDesc: 'Подождите, пока мы найдём кого-то для вас',
    cancel: 'Отмена',
    chatWith: 'Чат с {name}',
    partnerLeft: 'Собеседник вышел',
    partnerDisconnected: 'Собеседник отключился',
    next: 'Следующий',
    stop: 'Остановить',
    you: 'Вы',
    send: 'Отправить',
    messagePlaceholder: 'Напишите сообщение...',
    matchedWith: 'Вы соединены с {name}. Начните разговор!',
    invalidCredentials: 'Неверный email или пароль',
    emailPasswordRequired: 'Введите email и пароль',
    useGoogleLogin: 'Этот аккаунт зарегистрирован через Google',
    emailExists: 'Этот email уже зарегистрирован',
    passwordTooShort: 'Пароль должен быть минимум 6 символов',
    fillAllFields: 'Заполните все поля',
    loginError: 'Ошибка входа',
    registerError: 'Ошибка регистрации',
    connectionError: 'Ошибка соединения с сервером',
    googleNotConfigured: 'Вход через Google не настроен. Добавьте GOOGLE_CLIENT_ID в .env',
    googleCancelled: 'Вход через Google отменён',
    invalidGoogleToken: 'Неверный Google токен',
    googleAuthError: 'Ошибка Google авторизации',
    googleLoginError: 'Ошибка входа через Google',
    loginWithGoogle: 'Войти через Google',
    registerWithGoogle: 'Регистрация через Google',
    googleRegistrationError: 'Ошибка Google регистрации',
    yourName: 'Ваше имя',
    passwordMin: 'Минимум 6 символов',
    profileSetup: 'Настройка профиля',
    profileSetupDesc: 'Укажите ваш пол, кого ищете и возраст для подбора собеседника',
    myGender: 'Ваш пол',
    searchGenderLabel: 'Кого ищете',
    myAge: 'Ваш возраст',
    ageFrom: 'Возраст от',
    ageTo: 'Возраст до',
    male: 'Мужской',
    female: 'Женский',
    any: 'Любой',
    saveAndContinue: 'Сохранить и продолжить',
    profileError: 'Ошибка сохранения профиля',
    filtersTitle: 'Фильтры поиска',
    saveFilters: 'Сохранить фильтры',
    filtersSaved: 'Фильтры сохранены',
  },
  en: {
    appName: 'RandomChat',
    appSubtitle: 'Text chat with random people',
    email: 'Email',
    password: 'Password',
    nameInChat: 'Chat name',
    login: 'Log in',
    loggingIn: 'Logging in...',
    register: 'Sign up',
    registering: 'Signing up...',
    logout: 'Log out',
    noAccount: "Don't have an account? Sign up",
    hasAccount: 'Already have an account? Log in',
    or: 'or',
    welcome: 'Welcome!',
    welcomeDesc: 'Press the button to find a random partner for text chat.',
    startSearch: 'Start search',
    searching: 'Searching for a partner...',
    searchingDesc: 'Please wait while we find someone for you',
    cancel: 'Cancel',
    chatWith: 'Chat with {name}',
    partnerLeft: 'Partner left',
    partnerDisconnected: 'Partner disconnected',
    next: 'Next',
    stop: 'Stop',
    you: 'You',
    send: 'Send',
    messagePlaceholder: 'Type a message...',
    matchedWith: 'You are connected with {name}. Start chatting!',
    invalidCredentials: 'Invalid email or password',
    emailPasswordRequired: 'Enter email and password',
    useGoogleLogin: 'This account is registered with Google',
    emailExists: 'This email is already registered',
    passwordTooShort: 'Password must be at least 6 characters',
    fillAllFields: 'Fill in all fields',
    loginError: 'Login error',
    registerError: 'Registration error',
    connectionError: 'Connection error',
    googleNotConfigured: 'Google sign-in is not configured. Add GOOGLE_CLIENT_ID to .env',
    googleCancelled: 'Google sign-in cancelled',
    invalidGoogleToken: 'Invalid Google token',
    googleAuthError: 'Google authorization error',
    googleLoginError: 'Google sign-in error',
    loginWithGoogle: 'Sign in with Google',
    registerWithGoogle: 'Sign up with Google',
    googleRegistrationError: 'Google registration error',
    yourName: 'Your name',
    passwordMin: 'Minimum 6 characters',
    profileSetup: 'Profile setup',
    profileSetupDesc: 'Set your gender, who you are looking for, and age for matching',
    myGender: 'Your gender',
    searchGenderLabel: 'Looking for',
    myAge: 'Your age',
    ageFrom: 'Age from',
    ageTo: 'Age to',
    male: 'Male',
    female: 'Female',
    any: 'Any',
    saveAndContinue: 'Save and continue',
    profileError: 'Failed to save profile',
    filtersTitle: 'Search filters',
    saveFilters: 'Save filters',
    filtersSaved: 'Filters saved',
  },
  tg: {
    appName: 'РандомЧат',
    appSubtitle: 'Чати матнӣ бо одамони тасодуфӣ',
    email: 'Email',
    password: 'Рамз',
    nameInChat: 'Ном дар чат',
    login: 'Вуруд',
    loggingIn: 'Вуруд...',
    register: 'Сабти ном',
    registering: 'Сабти ном...',
    logout: 'Баромад',
    noAccount: 'Ҳисоб надоред? Сабти ном кунед',
    hasAccount: 'Аллакай ҳисоб доред? Вуруд',
    or: 'ё',
    welcome: 'Хуш омадед!',
    welcomeDesc: 'Тугмаро пахш кунед, то собеседникро барои чати матнӣ пайдо кунед.',
    startSearch: 'Оғози ҷустуҷӯ',
    searching: 'Ҷустуҷӯи собеседник...',
    searchingDesc: 'Интизор шавед, мо касеро барои шумо меҷӯем',
    cancel: 'Бекор кардан',
    chatWith: 'Чат бо {name}',
    partnerLeft: 'Собеседник баромад',
    partnerDisconnected: 'Собеседник қатъ шуд',
    next: 'Навбатӣ',
    stop: 'Қатъ кардан',
    you: 'Шумо',
    send: 'Ирсол',
    messagePlaceholder: 'Паём навишед...',
    matchedWith: 'Шумо бо {name} пайваст шудед. Суҳбатро оғоз кунед!',
    invalidCredentials: 'Email ё рамз нодуруст',
    emailPasswordRequired: 'Email ва рамзро ворид кунед',
    useGoogleLogin: 'Ин ҳисоб тавассути Google сабти ном шудааст',
    emailExists: 'Ин email аллакай сабти ном шудааст',
    passwordTooShort: 'Рамз бояд ҳадди ақал 6 аломат бошад',
    fillAllFields: 'Ҳамаи майдонҳоро пур кунед',
    loginError: 'Хатои вуруд',
    registerError: 'Хатои сабти ном',
    connectionError: 'Хатои пайвастшавӣ ба сервер',
    googleNotConfigured: 'Вуруд тавассути Google танзим нашудааст. GOOGLE_CLIENT_ID-ро ба .env илова кунед',
    googleCancelled: 'Вуруд тавассути Google бекор шуд',
    invalidGoogleToken: 'Токени Google нодуруст',
    googleAuthError: 'Хатои авторизатсияи Google',
    googleLoginError: 'Хатои вуруд тавассути Google',
    loginWithGoogle: 'Вуруд тавассути Google',
    registerWithGoogle: 'Сабти ном тавассути Google',
    googleRegistrationError: 'Хатои сабти ном тавассути Google',
    yourName: 'Номи шумо',
    passwordMin: 'Ҳадди ақал 6 аломат',
    profileSetup: 'Танзими профил',
    profileSetupDesc: 'Ҷинс, собеседник ва синну солро интихоб кунед',
    myGender: 'Ҷинси шумо',
    searchGenderLabel: 'Киеро ҷустуҷӯ мекунед',
    myAge: 'Синну соли шумо',
    ageFrom: 'Синну сол аз',
    ageTo: 'Синну сол то',
    male: 'Мард',
    female: 'Зан',
    any: 'Ҳар як',
    saveAndContinue: 'Захира ва идома',
    profileError: 'Хатои захираи профил',
    filtersTitle: 'Филтрҳои ҷустуҷӯ',
    saveFilters: 'Захираи филтрҳо',
    filtersSaved: 'Филтрҳо захира шуданд',
  },
};

export function t(
  lang: Language,
  key: TranslationKey,
  params?: Record<string, string>
): string {
  let text = translations[lang][key];
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(`{${k}}`, v);
    }
  }
  return text;
}

export const ERROR_KEY_MAP: Record<string, TranslationKey> = {
  INVALID_CREDENTIALS: 'invalidCredentials',
  EMAIL_PASSWORD_REQUIRED: 'emailPasswordRequired',
  USE_GOOGLE_LOGIN: 'useGoogleLogin',
  EMAIL_EXISTS: 'emailExists',
  PASSWORD_TOO_SHORT: 'passwordTooShort',
  EMAIL_PASSWORD_NAME_REQUIRED: 'fillAllFields',
  GOOGLE_NOT_CONFIGURED: 'googleNotConfigured',
  INVALID_GOOGLE_TOKEN: 'invalidGoogleToken',
  GOOGLE_TOKEN_REQUIRED: 'googleAuthError',
};
