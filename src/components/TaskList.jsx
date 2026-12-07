import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  Clock,
  Calendar,
} from 'lucide-react';
import StatusBadge from './StatusBadge';

export function TaskList({
  tasks = [],
  isLoading,
  onOpenCreate,
  onEditTask,
  onUpdateStatus,
  onDeleteTask,
  initialFilter = 'ALL',
  initialExpandedId = null,
  projectName = '',
  canDelete = true,
  canEdit = true,
}) {
  const [statusFilter, setStatusFilter] = useState(initialFilter);
  const [assigneeFilter, setAssigneeFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState(initialExpandedId);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    if (initialFilter) setStatusFilter(initialFilter);
  }, [initialFilter]);

  useEffect(() => {
    if (initialExpandedId) setExpandedId(initialExpandedId);
  }, [initialExpandedId]);

  const assignees = useMemo(() => {
    const map = new Map();
    tasks.forEach((t) => {
      if (t.assigneeId?._id && t.assigneeId?.name) {
        map.set(t.assigneeId._id, t.assigneeId.name);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const now = new Date();
    return tasks.filter((task) => {
      const isOverdue =
        task.status !== 'Completed' &&
        task.dueDate &&
        new Date(task.dueDate) < now;

      let matchesStatus = true;
      if (statusFilter === 'ALL') {
        matchesStatus = true;
      } else if (statusFilter === 'ACTIVE') {
        matchesStatus = task.status === 'Pending' || task.status === 'In Progress';
      } else if (statusFilter === 'Overdue') {
        matchesStatus = isOverdue;
      } else {
        matchesStatus = task.status?.toLowerCase() === statusFilter.toLowerCase();
      }

      const matchesAssignee =
        assigneeFilter === 'ALL' ||
        task.assigneeId?._id === assigneeFilter;

      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        task.title?.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query) ||
        task.assigneeId?.name?.toLowerCase().includes(query);

      return matchesStatus && matchesAssignee && matchesSearch;
    });
  }, [tasks, statusFilter, assigneeFilter, searchQuery]);

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleStatusChange = async (taskId, newStatus) => {
    if (!onUpdateStatus || updatingId) return;
    setUpdatingId(taskId);
    try {
      await onUpdateStatus(taskId, newStatus);
    } finally {
      setUpdatingId(null);
    }
  };

  const nowTs = Date.now();
  const pendingOnlyCount = tasks.filter((t) => t.status === 'Pending').length;
  const inProgressCount = tasks.filter((t) => t.status === 'In Progress').length;
  const activeCount = pendingOnlyCount + inProgressCount;
  const completedCount = tasks.filter((t) => t.status === 'Completed').length;
  const overdueCount = tasks.filter(
    (t) => t.status !== 'Completed' && t.dueDate && new Date(t.dueDate).getTime() < nowTs
  ).length;

  return (
    <div className="registry-page-view" role="region" aria-label="Work to Do List">
      {/* Top Page Header */}
      <div className="registry-page-header">
        <div className="registry-header-title-wrap">
          <div>
            <h1 className="registry-main-title">Work to Do</h1>
            <p className="registry-main-subtitle">
              Site assignments, inspections, and deadlines for {projectName || 'Active Project'}
            </p>
          </div>
          <div className="registry-header-stats" role="group" aria-label="Quick task filters">
            <button
              type="button"
              className={`stat-pill-btn ${statusFilter === 'ALL' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('ALL')}
            >
              <span>All ({tasks.length})</span>
            </button>
            <button
              type="button"
              className={`stat-pill-btn slate ${statusFilter === 'ACTIVE' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter(statusFilter === 'ACTIVE' ? 'ALL' : 'ACTIVE')}
              title="Filter by Pending and In Progress tasks"
            >
              <Clock size={13} aria-hidden="true" />
              <span>{activeCount} Pending</span>
            </button>
            <button
              type="button"
              className={`stat-pill-btn amber ${statusFilter === 'In Progress' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter(statusFilter === 'In Progress' ? 'ALL' : 'In Progress')}
              title="Filter by In Progress tasks"
            >
              <span>{inProgressCount} In Progress</span>
            </button>
            <button
              type="button"
              className={`stat-pill-btn green ${statusFilter === 'Completed' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter(statusFilter === 'Completed' ? 'ALL' : 'Completed')}
              title="Filter by Completed tasks"
            >
              <CheckCircle2 size={13} aria-hidden="true" />
              <span>{completedCount} Completed</span>
            </button>
            {overdueCount > 0 && (
              <button
                type="button"
                className={`stat-pill-btn rose ${statusFilter === 'Overdue' ? 'is-active' : ''}`}
                onClick={() => setStatusFilter(statusFilter === 'Overdue' ? 'ALL' : 'Overdue')}
                title="Filter by Overdue tasks"
              >
                <Calendar size={13} aria-hidden="true" />
                <span>{overdueCount} Overdue</span>
              </button>
            )}
          </div>
        </div>

        {onOpenCreate && (
          <button
            type="button"
            className="btn-create-record"
            onClick={onOpenCreate}
            aria-label="Create a new task"
          >
            <Plus size={16} aria-hidden="true" />
            <span>Create Task</span>
          </button>
        )}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="compact-toolbar">
        <div className="toolbar-search-field">
          <Search size={15} className="search-icon" aria-hidden="true" />
          <input
            type="text"
            className="toolbar-input"
            placeholder="Search tasks by title, work details, or assignee…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search tasks"
          />
          {searchQuery && (
            <button
              type="button"
              className="toolbar-clear-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="toolbar-filters">
          <select
            className="toolbar-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="ALL">All Statuses ({tasks.length})</option>
            <option value="ACTIVE">Pending & In Progress ({activeCount})</option>
            <option value="Pending">Pending Only ({pendingOnlyCount})</option>
            <option value="In Progress">In Progress ({inProgressCount})</option>
            <option value="Completed">Completed ({completedCount})</option>
            {overdueCount > 0 && <option value="Overdue">Overdue ({overdueCount})</option>}
          </select>

          {assignees.length > 0 && (
            <select
              className="toolbar-select"
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              aria-label="Filter by assignee"
            >
              <option value="ALL">All Assignees</option>
              {assignees.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          )}

          {(statusFilter !== 'ALL' || assigneeFilter !== 'ALL' || searchQuery) && (
            <button
              type="button"
              className="toolbar-reset-btn"
              onClick={() => {
                setStatusFilter('ALL');
                setAssigneeFilter('ALL');
                setSearchQuery('');
              }}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Data Table / States */}
      {isLoading ? (
        <div className="table-empty-msg">Loading tasks from project records…</div>
      ) : filteredTasks.length === 0 ? (
        <div className="registry-empty-state">
          <div className="empty-state-icon">
            <Calendar size={24} aria-hidden="true" />
          </div>
          <h3 className="empty-state-title">No tasks match your current filters</h3>
          <p className="empty-state-subtitle">
            {searchQuery || statusFilter !== 'ALL' || assigneeFilter !== 'ALL'
              ? 'Try clearing your search query or adjusting the status filter.'
              : 'No work items have been scheduled for this project yet.'}
          </p>
          {onOpenCreate && (
            <button
              type="button"
              className="btn-create-record btn-empty-cta"
              onClick={onOpenCreate}
            >
              <Plus size={15} aria-hidden="true" />
              <span>Create Task</span>
            </button>
          )}
        </div>
      ) : (
        <div className="registry-table-container">
          <table className="clean-data-table">
            <thead>
              <tr>
                <th className="th-title">Task</th>
                <th className="th-prio">Priority</th>
                <th className="th-status">Status</th>
                <th className="th-assignee">Assigned To</th>
                <th className="th-due">Deadline</th>
                <th className="th-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => {
                const isOverdue =
                  task.status !== 'Completed' &&
                  task.dueDate &&
                  new Date(task.dueDate).getTime() < nowTs;

                const isExpanded = expandedId === task._id;
                const isUpdating = updatingId === task._id;

                const formattedDate = task.dueDate
                  ? new Date(task.dueDate).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : 'No deadline';

                return (
                  <React.Fragment key={task._id}>
                    <tr
                      className={`data-table-row ${isExpanded ? 'is-expanded' : ''} ${isOverdue ? 'row-overdue' : ''}`}
                      onClick={() => toggleExpand(task._id)}
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && toggleExpand(task._id)}
                    >
                      <td className="cell-title">
                        <div className="cell-title-wrap">
                          <span className={`record-main-title ${task.status === 'Completed' ? 'title-completed' : ''}`}>
                            {task.title}
                          </span>
                          <span className="expand-indicator" title="View work details">
                            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          </span>
                        </div>
                      </td>
                      <td className="cell-prio">
                        <StatusBadge status={task.priority || 'Medium'} type="priority" />
                      </td>
                      <td className="cell-status" onClick={(e) => e.stopPropagation()}>
                        {onUpdateStatus ? (
                          <select
                            className={`table-inline-status-select status-${(task.status || 'pending').toLowerCase().replace(/\s+/g, '-')}`}
                            value={task.status}
                            disabled={isUpdating}
                            onChange={(e) => handleStatusChange(task._id, e.target.value)}
                            aria-label={`Change status for ${task.title}`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                          </select>
                        ) : (
                          <StatusBadge status={task.status} type="status" />
                        )}
                      </td>
                      <td className="cell-assignee">
                        {task.assigneeId?.name ? (
                          <div className="assignee-cell-info">
                            <span className="assignee-label">{task.assigneeId.name}</span>
                            {task.assigneeId.role && (
                              <span className="assignee-role-sub">{task.assigneeId.role}</span>
                            )}
                          </div>
                        ) : (
                          <span className="unassigned-label">Unassigned</span>
                        )}
                      </td>
                      <td className="cell-due">
                        <div className="due-date-cell">
                          <span className={`due-date-text ${isOverdue ? 'date-overdue' : ''}`}>
                            {formattedDate}
                          </span>
                          {isOverdue && <span className="overdue-tag">Overdue</span>}
                        </div>
                      </td>
                      <td className="cell-actions" onClick={(e) => e.stopPropagation()}>
                        <div className="table-actions-group">
                          {onUpdateStatus && task.status !== 'Completed' && (
                            <button
                              type="button"
                              className="action-btn-quick-resolve"
                              onClick={() => handleStatusChange(task._id, 'Completed')}
                              disabled={isUpdating}
                              title="Mark completed"
                              aria-label={`Mark ${task.title} completed`}
                            >
                              <CheckCircle2 size={15} />
                            </button>
                          )}
                          {canEdit && onEditTask && (
                            <button
                              type="button"
                              className="action-btn-edit"
                              onClick={() => onEditTask(task)}
                              title="Edit task"
                              aria-label={`Edit task ${task.title}`}
                            >
                              <Edit2 size={14} />
                            </button>
                          )}
                          {canDelete && onDeleteTask && (
                            <button
                              type="button"
                              className="action-btn-delete"
                              onClick={() => onDeleteTask(task)}
                              title="Delete task"
                              aria-label={`Delete task ${task.title}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr className="data-table-subrow">
                        <td colSpan={6} className="cell-subrow-content">
                          <div className="subrow-inner">
                            <span className="subrow-heading">Work Details</span>
                            <p className="subrow-desc">
                              {task.description || 'No additional work details recorded.'}
                            </p>
                            {task.instructions && (
                              <>
                                <span className="subrow-heading" style={{ marginTop: '8px' }}>
                                  Field Instructions
                                </span>
                                <p className="subrow-desc">{task.instructions}</p>
                              </>
                            )}
                            <div className="subrow-meta">
                              <span>Created: {new Date(task.createdAt).toLocaleString()}</span>
                              {task.projectId?.location && (
                                <span>· Site Location: {task.projectId.location}</span>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default TaskList;
