import axios from 'axios';
import type { AnalyticsSummary, Incident } from '../types';

const api = axios.create({
  baseURL: 'http://localhost:8000',
});

/** Fetch aggregated analytics (counts, averages, fleet status) */
export async function getSummary(): Promise<AnalyticsSummary> {
  const { data } = await api.get<AnalyticsSummary>('/api/analytics/summary');
  return data;
}

/** Fetch the full incident history for charting / tables */
export async function getIncidentHistory(): Promise<Incident[]> {
  const { data } = await api.get<Incident[]>('/api/analytics/history');
  return data;
}
