// Extracted stats utility (no generation)

export function calculateTreeStatistics(nodes) {
  if (!nodes || nodes.length === 0) {
    return { totalNodes: 0, maxDepth: 0, maxWidth: 0, avgChildren: 0 };
  }

  const maxDepth = Math.max(...nodes.map((n) => n.level));

  const levelCounts = new Map();
  nodes.forEach((node) => {
    levelCounts.set(node.level, (levelCounts.get(node.level) || 0) + 1);
  });
  const maxWidth = Math.max(...Array.from(levelCounts.values()));

  const nodesWithChildren = nodes.filter((n) => n.childrenIds && n.childrenIds.length > 0);
  const avgChildren =
    nodesWithChildren.length > 0
      ? nodesWithChildren.reduce((sum, n) => sum + n.childrenIds.length, 0) /
        nodesWithChildren.length
      : 0;

  return {
    totalNodes: nodes.length,
    maxDepth,
    maxWidth,
    avgChildren: Math.round(avgChildren * 10) / 10,
  };
}

