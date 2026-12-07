import React from 'react';
import {
  AlertTriangle,
  Building2,
  MapPin,
  Users,
  CheckCircle2,
  UserCheck,
  Wallet,
} from 'lucide-react';
import StatusBadge from './StatusBadge';

export function ProjectStatusView({ project, summary, snags = [], tasks = [], isLoading }) {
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
    strictOpenSnags: m?.strictOpenSnags ?? fallbackOpenOnly,
    inProgressSnags: m?.inProgressSnags ?? fallbackInProgressSnags,
    resolvedSnags: m?.resolvedSnags ?? fallbackResolved,
    totalTasks: m?.totalTasks ?? tasks.length,
    pendingTasks: m?.pendingTasks ?? (fallbackPendingOnly + fallbackInProgressTasks),
    strictPendingTasks: m?.strictPendingTasks ?? fallbackPendingOnly,
    inProgressTasks: m?.inProgressTasks ?? fallbackInProgressTasks,
    completedTasks: m?.completedTasks ?? fallbackCompleted,
    overdueTasks: m?.overdueTasks ?? calculatedOverdue,
  };

  const activeProject = summary?.project || project;
  const team = summary?.team || [];

  const snagResolutionRate =
    metrics.totalSnags > 0
      ? Math.round((metrics.resolvedSnags / metrics.totalSnags) * 100)
      : 0;

  const taskCompletionRate =
    metrics.totalTasks > 0
      ? Math.round((metrics.completedTasks / metrics.totalTasks) * 100)
      : 0;

  return (
    <div className="registry-page-view" role="region" aria-label="Project Summary">
      {/* Page Header */}
      <div className="registry-page-header">
        <div>
          <h1 className="registry-main-title">Project Summary</h1>
          <p className="registry-main-subtitle">
            Live project overview, problem resolution, task completion, and team workload
          </p>
        </div>
        {activeProject && (
          <div className="status-header-meta">
            <span className="project-badge-large">
              <Building2 size={14} aria-hidden="true" />
              <span>{activeProject.code || 'PRJ'}</span>
            </span>
          </div>
        )}
      </div>

      {/* Project Information Card */}
      {activeProject && (
        <div className="project-summary-info-card">
          <div className="summary-info-top">
            <div>
              <div className="summary-info-title-row">
                <h2 className="summary-project-name">{activeProject.name}</h2>
                {activeProject.status && (
                  <StatusBadge status={activeProject.status} type="status" />
                )}
              </div>
              {activeProject.fullName && activeProject.fullName !== activeProject.name && (
                <p className="summary-project-fullname">{activeProject.fullName}</p>
              )}
            </div>
            {activeProject.code && (
              <span className="summary-code-mono">{activeProject.code}</span>
            )}
          </div>

          {activeProject.description && (
            <p className="summary-project-desc">{activeProject.description}</p>
          )}

          <div className="summary-meta-strip">
            {activeProject.location && (
              <div className="summary-meta-item">
                <MapPin size={14} aria-hidden="true" />
                <span>{activeProject.location}</span>
              </div>
            )}
            {activeProject.managerId?.name && (
              <div className="summary-meta-item">
                <UserCheck size={14} aria-hidden="true" />
                <span>Manager: {activeProject.managerId.name}</span>
              </div>
            )}
            {activeProject.budget && (
              <div className="summary-meta-item">
                <Wallet size={14} aria-hidden="true" />
                <span>Budget: {activeProject.budget}</span>
              </div>
            )}
            <div className="summary-meta-item">
              <Users size={14} aria-hidden="true" />
              <span>{team.length} Registered Team Members</span>
            </div>
          </div>
        </div>
      )}

      {/* Progress & Metrics Breakdown */}
      <div className="status-metrics-row">
        {/* Problems Breakdown */}
        <div className="status-health-card">
          <div className="health-header">
            <div className="health-title-group">
              <AlertTriangle size={16} className="health-icon amber" aria-hidden="true" />
              <span className="health-title">Problem Resolution</span>
            </div>
            <span className="health-rate">
              {metrics.totalSnags > 0 ? `${snagResolutionRate}%` : '—'}
            </span>
          </div>

          {metrics.totalSnags > 0 && (
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill fill-amber"
                style={{ width: `${snagResolutionRate}%` }}
              />
            </div>
          )}

          <div className="breakdown-stats four-col">
            <div className="stat-item">
              <span className="stat-label">Total</span>
              <span className="stat-val">{isLoading ? '—' : metrics.totalSnags}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Open</span>
              <span className="stat-val accent-amber">{isLoading ? '—' : metrics.openSnags}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">In Progress</span>
              <span className="stat-val">{isLoading ? '—' : metrics.inProgressSnags}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Resolved</span>
              <span className="stat-val accent-green">{isLoading ? '—' : metrics.resolvedSnags}</span>
            </div>
          </div>
        </div>

        {/* Tasks Breakdown */}
        <div className="status-health-card">
          <div className="health-header">
            <div className="health-title-group">
              <CheckCircle2 size={16} className="health-icon green" aria-hidden="true" />
              <span className="health-title">Task Completion</span>
            </div>
            <span className="health-rate">
              {metrics.totalTasks > 0 ? `${taskCompletionRate}%` : '—'}
            </span>
          </div>

          {metrics.totalTasks > 0 && (
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill fill-blue"
                style={{ width: `${taskCompletionRate}%` }}
              />
            </div>
          )}

          <div className="breakdown-stats four-col">
            <div className="stat-item">
              <span className="stat-label">Total</span>
              <span className="stat-val">{isLoading ? '—' : metrics.totalTasks}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Pending</span>
              <span className="stat-val accent-cyan">{isLoading ? '—' : metrics.pendingTasks}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Completed</span>
              <span className="stat-val accent-green">{isLoading ? '—' : metrics.completedTasks}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Overdue</span>
              <span className={`stat-val ${metrics.overdueTasks > 0 ? 'accent-rose' : ''}`}>
                {isLoading ? '—' : metrics.overdueTasks}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Team / Contractor Workload Table */}
      <div className="status-section-block">
        <div className="section-header-row">
          <div className="section-title-wrap">
            <Users size={16} className="section-icon" aria-hidden="true" />
            <h2 className="status-section-heading">Contractors & Site Team</h2>
          </div>
          <span className="section-badge-counter">{team.length} Registered</span>
        </div>

        <div className="registry-table-container">
          <table className="clean-data-table">
            <thead>
              <tr>
                <th className="th-assignee">Team Member / Contractor</th>
                <th className="th-title">Role</th>
                <th className="th-loc">Company</th>
                <th className="th-prio">Assigned Problems</th>
                <th className="th-status">Assigned Tasks</th>
              </tr>
            </thead>
            <tbody>
              {team.length === 0 ? (
                <tr>
                  <td colSpan={5} className="table-empty-msg">
                    No contractors or team members registered for this project.
                  </td>
                </tr>
              ) : (
                team.map((member) => {
                  const assignedSnagCount = snags.filter(
                    (s) => s.assigneeId?._id === member._id || s.assigneeId?.name === member.name
                  ).length;
                  const assignedTaskCount = tasks.filter(
                    (t) => t.assigneeId?._id === member._id || t.assigneeId?.name === member.name
                  ).length;

                  return (
                    <tr key={member._id} className="data-table-row">
                      <td className="cell-assignee">
                        <span className="assignee-label">{member.name}</span>
                      </td>
                      <td className="cell-title">
                        <span className="role-tag">{member.role}</span>
                      </td>
                      <td className="cell-loc">
                        <span className="loc-text">{member.company || '—'}</span>
                      </td>
                      <td className="cell-prio">
                        <span className={`count-tag ${assignedSnagCount > 0 ? 'has-count' : ''}`}>
                          {assignedSnagCount}
                        </span>
                      </td>
                      <td className="cell-status">
                        <span className={`count-tag ${assignedTaskCount > 0 ? 'has-count' : ''}`}>
                          {assignedTaskCount}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ProjectStatusView;
