// Core tree node structure
export interface TreeNode {
  id: string;
  name: string;
  parentId: string | null;
  level: number;
  childrenIds: string[];
  metadata: NodeMetadata;
}

// Node metadata for MLM-specific information
export interface NodeMetadata {
  sales?: number;
  joinDate?: string;
  status?: 'active' | 'inactive';
  email?: string;
  phone?: string;
  totalDownline?: number;
  directReferrals?: number;
}

// Tree state structure
export interface TreeState {
  nodes: Map<string, TreeNode>;
  expandedNodes: Set<string>;
  rootIds: string[];
  loadingNodes: Set<string>;
  initialLevelsToShow: number;
}

// Data generator configuration
export interface GeneratorConfig {
  rootNodes: number;
  averageChildren: number;
  maxDepth: number;
  childVariance: number;
  generateMetadata: boolean;
}

// Preset configurations for quick testing
export interface GeneratorPreset {
  name: string;
  description: string;
  config: GeneratorConfig;
  estimatedNodes: number;
}

// Tree statistics
export interface TreeStatistics {
  totalNodes: number;
  maxDepth: number;
  maxWidth: number;
  loadedNodes: number;
  expandedNodes: number;
  estimatedMemory: string;
}

// Node actions
export type NodeAction = 'expand' | 'collapse' | 'load' | 'select';

// Tree store actions
export interface TreeActions {
  toggleNode: (nodeId: string) => void;
  expandNode: (nodeId: string) => void;
  collapseNode: (nodeId: string) => void;
  loadChildren: (nodeId: string) => Promise<void>;
  setNodes: (nodes: Map<string, TreeNode>) => void;
  addNodes: (nodes: TreeNode[]) => void;
  expandToLevel: (level: number) => void;
  collapseAll: () => void;
  isNodeExpanded: (nodeId: string) => boolean;
  isNodeLoading: (nodeId: string) => boolean;
  getNodeChildren: (nodeId: string) => TreeNode[];
  generateTree: (config: GeneratorConfig) => void;
  clearTree: () => void;
}

// Component props types
export interface TreeNodeProps {
  nodeId: string;
  level: number;
  onExpand: (nodeId: string) => void;
  onCollapse: (nodeId: string) => void;
}

export interface NodeCardProps {
  node: TreeNode;
  isExpanded: boolean;
  isLoading: boolean;
  hasChildren: boolean;
  onToggle: () => void;
}

export interface VirtualizedTreeLevelProps {
  nodeIds: string[];
  level: number;
  parentId: string | null;
}

export interface MLMTreeProps {
  initialConfig?: Partial<GeneratorConfig>;
  onNodeClick?: (node: TreeNode) => void;
  renderCustomNode?: (node: TreeNode) => React.ReactNode;
}

export interface DataGeneratorProps {
  onGenerate: (config: GeneratorConfig) => void;
}

export interface TreeControlsProps {
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onExpandToLevel: (level: number) => void;
  currentDepth: number;
  statistics: TreeStatistics;
}

// Cache types
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  accessCount: number;
}

export interface CacheOptions {
  maxSize: number;
  ttl?: number; // Time to live in milliseconds
}
