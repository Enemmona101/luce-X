import 'package:flutter_test/flutter_test.dart';

import 'package:loan_repayment_tracker/models/loan_settings.dart';
import 'package:loan_repayment_tracker/models/week_summary.dart';
import 'package:loan_repayment_tracker/models/transaction_category.dart';
import 'package:loan_repayment_tracker/utils/currency.dart';
import 'package:loan_repayment_tracker/utils/week_utils.dart';

void main() {
  group('WeekUtils', () {
    test('startOfWeek returns the Monday of the given date', () {
      final wednesday = DateTime(2026, 7, 15); // a Wednesday
      final monday = WeekUtils.startOfWeek(wednesday);
      expect(monday.weekday, DateTime.monday);
      expect(monday, DateTime(2026, 7, 13));
    });

    test('weekNumber counts the starting week as 1', () {
      final loanStart = DateTime(2026, 1, 5); // a Monday
      expect(WeekUtils.weekNumber(loanStart, DateTime(2026, 1, 5)), 1);
      expect(WeekUtils.weekNumber(loanStart, DateTime(2026, 1, 11)), 1);
      expect(WeekUtils.weekNumber(loanStart, DateTime(2026, 1, 12)), 2);
    });
  });

  group('CurrencyFormatter', () {
    test('formats with thousands separators', () {
      const formatter = CurrencyFormatter('₦');
      expect(formatter.format(7200000), '₦7,200,000');
      expect(formatter.format(-40000), '-₦40,000');
    });

    test('formatCompact abbreviates large amounts', () {
      const formatter = CurrencyFormatter('₦');
      expect(formatter.formatCompact(7200000), '₦7.20M');
      expect(formatter.formatCompact(40000), '₦40.0K');
    });
  });

  group('WeekSummary', () {
    test('metTarget requires every weekly category to hit its target', () {
      final summary = WeekSummary(
        weekNumber: 1,
        weekStart: DateTime(2026, 1, 5),
        totals: {
          TransactionCategory.loanRepayment: 40000,
          TransactionCategory.fuel: 25000,
          TransactionCategory.maintenance: 10000,
          TransactionCategory.driverPay: 30000,
        },
        transactions: const [],
      );
      final settings = LoanSettings.defaults().copyWith(
        weeklyLoanTarget: 40000,
        weeklyFuelTarget: 25000,
        weeklyMaintenanceTarget: 10000,
        weeklyDriverPayTarget: 30000,
      );
      expect(summary.metTarget(settings), isTrue);

      final shortWeek = WeekSummary(
        weekNumber: 1,
        weekStart: DateTime(2026, 1, 5),
        totals: {TransactionCategory.loanRepayment: 20000},
        transactions: const [],
      );
      expect(shortWeek.metTarget(settings), isFalse);
    });
  });
}
