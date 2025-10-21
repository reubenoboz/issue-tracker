export type IssueStatusT = 'Backlog' | 'In Progress' | 'Done';
export type IssuePriorityT = 'low' | 'medium' | 'high';

export interface IssueT {
    id: string;
    title: string;
    status: IssueStatusT;
    priority: IssuePriorityT;
    createdAt: string;
    severity: number;
    assignee: string;
    tags: string[];
    userDefinedRank: number;
}
