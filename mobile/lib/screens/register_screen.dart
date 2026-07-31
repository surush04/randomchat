import 'package:flutter/material.dart';
import 'package:randomchat/l10n/app_localizations.dart';
import 'package:randomchat/l10n/locale_service.dart';
import 'package:randomchat/services/auth_service.dart';
import 'package:randomchat/widgets/google_sign_in_button.dart';
import 'package:randomchat/widgets/language_switcher.dart';
import 'package:randomchat/services/config.dart';
import 'chat_screen.dart';
import 'profile_setup_screen.dart';
import 'login_screen.dart';

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _loading = false;
  String? _error;

  Future<void> _register(L10n l10n) async {
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final auth = await AuthService.register(
        email: _emailController.text.trim(),
        password: _passwordController.text,
        displayName: _nameController.text.trim(),
      );
      if (!mounted) return;
      _goToChat(auth);
    } on AuthException catch (e) {
      setState(() => _error = l10n.errorMessage(e.code) ?? l10n.register);
    } catch (_) {
      setState(() => _error = l10n.connectionError);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _goToChat(AuthData auth) {
    Navigator.of(context).pushAndRemoveUntil(
      auth.profileComplete
          ? MaterialPageRoute(builder: (_) => ChatScreen(auth: auth))
          : MaterialPageRoute(builder: (_) => ProfileSetupScreen(auth: auth)),
      (_) => false,
    );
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
          appBar: AppBar(
            automaticallyImplyLeading: false,
            title: Text(l10n.register),
          ),
          body: SafeArea(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                children: [
                  GoogleSignInButton(
                    label: l10n.registerWithGoogle,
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
                    controller: _nameController,
                    decoration: InputDecoration(
                      labelText: l10n.nameInChat,
                      border: const OutlineInputBorder(),
                    ),
                    maxLength: 30,
                  ),
                  const SizedBox(height: 8),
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
                      labelText: l10n.passwordMin,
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
                      onPressed: _loading ? null : () => _register(l10n),
                      child: Text(_loading ? l10n.registering : l10n.register),
                    ),
                  ),
                  const SizedBox(height: 16),
                  TextButton(
                    onPressed: () {
                      Navigator.of(context).pushReplacement(
                        MaterialPageRoute(builder: (_) => const LoginScreen()),
                      );
                    },
                    child: Text(
                      l10n.hasAccount,
                      style: TextStyle(color: Colors.grey[500], fontSize: 13),
                    ),
                  ),
                  const SizedBox(height: 16),
                  const LanguageSwitcher(),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }
}
