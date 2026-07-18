import 'package:path/path.dart';
import 'package:sqflite/sqflite.dart';

import '../models/loan_settings.dart';
import '../models/loan_transaction.dart';

class DatabaseHelper {
  DatabaseHelper._internal();
  static final DatabaseHelper instance = DatabaseHelper._internal();

  static const _dbName = 'loan_tracker.db';
  static const _dbVersion = 1;

  Database? _db;

  Future<Database> get database async {
    _db ??= await _initDatabase();
    return _db!;
  }

  Future<Database> _initDatabase() async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, _dbName);
    return openDatabase(
      path,
      version: _dbVersion,
      onCreate: _onCreate,
    );
  }

  Future<void> _onCreate(Database db, int version) async {
    await db.execute('''
      CREATE TABLE transactions (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        category TEXT NOT NULL,
        amount REAL NOT NULL,
        source TEXT,
        note TEXT,
        createdAt TEXT NOT NULL
      )
    ''');

    await db.execute('''
      CREATE TABLE loan_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        principal REAL NOT NULL,
        weeklyLoanTarget REAL NOT NULL,
        weeklyFuelTarget REAL NOT NULL,
        weeklyMaintenanceTarget REAL NOT NULL,
        weeklyDriverPayTarget REAL NOT NULL,
        startDate TEXT NOT NULL,
        currencySymbol TEXT NOT NULL
      )
    ''');
  }

  // ---- Transactions ----

  Future<void> insertTransaction(LoanTransaction transaction) async {
    final db = await database;
    await db.insert(
      'transactions',
      transaction.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  Future<void> updateTransaction(LoanTransaction transaction) async {
    final db = await database;
    await db.update(
      'transactions',
      transaction.toMap(),
      where: 'id = ?',
      whereArgs: [transaction.id],
    );
  }

  Future<void> deleteTransaction(String id) async {
    final db = await database;
    await db.delete('transactions', where: 'id = ?', whereArgs: [id]);
  }

  Future<void> deleteAllTransactions() async {
    final db = await database;
    await db.delete('transactions');
  }

  Future<List<LoanTransaction>> fetchAllTransactions() async {
    final db = await database;
    final rows = await db.query('transactions', orderBy: 'date DESC, createdAt DESC');
    return rows.map(LoanTransaction.fromMap).toList();
  }

  // ---- Settings ----

  Future<LoanSettings?> fetchSettings() async {
    final db = await database;
    final rows = await db.query('loan_settings', where: 'id = ?', whereArgs: [1], limit: 1);
    if (rows.isEmpty) return null;
    return LoanSettings.fromMap(rows.first);
  }

  Future<void> saveSettings(LoanSettings settings) async {
    final db = await database;
    await db.insert(
      'loan_settings',
      settings.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }
}
