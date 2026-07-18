# Loan Tracker

An Android app for a Bolt/Uber driver repaying a ₦7,200,000 car loan at
₦40,000/week. It tracks every payment moved out of a dedicated bank account
against four weekly buckets — **loan repayment**, **fuel**, **maintenance**
and **driver pay** — and shows progress toward paying off the loan.

Built with Flutter (Kotlin/Android platform target), fully offline, data
stored locally on-device with SQLite (`sqflite`). Nothing is sent to a
server.

## Features

- **Loan progress** — principal paid vs. remaining, % complete, projected
  payoff date based on your actual average weekly repayment rate.
- **Milestones** — 25% / 50% / 75% / 100% badges, each showing the date it
  was first reached.
- **Lump sum payments** — a dedicated "add lump sum" action (savings icon in
  the app bar) for one-off extra payments that go straight toward the
  principal without messing with the regular weekly target tracking.
- **Weekly targets** — set a weekly ₦ target for loan repayment, fuel,
  maintenance and driver pay; the dashboard shows actual vs. target for the
  current week, plus a surplus/shortfall figure.
- **Transaction ledger** — log income (Bolt/Uber payouts into the dedicated
  account) and every outgoing payment, with category, date, source and notes.
  Filter, edit, delete.
- **Weekly history** — every week since the loan started, with per-category
  totals and an on-track/behind indicator.
- **Bank statement CSV import** — pick a CSV export of the dedicated account
  (Date + Amount, or Date + Debit/Credit columns), review/categorize the
  parsed rows, then bulk-import.
- **Settings** — edit the loan principal, weekly targets, start date and
  currency symbol at any time.

## Why manual entry instead of live bank sync

True "connect my bank account" syncing (e.g. Mono/Okra for Nigerian banks)
needs a backend server to hold API secrets and handle the BVN/consent flow —
secrets can't live inside an Android app. This app instead makes manual
logging (plus CSV import for bulk catch-up) fast, and keeps everything local
and free to run. If you later want live sync, the transaction model here
(`lib/models/loan_transaction.dart`) is the seam to wire a backend behind.

## Project structure

```
lib/
  models/        Plain data classes: LoanSettings, LoanTransaction,
                  TransactionCategory, WeekSummary, Milestone
  data/          SQLite access (DatabaseHelper)
  providers/     ChangeNotifier state: LoanProvider, TransactionProvider
  utils/         Currency formatting, Mon-Sun week bucketing, CSV parsing
  widgets/       Reusable UI: progress card, weekly target bar, milestone
                  badges, transaction tile
  screens/       Dashboard, Transactions, Add/Edit, Weekly History,
                  CSV Import, Settings
```

## Running it

Requires the [Flutter SDK](https://docs.flutter.dev/get-started/install) and
the Android SDK (via Android Studio, or `sdkmanager` command-line tools) with
at least one Android device/emulator or a connected phone with USB
debugging enabled.

```bash
flutter pub get
flutter run                 # installs to a connected device/emulator
```

Build a release APK:

```bash
flutter build apk --release
# output: build/app/outputs/flutter-apk/app-release.apk
```

Run the test suite / static analysis:

```bash
flutter analyze
flutter test
```

## First run

On first launch the app seeds default settings — ₦7,200,000 principal,
₦40,000/week loan target, loan start date = today. Open **Settings** to
adjust the principal, weekly targets, start date and currency symbol to
match your actual terms before you start logging.
