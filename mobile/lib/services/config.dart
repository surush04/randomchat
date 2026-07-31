class AuthData {
  final String token;
  final String userId;
  final String email;
  final String displayName;
  final bool profileComplete;
  final bool termsAccepted;
  final String? gender;
  final String? searchGender;
  final int? age;
  final int? searchAgeMin;
  final int? searchAgeMax;

  AuthData({
    required this.token,
    required this.userId,
    required this.email,
    required this.displayName,
    this.profileComplete = false,
    this.termsAccepted = false,
    this.gender,
    this.searchGender,
    this.age,
    this.searchAgeMin,
    this.searchAgeMax,
  });
}

// For Android emulator use 10.0.2.2 instead of localhost
const String apiBaseUrl = 'http://10.0.2.2:4000';

// Web Client ID from Google Cloud Console (OAuth 2.0)
const String googleWebClientId = '';
