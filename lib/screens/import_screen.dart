import 'dart:io';

import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:uuid/uuid.dart';

import '../models/loan_transaction.dart';
import '../models/transaction_category.dart';
import '../providers/loan_provider.dart';
import '../providers/transaction_provider.dart';
import '../utils/csv_import_parser.dart';
import '../utils/currency.dart';

class ImportScreen extends StatefulWidget {
  const ImportScreen({super.key});

  @override
  State<ImportScreen> createState() => _ImportScreenState();
}

class _ImportScreenState extends State<ImportScreen> {
  List<ParsedRow>? _rows;
  bool _loading = false;
  String? _error;

  Future<void> _pickFile() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final result = await FilePicker.platform.pickFiles(
        type: FileType.custom,
        allowedExtensions: ['csv'],
      );
      if (result == null || result.files.single.path == null) {
        setState(() => _loading = false);
        return;
      }
      final content = await File(result.files.single.path!).readAsString();
      final parsed = CsvImportParser.parse(content);
      setState(() {
        _rows = parsed;
        _loading = false;
        if (parsed.isEmpty) {
          _error = 'No rows could be read. Make sure the CSV has Date and '
              'Amount (or Debit/Credit) columns.';
        }
      });
    } catch (e) {
      setState(() {
        _loading = false;
        _error = 'Could not read that file: $e';
      });
    }
  }

  Future<void> _import() async {
    final rows = _rows;
    if (rows == null) return;
    final selected = rows.where((r) => r.selected).toList();
    if (selected.isEmpty) return;

    const uuid = Uuid();
    final transactions = selected
        .map((r) => LoanTransaction(
              id: uuid.v4(),
              date: r.date,
              category: r.category,
              amount: r.amount,
              source: 'Bank import',
              note: r.description.isEmpty ? null : r.description,
              createdAt: DateTime.now(),
            ))
        .toList();

    await context.read<TransactionProvider>().addTransactions(transactions);
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Imported ${transactions.length} transactions')),
      );
      Navigator.of(context).pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    final settings = context.watch<LoanProvider>().settings;
    final currency = CurrencyFormatter(settings.currencySymbol);
    final rows = _rows;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Import Bank Statement'),
        actions: [
          if (rows != null && rows.any((r) => r.selected))
            TextButton(
              onPressed: _import,
              child: const Text('Import', style: TextStyle(color: Colors.white)),
            ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : rows == null
              ? _EmptyState(error: _error, onPick: _pickFile)
              : ListView.builder(
                  padding: const EdgeInsets.only(bottom: 24),
                  itemCount: rows.length,
                  itemBuilder: (context, index) {
                    final row = rows[index];
                    return CheckboxListTile(
                      value: row.selected,
                      onChanged: (v) => setState(() => row.selected = v ?? false),
                      title: Text(
                        row.description.isEmpty ? '(no description)' : row.description,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      subtitle: Row(
                        children: [
                          Text('${row.date.day}/${row.date.month}/${row.date.year}'),
                          const SizedBox(width: 12),
                          Expanded(
                            child: DropdownButton<TransactionCategory>(
                              value: row.category,
                              isDense: true,
                              isExpanded: true,
                              items: TransactionCategory.values
                                  .map((c) => DropdownMenuItem(value: c, child: Text(c.label)))
                                  .toList(),
                              onChanged: (c) {
                                if (c != null) setState(() => row.category = c);
                              },
                            ),
                          ),
                        ],
                      ),
                      secondary: Text(
                        '${row.isCredit ? '+' : '-'}${currency.format(row.amount)}',
                        style: TextStyle(
                          fontWeight: FontWeight.bold,
                          color: row.isCredit ? Colors.green.shade700 : Theme.of(context).colorScheme.error,
                        ),
                      ),
                    );
                  },
                ),
    );
  }
}

class _EmptyState extends StatelessWidget {
  final String? error;
  final VoidCallback onPick;

  const _EmptyState({required this.error, required this.onPick});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.upload_file, size: 56),
            const SizedBox(height: 16),
            const Text(
              'Pick a CSV export of your dedicated bank account. Expect a Date column '
              'plus either an Amount column or separate Debit/Credit columns.',
              textAlign: TextAlign.center,
            ),
            if (error != null) ...[
              const SizedBox(height: 12),
              Text(error!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
            ],
            const SizedBox(height: 20),
            FilledButton.icon(
              onPressed: onPick,
              icon: const Icon(Icons.folder_open),
              label: const Text('Choose CSV file'),
            ),
          ],
        ),
      ),
    );
  }
}
