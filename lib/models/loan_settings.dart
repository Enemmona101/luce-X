/// Loan terms plus the weekly targets the driver is trying to hit out of
/// gross Bolt/Uber earnings. Stored as a single row in the database.
class LoanSettings {
  final double principal;
  final double weeklyLoanTarget;
  final double weeklyFuelTarget;
  final double weeklyMaintenanceTarget;
  final double weeklyDriverPayTarget;
  final DateTime startDate;
  final String currencySymbol;

  const LoanSettings({
    required this.principal,
    required this.weeklyLoanTarget,
    required this.weeklyFuelTarget,
    required this.weeklyMaintenanceTarget,
    required this.weeklyDriverPayTarget,
    required this.startDate,
    required this.currencySymbol,
  });

  factory LoanSettings.defaults() => LoanSettings(
        principal: 7200000,
        weeklyLoanTarget: 40000,
        weeklyFuelTarget: 25000,
        weeklyMaintenanceTarget: 10000,
        weeklyDriverPayTarget: 30000,
        startDate: DateTime.now(),
        currencySymbol: '₦',
      );

  double get weeklyTotalTarget =>
      weeklyLoanTarget + weeklyFuelTarget + weeklyMaintenanceTarget + weeklyDriverPayTarget;

  LoanSettings copyWith({
    double? principal,
    double? weeklyLoanTarget,
    double? weeklyFuelTarget,
    double? weeklyMaintenanceTarget,
    double? weeklyDriverPayTarget,
    DateTime? startDate,
    String? currencySymbol,
  }) {
    return LoanSettings(
      principal: principal ?? this.principal,
      weeklyLoanTarget: weeklyLoanTarget ?? this.weeklyLoanTarget,
      weeklyFuelTarget: weeklyFuelTarget ?? this.weeklyFuelTarget,
      weeklyMaintenanceTarget: weeklyMaintenanceTarget ?? this.weeklyMaintenanceTarget,
      weeklyDriverPayTarget: weeklyDriverPayTarget ?? this.weeklyDriverPayTarget,
      startDate: startDate ?? this.startDate,
      currencySymbol: currencySymbol ?? this.currencySymbol,
    );
  }

  Map<String, Object?> toMap() {
    return {
      'id': 1,
      'principal': principal,
      'weeklyLoanTarget': weeklyLoanTarget,
      'weeklyFuelTarget': weeklyFuelTarget,
      'weeklyMaintenanceTarget': weeklyMaintenanceTarget,
      'weeklyDriverPayTarget': weeklyDriverPayTarget,
      'startDate': startDate.toIso8601String(),
      'currencySymbol': currencySymbol,
    };
  }

  factory LoanSettings.fromMap(Map<String, Object?> map) {
    return LoanSettings(
      principal: (map['principal'] as num).toDouble(),
      weeklyLoanTarget: (map['weeklyLoanTarget'] as num).toDouble(),
      weeklyFuelTarget: (map['weeklyFuelTarget'] as num).toDouble(),
      weeklyMaintenanceTarget: (map['weeklyMaintenanceTarget'] as num).toDouble(),
      weeklyDriverPayTarget: (map['weeklyDriverPayTarget'] as num).toDouble(),
      startDate: DateTime.parse(map['startDate'] as String),
      currencySymbol: map['currencySymbol'] as String,
    );
  }
}
