import 'package:csv/csv.dart';

import '../models/transaction_category.dart';

/// One row parsed out of a bank statement CSV, pending the user's review.
class ParsedRow {
  final DateTime date;
  final String description;
  final double amount;
  final bool isCredit;
  TransactionCategory category;
  bool selected;

  ParsedRow({
    required this.date,
    required this.description,
    required this.amount,
    required this.isCredit,
    required this.category,
    this.selected = true,
  });
}

class CsvImportParser {
  /// Parses a generic bank statement export. Understands either a single
  /// signed "Amount" column, or separate "Debit"/"Credit" columns, and a
  /// "Date" + "Description"/"Narration" column. Rows that can't be parsed
  /// are silently skipped.
  static List<ParsedRow> parse(String csvContent) {
    final rows = const CsvToListConverter(
      shouldParseNumbers: false,
      eol: '\n',
    ).convert(csvContent);

    if (rows.length < 2) return [];

    final header = rows.first.map((h) => h.toString().trim().toLowerCase()).toList();
    final dateIdx = _findColumn(header, ['date']);
    final descIdx = _findColumn(header, ['description', 'narration', 'details', 'remarks']);
    final amountIdx = _findColumn(header, ['amount']);
    final debitIdx = _findColumn(header, ['debit', 'withdrawal']);
    final creditIdx = _findColumn(header, ['credit', 'deposit']);

    if (dateIdx == -1) return [];

    final results = <ParsedRow>[];
    for (var i = 1; i < rows.length; i++) {
      final row = rows[i];
      if (row.length <= dateIdx) continue;

      final date = _parseDate(row[dateIdx].toString().trim());
      if (date == null) continue;

      final description = descIdx != -1 && row.length > descIdx
          ? row[descIdx].toString().trim()
          : '';

      double? amount;
      bool isCredit;

      if (debitIdx != -1 && creditIdx != -1) {
        final debit = row.length > debitIdx ? _parseAmount(row[debitIdx].toString()) : null;
        final credit = row.length > creditIdx ? _parseAmount(row[creditIdx].toString()) : null;
        if (credit != null && credit > 0) {
          amount = credit;
          isCredit = true;
        } else if (debit != null && debit > 0) {
          amount = debit;
          isCredit = false;
        } else {
          continue;
        }
      } else if (amountIdx != -1 && row.length > amountIdx) {
        final raw = _parseAmount(row[amountIdx].toString());
        if (raw == null || raw == 0) continue;
        amount = raw.abs();
        isCredit = raw > 0;
      } else {
        continue;
      }

      results.add(ParsedRow(
        date: date,
        description: description,
        amount: amount,
        isCredit: isCredit,
        category: isCredit ? TransactionCategory.income : TransactionCategory.other,
      ));
    }
    return results;
  }

  static int _findColumn(List<String> header, List<String> candidates) {
    for (final candidate in candidates) {
      final idx = header.indexWhere((h) => h.contains(candidate));
      if (idx != -1) return idx;
    }
    return -1;
  }

  static double? _parseAmount(String raw) {
    final cleaned = raw.replaceAll(RegExp(r'[^0-9.\-]'), '');
    if (cleaned.isEmpty) return null;
    return double.tryParse(cleaned);
  }

  static DateTime? _parseDate(String raw) {
    if (raw.isEmpty) return null;

    final iso = DateTime.tryParse(raw);
    if (iso != null) return iso;

    final match = RegExp(r'^(\d{1,2})[/\-](\d{1,2})[/\-](\d{2,4})').firstMatch(raw);
    if (match != null) {
      // Bank exports are usually day/month/year outside the US.
      final day = int.parse(match.group(1)!);
      final month = int.parse(match.group(2)!);
      var year = int.parse(match.group(3)!);
      if (year < 100) year += 2000;
      try {
        return DateTime(year, month, day);
      } catch (_) {
        return null;
      }
    }
    return null;
  }
}
