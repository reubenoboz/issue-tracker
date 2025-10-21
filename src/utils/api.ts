import { IssueT } from '../types';

const STORAGE_KEY = 'issues';

const getStoredIssues = async (): Promise<IssueT[]> => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        return JSON.parse(stored);
    }
    const module = await import('../data/issues.json');
    const issues = module.default as IssueT[];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(issues));
    return issues;
};

export const mockFetchIssues = (): Promise<IssueT[]> => {
    return new Promise(resolve => {
        setTimeout(async () => {
            const issues = await getStoredIssues();
            resolve(issues);
        }, 500);
    });
};

export const mockFetchIssueById = (issueId: string): Promise<IssueT> => {
    return new Promise((resolve, reject) => {
        setTimeout(async () => {
            try {
                const issues = await getStoredIssues();
                const issue = issues.find(issue => issue.id === issueId);

                if (!issue) {
                    reject(new Error('Issue not found'));
                    return;
                }

                resolve(issue);
            } catch (err) {
                reject(new Error('Failed to fetch issue'));
            }
        }, 500);
    });
};

export const mockUpdateIssue = (issueId: string, updates: Partial<IssueT>): Promise<IssueT> => {
    return new Promise((resolve, reject) => {
        setTimeout(async () => {
            try {
                const issues = await getStoredIssues();
                const issueIndex = issues.findIndex(issue => issue.id === issueId);

                if (issueIndex === -1) {
                    reject(new Error('Issue not found'));
                    return;
                }

                const updatedIssue = { ...issues[issueIndex], ...updates };
                issues[issueIndex] = updatedIssue;

                localStorage.setItem(STORAGE_KEY, JSON.stringify(issues));
                resolve(updatedIssue);
            } catch (err) {
                reject(new Error('Failed to update issue'));
            }
        }, 500);
    });
};
