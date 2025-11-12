import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { enableMapSet } from 'immer';
import { generateMLMTree, calculateTreeStatistics } from '../utils/treeDataGenerator.js';
import { getGlobalCache } from '../services/treeCache.js';

// Enable Immer MapSet plugin for Map and Set support
enableMapSet();

export const useTreeStore = create(
  immer((set, get) => ({
    // Initial State
    nodes: new Map(),
    rootIds: [],
    parentNodes: [], // New state to hold the list of parent nodes
    activeParentId: null, // New state for the active parent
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

    // Action to set the active parent and load its tree
    setActiveParent: (parentId) => {
      // Clear previous tree state
      set((state) => {
        state.nodes = new Map();
        state.rootIds = [];
        state.expandedNodes = new Set();
        state.loadingNodes = new Set();
        state.activeParentId = parentId;
      });

      if (!parentId) {
        get().updateStatistics();
        return;
      }

      // Load the new parent node and its initial children from cache
      const cache = getGlobalCache();
      const parentNode = cache.get(parentId);

      if (parentNode) {
        const nodesToLoad = [parentNode];
        const initialExpanded = new Set([parentNode.id]);

        // Function to recursively get initial children to load
        const getInitialChildren = (pId, level) => {
          if (level >= get().initialLevelsToShow) return;
          const parent = cache.get(pId);
          if (parent && parent.childrenIds) {
            parent.childrenIds.forEach(childId => {
              const childNode = cache.get(childId);
              if (childNode) {
                nodesToLoad.push(childNode);
                if (childNode.level < get().initialLevelsToShow) {
                    initialExpanded.add(childNode.id);
                }
                getInitialChildren(childId, childNode.level + 1);
              }
            });
          }
        };

        getInitialChildren(parentNode.id, parentNode.level);

        set(state => {
            state.nodes = new Map(nodesToLoad.map(n => [n.id, n]));
            state.rootIds = [parentNode.id];
            state.expandedNodes = initialExpanded;
        });
      }

      get().updateStatistics();
    },

    // Set nodes (replace all)
    setNodes: (nodes) => {
      set((state) => {
        state.nodes = new Map(nodes.map((n) => [n.id, n]));
        state.rootIds = nodes.filter((n) => n.parentId === null).map((n) => n.id);

        const cache = getGlobalCache();
        cache.setMany(nodes);

        const initialExpanded = new Set();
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
    addNodes: (nodes) => {
      set((state) => {
        nodes.forEach((node) => {
          state.nodes.set(node.id, node);
        });

        const newRoots = nodes.filter((n) => n.parentId === null);
        newRoots.forEach((root) => {
          if (!state.rootIds.includes(root.id)) {
            state.rootIds.push(root.id);
          }
        });

        const cache = getGlobalCache();
        cache.setMany(nodes);
      });

      get().updateStatistics();
    },

    // Toggle node expansion
    toggleNode: (nodeId) => {
      const isExpanded = get().isNodeExpanded(nodeId);
      if (isExpanded) {
        get().collapseNode(nodeId);
      } else {
        get().expandNode(nodeId);
      }
    },

    // Expand a node
    expandNode: (nodeId) => {
      set((state) => {
        state.expandedNodes.add(nodeId);
      });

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
    collapseNode: (nodeId) => {
      set((state) => {
        state.expandedNodes.delete(nodeId);
      });

      get().updateStatistics();
    },

    // Load children of a node
    loadChildren: async (nodeId) => {
        const node = get().getNode(nodeId);
        if (!node || node.childrenIds.length === 0) return;
        if (get().isNodeLoading(nodeId)) return;

        set(state => { state.loadingNodes.add(nodeId); });

        // Fetch children from cache
        const children = await lazyLoadChildren(nodeId);

        if (children.length > 0) {
            get().addNodes(children);
        }

        set(state => { state.loadingNodes.delete(nodeId); });
    },

    // Expand all nodes up to a certain level
    expandToLevel: (level) => {
      set((state) => {
        const nodesToExpand = new Set();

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
    selectNode: (nodeId) => {
      set((state) => {
        state.selectedNode = nodeId;
      });
    },

    isNodeExpanded: (nodeId) => get().expandedNodes.has(nodeId),

    isNodeLoading: (nodeId) => get().loadingNodes.has(nodeId),

    getNodeChildren: (nodeId) => {
      const node = get().getNode(nodeId);
      if (!node) return [];
      return node.childrenIds
        .map((childId) => get().getNode(childId))
        .filter((child) => child !== undefined);
    },

    getNode: (nodeId) => {
      let node = get().nodes.get(nodeId);
      if (!node) {
        const cache = getGlobalCache();
        node = cache.get(nodeId);
      }
      return node;
    },

    // Modified generateTree to populate parentNodes
    generateTree: (config) => {
      get().clearTree();
      const allNodes = generateMLMTree(config);

      const cache = getGlobalCache();
      cache.clear();
      cache.setMany(allNodes);

      const parentNodes = allNodes.filter(node => node.parentId === null);

      set(state => {
          state.parentNodes = parentNodes;
      });

      // Do not load any tree by default
      get().setActiveParent(null);
    },

    // Clear the tree
    clearTree: () => {
      set((state) => {
        state.nodes = new Map();
        state.rootIds = [];
        state.parentNodes = [];
        state.activeParentId = null;
        state.expandedNodes = new Set();
        state.loadingNodes = new Set();
        state.selectedNode = null;
      });

      const cache = getGlobalCache();
      cache.clear();

      get().updateStatistics();
    },

    // Update statistics
    updateStatistics: () => {
      const state = get();
      const nodesArray = Array.from(state.nodes.values());

      if (nodesArray.length === 0) {
        set((s) => {
          s.statistics = {
            totalNodes: 0, maxDepth: 0, maxWidth: 0, loadedNodes: 0,
            expandedNodes: 0, estimatedMemory: '0 KB',
          };
        });
        return;
      }

      const cache = getGlobalCache();
      const parentNode = cache.get(state.activeParentId);
      const allNodesInTree = parentNode ? [parentNode, ...getAllDescendants(parentNode.id, cache)] : [];

      const stats = calculateTreeStatistics(allNodesInTree);
      const loadedNodes = state.nodes.size;
      const expandedNodes = state.expandedNodes.size;
      const bytesPerNode = 200;
      const totalBytes = loadedNodes * bytesPerNode;
      let estimatedMemory;

      if (totalBytes < 1024) estimatedMemory = `${totalBytes} B`;
      else if (totalBytes < 1024 * 1024) estimatedMemory = `${(totalBytes / 1024).toFixed(1)} KB`;
      else estimatedMemory = `${(totalBytes / (1024 * 1024)).toFixed(1)} MB`;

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

// Helper function to get all descendants of a node from cache
function getAllDescendants(nodeId, cache) {
    const descendants = [];
    const queue = [nodeId];
    const visited = new Set([nodeId]);

    while(queue.length > 0) {
        const currentId = queue.shift();
        const currentNode = cache.get(currentId);
        if (currentNode && currentNode.childrenIds) {
            for (const childId of currentNode.childrenIds) {
                if (!visited.has(childId)) {
                    const childNode = cache.get(childId);
                    if (childNode) {
                        descendants.push(childNode);
                        queue.push(childId);
                        visited.add(childId);
                    }
                }
            }
        }
    }
    return descendants;
}

// Helper function to lazy load children from cache
export async function lazyLoadChildren(nodeId) {
  await new Promise((resolve) => setTimeout(resolve, 50));
  const cache = getGlobalCache();
  const parentNode = cache.get(nodeId);
  if (!parentNode) return [];

  return parentNode.childrenIds
    .map((childId) => cache.get(childId))
    .filter((child) => child !== undefined);
}
