import { useEffect, useState, useRef, useCallback, createElement, useMemo } from 'react';
import { toast } from 'react-toastify';
import { mockFetchIssues, mockUpdateIssue } from '../../../utils/api';
import { IssueT } from '../../../types';
import dayjs from 'dayjs';

const calculatePriorityScore = (issue: IssueT): number => {
    const now = dayjs();
    const createdDate = dayjs(issue.createdAt);
    const daysSinceCreated = now.diff(createdDate, 'day');
    const score = (issue.severity * 10) + (daysSinceCreated * -1) + issue.userDefinedRank;
    return score;
};

export const useIssues = (pollInterval = 10000) => {
    const [issues, setIssues] = useState<IssueT[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterAssignee, setFilterAssignee] = useState('');
    const [filterSeverity, setFilterSeverity] = useState('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const pendingUpdatesRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

    const fetchIssues = useCallback(async () => {
        if (pendingUpdatesRef.current.size === 0) {
            try {
                setLoading(true);
                const data: IssueT[] = await mockFetchIssues();
                setIssues(data);
                setLastSyncTime(new Date());
            } catch (err) {
                setError(err instanceof Error ? err : new Error('Unknown error'));
            } finally {
                setLoading(false);
            }
        }
    }, []);

    const handleUndo = (issueId: string, previousIssue: IssueT) => {
        const timeout = pendingUpdatesRef.current.get(issueId);
        if (timeout) {
            clearTimeout(timeout);
            pendingUpdatesRef.current.delete(issueId);
        }

        setIssues(prev =>
            prev.map((issue: IssueT) =>
                issue.id === issueId ? previousIssue : issue
            )
        );

        toast.dismiss();
        toast.info('Change undone');
    };

    const updateIssue = useCallback(async (issueId: string, updates: Partial<IssueT>) => {
        const previousIssue = issues.find(issue => issue.id === issueId);
        if (!previousIssue) {
            return;
        }

        const existingTimeout = pendingUpdatesRef.current.get(issueId);
        if (existingTimeout) {
            clearTimeout(existingTimeout);
            pendingUpdatesRef.current.delete(issueId);
        }

        setIssues(prev =>
            prev.map((issue: IssueT) =>
                issue.id === issueId ? { ...issue, ...updates } : issue
            )
        );

        const toastContent = createElement(
            'div',
            {
                style: {
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "10px"
                }
            },
            createElement('div', null, 'Issue updated'),
            createElement(
                'button',
                {
                    onClick: () => handleUndo(issueId, previousIssue),
                    style: {
                        marginTop: '8px',
                        padding: '6px 12px',
                        backgroundColor: '#fff',
                        color: '#333',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                    }
                },
                'Undo'
            )
        );

        toast.success(toastContent, {
            autoClose: 5000,
            closeOnClick: false,
        });

        const timeout = setTimeout(async () => {
            pendingUpdatesRef.current.delete(issueId);

            try {
                await mockUpdateIssue(issueId, updates);
            } catch (err) {
                setIssues(prev =>
                    prev.map((issue: IssueT) =>
                        issue.id === issueId ? previousIssue : issue
                    )
                );
                setError(err instanceof Error ? err : new Error('Failed to update issue'));
                toast.error('Failed to update issue');
            }
        }, 5000);

        pendingUpdatesRef.current.set(issueId, timeout);
    }, [issues]);

    useEffect(() => {
        fetchIssues();

        intervalRef.current = setInterval(() => {
            fetchIssues();
        }, pollInterval);

        const pendingUpdates = pendingUpdatesRef.current;

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
            pendingUpdates.forEach(timeout => clearTimeout(timeout));
            pendingUpdates.clear();
        };
    }, [pollInterval, fetchIssues]);

    const uniqueAssignees = useMemo(() => {
        return Array.from(new Set(issues.map(issue => issue.assignee))).sort();
    }, [issues]);

    const uniqueSeverities = useMemo(() => {
        return Array.from(new Set(issues.map(issue => issue.severity))).sort((a, b) => a - b);
    }, [issues]);


    const filteredIssues = useMemo(() => {
        let result = [...issues];

        if (searchTerm) {
            const lowerSearchTerm = searchTerm.toLowerCase();
            result = result.filter(issue =>
                issue.title.toLowerCase().includes(lowerSearchTerm) ||
                issue.tags.some(tag => tag.toLowerCase().includes(lowerSearchTerm))
            );
        }

        if (filterAssignee) {
            result = result.filter(issue => issue.assignee === filterAssignee);
        }

        if (filterSeverity) {
            result = result.filter(issue => issue.severity === parseInt(filterSeverity));
        }



        result.sort((a, b) => {
            const scoreA = calculatePriorityScore(a);
            const scoreB = calculatePriorityScore(b);

            const scoreDiff = sortOrder === 'asc' ? scoreA - scoreB : scoreB - scoreA;

            if (scoreDiff === 0) {
                const dateA = dayjs(a.createdAt);
                const dateB = dayjs(b.createdAt);

                return sortOrder === 'asc'
                    ? dateA.diff(dateB)
                    : dateB.diff(dateA);
            }

            return scoreDiff;
        });


        return result;
    }, [issues, searchTerm, filterAssignee, filterSeverity, sortOrder]);

    return {
        issues: filteredIssues,
        loading,
        error,
        updateIssue,
        searchTerm,
        setSearchTerm,
        filterAssignee,
        setFilterAssignee,
        filterSeverity,
        setFilterSeverity,
        sortOrder,
        setSortOrder,
        uniqueAssignees,
        uniqueSeverities,
        lastSyncTime,
    };
};
