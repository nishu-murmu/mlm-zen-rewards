import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { enableMapSet } from 'immer';
import type { TreeNode, GeneratorConfig, TreeStatistics } from '../types/tree.types';
import { generateMLMTree, calculateTreeStatistics } from '../utils/treeDataGenerator';
import { getGlobalCache } from '../services/treeCache';

// Enable Immer MapSet plugin for Map and Set support
enableMapSet();

interface TreeState {
  // Data
  nodes: Map<string, TreeNode>;
  rootIds: string[];

  // UI State
  expandedNodes: Set<string>;
  loadingNodes: Set<string>;
  selectedNode: string | null;

  // Configuration
  initialLevelsToShow: number;
  maxNodesInMemory: number;

  // Statistics
  statistics: TreeStatistics;

  // Actions
  setNodes: (nodes: TreeNode[]) => void;
  addNodes: (nodes: TreeNode[]) => void;
  toggleNode: (nodeId: string) => void;
  expandNode: (nodeId: string) => void;
  collapseNode: (nodeId: string) => void;
  loadChildren: (nodeId: string) => Promise<void>;
  expandToLevel: (level: number) => void;
  collapseAll: () => void;
  selectNode: (nodeId: string | null) => void;
  isNodeExpanded: (nodeId: string) => boolean;
  isNodeLoading: (nodeId: string) => boolean;
  getNodeChildren: (nodeId: string) => TreeNode[];
  getNode: (nodeId: string) => TreeNode | undefined;
  generateTree: (config: GeneratorConfig) => void;
  clearTree: () => void;
  unloadDeepNodes: (nodeId: string, keepLevels: number) => void;
  updateStatistics: () => void;
}

