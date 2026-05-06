from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from database import Base, SessionLocal, engine
from data.graph_data import ALL_NODES, HOSPITALS, EDGES, build_adjacency_list
from data.seed import seed_database
from services.graph_service import graph_service
from websocket import manager
from routers.ambulances import router as ambulances_router
from routers.analytics import router as analytics_router
from routers.dispatch import router as dispatch_router
from routers.hospitals import router as hospitals_router
from routers.incidents import router as incidents_router
from algorithms.kruskal import kruskal_mst
from algorithms.dijkstra import dijkstra


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()

    graph_service.graph = build_adjacency_list()
    graph_service.nodes = {node["id"]: node for node in ALL_NODES}
    yield


app = FastAPI(title="Smart Ambulance API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(hospitals_router, prefix="/api")
app.include_router(ambulances_router, prefix="/api")
app.include_router(incidents_router, prefix="/api")
app.include_router(dispatch_router, prefix="/api")
app.include_router(analytics_router, prefix="/api")


@app.get("/api/mst")
def get_mst():
    """
    Compute Kruskal's MST over hospital nodes only.

    Strategy:
    - Nodes  = the 20 hospital IDs
    - Edges  = for every pair of hospitals, run Dijkstra on the full road
               graph to get the true shortest road distance between them.
               That distance becomes the edge weight for Kruskal.
    - This ensures the MST reflects real road distances, not straight-line
      distances, so the green lines on the canvas follow actual road paths.
    """
    graph = graph_service.graph
    hospital_ids = [h["id"] for h in HOSPITALS]

    # Build a complete graph of hospitals using real road distances via Dijkstra
    hospital_edges: list[dict] = []
    seen: set[tuple[str, str]] = set()

    for i, src_id in enumerate(hospital_ids):
        for j, tgt_id in enumerate(hospital_ids):
            if i >= j:
                continue
            pair = (src_id, tgt_id)
            if pair in seen:
                continue
            seen.add(pair)

            # Run Dijkstra between the two hospitals on the full road graph
            distance, path, _ = dijkstra(graph, src_id, tgt_id)

            if distance == float("inf") or not path:
                # Fallback: try reverse direction
                distance, path, _ = dijkstra(graph, tgt_id, src_id)

            if distance < float("inf"):
                hospital_edges.append({
                    "source": src_id,
                    "target": tgt_id,
                    "weight": round(distance, 3),
                    "path": path,  # actual road path for drawing
                })

    # Run Kruskal on hospital-only graph
    mst_edges = kruskal_mst(hospital_ids, hospital_edges)

    # Return MST edges — frontend draws green lines between hospital nodes
    return mst_edges


@app.websocket("/ws/updates")
async def websocket_updates(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)