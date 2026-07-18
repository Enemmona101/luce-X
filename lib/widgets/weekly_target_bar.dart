import 'package:flutter/material.dart';

import '../models/transaction_category.dart';
import '../utils/currency.dart';

class WeeklyTargetBar extends StatelessWidget {
  final TransactionCategory category;
  final double actual;
  final double target;
  final CurrencyFormatter currency;

  const WeeklyTargetBar({
    super.key,
    required this.category,
    required this.actual,
    required this.target,
    required this.currency,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final progress = target <= 0 ? (actual > 0 ? 1.0 : 0.0) : (actual / target).clamp(0.0, 1.0);
    final met = actual >= target && target > 0;

    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          Icon(category.icon, size: 20, color: category.color),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(category.label, style: theme.textTheme.bodyMedium),
                    Text(
                      '${currency.format(actual)} / ${currency.format(target)}',
                      style: theme.textTheme.bodySmall?.copyWith(
                        fontWeight: FontWeight.w600,
                        color: met ? Colors.green.shade700 : theme.colorScheme.onSurfaceVariant,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                ClipRRect(
                  borderRadius: BorderRadius.circular(6),
                  child: LinearProgressIndicator(
                    value: progress,
                    minHeight: 8,
                    backgroundColor: theme.colorScheme.surfaceContainerHighest,
                    valueColor: AlwaysStoppedAnimation(
                      met ? Colors.green.shade600 : category.color,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
