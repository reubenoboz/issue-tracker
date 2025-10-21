import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useRecentIssues } from '../hooks/useRecentIssues';
import styles from './recentIssuesSidebar.module.css';

const RecentIssuesSidebar = () => {
  const { recentIssues } = useRecentIssues();
  const navigate = useNavigate();
  const location = useLocation();

  const handleIssueClick = (issueId: string) => {
    navigate(`/issue/${issueId}`);
  };

  const isCurrentIssue = (issueId: string) => {
    return location.pathname === `/issue/${issueId}`;
  };

  if (recentIssues.length === 0) {
    return (
      <aside className={styles.sidebar}>
        <div className={styles.header}>
          <h2 className={styles.title}>Recently Viewed</h2>
        </div>
        <div className={styles.emptyState}>
          <p>No recent issues</p>
          <span className={styles.emptyHint}>
            Click on any issue to see it here
          </span>
        </div>
      </aside>
    );
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <h2 className={styles.title}>Recently Viewed</h2>
        <span className={styles.count}>{recentIssues.length}</span>
      </div>
      <div className={styles.issueList}>
        {recentIssues.map((issue) => (
          <div
            key={issue.id}
            className={`${styles.issueItem} ${
              isCurrentIssue(issue.id) ? styles.active : ''
            }`}
            onClick={() => handleIssueClick(issue.id)}
          >
            <div className={styles.issueHeader}>
              <span className={styles.issueId}>#{issue.id}</span>
              <span
                className={`${styles.priority} ${
                  styles[`priority-${issue.priority}`]
                }`}
              >
                {issue.priority}
              </span>
            </div>
            <div className={styles.issueTitle}>{issue.title}</div>
            <div className={styles.issueFooter}>
              <span
                className={`${styles.status} ${
                  styles[
                    `status-${issue.status.toLowerCase().replace(' ', '-')}`
                  ]
                }`}
              >
                {issue.status}
              </span>
              <span className={styles.assignee}>{issue.assignee}</span>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default RecentIssuesSidebar;
