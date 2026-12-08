type TreeNode = { id: string; parentId?: string };

// React Flow requires every parent to appear before its children in the
// nodes array: otherwise children render at the wrong position and are
// skipped when their parent is deleted.
export function sortParentsFirst<T extends TreeNode>(nodes: T[]): T[] {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const visited = new Set<string>();
  const sorted: T[] = [];

  const visit = (node: T) => {
    if (visited.has(node.id)) return;
    visited.add(node.id);
    const parent = node.parentId ? byId.get(node.parentId) : undefined;
    if (parent) visit(parent);
    sorted.push(node);
  };

  nodes.forEach(visit);
  return sorted;
}
