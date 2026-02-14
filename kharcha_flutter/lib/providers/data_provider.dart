import 'package:flutter/foundation.dart';
import '../api/client.dart';
import 'auth_provider.dart';

class DataProvider with ChangeNotifier {
  final AuthProvider auth;
  List<Map<String, dynamic>> _transactions = [];
  double _monthlyBudget = 0;
  Map<String, int> _budgetRule = {'needs': 50, 'wants': 30, 'savings': 20};
  bool _loading = true;
  bool _hasInitiallyLoaded = false;
  String? _error;

  DataProvider({required this.auth}) {
    auth.addListener(_onAuthChange);
  }

  void _onAuthChange() {
    if (!auth.isAuthenticated) {
      _transactions = [];
      _monthlyBudget = 0;
      _budgetRule = {'needs': 50, 'wants': 30, 'savings': 20};
      _hasInitiallyLoaded = false;
    } else {
      fetchData();
    }
  }

  List<Map<String, dynamic>> get transactions => _transactions;
  double get monthlyBudget => _monthlyBudget;
  Map<String, int> get budgetRule => _budgetRule;
  bool get loading => _loading;
  String? get error => _error;

  double get balance => _transactions.fold(0.0, (s, t) => s + ((t['amount'] as num?) ?? 0).toDouble());

  double get dailyChange {
    final now = DateTime.now();
    return _transactions.where((t) {
      final d = DateTime.tryParse(t['date'] ?? '');
      return d != null && d.year == now.year && d.month == now.month && d.day == now.day && ((t['amount'] as num?) ?? 0) > 0;
    }).fold(0.0, (s, t) => s + ((t['amount'] as num?) ?? 0).toDouble());
  }

  Map<String, double> get monthSpending {
    final now = DateTime.now();
    final expenses = _transactions.where((t) {
      final amt = (t['amount'] as num?) ?? 0;
      final d = DateTime.tryParse(t['date'] ?? '');
      return amt < 0 && d != null && d.year == now.year && d.month == now.month;
    }).toList();
    double needs = 0, wants = 0, savings = 0, uncat = 0;
    for (final t in expenses) {
      final cat = t['category'] as String?;
      final amt = ((t['amount'] as num?) ?? 0).abs().toDouble();
      if (cat == 'needs') needs += amt;
      else if (cat == 'wants') wants += amt;
      else if (cat == 'savings') savings += amt;
      else uncat += amt;
    }
    wants += uncat;
    return {'needs': needs, 'wants': wants, 'savings': savings};
  }

  Map<String, double> get budgetLimits => {
        'needs': _monthlyBudget * (_budgetRule['needs'] ?? 50) / 100,
        'wants': _monthlyBudget * (_budgetRule['wants'] ?? 30) / 100,
        'savings': _monthlyBudget * (_budgetRule['savings'] ?? 20) / 100,
      };

  Future<void> fetchData() async {
    if (!auth.isAuthenticated) return;
    _loading = true;
    _error = null;
    notifyListeners();
    try {
      _transactions = (await ApiClient.getTransactions()).map((e) => e as Map<String, dynamic>).toList();
      final budget = await ApiClient.getBudget();
      if (budget != null) {
        _monthlyBudget = ((budget['monthlyBudget'] as num?) ?? 0).toDouble();
        final rule = budget['budgetRule'] as Map<String, dynamic>?;
        if (rule != null) {
          _budgetRule = {
            'needs': (rule['needs'] as num?)?.toInt() ?? 50,
            'wants': (rule['wants'] as num?)?.toInt() ?? 30,
            'savings': (rule['savings'] as num?)?.toInt() ?? 20,
          };
        }
      }
    } catch (e) {
      _error = e.toString();
      _transactions = [];
    }
    _loading = false;
    _hasInitiallyLoaded = true;
    notifyListeners();
  }

  bool get hasInitiallyLoaded => _hasInitiallyLoaded;

  Future<void> setMonthlyBudget(double val) async {
    final prev = _monthlyBudget;
    _monthlyBudget = val;
    notifyListeners();
    try {
      await ApiClient.putBudget({'monthlyBudget': val, 'budgetRule': _budgetRule});
    } catch (_) {
      _monthlyBudget = prev;
      notifyListeners();
    }
  }

  Future<void> setBudgetRule(Map<String, int> rule) async {
    final prev = Map<String, int>.from(_budgetRule);
    _budgetRule = rule;
    notifyListeners();
    try {
      await ApiClient.putBudget({'monthlyBudget': _monthlyBudget, 'budgetRule': rule});
    } catch (_) {
      _budgetRule = prev;
      notifyListeners();
    }
  }

  Future<Map<String, dynamic>> addTransaction(Map<String, dynamic> t) async {
    final icon = t['type'] == 'paid' ? 'wallet' : 'dollar';
    final category = t['type'] == 'paid' ? (t['category'] ?? 'wants') : null;
    final body = {
      'name': t['name'],
      'type': t['type'],
      'amount': ((t['amount'] as num)).toDouble(),
      'icon': t['icon'] ?? icon,
      if (category != null) 'category': category,
    };
    final added = await ApiClient.addTransaction(body);
    _transactions = [added, ..._transactions];
    notifyListeners();
    return added;
  }

  Future<void> updateTransaction(String id, Map<String, dynamic> t) async {
    final body = {
      'name': t['name'],
      'type': t['type'],
      'amount': (t['amount'] as num).toDouble(),
      'icon': t['icon'] ?? 'wallet',
      'category': t['type'] == 'paid' ? (t['category'] ?? 'wants') : null,
    };
    final updated = await ApiClient.updateTransaction(id, body);
    _transactions = _transactions.map((x) => x['id'] == id ? updated : x).toList();
    notifyListeners();
  }

  Future<void> deleteTransaction(String id) async {
    await ApiClient.deleteTransaction(id);
    _transactions = _transactions.where((x) => x['id'] != id).toList();
    notifyListeners();
  }
}
