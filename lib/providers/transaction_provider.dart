import 'package:flutter/foundation.dart';
import 'package:uuid/uuid.dart';

import '../data/database_helper.dart';
import '../models/loan_transaction.dart';
import '../models/transaction_category.dart';
import '../models/week_summary.dart';
import '../utils/week_utils.dart';

class TransactionProvider extends ChangeNotifier {
  final DatabaseHelper _db;
  final _uuid = const Uuid();

  List<LoanTransaction> _transactions = [];
  bool _loading = true;

  TransactionProvider({DatabaseHelper? db}) : _db = db ?? DatabaseHelper.instance;

  bool get isLoading => _loading;
  List<LoanTransaction> get transactions => List.unmodifiable(_transactions);

  Future<void> load() async {
    _transactions = await _db.fetchAllTransactions();
    _loading = false;
    notifyListeners();
  }

  Future<void> addTransaction({
    required DateTime date,
    required TransactionCategory category,
    required double amount,
    String? source,
    String? note,
  }) async {
    final transaction = LoanTransaction(
      id: _uuid.v4(),
      date: date,
      category: category,
      amount: amount,
      source: source,
      note: note,
      createdAt: DateTime.now(),
    );
    await _db.insertTransaction(transaction);
    _transactions.insert(0, transaction);
    _sort();
    notifyListeners();
  }

  Future<void> addTransactions(List<LoanTransaction> newTransactions) async {
    for (final t in newTransactions) {
      await _db.insertTransaction(t);
    }
    _transactions.addAll(newTransactions);
    _sort();
    notifyListeners();
  }

  Future<void> updateTransaction(LoanTransaction transaction) async {
    await _db.updateTransaction(transaction);
    final index = _transactions.indexWhere((t) => t.id == transaction.id);
    if (index != -1) {
      _transactions[index] = transaction;
      _sort();
      notifyListeners();
    }
  }

  Future<void> deleteTransaction(String id) async {
    await _db.deleteTransaction(id);
    _transactions.removeWhere((t) => t.id == id);
    notifyListeners();
  }

  Future<void> clearAll() async {
    await _db.deleteAllTransactions();
    _transactions = [];
    notifyListeners();
  }

  void _sort() {
    _transactions.sort((a, b) {
      final byDate = b.date.compareTo(a.date);
      if (byDate != 0) return byDate;
      return b.createdAt.compareTo(a.createdAt);
    });
  }

  double totalFor(TransactionCategory category) {
    return _transactions
        .where((t) => t.category == category)
        .fold(0.0, (sum, t) => sum + t.amount);
  }

  double get totalIncome => totalFor(TransactionCategory.income);
  double get totalRegularRepayment => totalFor(TransactionCategory.loanRepayment);
  double get totalLumpSum => totalFor(TransactionCategory.lumpSum);

  /// Everything that has gone toward paying down the loan principal,
  /// weekly scheduled repayments plus any lump sum injections.
  double get totalLoanRepaid => totalRegularRepayment + totalLumpSum;

  List<LoanTransaction> transactionsInWeek(DateTime weekStart) {
    final end = weekStart.add(const Duration(days: 7));
    return _transactions
        .where((t) => !t.date.isBefore(weekStart) && t.date.isBefore(end))
        .toList();
  }

  /// One summary per calendar week that has at least one transaction, plus
  /// the current week even if it's still empty, newest first.
  List<WeekSummary> weeklySummaries(DateTime loanStart) {
    final Map<DateTime, List<LoanTransaction>> byWeek = {};

    for (final t in _transactions) {
      final weekStart = WeekUtils.startOfWeek(t.date);
      byWeek.putIfAbsent(weekStart, () => []).add(t);
    }

    final currentWeekStart = WeekUtils.startOfWeek(DateTime.now());
    byWeek.putIfAbsent(currentWeekStart, () => []);

    final summaries = byWeek.entries.map((entry) {
      final totals = <TransactionCategory, double>{};
      for (final t in entry.value) {
        totals[t.category] = (totals[t.category] ?? 0) + t.amount;
      }
      return WeekSummary(
        weekNumber: WeekUtils.weekNumber(loanStart, entry.key),
        weekStart: entry.key,
        totals: totals,
        transactions: entry.value,
      );
    }).toList();

    summaries.sort((a, b) => b.weekStart.compareTo(a.weekStart));
    return summaries;
  }

  WeekSummary currentWeekSummary(DateTime loanStart) {
    final weekStart = WeekUtils.startOfWeek(DateTime.now());
    final txns = transactionsInWeek(weekStart);
    final totals = <TransactionCategory, double>{};
    for (final t in txns) {
      totals[t.category] = (totals[t.category] ?? 0) + t.amount;
    }
    return WeekSummary(
      weekNumber: WeekUtils.weekNumber(loanStart, weekStart),
      weekStart: weekStart,
      totals: totals,
      transactions: txns,
    );
  }
}
