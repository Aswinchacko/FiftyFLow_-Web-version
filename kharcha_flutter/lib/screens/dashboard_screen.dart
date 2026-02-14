import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import '../providers/data_provider.dart';
import '../utils/format.dart';
import '../utils/app_theme.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => context.read<DataProvider>().fetchData());
  }

  @override
  Widget build(BuildContext context) {
    final data = context.watch<DataProvider>();
    final auth = context.watch<AuthProvider>();
    final name = auth.user?['name'] as String?;
    final displayName = (name != null && name.trim().isNotEmpty) ? name.trim().split(' ').first : 'there';
    return Stack(
      children: [
        CustomScrollView(
          slivers: [
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 28, 20, 0),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(getGreeting(), style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w500, color: AppTheme.muted, letterSpacing: AppTheme.letterSpacingTitle)),
                        Text(displayName, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700, color: AppTheme.text, letterSpacing: AppTheme.letterSpacingHeadline)),
                      ],
                    ),
                    GestureDetector(
                      onTap: () => context.go('/settings'),
                      child: Container(
                        width: 44,
                        height: 44,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          color: AppTheme.surface,
                          borderRadius: BorderRadius.circular(AppTheme.radiusMd),
                          border: Border.all(color: AppTheme.border),
                        ),
                        child: const Icon(Icons.settings_rounded, color: AppTheme.muted, size: 22),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: _BalanceCard(balance: data.balance, dailyChange: data.dailyChange, data: data),
              ),
            ),
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Latest Transactions', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: AppTheme.text, letterSpacing: AppTheme.letterSpacingHeadline)),
                    TextButton(
                      onPressed: () => context.go('/transactions'),
                      child: const Text('See All', style: TextStyle(color: AppTheme.accentLight, fontWeight: FontWeight.w600, fontSize: 14)),
                    ),
                  ],
                ),
              ),
            ),
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 0, 20, 32),
                child: Container(
                  decoration: BoxDecoration(
                    color: AppTheme.surface,
                    borderRadius: BorderRadius.circular(AppTheme.radiusLg),
                    border: Border.all(color: AppTheme.border),
                    boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.4), blurRadius: 3, offset: const Offset(0, 1))],
                  ),
                  child: data.transactions.isEmpty
                      ? Padding(
                          padding: const EdgeInsets.all(40),
                          child: Column(
                            children: [
                              Text('No transactions yet', style: TextStyle(color: AppTheme.muted, fontSize: 16)),
                              const SizedBox(height: 12),
                              TextButton(
                                onPressed: () => context.go('/add'),
                                child: const Text('Add transaction', style: TextStyle(color: AppTheme.accentLight, fontWeight: FontWeight.w600)),
                              ),
                            ],
                          ),
                        )
                      : Column(
                          children: data.transactions.take(5).map((t) {
                            final amt = (t['amount'] as num?) ?? 0;
                            return ListTile(
                              leading: CircleAvatar(
                                backgroundColor: AppTheme.surfaceElevated,
                                child: Icon(Icons.account_balance_wallet_rounded, color: AppTheme.muted, size: 20),
                              ),
                              title: Text(t['name'] ?? 'Transaction', style: const TextStyle(color: AppTheme.text, fontWeight: FontWeight.w500, fontSize: 15, letterSpacing: AppTheme.letterSpacingBody)),
                              trailing: Text(formatINRShort(amt), style: TextStyle(fontWeight: FontWeight.w700, color: amt >= 0 ? AppTheme.success : AppTheme.danger, letterSpacing: AppTheme.letterSpacingBody)),
                              onTap: () => context.go('/transactions'),
                            );
                          }).toList(),
                        ),
                ),
              ),
            ),
          ],
        ),
        Positioned(
          right: 24,
          bottom: 88 + MediaQuery.of(context).padding.bottom,
          child: Material(
            elevation: 0,
            child: Container(
              width: 56,
              height: 56,
              decoration: BoxDecoration(
                gradient: AppTheme.primaryGradient,
                shape: BoxShape.circle,
                boxShadow: AppTheme.fabShadow,
              ),
              child: Material(
                color: Colors.transparent,
                child: InkWell(
                  onTap: () => context.go('/add'),
                  customBorder: const CircleBorder(),
                  child: const Center(child: Icon(Icons.add, size: 28, color: Colors.white)),
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _BalanceCard extends StatelessWidget {
  final double balance;
  final double dailyChange;
  final DataProvider data;

  const _BalanceCard({required this.balance, required this.dailyChange, required this.data});

  @override
  Widget build(BuildContext context) {
    return Stack(
      clipBehavior: Clip.none,
      children: [
        Container(
          padding: const EdgeInsets.fromLTRB(24, 32, 24, 32),
          decoration: BoxDecoration(
            gradient: AppTheme.balanceCardGradient,
            borderRadius: BorderRadius.circular(AppTheme.radius2xl),
            border: Border.all(color: AppTheme.borderMedium),
            boxShadow: [
              BoxShadow(color: Colors.black.withOpacity(0.25), blurRadius: 32, offset: const Offset(0, 4)),
              BoxShadow(color: Colors.white.withOpacity(0.06), blurRadius: 0, offset: Offset.zero),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('INR', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: AppTheme.muted, letterSpacing: AppTheme.letterSpacingUppercase)),
              const SizedBox(height: 8),
              Text(formatINR(balance), style: const TextStyle(fontSize: 32, fontWeight: FontWeight.w900, color: Colors.white, letterSpacing: AppTheme.letterSpacingTight, height: 1.05)),
              Text(
                '${formatINRShort(dailyChange)} today',
                style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: dailyChange >= 0 ? AppTheme.success : AppTheme.danger, letterSpacing: AppTheme.letterSpacingBody),
              ),
              const SizedBox(height: 24),
              Row(
                children: [
                  _BudgetChip(label: 'Needs', pct: data.budgetRule['needs']!, limit: data.budgetLimits['needs']!, spent: data.monthSpending['needs']!, onTap: () => context.go('/add?category=needs')),
                  const SizedBox(width: 8),
                  _BudgetChip(label: 'Wants', pct: data.budgetRule['wants']!, limit: data.budgetLimits['wants']!, spent: data.monthSpending['wants']!, onTap: () => context.go('/add?category=wants')),
                  const SizedBox(width: 8),
                  _BudgetChip(label: 'Savings', pct: data.budgetRule['savings']!, limit: data.budgetLimits['savings']!, spent: data.monthSpending['savings']!, onTap: () => context.go('/add?category=savings')),
                ],
              ),
            ],
          ),
        ),
        Positioned(
          top: -40,
          right: -60,
          width: 200,
          height: 200,
          child: IgnorePointer(
            child: Container(
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: RadialGradient(
                  center: Alignment.center,
                  radius: 0.8,
                  colors: [
                    const Color(0x268B5CF6),
                    Colors.transparent,
                  ],
                  stops: const [0.0, 0.65],
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _BudgetChip extends StatelessWidget {
  final String label;
  final int pct;
  final double limit;
  final double spent;
  final VoidCallback onTap;

  const _BudgetChip({required this.label, required this.pct, required this.limit, required this.spent, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final left = (limit - spent).clamp(0.0, double.infinity);
    final over = spent > limit;
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 8),
          decoration: BoxDecoration(
            color: AppTheme.surfaceHover,
            borderRadius: BorderRadius.circular(AppTheme.radiusMd),
            border: Border.all(color: AppTheme.surfaceHover),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Text('$label $pct%', style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: AppTheme.textSecondary, letterSpacing: AppTheme.letterSpacingWide)),
              const SizedBox(height: 4),
              Text(
                limit > 0 ? '₹${left.toStringAsFixed(0)} left' : '— left',
                style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: over ? AppTheme.danger : AppTheme.success),
              ),
              if (limit > 0) ...[
                const SizedBox(height: 4),
                ClipRRect(
                  borderRadius: BorderRadius.circular(2),
                  child: LinearProgressIndicator(
                    value: (spent / limit).clamp(0.0, 1.0),
                    backgroundColor: AppTheme.borderMedium,
                    valueColor: AlwaysStoppedAnimation(over ? AppTheme.danger : AppTheme.textSecondary),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
