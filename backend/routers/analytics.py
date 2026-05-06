from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models import Ambulance, Incident
from schemas import AnalyticsSummary


router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary", response_model=AnalyticsSummary)
def analytics_summary(db: Session = Depends(get_db)):
	incidents = db.query(Incident).all()
	ambulances = db.query(Ambulance).all()

	resolved_incidents = [incident for incident in incidents if incident.status == "resolved" and incident.resolved_at is not None]
	response_times = [
		(incident.resolved_at - incident.created_at).total_seconds() / 60.0
		for incident in resolved_incidents
		if incident.created_at is not None and incident.resolved_at is not None
	]

	total_incidents = len(incidents)
	resolved_count = len(resolved_incidents)
	busy_ambulances = sum(1 for ambulance in ambulances if ambulance.status == "busy")
	free_ambulances = sum(1 for ambulance in ambulances if ambulance.status == "free")
	avg_response_time = sum(response_times) / len(response_times) if response_times else 0.0

	return AnalyticsSummary(
		avg_response_time=avg_response_time,
		total_incidents=total_incidents,
		resolved_incidents=resolved_count,
		busy_ambulances=busy_ambulances,
		free_ambulances=free_ambulances,
	)


@router.get("/history")
def analytics_history(db: Session = Depends(get_db)):
	incidents = (
		db.query(Incident)
		.filter(Incident.status == "resolved")
		.order_by(Incident.resolved_at.desc())
		.limit(20)
		.all()
	)

	history = []
	for incident in incidents:
		response_time = None
		if incident.created_at is not None and incident.resolved_at is not None:
			response_time = (incident.resolved_at - incident.created_at).total_seconds() / 60.0
		history.append(
			{
				"incident_id": incident.id,
				"priority": incident.priority,
				"status": incident.status,
				"resolved_at": incident.resolved_at,
				"response_time_mins": response_time,
			}
		)
	return history
