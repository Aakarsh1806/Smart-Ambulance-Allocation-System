from __future__ import annotations

from typing import Iterable

from algorithms.haversine import haversine


JUNCTIONS = [
	{"id": "j1", "name": "Hitech City", "lat": 17.4474, "lng": 78.3764, "type": "junction"},
	{"id": "j2", "name": "Madhapur", "lat": 17.4488, "lng": 78.3914, "type": "junction"},
	{"id": "j3", "name": "Gachibowli", "lat": 17.4197, "lng": 78.3554, "type": "junction"},
	{"id": "j4", "name": "Kondapur", "lat": 17.4638, "lng": 78.3638, "type": "junction"},
	{"id": "j5", "name": "Kokapet", "lat": 17.3978, "lng": 78.3318, "type": "junction"},
	{"id": "j6", "name": "Narsingi", "lat": 17.3828, "lng": 78.3468, "type": "junction"},
	{"id": "j7", "name": "Nanakramguda", "lat": 17.4118, "lng": 78.3718, "type": "junction"},
	{"id": "j8", "name": "Financial District", "lat": 17.4178, "lng": 78.3448, "type": "junction"},
	{"id": "j9", "name": "Manikonda", "lat": 17.3948, "lng": 78.3878, "type": "junction"},
	{"id": "j10", "name": "Puppalaguda", "lat": 17.3778, "lng": 78.3758, "type": "junction"},
	{"id": "j11", "name": "Nallagandla", "lat": 17.4538, "lng": 78.3468, "type": "junction"},
	{"id": "j12", "name": "Tellapur", "lat": 17.4368, "lng": 78.3308, "type": "junction"},
	{"id": "j13", "name": "Miyapur", "lat": 17.4958, "lng": 78.3658, "type": "junction"},
	{"id": "j14", "name": "Kukatpally", "lat": 17.4838, "lng": 78.3958, "type": "junction"},
	{"id": "j15", "name": "KPHB", "lat": 17.4708, "lng": 78.3848, "type": "junction"},
	{"id": "j16", "name": "Bachupally", "lat": 17.5128, "lng": 78.3848, "type": "junction"},
	{"id": "j17", "name": "Kompally", "lat": 17.5428, "lng": 78.4568, "type": "junction"},
	{"id": "j18", "name": "Nizampet", "lat": 17.5018, "lng": 78.4118, "type": "junction"},
	{"id": "j19", "name": "Balanagar", "lat": 17.4728, "lng": 78.4318, "type": "junction"},
	{"id": "j20", "name": "Sanathnagar", "lat": 17.4548, "lng": 78.4218, "type": "junction"},
	{"id": "j21", "name": "Ameerpet", "lat": 17.4374, "lng": 78.4474, "type": "junction"},
	{"id": "j22", "name": "SR Nagar", "lat": 17.4408, "lng": 78.4328, "type": "junction"},
	{"id": "j23", "name": "Begumpet", "lat": 17.4434, "lng": 78.4624, "type": "junction"},
	{"id": "j24", "name": "Somajiguda", "lat": 17.4228, "lng": 78.4558, "type": "junction"},
	{"id": "j25", "name": "Khairatabad", "lat": 17.4168, "lng": 78.4608, "type": "junction"},
	{"id": "j26", "name": "Lakdikapul", "lat": 17.3998, "lng": 78.4618, "type": "junction"},
	{"id": "j27", "name": "Mehdipatnam", "lat": 17.3928, "lng": 78.4328, "type": "junction"},
	{"id": "j28", "name": "Tolichowki", "lat": 17.4008, "lng": 78.4098, "type": "junction"},
	{"id": "j29", "name": "Masab Tank", "lat": 17.3978, "lng": 78.4538, "type": "junction"},
	{"id": "j30", "name": "Erragadda", "lat": 17.4608, "lng": 78.4398, "type": "junction"},
	{"id": "j31", "name": "Uppal", "lat": 17.4038, "lng": 78.5578, "type": "junction"},
	{"id": "j32", "name": "Nacharam", "lat": 17.4138, "lng": 78.5458, "type": "junction"},
	{"id": "j33", "name": "Habsiguda", "lat": 17.4088, "lng": 78.5268, "type": "junction"},
	{"id": "j34", "name": "Tarnaka", "lat": 17.4248, "lng": 78.5308, "type": "junction"},
	{"id": "j35", "name": "Malkajgiri", "lat": 17.4538, "lng": 78.5218, "type": "junction"},
	{"id": "j36", "name": "Secunderabad", "lat": 17.4399, "lng": 78.4983, "type": "junction"},
	{"id": "j37", "name": "Alwal", "lat": 17.5028, "lng": 78.4978, "type": "junction"},
	{"id": "j38", "name": "Neredmet", "lat": 17.4738, "lng": 78.5058, "type": "junction"},
	{"id": "j39", "name": "Paradise Circle", "lat": 17.4438, "lng": 78.4988, "type": "junction"},
	{"id": "j40", "name": "Trimulgherry", "lat": 17.4638, "lng": 78.5108, "type": "junction"},
	{"id": "j41", "name": "LB Nagar", "lat": 17.3478, "lng": 78.5458, "type": "junction"},
	{"id": "j42", "name": "Dilsukhnagar", "lat": 17.3668, "lng": 78.5238, "type": "junction"},
	{"id": "j43", "name": "Kothapet", "lat": 17.3568, "lng": 78.5088, "type": "junction"},
	{"id": "j44", "name": "Malakpet", "lat": 17.3688, "lng": 78.4978, "type": "junction"},
	{"id": "j45", "name": "Charminar", "lat": 17.3598, "lng": 78.4718, "type": "junction"},
	{"id": "j46", "name": "Falaknuma", "lat": 17.3288, "lng": 78.4668, "type": "junction"},
	{"id": "j47", "name": "Attapur", "lat": 17.3598, "lng": 78.4248, "type": "junction"},
	{"id": "j48", "name": "Rajendranagar", "lat": 17.3198, "lng": 78.4148, "type": "junction"},
	{"id": "j49", "name": "Shamshabad", "lat": 17.2478, "lng": 78.4288, "type": "junction"},
	{"id": "j50", "name": "Karmanghat", "lat": 17.3428, "lng": 78.5348, "type": "junction"},
	{"id": "j51", "name": "Abids", "lat": 17.3818, "lng": 78.4728, "type": "junction"},
	{"id": "j52", "name": "Koti", "lat": 17.3868, "lng": 78.4858, "type": "junction"},
	{"id": "j53", "name": "Nampally", "lat": 17.3938, "lng": 78.4688, "type": "junction"},
	{"id": "j54", "name": "Musheerabad", "lat": 17.4178, "lng": 78.4918, "type": "junction"},
	{"id": "j55", "name": "Narayanguda", "lat": 17.3938, "lng": 78.4868, "type": "junction"},
	{"id": "j56", "name": "Himayatnagar", "lat": 17.4028, "lng": 78.4798, "type": "junction"},
	{"id": "j57", "name": "Hyderguda", "lat": 17.3858, "lng": 78.4628, "type": "junction"},
	{"id": "j58", "name": "Bahadurpura", "lat": 17.3628, "lng": 78.4818, "type": "junction"},
	{"id": "j59", "name": "Chandrayangutta", "lat": 17.3358, "lng": 78.4908, "type": "junction"},
	{"id": "j60", "name": "Vanasthalipuram", "lat": 17.3528, "lng": 78.5648, "type": "junction"},
	{"id": "j61", "name": "Film Nagar", "lat": 17.4098, "lng": 78.4188, "type": "junction"},
	{"id": "j62", "name": "Jubilee Hills", "lat": 17.4308, "lng": 78.4058, "type": "junction"},
	{"id": "j63", "name": "Banjara Hills", "lat": 17.4148, "lng": 78.4448, "type": "junction"},
	{"id": "j64", "name": "Punjagutta", "lat": 17.4328, "lng": 78.4498, "type": "junction"},
	{"id": "j65", "name": "Yousufguda", "lat": 17.4268, "lng": 78.4278, "type": "junction"},
	{"id": "j66", "name": "Humayunnagar", "lat": 17.4018, "lng": 78.4468, "type": "junction"},
	{"id": "j67", "name": "Saroornagar", "lat": 17.3428, "lng": 78.5108, "type": "junction"},
	{"id": "j68", "name": "Santoshnagar", "lat": 17.3528, "lng": 78.4918, "type": "junction"},
	{"id": "j69", "name": "Bowenpally", "lat": 17.4868, "lng": 78.4638, "type": "junction"},
	{"id": "j70", "name": "Sainikpuri", "lat": 17.4868, "lng": 78.5298, "type": "junction"},
]

