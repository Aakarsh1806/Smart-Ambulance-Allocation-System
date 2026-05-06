from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from models import Ambulance, Hospital


def seed_database(db: Session) -> None:
	hospital_count = db.execute(select(func.count()).select_from(Hospital)).scalar_one()
	ambulance_count = db.execute(select(func.count()).select_from(Ambulance)).scalar_one()

	if hospital_count > 0 or ambulance_count > 0:
		return

	hospitals = [
		Hospital(id="h1", name="NIMS", lat=17.4318, lng=78.4664, specialty="Neuro"),
		Hospital(id="h2", name="Apollo Jubilee Hills", lat=17.4302, lng=78.4048, specialty="Cardiac"),
		Hospital(id="h3", name="Yashoda Secunderabad", lat=17.4439, lng=78.4982, specialty="Trauma"),
		Hospital(id="h4", name="Care Banjara Hills", lat=17.4146, lng=78.4448, specialty="General"),
		Hospital(id="h5", name="Omega Hitech City", lat=17.4464, lng=78.3734, specialty="Cardiac"),
		Hospital(id="h6", name="Global Tarnaka", lat=17.4240, lng=78.5279, specialty="Trauma"),
		Hospital(id="h7", name="AIG Gachibowli", lat=17.4227, lng=78.3543, specialty="General"),
		Hospital(id="h8", name="Citizens Nallagandla", lat=17.4552, lng=78.3472, specialty="Maternity"),
		Hospital(id="h9", name="Star Kukatpally", lat=17.4819, lng=78.3933, specialty="Paediatric"),
		Hospital(id="h10", name="MaxCure Madhapur", lat=17.4498, lng=78.3853, specialty="Neuro"),
		Hospital(id="h11", name="Apollo LB Nagar", lat=17.3467, lng=78.5438, specialty="Cardiac"),
		Hospital(id="h12", name="Yashoda Somajiguda", lat=17.4224, lng=78.4533, specialty="Trauma"),
		Hospital(id="h13", name="KIMS Gachibowli", lat=17.4063, lng=78.3577, specialty="General"),
		Hospital(id="h14", name="Medanta Begumpet", lat=17.4424, lng=78.4604, specialty="Cardiac"),
		Hospital(id="h15", name="Rainbow Banjara", lat=17.4167, lng=78.4148, specialty="Paediatric"),
		Hospital(id="h16", name="Sunshine Secunderabad", lat=17.4567, lng=78.5103, specialty="Trauma"),
		Hospital(id="h17", name="LVPEI Banjara", lat=17.4079, lng=78.4365, specialty="Ophthalmology"),
		Hospital(id="h18", name="Fernandez Hospital", lat=17.3863, lng=78.4771, specialty="Maternity"),
		Hospital(id="h19", name="Osmania General", lat=17.3783, lng=78.4696, specialty="General"),
		Hospital(id="h20", name="Gandhi Hospital", lat=17.4358, lng=78.4827, specialty="General"),
	]

	ambulance_coords = [
		(17.449, 78.376), (17.420, 78.358), (17.484, 78.397), (17.443, 78.463),
		(17.443, 78.498), (17.425, 78.530), (17.349, 78.547), (17.368, 78.524),
		(17.393, 78.433), (17.389, 78.479), (17.424, 78.455), (17.437, 78.484),
		(17.431, 78.407), (17.415, 78.445), (17.451, 78.388), (17.457, 78.348),
		(17.496, 78.369), (17.443, 78.375), (17.404, 78.411), (17.440, 78.447),
		(17.403, 78.557), (17.429, 78.405), (17.442, 78.512), (17.454, 78.502),
		(17.384, 78.476), (17.348, 78.547), (17.456, 78.406), (17.404, 78.438),
		(17.488, 78.394), (17.394, 78.527), (17.468, 78.475), (17.431, 78.418),
		(17.410, 78.355), (17.478, 78.462), (17.462, 78.362), (17.358, 78.480),
		(17.421, 78.373), (17.471, 78.516), (17.400, 78.388), (17.415, 78.540),
	]

	ambulances = []
	for index, (lat, lng) in enumerate(ambulance_coords, start=1):
		ambulances.append(
			Ambulance(
				id=f"a{index}",
				name=f"AMB-{index:02d}",
				status="free" if index % 2 == 0 else "busy",
				current_lat=lat,
				current_lng=lng,
				hospital_id=None,
			)
		)

	db.add_all(hospitals)
	db.add_all(ambulances)
	db.commit()
