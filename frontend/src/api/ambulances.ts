import axios from 'axios';
import type { Ambulance } from '../types';

const api = axios.create({
  baseURL: 'http://localhost:8000',
});

/** Fetch all ambulances */
export async function getAmbulances(): Promise<Ambulance[]> {
  const { data } = await api.get<Ambulance[]>('/api/ambulances');
  return data;
}

/** Update an ambulance's status (free / busy) */
export async function updateAmbulanceStatus(
  id: string,
  status: 'free' | 'busy',
): Promise<Ambulance> {
  const { data } = await api.patch<Ambulance>(
    `/api/ambulances/${id}/status`,
    { status },
  );
  return data;
}
