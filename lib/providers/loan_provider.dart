import 'package:flutter/foundation.dart';

import '../data/database_helper.dart';
import '../models/loan_settings.dart';

class LoanProvider extends ChangeNotifier {
  final DatabaseHelper _db;

  LoanSettings _settings = LoanSettings.defaults();
  bool _loading = true;

  LoanProvider({DatabaseHelper? db}) : _db = db ?? DatabaseHelper.instance;

  bool get isLoading => _loading;
  LoanSettings get settings => _settings;

  Future<void> load() async {
    final saved = await _db.fetchSettings();
    if (saved != null) {
      _settings = saved;
    } else {
      _settings = LoanSettings.defaults();
      await _db.saveSettings(_settings);
    }
    _loading = false;
    notifyListeners();
  }

  Future<void> updateSettings(LoanSettings settings) async {
    _settings = settings;
    await _db.saveSettings(settings);
    notifyListeners();
  }

  /// Remaining balance and projected payoff date, given how much has
  /// actually been repaid so far and the average weekly repayment rate.
  LoanProjection project({required double totalRepaid, required int weeksElapsed}) {
    final remaining = (_settings.principal - totalRepaid).clamp(0, _settings.principal).toDouble();
    final percentPaid = _settings.principal == 0
        ? 0.0
        : (totalRepaid / _settings.principal).clamp(0.0, 1.0);

    final averageWeeklyRate = weeksElapsed > 0 ? totalRepaid / weeksElapsed : 0.0;
    final effectiveRate = averageWeeklyRate > 0 ? averageWeeklyRate : _settings.weeklyLoanTarget;

    final weeksRemaining = remaining <= 0 ? 0 : (remaining / effectiveRate).ceil();
    final payoffDate = DateTime.now().add(Duration(days: weeksRemaining * 7));

    return LoanProjection(
      remainingBalance: remaining,
      percentPaid: percentPaid,
      weeksRemaining: weeksRemaining,
      projectedPayoffDate: payoffDate,
      isPaidOff: remaining <= 0,
    );
  }
}

class LoanProjection {
  final double remainingBalance;
  final double percentPaid;
  final int weeksRemaining;
  final DateTime projectedPayoffDate;
  final bool isPaidOff;

  const LoanProjection({
    required this.remainingBalance,
    required this.percentPaid,
    required this.weeksRemaining,
    required this.projectedPayoffDate,
    required this.isPaidOff,
  });
}
