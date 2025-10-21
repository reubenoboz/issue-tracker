import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';
import { IssueT } from '../../types';
import { mockFetchIssueById, mockUpdateIssue } from '../../utils/api';
import { currentUser } from '../../constants/currentUser';
import styles from './issueDetail.module.css';

export const IssueDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [issue, setIssue] = useState<IssueT | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  const fetchIssue = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    setError(null);
    try {
      const data = await mockFetchIssueById(id);
      setIssue(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load issue');
      toast.error('Failed to load issue');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchIssue();
  }, [fetchIssue]);

  const handleUpdate = async (updates: Partial<IssueT>) => {
    if (!id || !issue || updating) return;

    setUpdating(true);
    try {
      const updatedIssue = await mockUpdateIssue(id, updates);
      setIssue(updatedIssue);
      toast.success('Issue updated successfully');
    } catch (err) {
      toast.error('Failed to update issue');
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkAsResolved = () => {
    handleUpdate({ status: 'Done' });
  };

  const isAdmin = currentUser.role === 'admin';

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading issue...</div>
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <div className={styles.errorMessage}>
            {error || 'Issue not found'}
          </div>
          <button onClick={fetchIssue} className={styles.retryButton}>
            Retry
          </button>
          <Link to="/board" className={styles.backButton}>
            ← Back to Board
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Link to="/board" className={styles.backButton}>
          ← Back to Board
        </Link>
        <span className={styles.issueId}>Issue #{issue.id}</span>
      </div>

      <div className={styles.card}>
        <h1 className={styles.title}>{issue.title}</h1>

        {issue.status !== 'Done' && isAdmin && (
          <div className={styles.actionSection}>
            <button
              onClick={handleMarkAsResolved}
              disabled={updating}
              className={styles.resolveButton}
            >
              {updating ? 'Updating...' : 'Mark as Resolved'}
            </button>
          </div>
        )}

        <div className={styles.detailsGrid}>
          <div className={styles.detailItem}>
            <label className={styles.label}>Assignee</label>
            <span className={styles.severityValue}>{issue.assignee}</span>
          </div>

          <div className={styles.detailItem}>
            <label className={styles.label}>Priority</label>
            <span className={styles.severityValue}>{issue.priority}</span>
          </div>

          <div className={styles.detailItem}>
            <label className={styles.label}>Status</label>
            <span className={styles.severityValue}>{issue.status}</span>
          </div>

          <div className={styles.detailItem}>
            <label className={styles.label}>Severity</label>
            <span className={styles.severityValue}>{issue.severity}</span>
          </div>

          <div className={styles.detailItem}>
            <label className={styles.label}>Created At</label>
            <span className={styles.date}>
              {dayjs(issue.createdAt).format('MMMM D, YYYY h:mm A')}
            </span>
          </div>

          <div className={styles.detailItem}>
            <label className={styles.label}>User Defined Rank</label>
            <span className={styles.value}>{issue.userDefinedRank}</span>
          </div>

          <div className={`${styles.detailItem} ${styles.fullWidthItem}`}>
            <label className={styles.label}>Tags</label>
            <div className={styles.tagsContainer}>
              {issue.tags.map((tag, index) => (
                <span key={index} className={styles.tag}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
