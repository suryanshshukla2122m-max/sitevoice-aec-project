import React from 'react';
import {
  Home,
  AlertTriangle,
  ClipboardList,
  BarChart3,
  Users,
  CheckCircle2,
  FolderKanban,
  User,
  MapPin,
  LogOut,
  LogIn,
  ChevronRight,
  Building2,
  X,
} from 'lucide-react';
import { SiteVoiceLogoIcon } from './SiteVoiceLogo';

export function Sidebar({
  activeTab,
  onTabChange,
  snagCount = 0,
  taskCount = 0,
  myWorkCount = 0,
  reportedProblemsCount = 0,
  projectCount = 0,
  teamCount = 0,
  currentUser,
  selectedProject,
  onNavigateToHome,
  onOpenLoginModal,
  onLogout,
  isOpenMobile,
  onCloseMobile,
}) {
  // Only treat an authenticated non-Admin/non-PM user as a Worker/Contractor.
  // Guest / unauthenticated preview sees the main project navigation so it stays consistent with Dashboard.
  const isAdmin = currentUser?.role === 'Admin';
  const isPM = currentUser?.role === 'Project Manager';
  const isWorker = Boolean(currentUser && !isAdmin && !isPM);

  let navItems = [];

  if (isWorker) {
    navItems = [
      { id: 'mywork', label: 'My Work', icon: CheckCircle2, count: myWorkCount },
      { id: 'reported_problems', label: 'Problems I Reported', icon: AlertTriangle, count: reportedProblemsCount },
      { id: 'profile', label: 'My Profile', icon: User },
    ];
  } else if (isPM) {
    navItems = [
      { id: 'overview', label: 'Dashboard', icon: Home },
      { id: 'snags', label: 'Problems (Snags)', icon: AlertTriangle, count: snagCount },
      { id: 'tasks', label: 'Work to Do', icon: ClipboardList, count: taskCount },
      { id: 'status', label: 'Project Summary', icon: BarChart3 },
      { id: 'projects', label: 'My Projects', icon: FolderKanban, count: projectCount },
      { id: 'team', label: 'Team', icon: Users },
    ];
  } else {
    navItems = [
      { id: 'overview', label: 'Dashboard', icon: Home },
      { id: 'snags', label: 'Problems (Snags)', icon: AlertTriangle, count: snagCount },
      { id: 'tasks', label: 'Work to Do', icon: ClipboardList, count: taskCount },
      { id: 'status', label: 'Project Summary', icon: BarChart3 },
      { id: 'projects', label: 'Projects', icon: FolderKanban, count: projectCount },
      { id: 'team', label: 'Team', icon: Users, count: teamCount },
    ];
  }

  const handleNavClick = (id) => {
    onTabChange(id);
    if (onCloseMobile) onCloseMobile();
  };

  const userInitials = currentUser?.name
    ? currentUser.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'SV';

  const projectStatusLabel = selectedProject?.status || 'Active';

  return (
    <>
      {isOpenMobile && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={`app-sidebar ${isOpenMobile ? 'is-open-mobile' : ''}`} aria-label="Sidebar">
        {/* Top Brand Identity */}
        <div className="sidebar-brand-header">
          <button
            type="button"
            className="sidebar-brand-trigger"
            onClick={() => {
              if (onNavigateToHome) onNavigateToHome();
              if (onCloseMobile) onCloseMobile();
            }}
            title="Go to Dashboard"
          >
            <SiteVoiceLogoIcon size={32} variant="dark" />
            <div className="sidebar-brand-copy">
              <span className="sidebar-brand-title">SiteVoice AEC</span>
              <span className="sidebar-brand-tagline">Speak. Manage. Build.</span>
            </div>
          </button>

          <button
            type="button"
            className="sidebar-mobile-close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="sidebar-nav" aria-label="Main Navigation">
          <div className="sidebar-nav-list">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sidebar-nav-item ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon size={17} className="nav-icon" aria-hidden="true" />
                  <span className="nav-label">{item.label}</span>
                  {item.count !== undefined && item.count > 0 && (
                    <span className="nav-counter">{item.count}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Current Project Context Card inside Sidebar */}
          {selectedProject && (
            <div
              className="sidebar-project-card"
              onClick={() => handleNavClick(isWorker ? 'mywork' : 'status')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && handleNavClick(isWorker ? 'mywork' : 'status')}
              title={`View summary for ${selectedProject.name}`}
            >
              <div className="sidebar-project-card-label">Current Project</div>
              <div className="sidebar-project-card-main">
                <div className="sidebar-project-thumb">
                  <Building2 size={18} aria-hidden="true" />
                </div>
                <div className="sidebar-project-meta">
                  <div className="sidebar-project-name">{selectedProject.name}</div>
                  {selectedProject.code && (
                    <div className="sidebar-project-code">{selectedProject.code}</div>
                  )}
                </div>
              </div>
              {selectedProject.location && (
                <div className="sidebar-project-loc">
                  <MapPin size={12} aria-hidden="true" />
                  <span>{selectedProject.location}</span>
                </div>
              )}
              <div className="sidebar-project-status-row">
                <span className={`sidebar-project-status-text status-${projectStatusLabel.toLowerCase().replace(/\s+/g, '-')}`}>
                  {projectStatusLabel} Project
                </span>
                <ChevronRight size={13} className="sidebar-project-arrow" aria-hidden="true" />
              </div>
            </div>
          )}
        </nav>

        {/* Subtle Architectural Blueprint Accent */}
        <div className="sidebar-blueprint-bg" aria-hidden="true">
          <svg viewBox="0 0 240 110" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 108V36L52 24V108" stroke="currentColor" strokeWidth="1" />
            <path d="M52 44H86V108" stroke="currentColor" strokeWidth="1" />
            <path d="M150 108V18M150 18L228 28M150 18L114 26M150 34L176 22M176 22V58" stroke="currentColor" strokeWidth="1" />
            <rect x="168" y="58" width="16" height="10" stroke="currentColor" strokeWidth="1" />
            <path d="M98 108V62H134V108" stroke="currentColor" strokeWidth="1" />
            <line x1="0" y1="108" x2="240" y2="108" stroke="currentColor" strokeWidth="1" />
          </svg>
        </div>

        {/* Bottom User Account & Sign Out */}
        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-user-card-btn"
            onClick={() => (currentUser ? handleNavClick('profile') : onOpenLoginModal && onOpenLoginModal())}
            title={currentUser ? 'View My Profile' : 'Sign in to your account'}
          >
            <div className="sidebar-user-avatar">{userInitials}</div>
            <div className="sidebar-user-text">
              <span className="footer-user-name">{currentUser?.name || 'Guest Viewer'}</span>
              <span className="footer-user-role">{currentUser?.role || 'Sign in to switch role'}</span>
            </div>
            <ChevronRight size={14} className="sidebar-user-chevron" aria-hidden="true" />
          </button>

          {currentUser ? (
            <button
              type="button"
              className="sidebar-logout-btn"
              onClick={onLogout}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              className="sidebar-logout-btn"
              onClick={onOpenLoginModal}
            >
              <LogIn size={15} aria-hidden="true" />
              <span>Sign In / Switch Role</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
