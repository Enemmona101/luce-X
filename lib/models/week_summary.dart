import 'loan_settings.dart';
import 'loan_transaction.dart';
import 'transaction_category.dart';

/// Aggregated totals for a single Monday-Sunday week.
class WeekSummary {
  final int weekNumber;
  final DateTime weekStart;
  final Map<TransactionCategory, double> totals;
  final List<LoanTransaction> transactions;

  WeekSummary({
    required this.weekNumber,
    required this.weekStart,
    required this.totals,
    required this.transactions,
  });

  double totalFor(TransactionCategory category) => totals[category] ?? 0;

  double get income => totalFor(TransactionCategory.income);
  double get loanRepayment => totalFor(TransactionCategory.loanRepayment);
  double get lumpSum => totalFor(TransactionCategory.lumpSum);
  double get fuel => totalFor(TransactionCategory.fuel);
  double get maintenance => totalFor(TransactionCategory.maintenance);
  double get driverPay => totalFor(TransactionCategory.driverPay);
  double get other => totalFor(TransactionCategory.other);

  double get totalAllocated =>
      loanRepayment + lumpSum + fuel + maintenance + driverPay + other;

  /// Income left over (or short) once every category has been allocated.
  double get net => income - totalAllocated;

  bool metTarget(LoanSettings settings) {
    return loanRepayment >= settings.weeklyLoanTarget &&
        fuel >= settings.weeklyFuelTarget &&
        maintenance >= settings.weeklyMaintenanceTarget &&
        driverPay >= settings.weeklyDriverPayTarget;
  }
}
