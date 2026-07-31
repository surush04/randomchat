import 'package:flutter/material.dart';
import 'l10n/app_localizations.dart';
import 'l10n/locale_service.dart';
import 'screens/terms_accept_screen.dart';
import 'screens/register_screen.dart';
import 'screens/login_screen.dart';
import 'screens/chat_screen.dart';
import 'screens/profile_setup_screen.dart';
import 'services/auth_service.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await LocaleService.instance.load();
  runApp(const RandomChatApp());
}

class RandomChatApp extends StatelessWidget {
  const RandomChatApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: LocaleService.instance,
      builder: (context, _) {
        final l10n = L10n.of(LocaleService.instance.language);
        return MaterialApp(
          title: l10n.appName,
          debugShowCheckedModeBanner: false,
          theme: ThemeData(
            colorScheme: ColorScheme.fromSeed(
              seedColor: const Color(0xFF6366F1),
              brightness: Brightness.dark,
            ),
            useMaterial3: true,
            scaffoldBackgroundColor: const Color(0xFF0F172A),
          ),
          home: const SplashScreen(),
        );
      },
    );
  }
}

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> {
  @override
  void initState() {
    super.initState();
    _checkAuth();
  }

  Future<void> _checkAuth() async {
    final auth = await AuthService.loadStoredAuth();

    if (!mounted) return;

    if (auth != null) {
      if (!auth.termsAccepted) {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(builder: (_) => TermsAcceptScreen(auth: auth)),
        );
        return;
      }
      if (!auth.profileComplete) {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(builder: (_) => ProfileSetupScreen(auth: auth)),
        );
      } else {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(builder: (_) => ChatScreen(auth: auth)),
        );
      }
      return;
    }

    final registered = await AuthService.hasRegistered();
    if (!mounted) return;

    Navigator.of(context).pushReplacement(
      MaterialPageRoute(
        builder: (_) => registered ? const LoginScreen() : const RegisterScreen(),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: Center(
        child: CircularProgressIndicator(),
      ),
    );
  }
}
