import React from 'react';
import {
  ArrowRight,
  AlertTriangle,
  ClipboardList,
  CheckCircle2,
  Clock,
  Calendar,
} from 'lucide-react';
import StatusBadge from './StatusBadge';

function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function formatShortDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function ProjectOverview({
  summary,
  snags = [],
  tasks = [],
  isLoading = false,
  onNavigate,
}) {
  const now = new Date();
  const calculatedOverdue = tasks.filter(
    (t) => t.status !== 'Completed' && t.dueDate && new Date(t.dueDate) < now
  ).length;

  const fallbackOpenOnly = snags.filter((s) => s.status === 'Open').length;
  const fallbackInProgressSnags = snags.filter((s) => s.status === 'In Progress').length;
  const fallbackResolved = snags.filter((s) => ['Resolved', 'Closed'].includes(s.status)).length;
  const fallbackPendingOnly = tasks.filter((t) => t.status === 'Pending').length;
  const fallbackInProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const fallbackCompleted = tasks.filter((t) => t.status === 'Completed').length;

  const m = summary?.metrics;
  const metrics = {
    totalSnags: m?.totalSnags ?? snags.length,
    openSnags: m?.openSnags ?? (fallbackOpenOnly + fallbackInProgressSnags),
    inProgressSnags: m?.inProgressSnags ?? fallbackInProgressSnags,
    resolvedSnags: m?.resolvedSnags ?? fallbackResolved,
    totalTasks: m?.totalTasks ?? tasks.length,
    pendingTasks: m?.pendingTasks ?? (fallbackPendingOnly + fallbackInProgressTasks),
    strictPendingTasks: m?.strictPendingTasks ?? fallbackPendingOnly,
    inProgressTasks: m?.inProgressTasks ?? fallbackInProgressTasks,
    completedTasks: m?.completedTasks ?? fallbackCompleted,
    overdueTasks: m?.overdueTasks ?? calculatedOverdue,
  };

  const resolvedPct =
    metrics.totalSnags > 0
      ? Math.round((metrics.resolvedSnags / metrics.totalSnags) * 100)
      : 0;

  const recentSnags = snags.slice(0, 5);
  const upcomingTasks = [...tasks]
    .sort((a, b) => {
      // Active tasks first, then nearest deadline
      if (a.status === 'Completed' && b.status !== 'Completed') return 1;
      if (a.status !== 'Completed' && b.status === 'Completed') return -1;
      if (a.dueDate && b.dueDate) return new Date(a.dueDate) - new Date(b.dueDate);
      return 0;
    })
    .slice(0, 5);

  const openProblemsSub =
    metrics.inProgressSnags > 0
      ? `${metrics.inProgressSnags} in progress · ${metrics.totalSnags} total`
      : `${metrics.totalSnags} total recorded`;

  const pendingTasksSub =
    metrics.inProgressTasks > 0
      ? `${metrics.inProgressTasks} in progress · ${metrics.totalTasks} total`
      : `${metrics.totalTasks} total scheduled`;

  return (
    <div className="dashboard-overview-body" role="region" aria-label="Project Dashboard Summary">
      {/* Four Consistently Designed KPI Cards */}
      <div className="kpi-metrics-grid">
        {/* 1. Open Problems */}
        <button
          type="button"
          className="kpi-metric-card kpi-blue"
          onClick={() => onNavigate && onNavigate('snags', 'ACTIVE')}
          title="View open and in-progress problems"
        >
          <div className="kpi-icon-circle icon-blue">
            <AlertTriangle size={20} aria-hidden="true" />
          </div>
          <div className="kpi-card-content">
            <span className="kpi-card-label">Open Problems</span>
            <span className="kpi-card-value">{isLoading ? '—' : metrics.openSnags}</span>
            <span className="kpi-card-sub">{openProblemsSub}</span>
          </div>
          <span className="kpi-card-arrow" aria-hidden="true">
            <ArrowRight size={15} />
          </span>
        </button>

        {/* 2. Pending Tasks */}
        <button
          type="button"
          className="kpi-metric-card kpi-amber"
          onClick={() => onNavigate && onNavigate('tasks', 'ACTIVE')}
          title="View pending and in-progress tasks"
        >
          <div className="kpi-icon-circle icon-amber">
            <ClipboardList size={20} aria-hidden="true" />
          </div>
          <div className="kpi-card-content">
            <span className="kpi-card-label">Pending Tasks</span>
            <span className="kpi-card-value">{isLoading ? '—' : metrics.pendingTasks}</span>
            <span className="kpi-card-sub">{pendingTasksSub}</span>
          </div>
          <span className="kpi-card-arrow" aria-hidden="true">
            <ArrowRight size={15} />
          </span>
        </button>

        {/* 3. Resolved Problems */}
        <button
          type="button"
          className="kpi-metric-card kpi-green"
          onClick={() => onNavigate && onNavigate('snags', 'Resolved')}
          title="View resolved problems"
        >
          <div className="kpi-icon-circle icon-green">
            <CheckCircle2 size={20} aria-hidden="true" />
          </div>
          <div className="kpi-card-content">
            <span className="kpi-card-label">Resolved Problems</span>
            <span className="kpi-card-value">{isLoading ? '—' : metrics.resolvedSnags}</span>
            <span className="kpi-card-sub">
              {metrics.totalSnags > 0 ? `${resolvedPct}% resolved` : 'No problems logged'}
            </span>
          </div>
          <span className="kpi-card-arrow" aria-hidden="true">
            <ArrowRight size={15} />
          </span>
        </button>

        {/* 4. Overdue Tasks */}
        <button
          type="button"
          className="kpi-metric-card kpi-red"
          onClick={() => onNavigate && onNavigate('tasks', 'Overdue')}
          title="View overdue tasks"
        >
          <div className="kpi-icon-circle icon-red">
            <Clock size={20} aria-hidden="true" />
          </div>
          <div className="kpi-card-content">
            <span className="kpi-card-label">Overdue Tasks</span>
            <span className={`kpi-card-value ${metrics.overdueTasks > 0 ? 'value-danger' : ''}`}>
              {isLoading ? '—' : metrics.overdueTasks}
            </span>
            <span className="kpi-card-sub">
              {metrics.overdueTasks > 0 ? 'Requires site attention' : 'All work on schedule'}
            </span>
          </div>
          <span className="kpi-card-arrow" aria-hidden="true">
            <ArrowRight size={15} />
          </span>
        </button>
      </div>

      {/* Balanced Two-Column Recent Activity Tables */}
      <div className="dashboard-activity-grid">
        {/* Left: Recent Problems */}
        <div className="dashboard-panel-card">
          <div className="panel-card-header">
            <div className="panel-card-title-group">
              <AlertTriangle size={18} className="panel-icon-amber" aria-hidden="true" />
              <h2 className="panel-card-title">Recent Problems</h2>
            </div>
            {onNavigate && (
              <button
                type="button"
                className="panel-view-all-btn"
                onClick={() => onNavigate('snags', 'ALL')}
              >
                <span>View All</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="panel-state-box">Loading recent problems…</div>
          ) : recentSnags.length === 0 ? (
            <div className="panel-state-box">
              No problems reported for this project yet.
            </div>
          ) : (
            <div className="panel-table-wrap">
              <table className="dashboard-mini-table">
                <thead>
                  <tr>
                    <th>Issue</th>
                    <th>Location</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th className="col-right">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSnags.map((snag) => (
                    <tr
                      key={snag._id}
                      className="mini-table-row"
                      onClick={() => onNavigate && onNavigate('snags', 'ALL', snag._id)}
                      tabIndex={0}
                      onKeyDown={(e) =>
                        e.key === 'Enter' && onNavigate && onNavigate('snags', 'ALL', snag._id)
                      }
                    >
                      <td className="mini-cell-primary">{snag.title}</td>
                      <td className="mini-cell-muted">{snag.location || 'Site'}</td>
                      <td>
                        <StatusBadge status={snag.priority} type="priority" />
                      </td>
                      <td>
                        <StatusBadge status={snag.status} type="status" />
                      </td>
                      <td className="mini-cell-date col-right">
                        {formatShortDate(snag.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Upcoming Work */}
        <div className="dashboard-panel-card">
          <div className="panel-card-header">
            <div className="panel-card-title-group">
              <Calendar size={18} className="panel-icon-blue" aria-hidden="true" />
              <h2 className="panel-card-title">Upcoming Work</h2>
            </div>
            {onNavigate && (
              <button
                type="button"
                className="panel-view-all-btn"
                onClick={() => onNavigate('tasks', 'ALL')}
              >
                <span>View All</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="panel-state-box">Loading upcoming work…</div>
          ) : upcomingTasks.length === 0 ? (
            <div className="panel-state-box">
              No tasks scheduled for this project yet.
            </div>
          ) : (
            <div className="panel-table-wrap">
              <table className="dashboard-mini-table">
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Assignee</th>
                    <th>Deadline</th>
                    <th className="col-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingTasks.map((task) => {
                    const isOverdue =
                      task.status !== 'Completed' &&
                      task.dueDate &&
                      new Date(task.dueDate) < now;
                    return (
                      <tr
                        key={task._id}
                        className="mini-table-row"
                        onClick={() => onNavigate && onNavigate('tasks', 'ALL', task._id)}
                        tabIndex={0}
                        onKeyDown={(e) =>
                          e.key === 'Enter' && onNavigate && onNavigate('tasks', 'ALL', task._id)
                        }
                      >
                        <td className="mini-cell-primary">{task.title}</td>
                        <td>
                          {task.assigneeId?.name ? (
                            <div className="mini-assignee-cell">
                              <span className="mini-avatar">{getInitials(task.assigneeId.name)}</span>
                              <span className="mini-assignee-name">{task.assigneeId.name}</span>
                            </div>
                          ) : (
                            <span className="mini-cell-muted">Unassigned</span>
                          )}
                        </td>
                        <td className={`mini-cell-date ${isOverdue ? 'text-overdue' : ''}`}>
                          {formatShortDate(task.dueDate)}
                        </td>
                        <td className="col-right">
                          <StatusBadge status={task.status} type="status" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProjectOverview;
