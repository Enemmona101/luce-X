import 'package:flutter/material.dart';

import '../models/loan_transaction.dart';
import '../utils/currency.dart';

class TransactionTile extends StatelessWidget {
  final LoanTransaction transaction;
  final CurrencyFormatter currency;
  final VoidCallback? onTap;

  const TransactionTile({
    super.key,
    required this.transaction,
    required this.currency,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final category = transaction.category;
    final isExpense = category.isExpense;
    final sign = isExpense ? '-' : '+';
    final amountColor = isExpense ? theme.colorScheme.error : Colors.green.shade700;

    return ListTile(
      onTap: onTap,
      leading: CircleAvatar(
        backgroundColor: category.color.withOpacity(0.15),
        child: Icon(category.icon, color: category.color, size: 20),
      ),
      title: Text(category.label),
      subtitle: Text(
        [
          '${transaction.date.day}/${transaction.date.month}/${transaction.date.year}',
          if (transaction.source != null && transaction.source!.isNotEmpty) transaction.source!,
          if (transaction.note != null && transaction.note!.isNotEmpty) transaction.note!,
        ].join(' · '),
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
      ),
      trailing: Text(
        '$sign${currency.format(transaction.amount)}',
        style: theme.textTheme.bodyLarge?.copyWith(
          fontWeight: FontWeight.bold,
          color: amountColor,
        ),
      ),
    );
  }
}
