
import Dexie, { type Table } from 'dexie';
import type { Edge, Node } from '@xyflow/react';

export type VaultNode = Node<{
  title: string;
  label: string;
  content: string;
  kind: string;
}>;

export type VaultEdge = Edge;

class NodeVaultDB extends Dexie {
  nodes!: Table<VaultNode, string>;
  edges!: Table<VaultEdge, string>;

  constructor() {
    super('NodeVault');
    this.version(1).stores({
      nodes: 'id',
      edges: 'id'
    });
  }
}

export const db = new NodeVaultDB();

export async function saveGraph(nodes: VaultNode[], edges: VaultEdge[]) {
  await db.transaction('rw', db.nodes, db.edges, async () => {
    await db.nodes.clear();
    await db.edges.clear();

    if (nodes.length) await db.nodes.bulkPut(nodes);
    if (edges.length) await db.edges.bulkPut(edges);
  });
}

export async function loadGraph() {
  return {
    nodes: await db.nodes.toArray(),
    edges: await db.edges.toArray()
  };
}
