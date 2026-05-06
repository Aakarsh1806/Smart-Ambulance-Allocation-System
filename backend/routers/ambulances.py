from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session

from database import get_db
from models import Ambulance
from schemas import AmbulanceSchema
from websocket import manager


router = APIRouter(prefix="/ambulances", tags=["ambulances"])


class AmbulanceStatusUpdate(BaseModel):
	model_config = ConfigDict(from_attributes=True)

	status: str


@router.get("", response_model=list[AmbulanceSchema])
def list_ambulances(db: Session = Depends(get_db)):
	return db.query(Ambulance).all()


@router.patch("/{ambulance_id}/status", response_model=AmbulanceSchema)
async def update_status(
	ambulance_id: str,
	payload: AmbulanceStatusUpdate,
	db: Session = Depends(get_db),
):
	ambulance = db.get(Ambulance, ambulance_id)
	if ambulance is None:
		raise HTTPException(status_code=404, detail="Ambulance not found")

	ambulance.status = payload.status
	db.commit()
	db.refresh(ambulance)

	await manager.broadcast(
		{
			"type": "ambulance_update",
			"ambulance_id": ambulance.id,
			"status": ambulance.status,
		}
	)
	return ambulance
