from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import get_db
from models import Ambulance
from services.dispatch_service import route_to_hospital


router = APIRouter(prefix="/dispatch", tags=["dispatch"])


class RouteToHospitalRequest(BaseModel):
	ambulance_id: str
	condition: str


@router.post("/route-to-hospital")
def route_to_hospital_endpoint(payload: RouteToHospitalRequest, db: Session = Depends(get_db)):
	ambulance = db.get(Ambulance, payload.ambulance_id)
	if ambulance is None:
		raise HTTPException(status_code=404, detail="Ambulance not found")
	return route_to_hospital(payload.ambulance_id, payload.condition, db)
