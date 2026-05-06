import axios from 'axios';
import type { Hospital } from '../types';

const api = axios.create({
  baseURL: 'http://localhost:8000',
});

/** Fetch all hospitals */
export async function getHospitals(): Promise<Hospital[]> {
  const { data } = await api.get<Hospital[]>('/api/hospitals');
  return data;
}

/** Find the nearest hospital to a given lat/lng */
export async function getNearestHospital(
  lat: number,
  lng: number,
): Promise<Hospital> {
  const { data } = await api.get<Hospital>('/api/hospitals/nearest', {
    params: { lat, lng },
  });
  return data;
}

/** Find the nearest hospital with a specific specialty */
export async function getNearestSpecialtyHospital(
  lat: number,
  lng: number,
  specialty: string,
): Promise<Hospital> {
  const { data } = await api.get<Hospital>('/api/hospitals/nearest-specialty', {
    params: { lat, lng, type: specialty },
  });
  return data;
}
