from __future__ import annotations

import heapq


def dijkstra(graph: dict, source: str, target: str) -> tuple[float, list[str], list[dict]]:
	if source not in graph or target not in graph:
		return float("inf"), [], []

	distances = {node: float("inf") for node in graph}
	previous: dict[str, str | None] = {node: None for node in graph}
	distances[source] = 0.0

	queue: list[tuple[float, str]] = [(0.0, source)]
	visited: set[str] = set()
	steps: list[dict] = []

	while queue:
		current_distance, current_node = heapq.heappop(queue)
		if current_distance != distances[current_node]:
			continue
		if current_node in visited:
			continue

		visited.add(current_node)
		steps.append(
			{
				"visited_node": current_node,
				"current_distances": _serialize_distances(distances),
				"current_path": _reconstruct_path(previous, current_node),
			}
		)

		if current_node == target:
			break

		for neighbor, weight in graph.get(current_node, {}).items():
			new_distance = current_distance + weight
			if new_distance < distances.get(neighbor, float("inf")):
				distances[neighbor] = new_distance
				previous[neighbor] = current_node
				heapq.heappush(queue, (new_distance, neighbor))

	if distances.get(target, float("inf")) == float("inf"):
		return float("inf"), [], []

	path = _reconstruct_path(previous, target)
	return distances[target], path, steps


def _reconstruct_path(previous: dict[str, str | None], target: str) -> list[str]:
	path: list[str] = []
	current: str | None = target
	while current is not None:
		path.append(current)
		current = previous.get(current)
	path.reverse()
	return path


def _serialize_distances(distances: dict[str, float]) -> dict[str, float | None]:
	return {
		node_id: (None if distance == float("inf") else distance)
		for node_id, distance in distances.items()
	}
