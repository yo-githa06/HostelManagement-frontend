import React from 'react';

/**
 * The signature UI motif: a punched dormitory key-fob tag.
 * Used for room numbers, statuses, and role labels throughout the app.
 * tone: 'default' | 'brass' | 'sage' | 'rust' | 'ink'
 */
export default function KeyTag({ children, tone = 'default' }) {
  const cls = tone === 'default' ? 'keytag' : `keytag ${tone}`;
  return <span className={cls}>{children}</span>;
}

export function statusTone(status) {
  const positive = ['RESOLVED', 'PAID', 'APPROVED', 'ALLOCATED'];
  const negative = ['REJECTED', 'OVERDUE'];
  const neutral = ['PENDING', 'OPEN', 'IN_PROGRESS'];
  if (positive.includes(status)) return 'sage';
  if (negative.includes(status)) return 'rust';
  if (neutral.includes(status)) return 'brass';
  return 'default';
}
