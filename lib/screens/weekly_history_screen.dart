import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/loan_settings.dart';
import '../models/transaction_category.dart';
import '../models/week_summary.dart';
import '../providers/loan_provider.dart';
import '../providers/transaction_provider.dart';
import '../utils/currency.dart';
import '../utils/week_utils.dart';
import '../widgets/transaction_tile.dart';
import '../widgets/weekly_target_bar.dart';

class WeeklyHistoryScreen extends StatelessWidget {
  const WeeklyHistoryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final loanProvider = context.watch<LoanProvider>();
    final txnProvider = context.watch<TransactionProvider>();
    final settings = loanProvider.settings;
    final currency = CurrencyFormatter(settings.currencySymbol);
    final summaries = txnProvider.weeklySummaries(settings.startDate);

    return Scaffold(
      appBar: AppBar(title: const Text('Weekly History')),
      body: summaries.isEmpty
          ? const Center(child: Text('No weeks to show yet.'))
          : ListView.builder(
              padding: const EdgeInsets.all(12),
              itemCount: summaries.length,
              itemBuilder: (context, index) {
                final week = summaries[index];
                return _WeekCard(week: week, settings: settings, currency: currency);
              },
            ),
    );
  }
}

class _WeekCard extends StatelessWidget {
  final WeekSummary week;
  final LoanSettings settings;
  final CurrencyFormatter currency;

  const _WeekCard({required this.week, required this.settings, required this.currency});

  @override
  Widget build(BuildContext context) {
    final met = week.metTarget(settings);
    final isCurrent = WeekUtils.startOfWeek(DateTime.now()) == week.weekStart;

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: ExpansionTile(
        title: Row(
          children: [
            Text('Week ${week.weekNumber}', style: const TextStyle(fontWeight: FontWeight.bold)),
            const SizedBox(width: 8),
            if (isCurrent)
              const Chip(
                label: Text('Current', style: TextStyle(fontSize: 11)),
                visualDensity: VisualDensity.compact,
                materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
              )
            else if (week.transactions.isNotEmpty)
              Icon(
                met ? Icons.check_circle : Icons.error_outline,
                size: 18,
                color: met ? Colors.green.shade600 : Colors.orange.shade700,
              ),
          ],
        ),
        subtitle: Text(WeekUtils.rangeLabel(week.weekStart)),
        trailing: Text(
          currency.format(week.income),
          style: const TextStyle(fontWeight: FontWeight.bold),
        ),
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
            child: Column(
              children: [
                WeeklyTargetBar(
                  category: TransactionCategory.loanRepayment,
                  actual: week.loanRepayment,
                  target: settings.weeklyLoanTarget,
                  currency: currency,
                ),
                WeeklyTargetBar(
                  category: TransactionCategory.fuel,
                  actual: week.fuel,
                  target: settings.weeklyFuelTarget,
                  currency: currency,
                ),
                WeeklyTargetBar(
                  category: TransactionCategory.maintenance,
                  actual: week.maintenance,
                  target: settings.weeklyMaintenanceTarget,
                  currency: currency,
                ),
                WeeklyTargetBar(
                  category: TransactionCategory.driverPay,
                  actual: week.driverPay,
                  target: settings.weeklyDriverPayTarget,
                  currency: currency,
                ),
                if (week.lumpSum > 0)
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: 6),
                    child: Row(
                      children: [
                        Icon(TransactionCategory.lumpSum.icon,
                            size: 20, color: TransactionCategory.lumpSum.color),
                        const SizedBox(width: 10),
                        const Expanded(child: Text('Lump sum payment')),
                        Text(
                          currency.format(week.lumpSum),
                          style: const TextStyle(fontWeight: FontWeight.w600),
                        ),
                      ],
                    ),
                  ),
                if (week.transactions.isNotEmpty) ...[
                  const Divider(height: 20),
                  ...week.transactions.map(
                    (t) => TransactionTile(transaction: t, currency: currency),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}
