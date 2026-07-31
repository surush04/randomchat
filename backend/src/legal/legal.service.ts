import { config } from '../config';

export const CURRENT_TERMS_VERSION = '1.0-tj-2026';

export function getTermsOfService(lang: 'ru' | 'tg' | 'en' = 'tg') {
  const texts = {
    tg: {
      title: 'Шартҳои хizmatrasонӣ',
      version: CURRENT_TERMS_VERSION,
      content: `Шартҳои истифодаи RandomChat

1. Ин хizmat барои муошират бо одамони тасодуфӣ пешбинӣ шудааст.
2. Шумо розӣ мешавед, ки қонунгузории Ҷумҳурии Тоҷикистон, аз ҷумла Қонуни ахлоқи муошират дар шабака, роҳнамоиҳои Ҳукумати ҶТ ва меъёрҳои ҳифзи маълумоти шахсӣ-ро риоя кунед.
3. Манъ аст: таҳқир, нафрат, таҳдид, терроризм, экстремизм, порнография, озори кӯдакон, қаллобӣ, спам, маводи мухаддир ва дигар мазмуни ғайриqонунӣ.
4. Паёмҳо модератсия мешаванд. Вайронкунӣ ба огоҳӣ, mute, боздошт ё бекор кардани доимии аккаунт оварда мерасонад.
5. Шумо метавонед корбарро report кунед. Пас аз 5 report аккаунт то баррасии админ муваққатан маҳкам мешавад.
6. Истифодаи хizmat дар синни қонунӣ (аз 13 сол) иҷозат дода мешавад бо розигии волидайн, агар синни шумо аз 18 кам бошад.
7. Мо ҳуқуқ дорем хizmatро барои вайронкунии қоидаҳо қатъ ё маҳдуд кунем.`,
    },
    ru: {
      title: 'Условия использования',
      version: CURRENT_TERMS_VERSION,
      content: `Условия использования RandomChat

1. Сервис предназначен для текстового общения со случайными собеседниками.
2. Вы обязуетесь соблюдать законодательство Республики Таджикистан, включая нормы сетевой этики, требования по защите персональных данных и запрет на противоправный контент.
3. Запрещены: оскорбления, hate speech, угрозы, терроризм, экстремизм, порнография, контент с участием несовершеннолетних, мошенничество, спам, наркотики и иные нарушения.
4. Сообщения проходят модерацию. Нарушения ведут к предупреждению, mute, блокировке или permanent ban.
5. Доступна жалоба на пользователя. После 5 жалоб аккаунт временно блокируется до проверки администратором.
6. Сервис доступен пользователям от 13 лет с согласия родителей, если пользователь младше 18.
7. Администрация вправе ограничить доступ при нарушении правил.`,
    },
    en: {
      title: 'Terms of Service',
      version: CURRENT_TERMS_VERSION,
      content: `RandomChat Terms of Service

1. This service provides random text chat.
2. You agree to comply with the laws of the Republic of Tajikistan, including online conduct rules and personal data protection requirements.
3. Prohibited content includes insults, hate speech, threats, terrorism, extremism, pornography, child exploitation, fraud, spam, drugs, and other illegal content.
4. Messages are moderated. Violations may result in warnings, mutes, temporary bans, or permanent bans.
5. Users may report others. After 5 reports an account is temporarily suspended pending admin review.
6. Minimum age is 13 with parental consent if under 18.
7. We may restrict access for rule violations.`,
    },
  };

  return texts[lang];
}

export function getPrivacyPolicy(lang: 'ru' | 'tg' | 'en' = 'tg') {
  const texts = {
    tg: {
      title: 'Сиёсати махфият',
      version: CURRENT_TERMS_VERSION,
      content: `Сиёсати махфият RandomChat

1. Мо email, номи намоиш, профил, IP, device ва маълумоти модератсияро ҷамъovarӣ мекунем.
2. Маълумот барои аутентификатсия, модератсия, амният ва риояи қонун истифода мешавад.
3. Паёмҳои чат ба таври доимӣ нигоҳ дошта намешаванд, аммо вайронкуниҳо дар Moderation Logs сабт мегарданд.
4. Мо маълумотро ба тарафи сеюм намефурӯшем, магар дар асоси талаби қонуни ҶТ.
5. Шумо метавонед дастрасии маълумоти худро тавассути админ ё нест кардани аккаунт дархост кунед.`,
    },
    ru: {
      title: 'Политика конфиденциальности',
      version: CURRENT_TERMS_VERSION,
      content: `Политика конфиденциальности RandomChat

1. Мы обрабатываем email, имя, профиль, IP, устройство и данные модерации.
2. Данные используются для авторизации, модерации, безопасности и соблюдения закона.
3. Сообщения чата не хранятся постоянно, но нарушения фиксируются в Moderation Logs.
4. Мы не продаём данные третьим лицам, кроме случаев, предусмотренных законодательством РТ.
5. Вы можете запросить удаление аккаунта и связанных данных.`,
    },
    en: {
      title: 'Privacy Policy',
      version: CURRENT_TERMS_VERSION,
      content: `RandomChat Privacy Policy

1. We process email, display name, profile, IP, device, and moderation data.
2. Data is used for authentication, moderation, security, and legal compliance.
3. Chat messages are not permanently stored, but violations are logged for moderation.
4. We do not sell personal data except where required by Tajik law.
5. You may request account deletion and related data removal.`,
    },
  };

  return texts[lang];
}

export function hasAcceptedCurrentTerms(user: {
  termsAcceptedAt: Date | null;
  termsVersion: string | null;
}) {
  return (
    !!user.termsAcceptedAt &&
    user.termsVersion === CURRENT_TERMS_VERSION
  );
}
