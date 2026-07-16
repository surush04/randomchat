import 'dart:convert';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import 'config.dart';

class AuthService {
  static AuthData _parseAuth(Map<String, dynamic> data) {
    final user = data['user'] as Map<String, dynamic>;
    return AuthData(
      token: data['token'],
      userId: user['id'],
      email: user['email'],
      displayName: user['displayName'],
      profileComplete: user['profileComplete'] == true,
      gender: user['gender'],
      searchGender: user['searchGender'],
      age: user['age'],
      searchAgeMin: user['searchAgeMin'],
      searchAgeMax: user['searchAgeMax'],
    );
  }

  static Future<AuthData> register({
    required String email,
    required String password,
    required String displayName,
  }) async {
    final res = await http.post(
      Uri.parse('$apiBaseUrl/api/auth/register'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'email': email,
        'password': password,
        'displayName': displayName,
      }),
    );

    final data = jsonDecode(res.body);
    if (res.statusCode != 200) {
      throw AuthException(data['error'] ?? 'REGISTER_FAILED');
    }

    final auth = _parseAuth(data);
    await _saveAuth(auth);
    return auth;
  }

  static Future<AuthData> login({
    required String email,
    required String password,
  }) async {
    final res = await http.post(
      Uri.parse('$apiBaseUrl/api/auth/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'email': email, 'password': password}),
    );

    final data = jsonDecode(res.body);
    if (res.statusCode != 200) {
      throw AuthException(data['error'] ?? 'LOGIN_FAILED');
    }

    final auth = _parseAuth(data);
    await _saveAuth(auth);
    return auth;
  }

  static Future<AuthData> loginWithGoogle() async {
    if (googleWebClientId.isEmpty) {
      throw AuthException('GOOGLE_NOT_CONFIGURED');
    }

    final googleSignIn = GoogleSignIn(serverClientId: googleWebClientId);
    final account = await googleSignIn.signIn();
    if (account == null) throw AuthException('GOOGLE_CANCELLED');

    final googleAuth = await account.authentication;
    final idToken = googleAuth.idToken;
    if (idToken == null) throw AuthException('INVALID_GOOGLE_TOKEN');

    final res = await http.post(
      Uri.parse('$apiBaseUrl/api/auth/google'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'idToken': idToken}),
    );

    final data = jsonDecode(res.body);
    if (res.statusCode != 200) {
      throw AuthException(data['error'] ?? 'GOOGLE_LOGIN_FAILED');
    }

    final auth = _parseAuth(data);
    await _saveAuth(auth);
    return auth;
  }

  static Future<AuthData> updateProfile({
    required String token,
    required String gender,
    required String searchGender,
    required int age,
    required int searchAgeMin,
    required int searchAgeMax,
  }) async {
    final res = await http.put(
      Uri.parse('$apiBaseUrl/api/auth/profile'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode({
        'gender': gender,
        'searchGender': searchGender,
        'age': age,
        'searchAgeMin': searchAgeMin,
        'searchAgeMax': searchAgeMax,
      }),
    );

    final data = jsonDecode(res.body);
    if (res.statusCode != 200) {
      throw AuthException(data['error'] ?? 'PROFILE_UPDATE_FAILED');
    }

    final user = data['user'] as Map<String, dynamic>;
    final prefs = await SharedPreferences.getInstance();
    final auth = AuthData(
      token: token,
      userId: user['id'],
      email: user['email'],
      displayName: user['displayName'],
      profileComplete: user['profileComplete'] == true,
      gender: user['gender'],
      searchGender: user['searchGender'],
      age: user['age'],
      searchAgeMin: user['searchAgeMin'],
      searchAgeMax: user['searchAgeMax'],
    );
    await _saveAuth(auth);
    return auth;
  }

  static Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();
  }

  static Future<AuthData?> loadStoredAuth() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('token');
    final userId = prefs.getString('userId');
    final email = prefs.getString('email');
    final displayName = prefs.getString('displayName');
    if (token == null || userId == null || email == null || displayName == null) {
      return null;
    }
    return AuthData(
      token: token,
      userId: userId,
      email: email,
      displayName: displayName,
      profileComplete: prefs.getBool('profileComplete') ?? false,
      gender: prefs.getString('gender'),
      searchGender: prefs.getString('searchGender'),
      age: prefs.getInt('age'),
      searchAgeMin: prefs.getInt('searchAgeMin'),
      searchAgeMax: prefs.getInt('searchAgeMax'),
    );
  }

  static Future<void> _saveAuth(AuthData auth) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('token', auth.token);
    await prefs.setString('userId', auth.userId);
    await prefs.setString('email', auth.email);
    await prefs.setString('displayName', auth.displayName);
    await prefs.setBool('profileComplete', auth.profileComplete);
    if (auth.gender != null) await prefs.setString('gender', auth.gender!);
    if (auth.searchGender != null) await prefs.setString('searchGender', auth.searchGender!);
    if (auth.age != null) await prefs.setInt('age', auth.age!);
    if (auth.searchAgeMin != null) await prefs.setInt('searchAgeMin', auth.searchAgeMin!);
    if (auth.searchAgeMax != null) await prefs.setInt('searchAgeMax', auth.searchAgeMax!);
  }
}

class AuthException implements Exception {
  final String code;
  AuthException(this.code);
}
