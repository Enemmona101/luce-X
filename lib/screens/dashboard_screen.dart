import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/milestone.dart';
import '../models/transaction_category.dart';
import '../providers/loan_provider.dart';
import '../providers/transaction_provider.dart';
import '../utils/currency.dart';
import '../utils/week_utils.dart';
import '../widgets/loan_progress_card.dart';
import '../widgets/milestones_row.dart';
import '../widgets/transaction_tile.dart';
import '../widgets/weekly_target_bar.dart';
import 'add_edit_transaction_screen.dart';
import 'transactions_screen.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final loanProvider = context.watch<LoanProvider>();
    final txnProvider = context.watch<TransactionProvider>();

    if (loanProvider.isLoading || txnProvider.isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    final settings = loanProvider.settings;
    final currency = CurrencyFormatter(settings.currencySymbol);
    final totalRepaid = txnProvider.totalLoanRepaid;
    final weeksElapsed =
        WeekUtils.weekNumber(settings.startDate, DateTime.now());
    final projection = loanProvider.project(
      totalRepaid: totalRepaid,
      weeksElapsed: weeksElapsed,
    );
    final currentWeek = txnProvider.currentWeekSummary(settings.startDate);
    final recent = txnProvider.transactions.take(5).toList();
    final milestones = computeMilestones(
      principal: settings.principal,
      transactions: txnProvider.transactions,
    );

    return Scaffold(
      appBar: AppBar(
        title: const Text('Loan Tracker'),
        actions: [
          IconButton(
            tooltip: 'Add lump sum payment',
            icon: const Icon(Icons.savings_outlined),
            onPressed: () => Navigator.of(context).push(
              MaterialPageRoute(
                builder: (_) => const AddEditTransactionScreen(
                  initialCategory: TransactionCategory.lumpSum,
                ),
              ),
            ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => Navigator.of(context).push(
          MaterialPageRoute(builder: (_) => const AddEditTransactionScreen()),
        ),
        icon: const Icon(Icons.add),
        label: const Text('Log payment'),
      ),
      body: RefreshIndicator(
        onRefresh: () async {
          await txnProvider.load();
          await loanProvider.load();
        },
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            LoanProgressCard(
              principal: settings.principal,
              totalRepaid: totalRepaid,
              lumpSumPaid: txnProvider.totalLumpSum,
              projection: projection,
              currency: currency,
            ),
            const SizedBox(height: 16),
            MilestonesRow(milestones: milestones),
            const SizedBox(height: 16),
            Card(
              elevation: 0,
              color: Theme.of(context).colorScheme.surfaceContainerHighest,
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Week ${currentWeek.weekNumber} · ${WeekUtils.rangeLabel(currentWeek.weekStart)}',
                          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                                fontWeight: FontWeight.w600,
                              ),
                        ),
                        Text(
                          'Income: ${currency.format(currentWeek.income)}',
                          style: Theme.of(context).textTheme.bodyMedium,
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    WeeklyTargetBar(
                      category: TransactionCategory.loanRepayment,
                      actual: currentWeek.loanRepayment,
                      target: settings.weeklyLoanTarget,
                      currency: currency,
                    ),
                    WeeklyTargetBar(
                      category: TransactionCategory.fuel,
                      actual: currentWeek.fuel,
                      target: settings.weeklyFuelTarget,
                      currency: currency,
                    ),
                    WeeklyTargetBar(
                      category: TransactionCategory.maintenance,
                      actual: currentWeek.maintenance,
                      target: settings.weeklyMaintenanceTarget,
                      currency: currency,
                    ),
                    WeeklyTargetBar(
                      category: TransactionCategory.driverPay,
                      actual: currentWeek.driverPay,
                      target: settings.weeklyDriverPayTarget,
                      currency: currency,
                    ),
                    if (currentWeek.lumpSum > 0)
                      Padding(
                        padding: const EdgeInsets.symmetric(vertical: 6),
                        child: Row(
                          children: [
                            Icon(TransactionCategory.lumpSum.icon,
                                size: 20, color: TransactionCategory.lumpSum.color),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Text(
                                'Lump sum payment this week',
                                style: Theme.of(context).textTheme.bodyMedium,
                              ),
                            ),
                            Text(
                              currency.format(currentWeek.lumpSum),
                              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                    fontWeight: FontWeight.w600,
                                  ),
                            ),
                          ],
                        ),
                      ),
                    const Divider(height: 24),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Weekly target total',
                          style: Theme.of(context).textTheme.bodyMedium,
                        ),
                        Text(
                          currency.format(settings.weeklyTotalTarget),
                          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                fontWeight: FontWeight.bold,
                              ),
                        ),
                      ],
                    ),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          currentWeek.net >= 0 ? 'Surplus this week' : 'Shortfall this week',
                          style: Theme.of(context).textTheme.bodyMedium,
                        ),
                        Text(
                          currency.format(currentWeek.net),
                          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                fontWeight: FontWeight.bold,
                                color: currentWeek.net >= 0
                                    ? Colors.green.shade700
                                    : Theme.of(context).colorScheme.error,
                              ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Recent activity', style: Theme.of(context).textTheme.titleMedium),
                TextButton(
                  onPressed: () => Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => const TransactionsScreen()),
                  ),
                  child: const Text('See all'),
                ),
              ],
            ),
            if (recent.isEmpty)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 24),
                child: Center(child: Text('No transactions logged yet.')),
              )
            else
              ...recent.map(
                (t) => TransactionTile(transaction: t, currency: currency),
              ),
            const SizedBox(height: 80),
          ],
        ),
      ),
    );
  }
}
