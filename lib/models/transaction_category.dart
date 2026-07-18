import 'package:flutter/material.dart';

/// The buckets a driver splits weekly Bolt/Uber earnings into.
enum TransactionCategory {
  income,
  loanRepayment,
  lumpSum,
  fuel,
  maintenance,
  driverPay,
  other;

  String get label {
    switch (this) {
      case TransactionCategory.income:
        return 'Income';
      case TransactionCategory.loanRepayment:
        return 'Loan Repayment';
      case TransactionCategory.lumpSum:
        return 'Lump Sum Payment';
      case TransactionCategory.fuel:
        return 'Fuel';
      case TransactionCategory.maintenance:
        return 'Maintenance';
      case TransactionCategory.driverPay:
        return 'Driver Pay';
      case TransactionCategory.other:
        return 'Other';
    }
  }

  /// Income is money coming into the dedicated account; everything else is
  /// money allocated out of it.
  bool get isExpense => this != TransactionCategory.income;

  IconData get icon {
    switch (this) {
      case TransactionCategory.income:
        return Icons.trending_up_rounded;
      case TransactionCategory.loanRepayment:
        return Icons.account_balance_rounded;
      case TransactionCategory.lumpSum:
        return Icons.savings_rounded;
      case TransactionCategory.fuel:
        return Icons.local_gas_station_rounded;
      case TransactionCategory.maintenance:
        return Icons.build_rounded;
      case TransactionCategory.driverPay:
        return Icons.person_rounded;
      case TransactionCategory.other:
        return Icons.more_horiz_rounded;
    }
  }

  Color get color {
    switch (this) {
      case TransactionCategory.income:
        return const Color(0xFF2E7D32);
      case TransactionCategory.loanRepayment:
        return const Color(0xFF1565C0);
      case TransactionCategory.lumpSum:
        return const Color(0xFF283593);
      case TransactionCategory.fuel:
        return const Color(0xFFEF6C00);
      case TransactionCategory.maintenance:
        return const Color(0xFF6A1B9A);
      case TransactionCategory.driverPay:
        return const Color(0xFF00838F);
      case TransactionCategory.other:
        return const Color(0xFF616161);
    }
  }

  static TransactionCategory fromName(String name) {
    return TransactionCategory.values.firstWhere(
      (c) => c.name == name,
      orElse: () => TransactionCategory.other,
    );
  }
}
