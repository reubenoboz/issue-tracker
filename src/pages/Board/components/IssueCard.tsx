import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './boardContainer.module.css';
import { IssueT } from '../../../types';
import { useDraggable } from '@dnd-kit/core';
import { currentUser } from '../../../constants/currentUser';
import { useRecentIssues } from '../hooks/useRecentIssues';

const IssueCard = ({ issue }: { issue: IssueT }) => {
  const navigate = useNavigate();
  const wasDragging = useRef(false);
  const isAdmin = currentUser.role === 'admin';
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: issue.id,
      data: { issue },
      disabled: !isAdmin,
    });
  const { addRecentIssue } = useRecentIssues();

  useEffect(() => {
    if (isDragging) {
      wasDragging.current = true;
    }
  }, [isDragging]);

  const style = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleClick = (e: React.MouseEvent) => {
    if (wasDragging.current) {
      wasDragging.current = false;
      return;
    }
    navigate(`/issue/${issue.id}`);
    addRecentIssue(issue);
  };

  return (
    <div
      key={issue.id}
      className={styles.issue}
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={handleClick}
    >
      <h3>{issue.title}</h3>
    </div>
  );
};

export default IssueCard;
