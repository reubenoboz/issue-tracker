import { useDroppable } from '@dnd-kit/core';
import React from 'react';
import { IssueT } from '../../../types';
import IssueCard from './IssueCard';
import styles from './boardContainer.module.css';
import { ColumnT } from '../../../constants/columns';

const BoardColumns = ({
  column,
  issues,
}: {
  column: ColumnT;
  issues: IssueT[];
}) => {
  const { setNodeRef } = useDroppable({
    id: column.id,
    data: { column },
  });

  return (
    <div ref={setNodeRef} className={styles.boardColumn}>
      <h2 className={styles.boardColumnTitle}>{column.title}</h2>
      <div className={styles.boardColumnContent}>
        {issues
          .filter((issue) => issue.status === column.title)
          .map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
      </div>
    </div>
  );
};

export default BoardColumns;
