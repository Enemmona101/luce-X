import 'package:flutter/material.dart';

import '../models/milestone.dart';

class MilestonesRow extends StatelessWidget {
  final List<Milestone> milestones;

  const MilestonesRow({super.key, required this.milestones});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      elevation: 0,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Milestones', style: theme.textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.w600,
            )),
            const SizedBox(height: 12),
            Row(
              children: milestones
                  .map((m) => Expanded(child: _MilestoneBadge(milestone: m)))
                  .toList(),
            ),
          ],
        ),
      ),
    );
  }
}

class _MilestoneBadge extends StatelessWidget {
  final Milestone milestone;

  const _MilestoneBadge({required this.milestone});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final achieved = milestone.achieved;
    final color = achieved ? Colors.green.shade600 : theme.colorScheme.outlineVariant;
    final date = milestone.achievedDate;
    final dateLabel =
        date == null ? 'Not reached yet' : 'Reached ${date.day}/${date.month}/${date.year}';

    return Tooltip(
      message: '${milestone.label} · $dateLabel',
      child: Column(
        children: [
          CircleAvatar(
            radius: 20,
            backgroundColor: achieved ? color.withOpacity(0.15) : theme.colorScheme.surface,
            child: Icon(
              achieved ? Icons.check_circle : Icons.radio_button_unchecked,
              color: color,
              size: 22,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            '${(milestone.fraction * 100).toInt()}%',
            style: theme.textTheme.labelMedium?.copyWith(
              fontWeight: FontWeight.bold,
              color: achieved ? Colors.green.shade700 : theme.colorScheme.onSurfaceVariant,
            ),
          ),
        ],
      ),
    );
  }
}
