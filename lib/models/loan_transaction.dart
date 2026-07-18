import 'transaction_category.dart';

/// A single entry logged against the dedicated bank account: an earnings
/// deposit, or a payment for the loan, fuel, maintenance, or driver pay.
class LoanTransaction {
  final String id;
  final DateTime date;
  final TransactionCategory category;
  final double amount;
  final String? source;
  final String? note;
  final DateTime createdAt;

  const LoanTransaction({
    required this.id,
    required this.date,
    required this.category,
    required this.amount,
    this.source,
    this.note,
    required this.createdAt,
  });

  LoanTransaction copyWith({
    DateTime? date,
    TransactionCategory? category,
    double? amount,
    String? source,
    String? note,
  }) {
    return LoanTransaction(
      id: id,
      date: date ?? this.date,
      category: category ?? this.category,
      amount: amount ?? this.amount,
      source: source ?? this.source,
      note: note ?? this.note,
      createdAt: createdAt,
    );
  }

  Map<String, Object?> toMap() {
    return {
      'id': id,
      'date': date.toIso8601String(),
      'category': category.name,
      'amount': amount,
      'source': source,
      'note': note,
      'createdAt': createdAt.toIso8601String(),
    };
  }

  factory LoanTransaction.fromMap(Map<String, Object?> map) {
    return LoanTransaction(
      id: map['id'] as String,
      date: DateTime.parse(map['date'] as String),
      category: TransactionCategory.fromName(map['category'] as String),
      amount: (map['amount'] as num).toDouble(),
      source: map['source'] as String?,
      note: map['note'] as String?,
      createdAt: DateTime.parse(map['createdAt'] as String),
    );
  }
}
