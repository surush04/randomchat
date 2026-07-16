import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

enum AppLanguage { ru, tg, en }

class LocaleService extends ChangeNotifier {
  static final LocaleService instance = LocaleService._();
  LocaleService._();

  static const _storageKey = 'language';
  AppLanguage _language = AppLanguage.ru;

  AppLanguage get language => _language;

  Future<void> load() async {
    final prefs = await SharedPreferences.getInstance();
    final stored = prefs.getString(_storageKey);
    if (stored == 'en') _language = AppLanguage.en;
    if (stored == 'tg') _language = AppLanguage.tg;
    if (stored == 'ru' || stored == 'uk') _language = AppLanguage.ru;
  }

  Future<void> setLanguage(AppLanguage lang) async {
    _language = lang;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_storageKey, lang.name);
  }
}
