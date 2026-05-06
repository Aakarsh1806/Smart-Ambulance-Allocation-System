from __future__ import annotations

from datetime import datetime

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from database import Base


def utcnow() -> datetime:
	return datetime.utcnow()


class Hospital(Base):
	__tablename__ = "hospitals"

	id = Column(String, primary_key=True, index=True)
	name = Column(String, nullable=False)
	lat = Column(Float, nullable=False)
	lng = Column(Float, nullable=False)
	specialty = Column(String, nullable=False)
	capacity = Column(Integer, default=10)


class Ambulance(Base):
	__tablename__ = "ambulances"

	id = Column(String, primary_key=True, index=True)
	name = Column(String, nullable=False)
	status = Column(String, default="free")
	current_lat = Column(Float, nullable=False)
	current_lng = Column(Float, nullable=False)
	hospital_id = Column(String, nullable=True)

	dispatches = relationship("Dispatch", back_populates="ambulance")


class Incident(Base):
	__tablename__ = "incidents"

	id = Column(String, primary_key=True, index=True)
	lat = Column(Float, nullable=False)
	lng = Column(Float, nullable=False)
	priority = Column(String, nullable=False)
	status = Column(String, default="waiting")
	location_name = Column(String, nullable=True)
	created_at = Column(DateTime, default=utcnow)
	resolved_at = Column(DateTime, nullable=True)

	dispatches = relationship("Dispatch", back_populates="incident")


class Dispatch(Base):
	__tablename__ = "dispatches"

	id = Column(String, primary_key=True, index=True)
	incident_id = Column(String, ForeignKey("incidents.id"), nullable=False)
	ambulance_id = Column(String, ForeignKey("ambulances.id"), nullable=False)
	path_json = Column(Text, nullable=False)
	distance_km = Column(Float, nullable=False)
	eta_mins = Column(Float, nullable=False)
	assigned_at = Column(DateTime, default=utcnow)
	resolved_at = Column(DateTime, nullable=True)

	incident = relationship("Incident", back_populates="dispatches")
	ambulance = relationship("Ambulance", back_populates="dispatches")
