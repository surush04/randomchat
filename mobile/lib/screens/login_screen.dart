import 'package:flutter/material.dart';
import 'package:randomchat/l10n/app_localizations.dart';
import 'package:randomchat/l10n/locale_service.dart';
import 'package:randomchat/services/auth_service.dart';
import 'package:randomchat/services/config.dart';
import 'package:randomchat/widgets/google_sign_in_button.dart';
import 'package:randomchat/widgets/language_switcher.dart';
import 'register_screen.dart';
import 'chat_screen.dart';
import 'profile_setup_screen.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _loading = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadLastEmail();
  }

  Future<void> _loadLastEmail() async {
    final email = await AuthService.loadLastEmail();
    if (email != null && mounted) {
      _emailController.text = email;
    }
  }

  Future<void> _login(L10n l10n) async {
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final auth = await AuthService.login(
        email: _emailController.text.trim(),
        password: _passwordController.text,
      );
      if (!mounted) return;
      _goToChat(auth);
    } on AuthException catch (e) {
      setState(() => _error = l10n.errorMessage(e.code) ?? l10n.login);
    } catch (_) {
      setState(() => _error = l10n.connectionError);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _goToChat(AuthData auth) {
    final route = auth.profileComplete
        ? MaterialPageRoute(builder: (_) => ChatScreen(auth: auth))
        : MaterialPageRoute(builder: (_) => ProfileSetupScreen(auth: auth));
    Navigator.of(context).pushReplacement(route);
  }

  String _googleError(L10n l10n, String code) {
    if (code == 'CONNECTION_ERROR') return l10n.connectionError;
    return l10n.errorMessage(code) ?? l10n.connectionError;
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: LocaleService.instance,
      builder: (context, _) {
        final l10n = L10n.of(LocaleService.instance.language);

        return Scaffold(
          body: SafeArea(
            child: Center(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(24),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                        Text(
                          l10n.appName,
                          style: const TextStyle(fontSize: 32, fontWeight: FontWeight.bold),
                        ),
                        const SizedBox(height: 8),
                        Text(l10n.appSubtitle, style: TextStyle(color: Colors.grey[400])),
                        const SizedBox(height: 40),
                        GoogleSignInButton(
                          label: l10n.loginWithGoogle,
                          onAuth: _goToChat,
                          errorText: (code) => _googleError(l10n, code),
                        ),
                        const SizedBox(height: 20),
                        Row(
                          children: [
                            const Expanded(child: Divider()),
                            Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 12),
                              child: Text(l10n.or, style: TextStyle(color: Colors.grey[500])),
                            ),
                            const Expanded(child: Divider()),
                          ],
                        ),
                        const SizedBox(height: 20),
                        TextField(
                          controller: _emailController,
                          decoration: InputDecoration(
                            labelText: l10n.email,
                            border: const OutlineInputBorder(),
                          ),
                          keyboardType: TextInputType.emailAddress,
                        ),
                        const SizedBox(height: 16),
                        TextField(
                          controller: _passwordController,
                          decoration: InputDecoration(
                            labelText: l10n.password,
                            border: const OutlineInputBorder(),
                          ),
                          obscureText: true,
                        ),
                        if (_error != null) ...[
                          const SizedBox(height: 12),
                          Text(_error!, style: const TextStyle(color: Colors.redAccent)),
                        ],
                        const SizedBox(height: 24),
                        SizedBox(
                          width: double.infinity,
                          height: 48,
                          child: FilledButton(
                            onPressed: _loading ? null : () => _login(l10n),
                            child: Text(_loading ? l10n.loggingIn : l10n.login),
                          ),
                        ),
                        const SizedBox(height: 16),
                        TextButton(
                          onPressed: () {
                            Navigator.of(context).push(
                              MaterialPageRoute(builder: (_) => const RegisterScreen()),
                            );
                          },
                          child: Text(l10n.noAccount),
                        ),
                        const SizedBox(height: 24),
                        const LanguageSwitcher(),
                      ],
                    ),
                  ),
                ),
              ),
            );
      },
    );
  }

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }
}
