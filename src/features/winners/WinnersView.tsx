
import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/hooks';
import { fetchWinners, setPage, setSort } from './winnersSlice';
import Pagination from '../../components/Pagination';
import { WINNERS_PER_PAGE } from '../../utils/constants';

const WinnersView: React.FC = () => {
  const dispatch = useAppDispatch();
  const { winners, page, totalCount, sortBy, order, loading } = useAppSelector((s) => s.winners);

  useEffect(() => {
    dispatch(fetchWinners({ page, sortBy, order }));
  }, [dispatch, page, sortBy, order]);

  const totalPages = Math.max(1, Math.ceil(totalCount / WINNERS_PER_PAGE));

  const handleSort = (column: 'wins' | 'time') => {
    if (sortBy === column) {
      dispatch(setSort({ sortBy: column, order: order === 'asc' ? 'desc' : 'asc' }));
    } else {
      dispatch(setSort({ sortBy: column, order: 'asc' }));
    }
  };

  return (
    <div>
      <h1>Winners</h1>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>#</th>
            <th onClick={() => handleSort('wins')} style={{ cursor: 'pointer' }}>
              Wins {sortBy === 'wins' ? (order === 'asc' ? '↑' : '↓') : ''}
            </th>
            <th onClick={() => handleSort('time')} style={{ cursor: 'pointer' }}>
              Best Time {sortBy === 'time' ? (order === 'asc' ? '↑' : '↓') : ''}
            </th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={4}>Loading...</td>
            </tr>
          ) : winners.length ? (
            winners.map((w, idx) => (
              <tr key={w.id}>
                <td>{(page - 1) * WINNERS_PER_PAGE + idx + 1}</td>
                <td>{w.wins}</td>
                <td>{w.time.toFixed(2)}</td>
                <td>Car #{w.id}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4}>No winners</td>
            </tr>
          )}
        </tbody>
      </table>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={(p) => dispatch(setPage(p))} />
    </div>
  );
};

export default WinnersView;