HOSPITALS = [
	{"id": "h1", "name": "NIMS", "lat": 17.4318, "lng": 78.4664, "type": "hospital", "specialty": "Neuro"},
	{"id": "h2", "name": "Apollo Jubilee Hills", "lat": 17.4302, "lng": 78.4048, "type": "hospital", "specialty": "Cardiac"},
	{"id": "h3", "name": "Yashoda Secunderabad", "lat": 17.4439, "lng": 78.4982, "type": "hospital", "specialty": "Trauma"},
	{"id": "h4", "name": "Care Banjara Hills", "lat": 17.4146, "lng": 78.4448, "type": "hospital", "specialty": "General"},
	{"id": "h5", "name": "Omega Hitech City", "lat": 17.4464, "lng": 78.3734, "type": "hospital", "specialty": "Cardiac"},
	{"id": "h6", "name": "Global Tarnaka", "lat": 17.4240, "lng": 78.5279, "type": "hospital", "specialty": "Trauma"},
	{"id": "h7", "name": "AIG Gachibowli", "lat": 17.4227, "lng": 78.3543, "type": "hospital", "specialty": "General"},
	{"id": "h8", "name": "Citizens Nallagandla", "lat": 17.4552, "lng": 78.3472, "type": "hospital", "specialty": "Maternity"},
	{"id": "h9", "name": "Star Kukatpally", "lat": 17.4819, "lng": 78.3933, "type": "hospital", "specialty": "Paediatric"},
	{"id": "h10", "name": "MaxCure Madhapur", "lat": 17.4498, "lng": 78.3853, "type": "hospital", "specialty": "Neuro"},
	{"id": "h11", "name": "Apollo LB Nagar", "lat": 17.3467, "lng": 78.5438, "type": "hospital", "specialty": "Cardiac"},
	{"id": "h12", "name": "Yashoda Somajiguda", "lat": 17.4224, "lng": 78.4533, "type": "hospital", "specialty": "Trauma"},
	{"id": "h13", "name": "KIMS Gachibowli", "lat": 17.4063, "lng": 78.3577, "type": "hospital", "specialty": "General"},
	{"id": "h14", "name": "Medanta Begumpet", "lat": 17.4424, "lng": 78.4604, "type": "hospital", "specialty": "Cardiac"},
	{"id": "h15", "name": "Rainbow Banjara", "lat": 17.4167, "lng": 78.4148, "type": "hospital", "specialty": "Paediatric"},
	{"id": "h16", "name": "Sunshine Secunderabad", "lat": 17.4567, "lng": 78.5103, "type": "hospital", "specialty": "Trauma"},
	{"id": "h17", "name": "LVPEI Banjara", "lat": 17.4079, "lng": 78.4365, "type": "hospital", "specialty": "Ophthalmology"},
	{"id": "h18", "name": "Fernandez Hospital", "lat": 17.3863, "lng": 78.4771, "type": "hospital", "specialty": "Maternity"},
	{"id": "h19", "name": "Osmania General", "lat": 17.3783, "lng": 78.4696, "type": "hospital", "specialty": "General"},
	{"id": "h20", "name": "Gandhi Hospital", "lat": 17.4358, "lng": 78.4827, "type": "hospital", "specialty": "General"},
]

