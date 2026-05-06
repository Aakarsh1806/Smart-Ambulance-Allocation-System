from __future__ import annotations

import heapq


PRIORITY_SCORE = {"critical": 1, "moderate": 2, "low": 3}


class IncidentHeap:
	def __init__(self) -> None:
		self.heap: list[tuple[int, int, str]] = []
		self.counter = 0

	def push(self, incident_id: str, priority: str) -> None:
		score = PRIORITY_SCORE.get(priority, PRIORITY_SCORE["low"])
		heapq.heappush(self.heap, (score, self.counter, incident_id))
		self.counter += 1

	def pop(self) -> str:
		_, _, incident_id = heapq.heappop(self.heap)
		return incident_id

	def peek(self) -> str | None:
		if not self.heap:
			return None
		return self.heap[0][2]

	def is_empty(self) -> bool:
		return len(self.heap) == 0

	def get_all(self) -> list[dict[str, str | int]]:
		return [{"score": score, "incident_id": incident_id} for score, _, incident_id in sorted(self.heap)]

	def size(self) -> int:
		return len(self.heap)
