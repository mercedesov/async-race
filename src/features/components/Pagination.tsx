
import React from 'react';

interface Props {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<Props> = ({ currentPage, totalPages, onPageChange }) => (
  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12 }}>
    <button type="button" onClick={() => onPageChange(Math.max(1, currentPage - 1))} disabled={currentPage <= 1}>
      Prev
    </button>
    <span>
      {currentPage} / {totalPages}
    </span>
    <button type="button" onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))} disabled={currentPage >= totalPages}>
      Next
    </button>
  </div>
);

export default Pagination;