ALL_NODES = JUNCTIONS + HOSPITALS


def get_node_by_id(node_id: str) -> dict | None:
	for node in ALL_NODES:
		if node["id"] == node_id:
			return node
	return None


def get_k_nearest_nodes(lat: float, lng: float, k: int = 3, node_list: list[dict] | None = None) -> list[dict]:
	nodes = node_list if node_list is not None else ALL_NODES
	ranked = sorted(nodes, key=lambda node: haversine(lat, lng, node["lat"], node["lng"]))
	return ranked[:k]


def _add_edge(edges: list[dict], source: str, target: str) -> None:
	source_node = get_node_by_id(source)
	target_node = get_node_by_id(target)
	if source_node is None or target_node is None:
		return
	weight = round(haversine(source_node["lat"], source_node["lng"], target_node["lat"], target_node["lng"]), 3)
	edges.append({"source": source, "target": target, "weight": weight})


def _connect_nearest(nodes: list[dict], neighbors: int = 3) -> list[dict]:
	edges: list[dict] = []
	seen: set[tuple[str, str]] = set()
	for node in nodes:
		nearby = get_k_nearest_nodes(node["lat"], node["lng"], k=neighbors + 1, node_list=nodes)
		for other in nearby:
			if other["id"] == node["id"]:
				continue
			pair = tuple(sorted((node["id"], other["id"])))
			if pair in seen:
				continue
			seen.add(pair)
			_add_edge(edges, pair[0], pair[1])
	return edges


