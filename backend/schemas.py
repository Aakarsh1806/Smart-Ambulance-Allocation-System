from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class HospitalSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)

	id: str
	name: str
	lat: float
	lng: float
	specialty: str
	capacity: int


class AmbulanceSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)

	id: str
	name: str
	status: str
	current_lat: float
	current_lng: float
	hospital_id: str | None = None


class IncidentCreate(BaseModel):
	model_config = ConfigDict(from_attributes=True)

	lat: float
	lng: float
	priority: str
	location_name: str | None = None


class IncidentSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)

	id: str
	lat: float
	lng: float
	priority: str
	status: str
	location_name: str | None = None
	created_at: datetime
	resolved_at: datetime | None = None


class DispatchSchema(BaseModel):
	model_config = ConfigDict(from_attributes=True)

	id: str
	incident_id: str
	ambulance_id: str
	path_json: str
	distance_km: float
	eta_mins: float
	assigned_at: datetime


class HospitalRouteItem(HospitalSchema):
	distance_km: float
	eta_mins: float


class DispatchResponse(BaseModel):
	model_config = ConfigDict(from_attributes=True)

	incident: IncidentSchema
	dispatch: DispatchSchema
	dijkstra_steps: list[Any]
	heap_state: list[Any]


class HospitalRouteResponse(BaseModel):
	model_config = ConfigDict(from_attributes=True)

	nearest: HospitalRouteItem
	specialty_nearest: HospitalRouteItem


class AnalyticsSummary(BaseModel):
	model_config = ConfigDict(from_attributes=True)

	avg_response_time: float
	total_incidents: int
	resolved_incidents: int
	busy_ambulances: int
	free_ambulances: int
