
export interface Car {
  id: number;
  name: string;
  color: string;
}

export interface EngineResponse {
  velocity: number;
  distance: number;
}

export interface RaceState {
  [carId: number]: {
    status: 'stopped' | 'started' | 'driving';
    velocity?: number;
    stopped: boolean;
  } | undefined;
}
