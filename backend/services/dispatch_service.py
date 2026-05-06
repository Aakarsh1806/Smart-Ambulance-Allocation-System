from __future__ import annotations

import json
from datetime import datetime
from uuid import uuid4

from algorithms.dijkstra import dijkstra
from algorithms.kruskal import kruskal_mst
from algorithms.min_heap import IncidentHeap
from data.graph_data import ALL_NODES, EDGES, HOSPITALS, JUNCTIONS, get_k_nearest_nodes
from database import SessionLocal
from models import Ambulance, Dispatch, Incident
from services.graph_service import graph_service


incident_heap = IncidentHeap()


def _serialize_model(obj):
	if obj is None:
		return None
	return {
		key: value.isoformat() if isinstance(value, datetime) else value
		for key, value in obj.__dict__.items()
		if not key.startswith("_")
	}


def _get_nearest_junction_id(lat: float, lng: float) -> str | None:
	nearest = get_k_nearest_nodes(lat, lng, k=1, node_list=JUNCTIONS)
	return nearest[0]["id"] if nearest else None


def dispatch_incident(incident, ambulances, db) -> dict | None:
	graph_service.add_incident_node(incident.id, incident.lat, incident.lng)

	free_ambulance_ids = graph_service.get_all_free_ambulance_ids(ambulances)
	if not free_ambulance_ids:
		incident_heap.push(incident.id, incident.priority)
		return None

	best_result = None
	for ambulance_id in free_ambulance_ids:
		ambulance = next(
			(
				item
				for item in ambulances
				if (item.id if hasattr(item, "id") else item["id"]) == ambulance_id
			),
			None,
		)
		if ambulance is None:
			continue

		source_node_id = _get_nearest_junction_id(
			ambulance.current_lat if hasattr(ambulance, "current_lat") else ambulance["current_lat"],
			ambulance.current_lng if hasattr(ambulance, "current_lng") else ambulance["current_lng"],
		)
		if source_node_id is None:
			continue

		distance_km, path, steps = dijkstra(graph_service.get_graph(), source_node_id, incident.id)
		if distance_km == float("inf"):
			continue

		if best_result is None or distance_km < best_result["distance_km"]:
			best_result = {
				"ambulance": ambulance,
				"ambulance_id": ambulance_id,
				"distance_km": distance_km,
				"path": path,
				"steps": steps,
			}

	if best_result is None:
		incident_heap.push(incident.id, incident.priority)
		return None

	ambulance_obj = best_result["ambulance"]
	ambulance_id = best_result["ambulance_id"]
	distance_km = float(best_result["distance_km"])
	path = best_result["path"]
	steps = best_result["steps"]
	eta_mins = round((distance_km / 40.0) * 60.0, 2)

	dispatch = Dispatch(
		id=str(uuid4()),
		incident_id=incident.id,
		ambulance_id=ambulance_id,
		path_json=json.dumps(path),
		distance_km=distance_km,
		eta_mins=eta_mins,
	)

	db.add(dispatch)

	ambulance_row = db.get(Ambulance, ambulance_id)
	if ambulance_row is not None:
		ambulance_row.status = "busy"

	incident_row = db.get(Incident, incident.id)
	if incident_row is not None:
		incident_row.status = "dispatched"

	db.commit()
	db.refresh(dispatch)

	return {
		"dispatch": dispatch,
		"dijkstra_steps": steps,
		"heap_state": incident_heap.get_all(),
		"ambulance": ambulance_row if ambulance_row is not None else ambulance_obj,
		"path": path,
		"distance_km": distance_km,
	}


def try_dispatch_next(ambulances, db) -> dict | None:
	if incident_heap.is_empty():
		return None

	free_ambulances = [ambulance for ambulance in ambulances if (ambulance.status if hasattr(ambulance, "status") else ambulance["status"]) == "free"]
	if not free_ambulances:
		return None

	incident_id = incident_heap.pop()
	incident = db.get(Incident, incident_id)
	if incident is None:
		return None

	return dispatch_incident(incident, free_ambulances, db)


def resolve_incident(incident_id: str, ambulance_id: str, db) -> dict:
	incident = db.get(Incident, incident_id)
	ambulance = db.get(Ambulance, ambulance_id)

	if incident is None or ambulance is None:
		raise ValueError("Incident or ambulance not found")

	incident.status = "resolved"
	incident.resolved_at = datetime.utcnow()
	ambulance.status = "free"

	dispatch = db.query(Dispatch).filter(Dispatch.incident_id == incident_id, Dispatch.ambulance_id == ambulance_id).order_by(Dispatch.assigned_at.desc()).first()
	if dispatch is not None:
		dispatch.resolved_at = datetime.utcnow()

	graph_service.remove_incident_node(incident_id)
	db.commit()

	ambulances = db.query(Ambulance).all()
	try_dispatch_next(ambulances, db)

	return {"incident": incident, "ambulance": ambulance}


def get_hospital_mst(db) -> list[dict]:
	node_ids = [node["id"] for node in ALL_NODES]
	return kruskal_mst(node_ids, EDGES)


def route_to_hospital(ambulance_id: str, condition: str, db) -> dict:
	ambulance = db.get(Ambulance, ambulance_id)
	if ambulance is None:
		raise ValueError("Ambulance not found")

	source_node_id = _get_nearest_junction_id(ambulance.current_lat, ambulance.current_lng)
	if source_node_id is None:
		raise ValueError("No nearby junction found")

	condition_lower = condition.strip().lower()

	def best_route(candidates: list[dict]) -> dict | None:
		best = None
		for hospital in candidates:
			distance_km, path, _ = dijkstra(graph_service.get_graph(), source_node_id, hospital["id"])
			if distance_km == float("inf"):
				continue
			if best is None or distance_km < best["distance_km"]:
				best = {
					"hospital": hospital,
					"distance_km": distance_km,
					"eta_mins": round((distance_km / 40.0) * 60.0, 2),
					"path": path,
				}
		return best

	nearest_general = best_route([hospital for hospital in HOSPITALS if hospital["specialty"].lower() == "general"])
	specialty_nearest = best_route([hospital for hospital in HOSPITALS if hospital["specialty"].lower() == condition_lower])

	return {
		"nearest": nearest_general,
		"specialty_nearest": specialty_nearest,
	}
