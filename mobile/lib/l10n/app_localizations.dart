import 'locale_service.dart';

class L10n {
  final AppLanguage lang;

  L10n(this.lang);

  static L10n of(AppLanguage lang) => L10n(lang);

  String get appName => _t('РандомЧат', 'РандомЧат', 'RandomChat');
  String get appSubtitle => _t(
        'Текстовый чат со случайными людьми',
        'Чати матнӣ бо одамони тасодуфӣ',
        'Text chat with random people',
      );
  String get email => 'Email';
  String get password => _t('Пароль', 'Рамз', 'Password');
  String get nameInChat => _t('Имя в чате', 'Ном дар чат', 'Chat name');
  String get login => _t('Войти', 'Вуруд', 'Log in');
  String get loggingIn => _t('Вход...', 'Вуруд...', 'Logging in...');
  String get register => _t('Зарегистрироваться', 'Сабти ном', 'Sign up');
  String get registering => _t('Регистрация...', 'Сабти ном...', 'Signing up...');
  String get logout => _t('Выйти', 'Баромад', 'Log out');
  String get noAccount => _t(
        'Нет аккаунта? Зарегистрироваться',
        'Ҳисоб надоред? Сабти ном кунед',
        "Don't have an account? Sign up",
      );
  String get or => _t('или', 'ё', 'or');
  String get welcome => _t('Добро пожаловать!', 'Хуш омадед!', 'Welcome!');
  String get welcomeDesc => _t(
        'Нажмите кнопку, чтобы найти случайного собеседника.',
        'Тугмаро пахш кунед, то собеседникро пайдо кунед.',
        'Press the button to find a random partner.',
      );
  String get startSearch => _t('Начать поиск', 'Оғози ҷустуҷӯ', 'Start search');
  String get searching =>
      _t('Поиск собеседника...', 'Ҷустуҷӯи собеседник...', 'Searching for a partner...');
  String get cancel => _t('Отмена', 'Бекор кардан', 'Cancel');
  String get partnerLeft =>
      _t('Собеседник вышел', 'Собеседник баромад', 'Partner left');
  String get partnerDisconnected => _t(
        'Собеседник отключился',
        'Собеседник қатъ шуд',
        'Partner disconnected',
      );
  String get next => _t('Следующий', 'Навбатӣ', 'Next');
  String get stop => _t('Остановить', 'Қатъ кардан', 'Stop');
  String get you => _t('Вы', 'Шумо', 'You');
  String get messagePlaceholder =>
      _t('Напишите сообщение...', 'Паём навишед...', 'Type a message...');
  String get loginWithGoogle =>
      _t('Войти через Google', 'Вуруд тавассути Google', 'Sign in with Google');
  String get registerWithGoogle => _t(
        'Регистрация через Google',
        'Сабти ном тавассути Google',
        'Sign up with Google',
      );
  String get connectionError => _t(
        'Ошибка соединения с сервером',
        'Хатои пайвастшавӣ ба сервер',
        'Connection error',
      );
  String get passwordMin => _t(
        'Пароль (мин. 6 символов)',
        'Рамз (ҳадди ақал 6 аломат)',
        'Password (min. 6 chars)',
      );

  String get profileSetup => _t('Настройка профиля', 'Танзими профил', 'Profile setup');
  String get profileSetupDesc => _t(
        'Укажите пол, кого ищете и возраст',
        'Ҷинс, собеседник ва синну солро интихоб кунед',
        'Set gender, who you seek, and age',
      );
  String get myGender => _t('Ваш пол', 'Ҷинси шумо', 'Your gender');
  String get searchGenderLabel => _t('Кого ищете', 'Киеро ҷустуҷӯ мекунед', 'Looking for');
  String get myAge => _t('Ваш возраст', 'Синну соли шумо', 'Your age');
  String get ageFrom => _t('Возраст от', 'Синну сол аз', 'Age from');
  String get ageTo => _t('Возраст до', 'Синну сол то', 'Age to');
  String get male => _t('Мужской', 'Мард', 'Male');
  String get female => _t('Женский', 'Зан', 'Female');
  String get any => _t('Любой', 'Ҳар як', 'Any');
  String get saveAndContinue =>
      _t('Сохранить и продолжить', 'Захира ва идома', 'Save and continue');
  String get profileError =>
      _t('Ошибка сохранения профиля', 'Хатои захираи профил', 'Failed to save profile');
  String get filtersTitle =>
      _t('Фильтры поиска', 'Филтрҳои ҷустуҷӯ', 'Search filters');
  String get saveFilters =>
      _t('Сохранить фильтры', 'Захираи филтрҳо', 'Save filters');
  String get filtersSaved =>
      _t('Фильтры сохранены', 'Филтрҳо захира шуданд', 'Filters saved');

  String chatWith(String name) =>
      _t('Чат с $name', 'Чат бо $name', 'Chat with $name');

  String matchedWith(String name) => _t(
        'Вы соединены с $name. Начните разговор!',
        'Шумо бо $name пайваст шудед. Суҳбатро оғоз кунед!',
        'You are connected with $name. Start chatting!',
      );

  String? errorMessage(String code) {
    const map = {
      'INVALID_CREDENTIALS': (
        'Неверный email или пароль',
        'Email ё рамз нодуруст',
        'Invalid email or password'
      ),
      'EMAIL_PASSWORD_REQUIRED': (
        'Введите email и пароль',
        'Email ва рамзро ворид кунед',
        'Enter email and password'
      ),
      'USE_GOOGLE_LOGIN': (
        'Этот аккаунт зарегистрирован через Google',
        'Ин ҳисоб тавассути Google сабти ном шудааст',
        'This account is registered with Google'
      ),
      'EMAIL_EXISTS': (
        'Этот email уже зарегистрирован',
        'Ин email аллакай сабти ном шудааст',
        'This email is already registered'
      ),
      'PASSWORD_TOO_SHORT': (
        'Пароль должен быть минимум 6 символов',
        'Рамз бояд ҳадди ақал 6 аломат бошад',
        'Password must be at least 6 characters'
      ),
      'EMAIL_PASSWORD_NAME_REQUIRED': (
        'Заполните все поля',
        'Ҳамаи майдонҳоро пур кунед',
        'Fill in all fields'
      ),
      'GOOGLE_NOT_CONFIGURED': (
        'Вход через Google не настроен',
        'Вуруд тавассути Google танзим нашудааст',
        'Google sign-in is not configured'
      ),
      'INVALID_GOOGLE_TOKEN': (
        'Ошибка Google авторизации',
        'Хатои авторизатсияи Google',
        'Google authorization error'
      ),
    };

    final entry = map[code];
    if (entry == null) return null;
    return _t(entry.$1, entry.$2, entry.$3);
  }

  String _t(String ru, String tg, String en) {
    switch (lang) {
      case AppLanguage.tg:
        return tg;
      case AppLanguage.en:
        return en;
      case AppLanguage.ru:
        return ru;
    }
  }
}
