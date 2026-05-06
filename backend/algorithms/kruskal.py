from __future__ import annotations


def kruskal_mst(nodes: list[str], edges: list[dict]) -> list[dict]:
	parent = {node: node for node in nodes}
	rank = {node: 0 for node in nodes}

	def find(node: str) -> str:
		if parent[node] != node:
			parent[node] = find(parent[node])
		return parent[node]

	def union(node_a: str, node_b: str) -> bool:
		root_a = find(node_a)
		root_b = find(node_b)
		if root_a == root_b:
			return False
		if rank[root_a] < rank[root_b]:
			parent[root_a] = root_b
		elif rank[root_a] > rank[root_b]:
			parent[root_b] = root_a
		else:
			parent[root_b] = root_a
			rank[root_a] += 1
		return True

	mst: list[dict] = []
	for edge in sorted(edges, key=lambda item: item["weight"]):
		if union(edge["source"], edge["target"]):
			mst.append(
				{
					"source": edge["source"],
					"target": edge["target"],
					"weight": edge["weight"],
				}
			)
			if len(mst) == max(0, len(nodes) - 1):
				break

	return mst
