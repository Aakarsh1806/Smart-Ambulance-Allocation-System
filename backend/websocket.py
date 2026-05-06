from __future__ import annotations

import json

from fastapi import WebSocket


AMBULANCE_UPDATE_TEMPLATE = {"type": "ambulance_update", "ambulance_id": "", "status": ""}
INCIDENT_UPDATE_TEMPLATE = {"type": "incident_update", "incident_id": "", "status": ""}
DISPATCH_EVENT_TEMPLATE = {"type": "dispatch_event", "dispatch": {}, "path": []}
HEAP_UPDATE_TEMPLATE = {"type": "heap_update", "heap_state": []}


class ConnectionManager:
	def __init__(self) -> None:
		self.active_connections: list[WebSocket] = []

	async def connect(self, websocket: WebSocket) -> None:
		await websocket.accept()
		self.active_connections.append(websocket)

	def disconnect(self, websocket: WebSocket) -> None:
		if websocket in self.active_connections:
			self.active_connections.remove(websocket)

	async def broadcast(self, message: dict) -> None:
		json_str = json.dumps(message, default=str)
		stale_connections: list[WebSocket] = []
		for connection in self.active_connections:
			try:
				await connection.send_text(json_str)
			except Exception:
				stale_connections.append(connection)

		for connection in stale_connections:
			self.disconnect(connection)

	async def send_personal(self, websocket: WebSocket, message: dict) -> None:
		await websocket.send_text(json.dumps(message, default=str))


manager = ConnectionManager()
