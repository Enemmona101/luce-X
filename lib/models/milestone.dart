import '../models/loan_transaction.dart';
import '../models/transaction_category.dart';

class Milestone {
  final double fraction;
  final String label;
  final bool achieved;
  final DateTime? achievedDate;

  const Milestone({
    required this.fraction,
    required this.label,
    required this.achieved,
    this.achievedDate,
  });
}

const _fractions = [0.25, 0.5, 0.75, 1.0];
const _labels = [
  'Quarter paid off',
  'Halfway there',
  'Three-quarters paid off',
  'Loan paid off',
];

/// Walks every loan repayment (regular + lump sum) in date order and marks
/// the date each principal milestone was first crossed.
List<Milestone> computeMilestones({
  required double principal,
  required List<LoanTransaction> transactions,
}) {
  final repayments = transactions
      .where((t) =>
          t.category == TransactionCategory.loanRepayment ||
          t.category == TransactionCategory.lumpSum)
      .toList()
    ..sort((a, b) => a.date.compareTo(b.date));

  final achievedDates = <double, DateTime>{};
  double cumulative = 0;
  for (final t in repayments) {
    cumulative += t.amount;
    for (final fraction in _fractions) {
      if (!achievedDates.containsKey(fraction) &&
          principal > 0 &&
          cumulative >= principal * fraction) {
        achievedDates[fraction] = t.date;
      }
    }
  }

  return [
    for (var i = 0; i < _fractions.length; i++)
      Milestone(
        fraction: _fractions[i],
        label: _labels[i],
        achieved: achievedDates.containsKey(_fractions[i]),
        achievedDate: achievedDates[_fractions[i]],
      ),
  ];
}
