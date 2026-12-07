import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Volume2,
  VolumeX,
  Plus,
  Building2,
  ChevronDown,
  LogOut,
  LogIn,
  User,
  Layers,
  Check,
  RefreshCw,
} from 'lucide-react';

const TAB_TITLES = {
  overview: 'Dashboard',
  snags: 'Problems (Snags)',
  tasks: 'Work to Do',
  status: 'Project Summary',
  projects: 'Projects',
  team: 'Team',
  mywork: 'My Work',
  reported_problems: 'Problems I Reported',
  profile: 'My Profile',
};

export function Header({
  activeTab = 'overview',
  isMuted = false,
  onToggleMute,
  onOpenMobileMenu,
  selectedProject,
  projects = [],
  onSelectProject,
  onRefresh,
  isRefreshing = false,
  currentUser,
  onOpenLoginModal,
  onNavigateToProfile,
  onLogout,
  onOpenCreateSnag,
  onOpenCreateTask,
}) {
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const projectDropdownRef = useRef(null);
  const profileDropdownRef = useRef(null);

  const isWorker = Boolean(
    currentUser &&
      currentUser.role !== 'Admin' &&
      currentUser.role !== 'Project Manager'
  );

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        projectDropdownRef.current &&
        !projectDropdownRef.current.contains(event.target)
      ) {
        setIsProjectDropdownOpen(false);
      }
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target)
      ) {
        setIsProfileDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelectProj = (proj) => {
    if (onSelectProject) {
      onSelectProject(proj);
    }
    setIsProjectDropdownOpen(false);
  };

  const handleGoToProfile = () => {
    setIsProfileDropdownOpen(false);
    if (onNavigateToProfile) {
      onNavigateToProfile();
    }
  };

  const handleSwitchDemoAccount = () => {
    setIsProfileDropdownOpen(false);
    if (onOpenLoginModal) {
      onOpenLoginModal();
    }
  };

  const handleSignOut = () => {
    setIsProfileDropdownOpen(false);
    if (onLogout) {
      onLogout();
    }
  };

  const userInitials = currentUser?.name
    ? currentUser.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'SV';

  const hasMultipleProjects = projects.length > 1;
  const pageTitle = TAB_TITLES[activeTab] || 'Dashboard';
  const projectStatus = selectedProject?.status || 'Active';

  return (
    <header className="app-header">
      <div className="header-left">
        {/* Mobile sidebar trigger */}
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={19} aria-hidden="true" />
        </button>

        {/* Active Project Selector Dropdown */}
        <div className="header-project-selector" ref={projectDropdownRef}>
          {hasMultipleProjects ? (
            <button
              type="button"
              className={`header-project-btn ${isProjectDropdownOpen ? 'is-active' : ''}`}
              onClick={() => setIsProjectDropdownOpen((prev) => !prev)}
              aria-expanded={isProjectDropdownOpen}
              aria-haspopup="listbox"
              title="Switch active construction project"
            >
              <Building2 size={16} className="project-select-icon" aria-hidden="true" />
              <span className="project-current-name">
                {selectedProject?.name || 'Select Project'}
              </span>
              {selectedProject?.code && (
                <span className="project-code-text">{selectedProject.code}</span>
              )}
              <ChevronDown
                size={14}
                className={`dropdown-chevron ${isProjectDropdownOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          ) : (
            <div
              className="header-project-btn is-single"
              title={`Project: ${selectedProject?.name || 'Active Site'}`}
            >
              <Building2 size={16} className="project-select-icon" aria-hidden="true" />
              <span className="project-current-name">
                {selectedProject?.name || 'Site Project'}
              </span>
              {selectedProject?.code && (
                <span className="project-code-text">{selectedProject.code}</span>
              )}
            </div>
          )}

          {isProjectDropdownOpen && hasMultipleProjects && (
            <div className="project-dropdown-menu" role="listbox">
              <div className="dropdown-section-title">Construction Projects</div>
              <div className="dropdown-projects-list">
                {projects.map((proj) => {
                  const isSelected = selectedProject?._id === proj._id;
                  return (
                    <button
                      key={proj._id}
                      type="button"
                      className={`project-dropdown-item ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => handleSelectProj(proj)}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <div className="proj-item-details">
                        <div className="proj-item-name-row">
                          <span className="item-proj-name">{proj.name}</span>
                          {proj.code && (
                            <span className="item-proj-code">{proj.code}</span>
                          )}
                        </div>
                        {proj.location && (
                          <span className="item-proj-loc">{proj.location}</span>
                        )}
                      </div>
                      {isSelected && (
                        <Check size={15} className="item-check-icon" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <span className="header-breadcrumb-sep" aria-hidden="true">/</span>
        <span className="header-current-page">{pageTitle}</span>
      </div>

      <div className="header-right">
        {/* Project status context label */}
        {selectedProject && (
          <span className={`header-project-state state-${projectStatus.toLowerCase().replace(/\s+/g, '-')}`}>
            Project {projectStatus}
          </span>
        )}

        {/* Quick Actions (single-line, zero overlap) */}
        <div className="header-quick-actions">
          {onOpenCreateSnag && (
            <button
              type="button"
              className="header-btn-secondary"
              onClick={onOpenCreateSnag}
              title="Report a new site problem"
            >
              <Plus size={14} aria-hidden="true" />
              <span>Report Problem</span>
            </button>
          )}

          {!isWorker && onOpenCreateTask && (
            <button
              type="button"
              className="header-btn-primary"
              onClick={onOpenCreateTask}
              title="Create a new task"
            >
              <Plus size={14} aria-hidden="true" />
              <span>Create Task</span>
            </button>
          )}
        </div>

        {/* Refresh project data button */}
        {onRefresh && (
          <button
            type="button"
            className="header-icon-btn"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh project data from database"
            aria-label="Refresh project data"
          >
            <RefreshCw size={15} className={isRefreshing ? 'animate-spin' : ''} aria-hidden="true" />
          </button>
        )}

        {/* Audio speech feedback mute toggle */}
        <button
          type="button"
          className={`header-icon-btn ${isMuted ? 'is-muted' : ''}`}
          onClick={onToggleMute}
          title={isMuted ? 'Unmute voice feedback' : 'Mute voice feedback'}
          aria-label={isMuted ? 'Unmute voice feedback' : 'Mute voice feedback'}
        >
          {isMuted ? (
            <VolumeX size={16} aria-hidden="true" />
          ) : (
            <Volume2 size={16} aria-hidden="true" />
          )}
        </button>

        {/* User Account / Profile Menu */}
        <div className="header-user-section" ref={profileDropdownRef}>
          {currentUser ? (
            <button
              type="button"
              className={`header-user-trigger ${isProfileDropdownOpen ? 'is-active' : ''}`}
              onClick={() => setIsProfileDropdownOpen((prev) => !prev)}
              aria-expanded={isProfileDropdownOpen}
              aria-haspopup="menu"
              title="Account & Role Switching"
            >
              <div className="user-avatar-circle">{userInitials}</div>
              <div className="header-user-meta">
                <span className="user-name-text">{currentUser.name}</span>
                <span className="user-role-label">{currentUser.role}</span>
              </div>
              <ChevronDown
                size={13}
                className={`user-arrow ${isProfileDropdownOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          ) : (
            <button
              type="button"
              className="header-signin-btn"
              onClick={onOpenLoginModal}
            >
              <LogIn size={14} aria-hidden="true" />
              <span>Sign In</span>
            </button>
          )}

          {isProfileDropdownOpen && currentUser && (
            <div className="user-profile-menu" role="menu">
              <div className="profile-menu-header">
                <div className="menu-user-row">
                  <div className="menu-avatar-circle">{userInitials}</div>
                  <div className="menu-user-info">
                    <span className="menu-user-name">{currentUser.name}</span>
                    <span className="menu-user-email">{currentUser.email || ''}</span>
                  </div>
                </div>

                <div className="menu-meta-row">
                  <span className="menu-role-tag">{currentUser.role}</span>
                  {currentUser.company && (
                    <span className="menu-company-tag">{currentUser.company}</span>
                  )}
                </div>

                <div className="menu-projects-summary">
                  <Building2 size={12} aria-hidden="true" />
                  <span>
                    {currentUser.role === 'Admin'
                      ? 'All Projects Access'
                      : `${projects.length} Assigned ${projects.length === 1 ? 'Project' : 'Projects'}`}
                  </span>
                </div>
              </div>

              <div className="profile-menu-divider" />

              <div className="profile-menu-items">
                <button
                  type="button"
                  className="profile-menu-action-item"
                  onClick={handleGoToProfile}
                  role="menuitem"
                >
                  <User size={15} aria-hidden="true" />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  className="profile-menu-action-item highlight"
                  onClick={handleSwitchDemoAccount}
                  role="menuitem"
                >
                  <Layers size={15} aria-hidden="true" />
                  <div className="menu-action-col">
                    <span>Switch Account Role</span>
                    <span className="menu-action-sub">Admin, Project Manager, or Contractor</span>
                  </div>
                </button>
              </div>

              <div className="profile-menu-divider" />

              <div className="profile-menu-footer">
                <button
                  type="button"
                  className="profile-menu-logout-item"
                  onClick={handleSignOut}
                  role="menuitem"
                >
                  <LogOut size={15} aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
