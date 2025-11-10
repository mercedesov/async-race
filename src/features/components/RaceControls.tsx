
import React from 'react';

interface Props {
  raceActive: boolean;
  onStart: () => void;
  onReset: () => void;
}

const RaceControls: React.FC<Props> = ({ raceActive, onStart, onReset }) => (
  <div style={{ margin: '12px 0' }}>
    <button type="button" onClick={onStart} disabled={raceActive}>
      Start Race
    </button>
    <button type="button" onClick={onReset} disabled={!raceActive}>
      Reset Race
    </button>
  </div>
);

export default RaceControls;
