import 'package:flutter/material.dart';
import 'package:randomchat/l10n/app_localizations.dart';
import 'package:randomchat/l10n/locale_service.dart';
import 'package:randomchat/services/auth_service.dart';
import 'package:randomchat/services/config.dart';
import 'chat_screen.dart';
import 'profile_setup_screen.dart';

class TermsAcceptScreen extends StatefulWidget {
  final AuthData auth;

  const TermsAcceptScreen({super.key, required this.auth});

  @override
  State<TermsAcceptScreen> createState() => _TermsAcceptScreenState();
}

class _TermsAcceptScreenState extends State<TermsAcceptScreen> {
  String _terms = '';
  String _privacy = '';
  bool _accepted = false;
  bool _loading = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final lang = LocaleService.instance.language.name;
    final terms = await AuthService.fetchTerms(lang);
    final privacy = await AuthService.fetchPrivacy(lang);
    if (!mounted) return;
    setState(() {
      _terms = terms['content'] ?? '';
      _privacy = privacy['content'] ?? '';
    });
  }

  Future<void> _accept(L10n l10n) async {
    setState(() => _loading = true);
    try {
      await AuthService.acceptTerms(widget.auth.token);
      if (!mounted) return;
      final next = AuthData(
        token: widget.auth.token,
        userId: widget.auth.userId,
        email: widget.auth.email,
        displayName: widget.auth.displayName,
        profileComplete: widget.auth.profileComplete,
        gender: widget.auth.gender,
        searchGender: widget.auth.searchGender,
        age: widget.auth.age,
        searchAgeMin: widget.auth.searchAgeMin,
        searchAgeMax: widget.auth.searchAgeMax,
        termsAccepted: true,
      );
      await AuthService.saveAuthPublic(next);
      if (!next.profileComplete) {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(builder: (_) => ProfileSetupScreen(auth: next)),
        );
      } else {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(builder: (_) => ChatScreen(auth: next)),
        );
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(l10n.termsAcceptError)),
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: LocaleService.instance,
      builder: (context, _) {
        final l10n = L10n.of(LocaleService.instance.language);
        return Scaffold(
          appBar: AppBar(title: Text(l10n.termsTitle)),
          body: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Text(l10n.termsSubtitle),
              const SizedBox(height: 16),
              Text(l10n.termsOfService, style: const TextStyle(fontWeight: FontWeight.bold)),
              Text(_terms),
              const SizedBox(height: 16),
              Text(l10n.privacyPolicy, style: const TextStyle(fontWeight: FontWeight.bold)),
              Text(_privacy),
              CheckboxListTile(
                value: _accepted,
                onChanged: (v) => setState(() => _accepted = v ?? false),
                title: Text(l10n.termsAgree),
              ),
              FilledButton(
                onPressed: !_accepted || _loading ? null : () => _accept(l10n),
                child: Text(_loading ? l10n.termsAccepting : l10n.termsAcceptButton),
              ),
            ],
          ),
        );
      },
    );
  }
}
