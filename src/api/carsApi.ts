
import type { Car, EngineResponse, Winner } from '../features/cars/types';

const BASE_URL = 'http://localhost:3000';

function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    return Promise.reject(new Error(response.statusText));
  }
  return response.json();
}

export const carsApi = {
  async getCars(page: number, limit: number): Promise<{ items: Car[]; totalCount: number }> {
    const response = await fetch(`${BASE_URL}/garage?_page=${page}&_limit=${limit}`);
    const totalCount = Number(response.headers.get('X-Total-Count')) || 0;
    const items = await response.json();
    return { items, totalCount };
  },

  async createCar(car: Omit<Car, 'id'>): Promise<Car> {
    const response = await fetch(`${BASE_URL}/garage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(car),
    });
    return handleResponse<Car>(response);
  },

  async updateCar(id: number, car: Omit<Car, 'id'>): Promise<Car> {
    const response = await fetch(`${BASE_URL}/garage/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(car),
    });
    return handleResponse<Car>(response);
  },

  async deleteCar(id: number): Promise<void> {
    await fetch(`${BASE_URL}/garage/${id}`, { method: 'DELETE' });
    // Also attempt to delete from winners
    await fetch(`${BASE_URL}/winners/${id}`, { method: 'DELETE' });
  },

  async startEngine(id: number): Promise<EngineResponse> {
    const response = await fetch(`${BASE_URL}/engine?id=${id}&status=started`, { method: 'PATCH' });
    if (!response.ok) throw new Error('Failed to start engine');
    return response.json();
  },

  async stopEngine(id: number): Promise<EngineResponse> {
    const response = await fetch(`${BASE_URL}/engine?id=${id}&status=stopped`, { method: 'PATCH' });
    if (!response.ok) throw new Error('Failed to stop engine');
    return response.json();
  },

  async drive(id: number): Promise<{ success: boolean }> {
    const response = await fetch(`${BASE_URL}/engine?id=${id}&status=drive`, { method: 'PATCH' });
    if (!response.ok) throw new Error('Drive failed');
    return response.json();
  },

  async getWinners(
    page: number,
    limit: number,
    sortBy: 'wins' | 'time' | null,
    order: 'asc' | 'desc' | null,
  ): Promise<{ items: Winner[]; totalCount: number }> {
    let url = `${BASE_URL}/winners?_page=${page}&_limit=${limit}`;
    if (sortBy && order) url += `&_sort=${sortBy}&_order=${order}`;
    const response = await fetch(url);
    const totalCount = Number(response.headers.get('X-Total-Count')) || 0;
    const items = await response.json();
    return { items, totalCount };
  },

  async createWinner(winner: Winner): Promise<Winner> {
    const response = await fetch(`${BASE_URL}/winners`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(winner),
    });
    return handleResponse<Winner>(response);
  },

  async updateWinner(id: number, winner: Partial<Winner>): Promise<Winner> {
    const response = await fetch(`${BASE_URL}/winners/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(winner),
    });
    return handleResponse<Winner>(response);
  },
};
