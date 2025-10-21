import React, { useMemo, useState } from 'react';
import styles from './boardContainer.module.css';
import { columns } from '../../../constants/columns';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import BoardColumns from './BoardColumns';
import IssueCard from './IssueCard';
import { createPortal } from 'react-dom';
import { IssueT } from '../../../types';
import { useIssues } from '../hooks/useIssues';
import FilterContainer from './FilterContainer';
import RecentIssuesSidebar from './RecentIssuesSidebar';
import dayjs from 'dayjs';

const POLLING_STORAGE_KEY = 'polling_interval';
const DEFAULT_POLL_INTERVAL = 10000;

const BoardContainer = () => {
  const getPollingInterval = () => {
    const stored = localStorage.getItem(POLLING_STORAGE_KEY);
    return stored ? parseInt(stored, 10) : DEFAULT_POLL_INTERVAL;
  };

  const {
    issues,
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
  } = useIssues(getPollingInterval());
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 30,
      },
    })
  );

  const activeIssue = useMemo(
    () => issues.find((i: IssueT) => i.id === activeId) || null,
    [issues, activeId]
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && over.data.current?.column) {
      const newStatus = over.data.current.column.title as IssueT['status'];
      updateIssue(active.id as string, { status: newStatus });
    }

    setActiveId(null);
  };

  return (
    <>
      {lastSyncTime && (
        <div className={styles.lastSyncTime}>
          Last synced: {dayjs(lastSyncTime).format('YYYY-MM-DD HH:mm:ss')}
        </div>
      )}
      <FilterContainer
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterAssignee={filterAssignee}
        setFilterAssignee={setFilterAssignee}
        filterSeverity={filterSeverity}
        setFilterSeverity={setFilterSeverity}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        uniqueAssignees={uniqueAssignees}
        uniqueSeverities={uniqueSeverities}
      />

      <div className={styles.boardWithSidebar}>
        <DndContext
          sensors={sensors}
          onDragEnd={handleDragEnd}
          onDragStart={(e) => setActiveId(e.active.id as string)}
          onDragCancel={() => setActiveId(null)}
        >
          <div className={styles.boardContainer}>
            {columns.map((column) => (
              <BoardColumns key={column.id} column={column} issues={issues} />
            ))}
          </div>

          {createPortal(
            <DragOverlay>
              {activeIssue ? <IssueCard issue={activeIssue} /> : null}
            </DragOverlay>,
            document.body
          )}
        </DndContext>

        <RecentIssuesSidebar />
      </div>
    </>
  );
};

export default BoardContainer;
