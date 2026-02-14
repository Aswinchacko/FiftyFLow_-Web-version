import 'package:flutter/foundation.dart';
import 'package:flutter/scheduler.dart';
import '../api/client.dart';

class AuthProvider with ChangeNotifier {
  Map<String, dynamic>? _user;
  bool _loading = true;

  Map<String, dynamic>? get user => _user;
  bool get loading => _loading;
  bool get isAuthenticated => _user != null;

  void _safeNotify() {
    SchedulerBinding.instance.addPostFrameCallback((_) {
      if (hasListeners) notifyListeners();
    });
  }

  Future<void> checkAuth() async {
    _loading = true;
    _safeNotify();
    try {
      _user = await ApiClient.getMe();
    } catch (_) {
      _user = null;
    }
    _loading = false;
    _safeNotify();
  }

  Future<void> login(String email, String password) async {
    final data = await ApiClient.login(email, password);
    _user = data['user'] as Map<String, dynamic>? ?? await ApiClient.getMe();
    notifyListeners();
  }

  Future<void> register(String name, String email, String password) async {
    final data = await ApiClient.register(name, email, password);
    _user = data['user'] as Map<String, dynamic>? ?? await ApiClient.getMe();
    notifyListeners();
  }

  Future<void> logout() async {
    await ApiClient.logout();
    _user = null;
    notifyListeners();
  }

  Future<void> updateProfile(Map<String, dynamic> body) async {
    final updated = await ApiClient.putProfile(body);
    if (updated != null) _user = updated;
    notifyListeners();
  }
}
