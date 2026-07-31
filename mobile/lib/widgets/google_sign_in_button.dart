import 'package:flutter/material.dart';
import 'package:randomchat/services/auth_service.dart';
import 'package:randomchat/services/config.dart';
import 'google_icon.dart';

class GoogleSignInButton extends StatefulWidget {
  final String label;
  final void Function(AuthData auth) onAuth;
  final String Function(String code) errorText;

  const GoogleSignInButton({
    super.key,
    required this.label,
    required this.onAuth,
    required this.errorText,
  });

  @override
  State<GoogleSignInButton> createState() => _GoogleSignInButtonState();
}

class _GoogleSignInButtonState extends State<GoogleSignInButton> {
  bool _loading = false;

  Future<void> _handlePress() async {
    setState(() => _loading = true);
    try {
      final auth = await AuthService.loginWithGoogle();
      if (!mounted) return;
      widget.onAuth(auth);
    } on AuthException catch (e) {
      if (e.code != 'GOOGLE_CANCELLED' && mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(widget.errorText(e.code))),
        );
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(widget.errorText('CONNECTION_ERROR'))),
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: double.infinity,
      height: 48,
      child: OutlinedButton(
        onPressed: _loading ? null : _handlePress,
        style: OutlinedButton.styleFrom(
          backgroundColor: Colors.white,
          foregroundColor: const Color(0xFF1F2937),
          side: const BorderSide(color: Color(0xFFD1D5DB)),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        ),
        child: _loading
            ? const SizedBox(
                width: 22,
                height: 22,
                child: CircularProgressIndicator(strokeWidth: 2),
              )
            : Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const GoogleIcon(),
                  const SizedBox(width: 12),
                  Text(widget.label, style: const TextStyle(fontWeight: FontWeight.w500)),
                ],
              ),
      ),
    );
  }
}
