import React, { useState, useEffect } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';

export function CreateSnagModal({
  isOpen,
  onClose,
  onSubmit,
  users = [],
  projectName = '',
  initialData = null,
  editingSnag = null,
  isSubmitting = false,
}) {
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [assigneeId, setAssigneeId] = useState('');
  const [description, setDescription] = useState('');
  const [validationError, setValidationError] = useState('');

  const isEditMode = Boolean(editingSnag);

  useEffect(() => {
    if (isOpen) {
      const source = editingSnag || initialData;
      setTitle(source?.title || '');
      setLocation(source?.location || '');
      setPriority(source?.priority || 'Medium');

      const sourceAssigneeId = source?.assigneeId?._id || source?.assigneeId;
      if (sourceAssigneeId) {
        setAssigneeId(sourceAssigneeId);
      } else if (users.length > 0) {
        const defaultContractor =
          users.find((u) => u.role?.toLowerCase().includes('contractor')) || users[0];
        setAssigneeId(defaultContractor._id);
      }
      setDescription(source?.description || '');
      setValidationError('');
    }
  }, [isOpen, users, initialData, editingSnag]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setValidationError('Problem title is required.');
      return;
    }
    if (!location.trim()) {
      setValidationError('Location is required (e.g. Master bathroom, 2nd Floor Corridor).');
      return;
    }
    if (!assigneeId) {
      setValidationError('Please select a contractor.');
      return;
    }

    setValidationError('');
    onSubmit(
      {
        title: title.trim(),
        location: location.trim(),
        priority,
        assigneeId,
        description: description.trim(),
      },
      editingSnag?._id || null
    );
  };

  const commonLocations = [
    'Master Bathroom',
    'Kitchen',
    'Living Room',
    '2nd Floor Corridor',
    'Electrical Room',
    'Balcony',
  ];

  return (
    <div
      className="modal-backdrop-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
      role="presentation"
    >
      <div
        className="clean-standard-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-snag-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="modal-snag-title" className="modal-title">
              {isEditMode ? 'Edit Problem' : 'Report a Problem'}
            </h2>
            <p className="modal-subtitle">
              {isEditMode
                ? `Update problem details for ${projectName || 'Active Project'}`
                : `Record a site problem for ${projectName || 'Active Project'}`}
            </p>
          </div>
          <button
            type="button"
            className="modal-close-icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close dialog"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form-body">
          {validationError && (
            <div className="form-error-banner" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          )}

          <div className="form-field-group">
            <label htmlFor="snag-title" className="form-field-label">
              Problem Title <span className="field-required">*</span>
            </label>
            <input
              id="snag-title"
              type="text"
              className="form-text-input"
              placeholder="e.g. Cracked ceramic floor tiles near entrance"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isSubmitting}
              autoFocus
              required
            />
          </div>

          <div className="form-field-group">
            <label htmlFor="snag-location" className="form-field-label">
              Site Location <span className="field-required">*</span>
            </label>
            <input
              id="snag-location"
              type="text"
              className="form-text-input"
              placeholder="e.g. Master Bathroom, Floor 4"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              disabled={isSubmitting}
              required
            />
            <div className="form-quick-chips">
              <span className="chips-label">Common:</span>
              {commonLocations.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  className="quick-chip-btn"
                  onClick={() => setLocation(loc)}
                  disabled={isSubmitting}
                >
                  {loc}
                </button>
              ))}
            </div>
          </div>

          <div className="form-grid-two-col">
            <div className="form-field-group">
              <label htmlFor="snag-priority" className="form-field-label">
                Priority
              </label>
              <select
                id="snag-priority"
                className="form-select-input"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                disabled={isSubmitting}
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="form-field-group">
              <label htmlFor="snag-assignee" className="form-field-label">
                Assigned Contractor <span className="field-required">*</span>
              </label>
              <select
                id="snag-assignee"
                className="form-select-input"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                disabled={isSubmitting}
                required
              >
                <option value="">Select contractor…</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field-group">
            <label htmlFor="snag-description" className="form-field-label">
              Problem Details
            </label>
            <textarea
              id="snag-description"
              className="form-textarea-input"
              rows={3}
              placeholder="Describe the issue, affected area, or required repair…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="modal-footer-actions">
            <button
              type="button"
              className="btn-modal-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-modal-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                  <span>{isEditMode ? 'Updating…' : 'Saving Problem…'}</span>
                </>
              ) : isEditMode ? (
                'Save Changes'
              ) : (
                'Report Problem'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateSnagModal;
