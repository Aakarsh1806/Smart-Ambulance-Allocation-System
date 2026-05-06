from __future__ import annotations

from algorithms.haversine import haversine
from data.graph_data import ALL_NODES, JUNCTIONS, build_adjacency_list, get_k_nearest_nodes


class GraphService:
	def __init__(self) -> None:
		self.graph = build_adjacency_list()
		self.nodes = {node["id"]: node for node in ALL_NODES}

	def add_incident_node(self, incident_id: str, lat: float, lng: float) -> dict:
		nearest_junctions = get_k_nearest_nodes(lat, lng, k=2, node_list=JUNCTIONS)
		self.nodes[incident_id] = {
			"id": incident_id,
			"name": incident_id,
			"lat": lat,
			"lng": lng,
			"type": "incident",
		}
		self.graph[incident_id] = {}

		edges = []
		for junction in nearest_junctions:
			weight = round(haversine(lat, lng, junction["lat"], junction["lng"]), 3)
			self.graph[incident_id][junction["id"]] = weight
			self.graph.setdefault(junction["id"], {})[incident_id] = weight
			edges.append({"target": junction["id"], "weight": weight})

		return {"node_id": incident_id, "edges": edges}

	def remove_incident_node(self, incident_id: str) -> None:
		self.graph.pop(incident_id, None)
		self.nodes.pop(incident_id, None)
		for neighbors in self.graph.values():
			neighbors.pop(incident_id, None)

	def get_graph(self) -> dict:
		return self.graph

	def get_node(self, node_id: str) -> dict | None:
		return self.nodes.get(node_id)

	def get_all_free_ambulance_ids(self, ambulances: list) -> list[str]:
		return [ambulance.id if hasattr(ambulance, "id") else ambulance["id"] for ambulance in ambulances if (ambulance.status if hasattr(ambulance, "status") else ambulance["status"]) == "free"]


graph_service = GraphService()
