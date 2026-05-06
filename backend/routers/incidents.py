from __future__ import annotations

from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import Ambulance, Incident
from schemas import DispatchResponse, IncidentCreate, IncidentSchema
from services.dispatch_service import dispatch_incident, incident_heap, resolve_incident
from websocket import manager


router = APIRouter(prefix="/incidents", tags=["incidents"])


@router.post("")
async def create_incident(payload: IncidentCreate, db: Session = Depends(get_db)):
	incident = Incident(
		id=str(uuid4()),
		lat=payload.lat,
		lng=payload.lng,
		priority=payload.priority,
		location_name=payload.location_name,
	)
	db.add(incident)
	db.commit()
	db.refresh(incident)

	ambulances = db.query(Ambulance).all()
	dispatch_result = dispatch_incident(incident, ambulances, db)

	if dispatch_result is None:
		await manager.broadcast({"type": "heap_update", "heap_state": incident_heap.get_all()})
		return {
			"incident": IncidentSchema.model_validate(incident),
			"dispatch": None,
			"dijkstra_steps": [],
			"heap_state": incident_heap.get_all(),
		}

	await manager.broadcast(
		{
			"type": "dispatch_event",
			"dispatch": {
				key: value.isoformat() if hasattr(value, "isoformat") else value
				for key, value in dispatch_result["dispatch"].__dict__.items()
				if not key.startswith("_")
			},
			"path": dispatch_result["path"],
		}
	)
	await manager.broadcast({"type": "heap_update", "heap_state": dispatch_result["heap_state"]})

	return {
		"incident": IncidentSchema.model_validate(incident),
		"dispatch": dispatch_result["dispatch"],
		"dijkstra_steps": dispatch_result["dijkstra_steps"],
		"heap_state": dispatch_result["heap_state"],
	}


@router.get("")
def list_incidents(db: Session = Depends(get_db)):
	return db.query(Incident).order_by(Incident.created_at.desc()).all()


@router.patch("/{incident_id}/resolve")
async def resolve_incident_route(incident_id: str, ambulance_id: str, db: Session = Depends(get_db)):
	try:
		result = resolve_incident(incident_id, ambulance_id, db)
	except ValueError as error:
		raise HTTPException(status_code=404, detail=str(error)) from error

	await manager.broadcast({"type": "ambulance_update", "ambulance_id": result["ambulance"].id, "status": result["ambulance"].status})
	await manager.broadcast({"type": "incident_update", "incident_id": result["incident"].id, "status": result["incident"].status})
	return result["incident"]
