import type { TreeNode, GeneratorConfig, GeneratorPreset } from '../types/tree.types';

// Predefined presets for quick testing
export const GENERATOR_PRESETS: GeneratorPreset[] = [
  {
    name: 'Small',
    description: '~100 nodes, 5 levels deep',
    config: {
      rootNodes: 1,
      averageChildren: 3,
      maxDepth: 5,
      childVariance: 0.3,
      generateMetadata: true,
    },
    estimatedNodes: 100,
  },
  {
    name: 'Medium',
    description: '~500 nodes, 6 levels deep',
    config: {
      rootNodes: 1,
      averageChildren: 3,
      maxDepth: 6,
      childVariance: 0.4,
      generateMetadata: true,
    },
    estimatedNodes: 500,
  },
  {
    name: 'Large',
    description: '~2,000 nodes, 7 levels deep',
    config: {
      rootNodes: 1,
      averageChildren: 4,
      maxDepth: 7,
      childVariance: 0.5,
      generateMetadata: true,
    },
    estimatedNodes: 2000,
  },
  {
    name: 'Extreme',
    description: '~8,000 nodes, 8 levels deep',
    config: {
      rootNodes: 1,
      averageChildren: 5,
      maxDepth: 8,
      childVariance: 0.5,
      generateMetadata: true,
    },
    estimatedNodes: 8000,
  },
];

// Generate random names for nodes
const FIRST_NAMES = [
  'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
  'William', 'Barbara', 'David', 'Elizabeth', 'Richard', 'Susan', 'Joseph', 'Jessica',
  'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa',
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
  'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson', 'White',
];

function generateRandomName(): string {
  const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  return `${firstName} ${lastName}`;
}

function generateRandomEmail(name: string): string {
  const namePart = name.toLowerCase().replace(' ', '.');
  const domains = ['example.com', 'test.com', 'demo.com', 'sample.com'];
  const domain = domains[Math.floor(Math.random() * domains.length)];
  return `${namePart}@${domain}`;
}

function generateRandomPhone(): string {
  const areaCode = Math.floor(Math.random() * 900) + 100;
  const prefix = Math.floor(Math.random() * 900) + 100;
  const lineNumber = Math.floor(Math.random() * 9000) + 1000;
  return `(${areaCode}) ${prefix}-${lineNumber}`;
}

function generateRandomDate(yearsBack: number = 5): string {
  const now = new Date();
  const randomDays = Math.floor(Math.random() * (yearsBack * 365));
  const date = new Date(now.getTime() - randomDays * 24 * 60 * 60 * 1000);
  return date.toISOString().split('T')[0];
}

// Create a single tree node
function createNode(
  id: string,
  parentId: string | null,
  level: number,
  generateMetadata: boolean
): TreeNode {
  const name = generateRandomName();

  return {
    id,
    name,
    parentId,
    level,
    childrenIds: [],
    metadata: generateMetadata
      ? {
          sales: Math.floor(Math.random() * 100000),
          joinDate: generateRandomDate(),
          status: Math.random() > 0.2 ? 'active' : 'inactive',
          email: generateRandomEmail(name),
          phone: generateRandomPhone(),
          directReferrals: 0,
          totalDownline: 0,
        }
      : {},
  };
}

// Calculate number of children with variance
function calculateChildrenCount(
  averageChildren: number,
  childVariance: number
): number {
  const variance = averageChildren * childVariance;
  const min = Math.max(0, averageChildren - variance);
  const max = averageChildren + variance;
  const count = Math.floor(Math.random() * (max - min + 1)) + min;
  return Math.round(count);
}

