import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'providers/loan_provider.dart';
import 'providers/transaction_provider.dart';
import 'screens/home_shell.dart';

void main() {
  runApp(const LoanTrackerApp());
}

class LoanTrackerApp extends StatelessWidget {
  const LoanTrackerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => LoanProvider()..load()),
        ChangeNotifierProvider(create: (_) => TransactionProvider()..load()),
      ],
      child: MaterialApp(
        title: 'Loan Tracker',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF1565C0)),
          useMaterial3: true,
          navigationBarTheme: const NavigationBarThemeData(
            labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
          ),
        ),
        darkTheme: ThemeData(
          colorScheme: ColorScheme.fromSeed(
            seedColor: const Color(0xFF1565C0),
            brightness: Brightness.dark,
          ),
          useMaterial3: true,
        ),
        home: const HomeShell(),
      ),
    );
  }
}
