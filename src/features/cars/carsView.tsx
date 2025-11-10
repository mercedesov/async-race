
import React, { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/hooks';
import {
  fetchCars,
  setPage,
  setCreateName,
  setCreateColor,
  createCar,
  setEditingCar,
  setEditName,
  setEditColor,
  updateCar,
  deleteCar,
  startEngine,
  driveEngine,
  setRaceActive,
  setWinner,
} from './carsSlice';
import Pagination from '../../components/Pagination';
import CarCard from '../../components/CarCard';
import RaceControls from '../../components/RaceControls';
import { CARS_PER_PAGE } from '../../utils/constants';
import { getRandomColor, getRandomName } from '../../utils/randomCar';

const CarsView: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    cars,
    totalCount,
    page,
    createName,
    createColor,
    editName,
    editColor,
    editingCar,
    race,
    raceActive,
    winnerId,
    winnerTime,
  } = useAppSelector((s) => s.cars);

  useEffect(() => {
    dispatch(fetchCars(page));
  }, [dispatch, page]);

  const raceAnimationRefs = useRef<Record<number, number>>({});

  const handleCreate = () => {
    if (!createName.trim()) return;
    dispatch(createCar({ name: createName.trim(), color: createColor }));
    dispatch(setCreateName(''));
  };

  const handleUpdate = () => {
    if (!editingCar || !editName.trim()) return;
    dispatch(updateCar({ id: editingCar.id, car: { name: editName.trim(), color: editColor } }));
  };

  const handleDelete = (id: number) => {
    if (raceActive) return;
    dispatch(deleteCar(id));
    // If after delete page becomes empty, move to previous page
    const remaining = totalCount - 1;
    const totalPages = Math.max(1, Math.ceil(remaining / CARS_PER_PAGE));
    if (page > totalPages) dispatch(setPage(totalPages));
  };

  const handleEditClick = (carId: number) => {
    if (raceActive) return;
    const car = cars.find((c) => c.id === carId) || null;
    dispatch(setEditingCar(car));
  };

  const handleCreate100 = async () => {
    // create 100 random cars sequentially (server might be slow)
    for (let i = 0; i < 100; i += 1) {
      const name = getRandomName();
      const color = getRandomColor();
      // eslint-disable-next-line no-await-in-loop
      await dispatch(createCar({ name, color })).unwrap().catch(() => null);
    }
    dispatch(fetchCars(page));
  };

  const handleStartRace = async () => {
    if (raceActive) return;
    dispatch(setRaceActive(true));

    const carsOnPage = cars.slice(0, CARS_PER_PAGE); // cars already fetched limited
    const results: { id: number; time: number }[] = [];

    // start and drive each car sequentially to obtain velocity, then compute time
    // animations are mocked by setting random distance/time derived from server velocity
    await Promise.all(
      carsOnPage.map(async (car) => {
        try {
          const startRes = await dispatch(startEngine(car.id)).unwrap();
          await dispatch(driveEngine(car.id)).unwrap();
          // compute mock time using returned velocity and random distance
          const velocity = startRes.response.velocity || Math.random() * 100 + 50;
          const distance = 500 + Math.random() * 500; // pixels or arbitrary units
          const timeSec = distance / Math.max(velocity, 1); // seconds
          results.push({ id: car.id, time: timeSec });
          // animations would be started here; we only store refs if needed
        } catch {
          // on error, ignore car
        }
        return null;
      }),
    );

    if (results.length) {
      results.sort((a, b) => a.time - b.time);
      const winner = results[0];
      dispatch(setWinner({ id: winner.id, time: winner.time }));
      // NOTE: winners API update would be here in real app
    }
  };

  const handleResetRace = () => {
    dispatch(setRaceActive(false));
    // stop animations if any
    Object.values(raceAnimationRefs.current).forEach((id) => {
      cancelAnimationFrame(id);
    });
    raceAnimationRefs.current = {};
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / CARS_PER_PAGE));

  return (
    <div>
      <h1>Garage</h1>

      <section>
        <h2>Create car</h2>
        <input
          value={createName}
          onChange={(e) => dispatch(setCreateName(e.target.value))}
          placeholder="Car name"
          disabled={raceActive}
        />
        <input
          type="color"
          value={createColor}
          onChange={(e) => dispatch(setCreateColor(e.target.value))}
          disabled={raceActive}
        />
        <button type="button" onClick={handleCreate} disabled={raceActive || !createName.trim()}>
          Create
        </button>
        <button type="button" onClick={handleCreate100} disabled={raceActive}>
          Create 100 Random
        </button>
      </section>

      {editingCar && (
        <section>
          <h2>Edit car</h2>
          <input
            value={editName}
            onChange={(e) => dispatch(setEditName(e.target.value))}
            placeholder="Edit name"
            disabled={raceActive}
          />
          <input
            type="color"
            value={editColor}
            onChange={(e) => dispatch(setEditColor(e.target.value))}
            disabled={raceActive}
          />
          <button type="button" onClick={handleUpdate} disabled={!editName.trim() || raceActive}>
            Update
          </button>
          <button type="button" onClick={() => dispatch(setEditingCar(null))} disabled={raceActive}>
            Cancel
          </button>
        </section>
      )}

      <RaceControls raceActive={raceActive} onStart={handleStartRace} onReset={handleResetRace} />

      <section>
        {cars.length === 0 ? (
          <p>No Cars</p>
        ) : (
          cars.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              onDelete={() => handleDelete(car.id)}
              onEdit={() => handleEditClick(car.id)}
              raceStatus={race[car.id]?.status ?? 'stopped'}
              winner={winnerId === car.id}
            />
          ))
        )}
      </section>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={(p) => dispatch(setPage(p))} />

      {winnerId && winnerTime && (
        <div>
          <h2>Winner</h2>
          <p>
            Car #{winnerId} won in {winnerTime.toFixed(2)} seconds
          </p>
        </div>
      )}
    </div>
  );
};

export default CarsView;
