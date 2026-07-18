/// Weeks run Monday -> Sunday, matching a typical Bolt/Uber weekly earnings
/// cycle and the driver's own weekly repayment target.
class WeekUtils {
  static DateTime startOfWeek(DateTime date) {
    final day = DateTime(date.year, date.month, date.day);
    return day.subtract(Duration(days: day.weekday - DateTime.monday));
  }

  static DateTime endOfWeek(DateTime date) {
    final start = startOfWeek(date);
    return start
        .add(const Duration(days: 7))
        .subtract(const Duration(milliseconds: 1));
  }

  /// 1-based week number relative to [loanStart], counting the calendar week
  /// [loanStart] falls in as week 1.
  static int weekNumber(DateTime loanStart, DateTime date) {
    final firstWeek = startOfWeek(loanStart);
    final targetWeek = startOfWeek(date);
    final diffDays = targetWeek.difference(firstWeek).inDays;
    return (diffDays / 7).floor() + 1;
  }

  static String rangeLabel(DateTime weekStart) {
    final end = weekStart.add(const Duration(days: 6));
    return '${_short(weekStart)} - ${_short(end)}';
  }

  static String _short(DateTime d) {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    return '${d.day} ${months[d.month - 1]}';
  }
}
