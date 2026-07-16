import 'package:flutter/material.dart';

class GoogleIcon extends StatelessWidget {
  final double size;

  const GoogleIcon({super.key, this.size = 22});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: size,
      height: size,
      child: Image.network(
        'https://developers.google.com/identity/images/g-logo.png',
        fit: BoxFit.contain,
        errorBuilder: (_, __, ___) => Icon(Icons.g_mobiledata, size: size),
      ),
    );
  }
}
