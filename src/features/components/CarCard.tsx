
import React from 'react';
import type { Car } from '../features/cars/types';

interface Props {
  car: Car;
  onDelete: () => void;
  onEdit: () => void;
  raceStatus: 'stopped' | 'started' | 'driving';
  winner?: boolean;
}

const CarCard: React.FC<Props> = ({ car, onDelete, onEdit, raceStatus, winner }) => (
  <div style={{ border: winner ? '2px solid gold' : '1px solid #ccc', padding: 12, margin: 8 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ width: 80, height: 50, backgroundColor: car.color, borderRadius: 6 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600 }}>{car.name}</div>
        <div>Status: {raceStatus}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <button type="button" onClick={onEdit} disabled={raceStatus !== 'stopped'}>
          Edit
        </button>
        <button type="button" onClick={onDelete} disabled={raceStatus !== 'stopped'}>
          Delete
        </button>
      </div>
    </div>
  </div>
);

export default CarCard;
