import { useDispatch, useSelector } from 'react-redux';
import { useCallback, useMemo } from 'preact/hooks';
import { actions, lazyLoadChildren as _lazyLoadChildren } from '../store/tree.js';
import { getGlobalCache } from '../services/treeCache.js';

export function useTreeStore(selector) {
  const dispatch = useDispatch();
  const state = useSelector((s) => s.tree);

  // Stable action creators
  const setActiveParent = useCallback((parentId) => dispatch(actions.setActiveParent(parentId)), [dispatch]);
  const setNodes = useCallback((nodes) => dispatch(actions.setNodes(nodes)), [dispatch]);
  const addNodes = useCallback((nodes) => dispatch(actions.addNodes(nodes)), [dispatch]);
  const expandNode = useCallback((nodeId) => dispatch(actions.expandNode(nodeId)), [dispatch]);
  const collapseNode = useCallback((nodeId) => dispatch(actions.collapseNode(nodeId)), [dispatch]);
  const loadChildren = useCallback((nodeId) => dispatch(actions.loadChildren(nodeId)), [dispatch]);
  const expandToLevel = useCallback((level) => dispatch(actions.expandToLevel(level)), [dispatch]);
  const collapseAll = useCallback(() => dispatch(actions.collapseAll()), [dispatch]);
  const selectNode = useCallback((nodeId) => dispatch(actions.selectNode(nodeId)), [dispatch]);
  const initDummy = useCallback(() => dispatch(actions.initDummy()), [dispatch]);
  const clearTree = useCallback(() => dispatch(actions.clearTree()), [dispatch]);
  const updateStatistics = useCallback(() => dispatch(actions.updateStatistics()), [dispatch]);

  // Helpers that depend on state
  const isNodeExpanded = useCallback((nodeId) => state.expandedNodes.has(nodeId), [state.expandedNodes]);
  const isNodeLoading = useCallback((nodeId) => state.loadingNodes.has(nodeId), [state.loadingNodes]);
  const getNode = useCallback((nodeId) => {
    let node = state.nodes.get(nodeId);
    if (!node) {
      const cache = getGlobalCache();
      node = cache.get(nodeId);
    }
    return node;
  }, [state.nodes]);
  const getNodeChildren = useCallback((nodeId) => {
    const node = getNode(nodeId);
    if (!node) return [];
    return node.childrenIds
      .map((childId) => getNode(childId))
      .filter((child) => child !== undefined);
  }, [getNode]);
  const toggleNode = useCallback((nodeId) => {
    if (isNodeExpanded(nodeId)) collapseNode(nodeId);
    else expandNode(nodeId);
  }, [isNodeExpanded, collapseNode, expandNode]);

  // Compose API with stable references
  const api = useMemo(() => ({
    // State
    nodes: state.nodes,
    rootIds: state.rootIds,
    parentNodes: state.parentNodes,
    activeParentId: state.activeParentId,
    expandedNodes: state.expandedNodes,
    loadingNodes: state.loadingNodes,
    selectedNode: state.selectedNode,
    initialLevelsToShow: state.initialLevelsToShow,
    maxNodesInMemory: state.maxNodesInMemory,
    statistics: state.statistics,
    // Actions
    setActiveParent,
    setNodes,
    addNodes,
    toggleNode,
    expandNode,
    collapseNode,
    loadChildren,
    expandToLevel,
    collapseAll,
    selectNode,
    initDummy,
    clearTree,
    updateStatistics,
    // Helpers
    isNodeExpanded,
    isNodeLoading,
    getNodeChildren,
    getNode,
  }), [
    state.nodes,
    state.rootIds,
    state.parentNodes,
    state.activeParentId,
    state.expandedNodes,
    state.loadingNodes,
    state.selectedNode,
    state.initialLevelsToShow,
    state.maxNodesInMemory,
    state.statistics,
    setActiveParent,
    setNodes,
    addNodes,
    toggleNode,
    expandNode,
    collapseNode,
    loadChildren,
    expandToLevel,
    collapseAll,
    selectNode,
    initDummy,
    clearTree,
    updateStatistics,
    isNodeExpanded,
    isNodeLoading,
    getNodeChildren,
    getNode,
  ]);

  return selector ? selector(api) : api;
}

export const lazyLoadChildren = _lazyLoadChildren;
