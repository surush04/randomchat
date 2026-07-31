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
  | 'messageSent'
  | 'messageSeen'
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
  | 'filtersSaved'
  | 'adminTitle'
  | 'adminBackToChat'
  | 'adminPanel'
  | 'adminTotalUsers'
  | 'adminOnline'
  | 'adminActiveChats'
  | 'adminInQueue'
  | 'adminToday'
  | 'adminBanned'
  | 'adminMaleUsers'
  | 'adminFemaleUsers'
  | 'adminSearchPlaceholder'
  | 'adminSearch'
  | 'adminLoading'
  | 'adminNoUsers'
  | 'adminRegistered'
  | 'adminAuthType'
  | 'adminStatus'
  | 'adminActions'
  | 'adminRoleAdmin'
  | 'adminBannedLabel'
  | 'adminActiveLabel'
  | 'adminBan'
  | 'adminUnban'
  | 'adminDelete'
  | 'adminBanConfirm'
  | 'adminUnbanConfirm'
  | 'adminDeleteConfirm'
  | 'accountBanned'
  | 'adminLogin'
  | 'adminLoginDesc'
  | 'adminAccessDenied'
  | 'termsTitle'
  | 'termsSubtitle'
  | 'termsOfService'
  | 'privacyPolicy'
  | 'termsAgree'
  | 'termsAcceptButton'
  | 'termsAccepting'
  | 'termsAcceptError'
  | 'moderationViolation'
  | 'moderationWarning'
  | 'reportUser'
  | 'reportReason'
  | 'reportSent'
  | 'adminTabUsers'
  | 'adminTabWords'
  | 'adminTabReports'
  | 'adminTabLogs'
  | 'adminAddWord'
  | 'adminWord'
  | 'adminCategory';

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
    messageSent: 'Отправлено',
    messageSeen: 'Прочитано',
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
    adminTitle: 'Админ-панель',
    adminBackToChat: '← К чату',
    adminPanel: 'Админ',
    adminTotalUsers: 'Всего пользователей',
    adminOnline: 'Онлайн',
    adminActiveChats: 'Активных чатов',
    adminInQueue: 'В очереди',
    adminToday: 'Сегодня',
    adminBanned: 'Заблокировано',
    adminMaleUsers: 'Мужчины',
    adminFemaleUsers: 'Женщины',
    adminSearchPlaceholder: 'Поиск по email или имени...',
    adminSearch: 'Найти',
    adminLoading: 'Загрузка...',
    adminNoUsers: 'Пользователи не найдены',
    adminRegistered: 'Регистрация',
    adminAuthType: 'Вход',
    adminStatus: 'Статус',
    adminActions: 'Действия',
    adminRoleAdmin: 'Админ',
    adminBannedLabel: 'Заблокирован',
    adminActiveLabel: 'Активен',
    adminBan: 'Заблокировать',
    adminUnban: 'Разблокировать',
    adminDelete: 'Удалить',
    adminBanConfirm: 'Заблокировать этого пользователя?',
    adminUnbanConfirm: 'Разблокировать этого пользователя?',
    adminDeleteConfirm: 'Удалить пользователя навсегда?',
    accountBanned: 'Ваш аккаунт заблокирован',
    adminLogin: 'Войти в админку',
    adminLoginDesc: 'Вход только для администраторов',
    adminAccessDenied: 'Доступ запрещён. Нужны права администратора',
    termsTitle: 'Правила и конфиденциальность',
    termsSubtitle: 'Примите условия перед использованием сервиса',
    termsOfService: 'Условия использования',
    privacyPolicy: 'Политика конфиденциальности',
    termsAgree: 'Я принимаю Условия использования и Политику конфиденциальности',
    termsAcceptButton: 'Принять и продолжить',
    termsAccepting: 'Сохранение...',
    termsAcceptError: 'Не удалось принять условия',
    moderationViolation: 'Это сообщение нарушает правила сообщества.',
    moderationWarning: 'Предупреждение: следующее нарушение приведёт к ограничениям.',
    reportUser: 'Пожаловаться',
    reportReason: 'Причина жалобы (необязательно)',
    reportSent: 'Жалоба отправлена',
    adminTabUsers: 'Пользователи',
    adminTabWords: 'Слова',
    adminTabReports: 'Жалобы',
    adminTabLogs: 'Логи',
    adminAddWord: 'Добавить',
    adminWord: 'Слово',
    adminCategory: 'Категория',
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
    messageSent: 'Sent',
    messageSeen: 'Seen',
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
    adminTitle: 'Admin panel',
    adminBackToChat: '← Back to chat',
    adminPanel: 'Admin',
    adminTotalUsers: 'Total users',
    adminOnline: 'Online',
    adminActiveChats: 'Active chats',
    adminInQueue: 'In queue',
    adminToday: 'Today',
    adminBanned: 'Banned',
    adminMaleUsers: 'Male',
    adminFemaleUsers: 'Female',
    adminSearchPlaceholder: 'Search by email or name...',
    adminSearch: 'Search',
    adminLoading: 'Loading...',
    adminNoUsers: 'No users found',
    adminRegistered: 'Registered',
    adminAuthType: 'Auth',
    adminStatus: 'Status',
    adminActions: 'Actions',
    adminRoleAdmin: 'Admin',
    adminBannedLabel: 'Banned',
    adminActiveLabel: 'Active',
    adminBan: 'Ban',
    adminUnban: 'Unban',
    adminDelete: 'Delete',
    adminBanConfirm: 'Ban this user?',
    adminUnbanConfirm: 'Unban this user?',
    adminDeleteConfirm: 'Delete this user permanently?',
    accountBanned: 'Your account has been banned',
    adminLogin: 'Sign in to admin',
    adminLoginDesc: 'Administrators only',
    adminAccessDenied: 'Access denied. Admin privileges required',
    termsTitle: 'Terms and Privacy',
    termsSubtitle: 'Accept before using the service',
    termsOfService: 'Terms of Service',
    privacyPolicy: 'Privacy Policy',
    termsAgree: 'I accept the Terms of Service and Privacy Policy',
    termsAcceptButton: 'Accept and continue',
    termsAccepting: 'Saving...',
    termsAcceptError: 'Failed to accept terms',
    moderationViolation: 'This message violates community rules.',
    moderationWarning: 'Warning: next violation will lead to restrictions.',
    reportUser: 'Report',
    reportReason: 'Report reason (optional)',
    reportSent: 'Report submitted',
    adminTabUsers: 'Users',
    adminTabWords: 'Words',
    adminTabReports: 'Reports',
    adminTabLogs: 'Logs',
    adminAddWord: 'Add',
    adminWord: 'Word',
    adminCategory: 'Category',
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
    messageSent: 'Фиристода шуд',
    messageSeen: 'Дида шуд',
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
    adminTitle: 'Панели админ',
    adminBackToChat: '← Ба чат',
    adminPanel: 'Админ',
    adminTotalUsers: 'Ҳамаи корбарон',
    adminOnline: 'Онлайн',
    adminActiveChats: 'Чатҳои фаъол',
    adminInQueue: 'Дар навбат',
    adminToday: 'Имрӯз',
    adminBanned: 'Блокшуда',
    adminMaleUsers: 'Мардон',
    adminFemaleUsers: 'Занон',
    adminSearchPlaceholder: 'Ҷустуҷӯ бо email ё ном...',
    adminSearch: 'Ҷустуҷӯ',
    adminLoading: 'Бор шуда истодааст...',
    adminNoUsers: 'Корбар ёфт нашуд',
    adminRegistered: 'Сабти ном',
    adminAuthType: 'Вуруд',
    adminStatus: 'Ҳолат',
    adminActions: 'Амалҳо',
    adminRoleAdmin: 'Админ',
    adminBannedLabel: 'Блокшуда',
    adminActiveLabel: 'Фаъол',
    adminBan: 'Блок кардан',
    adminUnban: 'Кушодан',
    adminDelete: 'Нест кардан',
    adminBanConfirm: 'Ин корбарро блок кунем?',
    adminUnbanConfirm: 'Блокро кушоем?',
    adminDeleteConfirm: 'Корбарро доим нест кунем?',
    accountBanned: 'Ҳисоби шумо блок шудааст',
    adminLogin: 'Вуруд ба админ',
    adminLoginDesc: 'Танҳо барои администраторон',
    adminAccessDenied: 'Дастрасӣ мамнӯъ. Ҳуқуқи админ лозим аст',
    termsTitle: 'Қоидаҳо ва махфият',
    termsSubtitle: 'Пеш аз истифода шартҳоро қабул кунед',
    termsOfService: 'Шартҳои хizmatrasонӣ',
    privacyPolicy: 'Сиёсати махфият',
    termsAgree: 'Ман Шартҳо ва Сиёсати махфиятро қабул мекунам',
    termsAcceptButton: 'Қабул кардан ва идома',
    termsAccepting: 'Захира...',
    termsAcceptError: 'Қабул кардан муваффақ нашуд',
    moderationViolation: 'Ин паём қоидаҳои ҷомеаро вайрон мекунад.',
    moderationWarning: 'Огоҳӣ: вайронкунии навбатӣ маҳдудият меорад.',
    reportUser: 'Report',
    reportReason: 'Сабаб (ихтиёрӣ)',
    reportSent: 'Report фиристода шуд',
    adminTabUsers: 'Корбарон',
    adminTabWords: 'Калимаҳо',
    adminTabReports: 'Reportҳо',
    adminTabLogs: 'Логҳо',
    adminAddWord: 'Илова',
    adminWord: 'Калима',
    adminCategory: 'Категория',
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
  BANNED: 'accountBanned',
};
