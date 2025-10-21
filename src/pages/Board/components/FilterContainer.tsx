import React from 'react';
import styles from './filterContainer.module.css';

interface FilterContainerProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  filterAssignee: string;
  setFilterAssignee: (value: string) => void;
  filterSeverity: string;
  setFilterSeverity: (value: string) => void;
  sortOrder: 'asc' | 'desc';
  setSortOrder: (value: 'asc' | 'desc') => void;
  uniqueAssignees: string[];
  uniqueSeverities: number[];
}

const FilterContainer: React.FC<FilterContainerProps> = ({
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
}) => {
  const handleClearFilters = () => {
    setSearchTerm('');
    setFilterAssignee('');
    setFilterSeverity('');
  };

  return (
    <div className={styles.filterContainer}>
      <div className={styles.searchBox}>
        <input
          type="search"
          placeholder="Search issues by title or tag..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      <div className={styles.filterGroup}>
        <label className={styles.filterLabel}>
          Assignee:
          <select
            value={filterAssignee}
            onChange={(e) => setFilterAssignee(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="">All Assignees</option>
            {uniqueAssignees.map((assignee) => (
              <option key={assignee} value={assignee}>
                {assignee}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.filterLabel}>
          Severity:
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="">All Severities</option>
            {uniqueSeverities.map((severity) => (
              <option key={severity} value={severity}>
                {severity}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.filterLabel}>
          Sort by Priority:
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
            className={styles.filterSelect}
          >
            <option value="desc">High to Low</option>
            <option value="asc">Low to High</option>
          </select>
        </label>
      </div>

      <div>
        {(searchTerm || filterAssignee || filterSeverity) && (
          <button
            onClick={handleClearFilters}
            className={styles.clearAllButton}
          >
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
};

export default FilterContainer;