def _ensure_backbone(edges: list[dict]) -> None:
	backbone = [
		("j3", "j7"), ("j7", "j2"), ("j2", "j1"), ("j1", "j21"), ("j21", "j23"),
		("j23", "j36"), ("j36", "j39"), ("j39", "j54"), ("j54", "j31"), ("j31", "j33"),
		("j33", "j34"), ("j34", "j40"), ("j40", "j38"), ("j38", "j69"), ("j69", "j70"),
		("j21", "j24"), ("j24", "j25"), ("j25", "j26"), ("j26", "j27"), ("j27", "j28"),
		("j28", "j61"), ("j61", "j62"), ("j62", "j63"), ("j63", "j64"), ("j64", "j65"),
		("j65", "j66"), ("j66", "j53"), ("j53", "j52"), ("j52", "j51"), ("j51", "j45"),
		("j45", "j46"), ("j45", "j47"), ("j47", "j48"), ("j48", "j49"), ("j49", "j11"),
		("j11", "j5"), ("j5", "j6"), ("j6", "j8"), ("j8", "j3"), ("j3", "j12"),
		("j12", "j13"), ("j13", "j14"), ("j14", "j15"), ("j15", "j18"), ("j18", "j19"),
		("j19", "j20"), ("j20", "j22"), ("j22", "j30"), ("j30", "j2"), ("j9", "j10"),
		("j10", "j27"), ("j9", "j28"), ("j29", "j26"), ("j32", "j34"), ("j35", "j38"),
		("j41", "j42"), ("j42", "j43"), ("j43", "j44"), ("j44", "j45"), ("j50", "j43"),
		("j55", "j56"), ("j56", "j57"), ("j57", "j51"), ("j58", "j45"), ("j59", "j68"),
	]
	existing = {(edge["source"], edge["target"]) for edge in edges} | {(edge["target"], edge["source"]) for edge in edges}
	for source, target in backbone:
		if (source, target) not in existing:
			_add_edge(edges, source, target)
			existing.add((source, target))
			existing.add((target, source))


EDGES = _connect_nearest(JUNCTIONS, neighbors=3)
_ensure_backbone(EDGES)

for hospital in HOSPITALS:
	nearest_junctions = get_k_nearest_nodes(hospital["lat"], hospital["lng"], k=2, node_list=JUNCTIONS)
	for junction in nearest_junctions:
		pair = (hospital["id"], junction["id"])
		if not any(edge["source"] == pair[0] and edge["target"] == pair[1] for edge in EDGES):
			_add_edge(EDGES, pair[0], pair[1])


def build_adjacency_list() -> dict:
	adjacency: dict[str, dict[str, float]] = {node["id"]: {} for node in ALL_NODES}
	for edge in EDGES:
		adjacency[edge["source"]][edge["target"]] = edge["weight"]
		adjacency[edge["target"]][edge["source"]] = edge["weight"]
	return adjacency