// Generate MLM tree structure
export function generateMLMTree(config: GeneratorConfig): TreeNode[] {
  const nodes: TreeNode[] = [];
  let nodeCounter = 0;
  const maxNodes = 100000; // Safety limit to prevent infinite loops

  // Generate root nodes
  for (let i = 0; i < config.rootNodes && nodeCounter < maxNodes; i++) {
    const rootId = `node-${nodeCounter++}`;
    nodes.push(createNode(rootId, null, 0, config.generateMetadata));
  }

  // BFS generation to control depth
  const queue: Array<{ nodeId: string; currentDepth: number }> = nodes.map((n) => ({
    nodeId: n.id,
    currentDepth: 0,
  }));

  while (queue.length > 0 && nodeCounter < maxNodes) {
    const { nodeId, currentDepth } = queue.shift()!;

    // Stop if we've reached max depth
    if (currentDepth >= config.maxDepth) continue;

    // Calculate how many children this node should have
    const childrenCount = calculateChildrenCount(
      config.averageChildren,
      config.childVariance
    );

    const parent = nodes.find((n) => n.id === nodeId);
    if (!parent) continue;

    // Generate children
    for (let i = 0; i < childrenCount && nodeCounter < maxNodes; i++) {
      const childId = `node-${nodeCounter++}`;
      const child = createNode(childId, nodeId, currentDepth + 1, config.generateMetadata);
      nodes.push(child);
      parent.childrenIds.push(childId);

      // Add child to queue for next level
      queue.push({ nodeId: childId, currentDepth: currentDepth + 1 });
    }

    // Update metadata
    if (config.generateMetadata && parent.metadata) {
      parent.metadata.directReferrals = parent.childrenIds.length;
    }
  }

  // Calculate total downline for each node (bottom-up)
  if (config.generateMetadata) {
    calculateDownlines(nodes);
  }

  return nodes;
}

// Calculate total downline count for all nodes
function calculateDownlines(nodes: TreeNode[]): void {
  // Create a map for quick lookup
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // Sort by level (deepest first)
  const sortedNodes = [...nodes].sort((a, b) => b.level - a.level);

  sortedNodes.forEach((node) => {
    if (!node.metadata) return;

    let totalDownline = 0;
    node.childrenIds.forEach((childId) => {
      const child = nodeMap.get(childId);
      if (child && child.metadata) {
        // Count the child + all their downline
        totalDownline += 1 + (child.metadata.totalDownline || 0);
      }
    });

    node.metadata.totalDownline = totalDownline;
  });
}

// Estimate total nodes that will be generated
export function estimateNodeCount(config: GeneratorConfig): number {
  let estimate = config.rootNodes;
  let currentLevelNodes = config.rootNodes;

  for (let level = 0; level < config.maxDepth; level++) {
    currentLevelNodes = Math.floor(currentLevelNodes * config.averageChildren);
    estimate += currentLevelNodes;

    // Cap estimate at reasonable limit
    if (estimate > 1000000) return 1000000;
  }

  return estimate;
}

// Estimate memory usage
export function estimateMemoryUsage(nodeCount: number): string {
  // Rough estimate: ~200 bytes per node
  const bytesPerNode = 200;
  const totalBytes = nodeCount * bytesPerNode;

  if (totalBytes < 1024) return `${totalBytes} B`;
  if (totalBytes < 1024 * 1024) return `${(totalBytes / 1024).toFixed(1)} KB`;
  if (totalBytes < 1024 * 1024 * 1024) return `${(totalBytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(totalBytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

// Calculate tree statistics
export function calculateTreeStatistics(nodes: TreeNode[]): {
  totalNodes: number;
  maxDepth: number;
  maxWidth: number;
  avgChildren: number;
} {
  if (nodes.length === 0) {
    return { totalNodes: 0, maxDepth: 0, maxWidth: 0, avgChildren: 0 };
  }

  const maxDepth = Math.max(...nodes.map((n) => n.level));

  // Calculate max width (most nodes at any level)
  const levelCounts = new Map<number, number>();
  nodes.forEach((node) => {
    levelCounts.set(node.level, (levelCounts.get(node.level) || 0) + 1);
  });
  const maxWidth = Math.max(...Array.from(levelCounts.values()));

  // Calculate average children
  const nodesWithChildren = nodes.filter((n) => n.childrenIds.length > 0);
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

// Validate generator config
export function validateConfig(config: GeneratorConfig): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (config.rootNodes < 1) errors.push('Root nodes must be at least 1');
  if (config.rootNodes > 10) errors.push('Root nodes cannot exceed 10');
  if (config.averageChildren < 1) errors.push('Average children must be at least 1');
  if (config.averageChildren > 50) errors.push('Average children cannot exceed 50');
  if (config.maxDepth < 1) errors.push('Max depth must be at least 1');
  if (config.maxDepth > 50) errors.push('Max depth cannot exceed 50');
  if (config.childVariance < 0) errors.push('Child variance must be non-negative');
  if (config.childVariance > 1) errors.push('Child variance cannot exceed 1');

  const estimatedNodes = estimateNodeCount(config);
  if (estimatedNodes > 100000) {
    errors.push(`Estimated nodes (${estimatedNodes}) exceeds limit of 100,000`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
