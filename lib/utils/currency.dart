import 'package:intl/intl.dart';

class CurrencyFormatter {
  final String symbol;

  const CurrencyFormatter(this.symbol);

  static final NumberFormat _grouped = NumberFormat.decimalPattern('en_US');

  String format(double amount) {
    final isNegative = amount < 0;
    final formatted = _grouped.format(amount.abs());
    return '${isNegative ? '-' : ''}$symbol$formatted';
  }

  String formatCompact(double amount) {
    if (amount.abs() >= 1000000) {
      return '$symbol${(amount / 1000000).toStringAsFixed(2)}M';
    }
    if (amount.abs() >= 1000) {
      return '$symbol${(amount / 1000).toStringAsFixed(1)}K';
    }
    return format(amount);
  }
}
