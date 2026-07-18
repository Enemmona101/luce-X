import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../providers/loan_provider.dart';
import '../providers/transaction_provider.dart';
import 'import_screen.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  final _formKey = GlobalKey<FormState>();
  late TextEditingController _principal;
  late TextEditingController _loanTarget;
  late TextEditingController _fuelTarget;
  late TextEditingController _maintenanceTarget;
  late TextEditingController _driverPayTarget;
  late TextEditingController _currencySymbol;
  DateTime? _startDate;
  bool _initialized = false;

  @override
  void dispose() {
    _principal.dispose();
    _loanTarget.dispose();
    _fuelTarget.dispose();
    _maintenanceTarget.dispose();
    _driverPayTarget.dispose();
    _currencySymbol.dispose();
    super.dispose();
  }

  void _initFrom(LoanProvider provider) {
    if (_initialized) return;
    final s = provider.settings;
    _principal = TextEditingController(text: s.principal.toStringAsFixed(0));
    _loanTarget = TextEditingController(text: s.weeklyLoanTarget.toStringAsFixed(0));
    _fuelTarget = TextEditingController(text: s.weeklyFuelTarget.toStringAsFixed(0));
    _maintenanceTarget =
        TextEditingController(text: s.weeklyMaintenanceTarget.toStringAsFixed(0));
    _driverPayTarget =
        TextEditingController(text: s.weeklyDriverPayTarget.toStringAsFixed(0));
    _currencySymbol = TextEditingController(text: s.currencySymbol);
    _startDate = s.startDate;
    _initialized = true;
  }

  Future<void> _pickStartDate() async {
    final picked = await showDatePicker(
      context: context,
      initialDate: _startDate ?? DateTime.now(),
      firstDate: DateTime(2015),
      lastDate: DateTime.now(),
    );
    if (picked != null) setState(() => _startDate = picked);
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    final provider = context.read<LoanProvider>();
    await provider.updateSettings(
      provider.settings.copyWith(
        principal: double.parse(_principal.text.trim()),
        weeklyLoanTarget: double.parse(_loanTarget.text.trim()),
        weeklyFuelTarget: double.parse(_fuelTarget.text.trim()),
        weeklyMaintenanceTarget: double.parse(_maintenanceTarget.text.trim()),
        weeklyDriverPayTarget: double.parse(_driverPayTarget.text.trim()),
        currencySymbol: _currencySymbol.text.trim().isEmpty
            ? '₦'
            : _currencySymbol.text.trim(),
        startDate: _startDate,
      ),
    );
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Settings saved')),
      );
    }
  }

  Future<void> _clearData() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Clear all transactions?'),
        content: const Text(
          'This permanently deletes every logged transaction. Loan settings are kept. This cannot be undone.',
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
          TextButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: Text('Delete all', style: TextStyle(color: Theme.of(ctx).colorScheme.error)),
          ),
        ],
      ),
    );
    if (confirmed == true && mounted) {
      await context.read<TransactionProvider>().clearAll();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('All transactions cleared')),
        );
      }
    }
  }

  String? _numberValidator(String? value) {
    final v = double.tryParse((value ?? '').trim());
    if (v == null || v < 0) return 'Enter a valid number';
    return null;
  }

  @override
  Widget build(BuildContext context) {
    final loanProvider = context.watch<LoanProvider>();
    if (loanProvider.isLoading) {
      return const Center(child: CircularProgressIndicator());
    }
    _initFrom(loanProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Text('Loan', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            TextFormField(
              controller: _principal,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(
                labelText: 'Loan principal',
                border: OutlineInputBorder(),
              ),
              validator: _numberValidator,
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _loanTarget,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(
                labelText: 'Weekly repayment target',
                border: OutlineInputBorder(),
              ),
              validator: _numberValidator,
            ),
            const SizedBox(height: 12),
            ListTile(
              contentPadding: EdgeInsets.zero,
              title: const Text('Loan start date'),
              subtitle: Text(
                _startDate == null
                    ? 'Not set'
                    : '${_startDate!.day}/${_startDate!.month}/${_startDate!.year}',
              ),
              trailing: const Icon(Icons.calendar_today),
              onTap: _pickStartDate,
            ),
            const SizedBox(height: 20),
            Text('Weekly targets', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            TextFormField(
              controller: _fuelTarget,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(
                labelText: 'Fuel',
                border: OutlineInputBorder(),
              ),
              validator: _numberValidator,
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _maintenanceTarget,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(
                labelText: 'Maintenance',
                border: OutlineInputBorder(),
              ),
              validator: _numberValidator,
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _driverPayTarget,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(
                labelText: 'Driver pay',
                border: OutlineInputBorder(),
              ),
              validator: _numberValidator,
            ),
            const SizedBox(height: 20),
            Text('Display', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            TextFormField(
              controller: _currencySymbol,
              decoration: const InputDecoration(
                labelText: 'Currency symbol',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 24),
            FilledButton(
              onPressed: _save,
              child: const Padding(
                padding: EdgeInsets.symmetric(vertical: 12),
                child: Text('Save settings'),
              ),
            ),
            const SizedBox(height: 24),
            const Divider(),
            const SizedBox(height: 8),
            Text('Dedicated bank account', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            Text(
              'This app tracks payments locally on your device — it does not connect to your '
              'bank automatically. After each Bolt/Uber payout hits your dedicated account, log '
              'it here as Income, then log what you move out for the loan, fuel, maintenance and '
              'your own pay. You can also import a bank statement CSV to bulk-add transactions.',
              style: Theme.of(context).textTheme.bodySmall,
            ),
            const SizedBox(height: 12),
            OutlinedButton.icon(
              onPressed: () => Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const ImportScreen()),
              ),
              icon: const Icon(Icons.upload_file),
              label: const Text('Import bank statement CSV'),
            ),
            const SizedBox(height: 24),
            const Divider(),
            const SizedBox(height: 8),
            Text(
              'Danger zone',
              style: Theme.of(context)
                  .textTheme
                  .titleMedium
                  ?.copyWith(color: Theme.of(context).colorScheme.error),
            ),
            const SizedBox(height: 8),
            OutlinedButton.icon(
              onPressed: _clearData,
              style: OutlinedButton.styleFrom(
                foregroundColor: Theme.of(context).colorScheme.error,
              ),
              icon: const Icon(Icons.delete_forever),
              label: const Text('Clear all transactions'),
            ),
            const SizedBox(height: 40),
          ],
        ),
      ),
    );
  }
}
