import { useState, useEffect, useCallback } from 'react';
import { IssueT } from '../../../types';

const STORAGE_KEY = 'recent_issues';

export function useRecentIssues() {
    const [recentIssues, setRecentIssues] = useState<IssueT[]>([]);

    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            setRecentIssues(JSON.parse(stored));
        }
    }, []);

    const addRecentIssue = useCallback((issue: IssueT) => {
        setRecentIssues((prev) => {
            const filtered = prev.filter((i) => i.id !== issue.id);
            const updated = [issue, ...filtered].slice(0, 5);

            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            return updated;
        });
    }, []);

    return { recentIssues, addRecentIssue };
}