export const useTreeStore = create<TreeState>()(
  immer((set, get) => ({
    // Initial State
    nodes: new Map(),
    rootIds: [],
    expandedNodes: new Set(),
    loadingNodes: new Set(),
    selectedNode: null,
    initialLevelsToShow: 3,
    maxNodesInMemory: 10000,
    statistics: {
      totalNodes: 0,
      maxDepth: 0,
      maxWidth: 0,
      loadedNodes: 0,
      expandedNodes: 0,
      estimatedMemory: '0 KB',
    },

    // Set nodes (replace all)
    setNodes: (nodes: TreeNode[]) => {
      set((state) => {
        state.nodes = new Map(nodes.map((n) => [n.id, n]));
        state.rootIds = nodes.filter((n) => n.parentId === null).map((n) => n.id);

        // Cache all nodes
        const cache = getGlobalCache();
        cache.setMany(nodes);

        // Auto-expand initial levels
        const initialExpanded = new Set<string>();
        nodes.forEach((node) => {
          if (node.level < state.initialLevelsToShow) {
            initialExpanded.add(node.id);
          }
        });
        state.expandedNodes = initialExpanded;
      });

      get().updateStatistics();
    },

    // Add nodes (append to existing)
    addNodes: (nodes: TreeNode[]) => {
      set((state) => {
        nodes.forEach((node) => {
          state.nodes.set(node.id, node);
        });

        // Update root IDs if any new roots
        const newRoots = nodes.filter((n) => n.parentId === null);
        newRoots.forEach((root) => {
          if (!state.rootIds.includes(root.id)) {
            state.rootIds.push(root.id);
          }
        });

        // Cache new nodes
        const cache = getGlobalCache();
        cache.setMany(nodes);
      });

      get().updateStatistics();
    },

    // Toggle node expansion
    toggleNode: (nodeId: string) => {
      const isExpanded = get().isNodeExpanded(nodeId);
      if (isExpanded) {
        get().collapseNode(nodeId);
      } else {
        get().expandNode(nodeId);
      }
    },

    // Expand a node
    expandNode: (nodeId: string) => {
      set((state) => {
        state.expandedNodes.add(nodeId);
      });

      // Load children if not already loaded
      const node = get().getNode(nodeId);
      if (node && node.childrenIds.length > 0) {
        const hasLoadedChildren = node.childrenIds.some((childId) =>
          get().nodes.has(childId)
        );
        if (!hasLoadedChildren) {
          get().loadChildren(nodeId);
        }
      }

      get().updateStatistics();
    },

    // Collapse a node
    collapseNode: (nodeId: string) => {
      set((state) => {
        state.expandedNodes.delete(nodeId);

        // Optionally unload deep descendants to save memory
        // Uncomment the line below to enable aggressive memory management
        // get().unloadDeepNodes(nodeId, 1);
      });

      get().updateStatistics();
    },

    // Load children of a node (simulated async operation)
    loadChildren: async (nodeId: string) => {
      const node = get().getNode(nodeId);
      if (!node || node.childrenIds.length === 0) return;

      // Check if already loading
      if (get().isNodeLoading(nodeId)) return;

      // Mark as loading
      set((state) => {
        state.loadingNodes.add(nodeId);
      });

      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 100));

      // In a real app, this would fetch from an API
      // For now, we check if children are already in the full tree
      // If not, we would generate or fetch them

      // Mark as done loading
      set((state) => {
        state.loadingNodes.delete(nodeId);
      });

      get().updateStatistics();
    },

    // Expand all nodes up to a certain level
    expandToLevel: (level: number) => {
      set((state) => {
        const nodesToExpand = new Set<string>();

        state.nodes.forEach((node) => {
          if (node.level < level) {
            nodesToExpand.add(node.id);
          }
        });

        state.expandedNodes = nodesToExpand;
      });

      get().updateStatistics();
    },

    // Collapse all nodes
    collapseAll: () => {
      set((state) => {
        state.expandedNodes = new Set();
      });

      get().updateStatistics();
    },

    // Select a node
    selectNode: (nodeId: string | null) => {
      set((state) => {
        state.selectedNode = nodeId;
      });
    },

    // Check if node is expanded
    isNodeExpanded: (nodeId: string) => {
      return get().expandedNodes.has(nodeId);
    },

    // Check if node is loading
    isNodeLoading: (nodeId: string) => {
      return get().loadingNodes.has(nodeId);
    },

    // Get children of a node
    getNodeChildren: (nodeId: string) => {
      const node = get().getNode(nodeId);
      if (!node) return [];

      return node.childrenIds
        .map((childId) => get().getNode(childId))
        .filter((child): child is TreeNode => child !== undefined);
    },

    // Get a single node
    getNode: (nodeId: string) => {
      // Try to get from memory first
      let node = get().nodes.get(nodeId);

      // If not in memory, try cache
      if (!node) {
        const cache = getGlobalCache();
        node = cache.get(nodeId);
        // Note: We don't add back to state here to avoid infinite loops
        // The cache acts as our extended memory
      }

      return node;
    },

    // Generate a new tree
    generateTree: (config: GeneratorConfig) => {
      // Clear existing tree
      get().clearTree();

      // Generate new tree
      const allNodes = generateMLMTree(config);

      // For lazy loading, only load initial levels
      const nodesToLoad = allNodes.filter(
        (node) => node.level < get().initialLevelsToShow
      );

      // Store all nodes in cache for later lazy loading
      const cache = getGlobalCache();
      cache.clear();
      cache.setMany(allNodes);

      // Only load initial levels into memory
      get().setNodes(nodesToLoad);

      // Store reference to all generated nodes for lazy loading
      // In real app, this would be on the server
      (window as any).__mlmTreeFullData = new Map(allNodes.map((n) => [n.id, n]));
    },

    // Clear the tree
    clearTree: () => {
      set((state) => {
        state.nodes = new Map();
        state.rootIds = [];
        state.expandedNodes = new Set();
        state.loadingNodes = new Set();
        state.selectedNode = null;
      });

      // Clear cache
      const cache = getGlobalCache();
      cache.clear();

      // Clear full data reference
      delete (window as any).__mlmTreeFullData;

      get().updateStatistics();
    },

    // Unload deep descendants of a collapsed node
    unloadDeepNodes: (nodeId: string, keepLevels: number) => {
      const node = get().getNode(nodeId);
      if (!node) return;

      const nodesToUnload: string[] = [];
      const queue: Array<{ id: string; depth: number }> = [{ id: nodeId, depth: 0 }];

      while (queue.length > 0) {
        const { id, depth } = queue.shift()!;
        const currentNode = get().getNode(id);

        if (!currentNode) continue;

        // If beyond keep depth, mark for unloading
        if (depth > keepLevels) {
          nodesToUnload.push(id);
        }

        // Add children to queue
        currentNode.childrenIds.forEach((childId) => {
          queue.push({ id: childId, depth: depth + 1 });
        });
      }

      // Remove nodes from memory (but keep in cache)
      set((state) => {
        nodesToUnload.forEach((id) => {
          state.nodes.delete(id);
        });
      });

      get().updateStatistics();
    },

    // Update statistics
    updateStatistics: () => {
      const state = get();
      const nodesArray = Array.from(state.nodes.values());

      if (nodesArray.length === 0) {
        set((s) => {
          s.statistics = {
            totalNodes: 0,
            maxDepth: 0,
            maxWidth: 0,
            loadedNodes: 0,
            expandedNodes: 0,
            estimatedMemory: '0 KB',
          };
        });
        return;
      }

      const stats = calculateTreeStatistics(nodesArray);
      const loadedNodes = state.nodes.size;
      const expandedNodes = state.expandedNodes.size;

      // Estimate memory (rough calculation)
      const bytesPerNode = 200;
      const totalBytes = loadedNodes * bytesPerNode;
      let estimatedMemory: string;

      if (totalBytes < 1024) {
        estimatedMemory = `${totalBytes} B`;
      } else if (totalBytes < 1024 * 1024) {
        estimatedMemory = `${(totalBytes / 1024).toFixed(1)} KB`;
      } else {
        estimatedMemory = `${(totalBytes / (1024 * 1024)).toFixed(1)} MB`;
      }

      set((s) => {
        s.statistics = {
          totalNodes: stats.totalNodes,
          maxDepth: stats.maxDepth,
          maxWidth: stats.maxWidth,
          loadedNodes,
          expandedNodes,
          estimatedMemory,
        };
      });
    },
  }))
);

// Helper function to lazy load children from full data
export async function lazyLoadChildren(nodeId: string): Promise<TreeNode[]> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 50));

  // Get full data from window reference (in real app, this would be an API call)
  const fullData = (window as any).__mlmTreeFullData as Map<string, TreeNode> | undefined;

  if (!fullData) return [];

  const parentNode = fullData.get(nodeId);
  if (!parentNode) return [];

  // Get all children
  const children = parentNode.childrenIds
    .map((childId) => fullData.get(childId))
    .filter((child): child is TreeNode => child !== undefined);

  return children;
}
