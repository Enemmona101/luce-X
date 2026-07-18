import 'package:flutter/material.dart';

import '../providers/loan_provider.dart';
import '../utils/currency.dart';

class LoanProgressCard extends StatelessWidget {
  final double principal;
  final double totalRepaid;
  final double lumpSumPaid;
  final LoanProjection projection;
  final CurrencyFormatter currency;

  const LoanProgressCard({
    super.key,
    required this.principal,
    required this.totalRepaid,
    required this.lumpSumPaid,
    required this.projection,
    required this.currency,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      elevation: 0,
      color: theme.colorScheme.primaryContainer,
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Car Loan Progress',
              style: theme.textTheme.titleMedium?.copyWith(
                color: theme.colorScheme.onPrimaryContainer,
                fontWeight: FontWeight.w600,
              ),
            ),
            const SizedBox(height: 16),
            ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: LinearProgressIndicator(
                value: projection.percentPaid,
                minHeight: 14,
                backgroundColor: theme.colorScheme.surface,
                valueColor: AlwaysStoppedAnimation(theme.colorScheme.primary),
              ),
            ),
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  '${(projection.percentPaid * 100).toStringAsFixed(1)}% paid',
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: theme.colorScheme.onPrimaryContainer,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                Text(
                  '${currency.format(totalRepaid)} / ${currency.format(principal)}',
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: theme.colorScheme.onPrimaryContainer,
                  ),
                ),
              ],
            ),
            const Divider(height: 28),
            Row(
              children: [
                Expanded(
                  child: _Stat(
                    label: 'Remaining',
                    value: currency.formatCompact(projection.remainingBalance),
                  ),
                ),
                Expanded(
                  child: _Stat(
                    label: projection.isPaidOff ? 'Status' : 'Weeks left',
                    value: projection.isPaidOff
                        ? 'Paid off 🎉'
                        : '${projection.weeksRemaining}',
                  ),
                ),
                Expanded(
                  child: _Stat(
                    label: 'Est. payoff',
                    value: projection.isPaidOff
                        ? '-'
                        : '${projection.projectedPayoffDate.day}/'
                            '${projection.projectedPayoffDate.month}/'
                            '${projection.projectedPayoffDate.year}',
                  ),
                ),
              ],
            ),
            if (lumpSumPaid > 0) ...[
              const SizedBox(height: 12),
              Text(
                'Includes ${currency.format(lumpSumPaid)} in lump sum payments',
                style: theme.textTheme.bodySmall?.copyWith(
                  color: theme.colorScheme.onPrimaryContainer.withOpacity(0.75),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _Stat extends StatelessWidget {
  final String label;
  final String value;

  const _Stat({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          value,
          style: theme.textTheme.titleMedium?.copyWith(
            color: theme.colorScheme.onPrimaryContainer,
            fontWeight: FontWeight.bold,
          ),
        ),
        Text(
          label,
          style: theme.textTheme.bodySmall?.copyWith(
            color: theme.colorScheme.onPrimaryContainer.withOpacity(0.75),
          ),
        ),
      ],
    );
  }
}
