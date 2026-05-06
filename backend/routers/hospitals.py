from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from algorithms.haversine import haversine
from data.graph_data import HOSPITALS
from database import get_db
from models import Hospital
from schemas import HospitalSchema
from services.dispatch_service import get_hospital_mst


router = APIRouter(tags=["hospitals"])


@router.get("/hospitals", response_model=list[HospitalSchema])
def list_hospitals(db: Session = Depends(get_db)):
	return db.query(Hospital).all()


@router.get("/hospitals/nearest")
def nearest_hospital(lat: float = Query(...), lng: float = Query(...), db: Session = Depends(get_db)):
	hospitals = db.query(Hospital).all()
	nearest = min(
		hospitals,
		key=lambda hospital: haversine(lat, lng, hospital.lat, hospital.lng),
		default=None,
	)
	if nearest is None:
		return None
	distance_km = haversine(lat, lng, nearest.lat, nearest.lng)
	return {
		"hospital": HospitalSchema.model_validate(nearest),
		"distance_km": distance_km,
		"eta_mins": round((distance_km / 40.0) * 60.0, 2),
	}


@router.get("/hospitals/nearest-specialty")
def nearest_specialty_hospital(
	lat: float = Query(...),
	lng: float = Query(...),
	type_: str = Query(..., alias="type"),
	db: Session = Depends(get_db),
):
	hospitals = [hospital for hospital in db.query(Hospital).all() if hospital.specialty.lower() == type_.strip().lower()]
	nearest = min(
		hospitals,
		key=lambda hospital: haversine(lat, lng, hospital.lat, hospital.lng),
		default=None,
	)
	if nearest is None:
		return None
	distance_km = haversine(lat, lng, nearest.lat, nearest.lng)
	return {
		"hospital": HospitalSchema.model_validate(nearest),
		"distance_km": distance_km,
		"eta_mins": round((distance_km / 40.0) * 60.0, 2),
	}


@router.get("/mst")
def hospital_mst(db: Session = Depends(get_db)):
	return get_hospital_mst(db)
