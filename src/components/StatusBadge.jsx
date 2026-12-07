import React from 'react';

/**
 * Clean semantic status and priority indicator for construction records.
 * Uses restrained tinted backgrounds paired with explicit text labels (no hue-only signaling).
 */
export function StatusBadge({ status, type = 'status' }) {
  if (!status) return null;

  const normalized = String(status).trim().toLowerCase();

  let badgeClass = 'badge-default';

  if (type === 'priority') {
    if (normalized === 'critical') badgeClass = 'badge-priority-critical';
    else if (normalized === 'high') badgeClass = 'badge-priority-high';
    else if (normalized === 'medium') badgeClass = 'badge-priority-medium';
    else if (normalized === 'low') badgeClass = 'badge-priority-low';
  } else {
    if (normalized === 'open') badgeClass = 'badge-status-open';
    else if (normalized === 'in progress') badgeClass = 'badge-status-in-progress';
    else if (normalized === 'resolved') badgeClass = 'badge-status-resolved';
    else if (normalized === 'closed') badgeClass = 'badge-status-closed';
    else if (normalized === 'pending') badgeClass = 'badge-status-pending';
    else if (normalized === 'completed') badgeClass = 'badge-status-completed';
  }

  return <span className={`status-badge ${badgeClass}`}>{status}</span>;
}

export default StatusBadge;
