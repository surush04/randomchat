import 'package:flutter/material.dart';
import 'package:randomchat/l10n/app_localizations.dart';
import 'package:randomchat/l10n/locale_service.dart';
import 'package:randomchat/services/auth_service.dart';
import 'package:randomchat/services/config.dart';
import 'package:randomchat/widgets/language_switcher.dart';
import 'chat_screen.dart';

class ProfileSetupScreen extends StatefulWidget {
  final AuthData auth;

  const ProfileSetupScreen({super.key, required this.auth});

  @override
  State<ProfileSetupScreen> createState() => _ProfileSetupScreenState();
}

class _ProfileSetupScreenState extends State<ProfileSetupScreen> {
  String _gender = 'male';
  String _searchGender = 'any';
  final _ageController = TextEditingController(text: '18');
  final _ageMinController = TextEditingController(text: '18');
  final _ageMaxController = TextEditingController(text: '35');
  bool _loading = false;
  String? _error;

  Future<void> _save(L10n l10n) async {
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final auth = await AuthService.updateProfile(
        token: widget.auth.token,
        gender: _gender,
        searchGender: _searchGender,
        age: int.parse(_ageController.text),
        searchAgeMin: int.parse(_ageMinController.text),
        searchAgeMax: int.parse(_ageMaxController.text),
      );
      if (!mounted) return;
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (_) => ChatScreen(auth: auth)),
      );
    } on AuthException catch (_) {
      setState(() => _error = l10n.profileError);
    } catch (_) {
      setState(() => _error = l10n.connectionError);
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
          body: SafeArea(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    l10n.profileSetup,
                    style: const TextStyle(fontSize: 28, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  Text(l10n.profileSetupDesc, style: TextStyle(color: Colors.grey[400])),
                  const SizedBox(height: 32),
                  DropdownButtonFormField<String>(
                    value: _gender,
                    decoration: InputDecoration(
                      labelText: l10n.myGender,
                      border: const OutlineInputBorder(),
                    ),
                    items: [
                      DropdownMenuItem(value: 'male', child: Text(l10n.male)),
                      DropdownMenuItem(value: 'female', child: Text(l10n.female)),
                    ],
                    onChanged: (v) => setState(() => _gender = v!),
                  ),
                  const SizedBox(height: 16),
                  DropdownButtonFormField<String>(
                    value: _searchGender,
                    decoration: InputDecoration(
                      labelText: l10n.searchGenderLabel,
                      border: const OutlineInputBorder(),
                    ),
                    items: [
                      DropdownMenuItem(value: 'male', child: Text(l10n.male)),
                      DropdownMenuItem(value: 'female', child: Text(l10n.female)),
                      DropdownMenuItem(value: 'any', child: Text(l10n.any)),
                    ],
                    onChanged: (v) => setState(() => _searchGender = v!),
                  ),
                  const SizedBox(height: 16),
                  TextField(
                    controller: _ageController,
                    decoration: InputDecoration(
                      labelText: l10n.myAge,
                      border: const OutlineInputBorder(),
                    ),
                    keyboardType: TextInputType.number,
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: _ageMinController,
                          decoration: InputDecoration(
                            labelText: l10n.ageFrom,
                            border: const OutlineInputBorder(),
                          ),
                          keyboardType: TextInputType.number,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: TextField(
                          controller: _ageMaxController,
                          decoration: InputDecoration(
                            labelText: l10n.ageTo,
                            border: const OutlineInputBorder(),
                          ),
                          keyboardType: TextInputType.number,
                        ),
                      ),
                    ],
                  ),
                  if (_error != null) ...[
                    const SizedBox(height: 12),
                    Text(_error!, style: const TextStyle(color: Colors.redAccent)),
                  ],
                  const SizedBox(height: 24),
                  FilledButton(
                    onPressed: _loading ? null : () => _save(l10n),
                    child: Text(_loading ? '...' : l10n.saveAndContinue),
                  ),
                  const SizedBox(height: 32),
                  const Center(child: LanguageSwitcher()),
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
    _ageController.dispose();
    _ageMinController.dispose();
    _ageMaxController.dispose();
    super.dispose();
  }
}
