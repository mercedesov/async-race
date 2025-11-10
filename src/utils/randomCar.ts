
import { RANDOM_NAMES_FIRST, RANDOM_NAMES_SECOND } from './constants';

export function getRandomName(): string {
  const first = RANDOM_NAMES_FIRST[Math.floor(Math.random() * RANDOM_NAMES_FIRST.length)];
  const second = RANDOM_NAMES_SECOND[Math.floor(Math.random() * RANDOM_NAMES_SECOND.length)];
  return `${first} ${second}`;
}

export function getRandomColor(): string {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i += 1) color += letters[Math.floor(Math.random() * 16)];
  return color;
}
