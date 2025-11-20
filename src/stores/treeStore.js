import { useDispatch, useSelector } from "react-redux";
import { useCallback, useMemo } from "preact/hooks";
import {
  actions,
  lazyLoadChildren as _lazyLoadChildren,
} from "../store/tree.js";
import { getGlobalCache } from "../services/treeCache.js";

export function useTreeStore(selector) {
  const dispatch = typeof useDispatch === "function" ? useDispatch() : null;
  const rawState =
    typeof useSelector === "function"
      ? useSelector((s) => (s && s.tree ? s.tree : {}))
      : {};
  // Always provide fallbacks for state fields
  const state = {
    nodes: (rawState && rawState.nodes) || new Map(),
    rootIds: (rawState && rawState.rootIds) || [],
    parentNodes: (rawState && rawState.parentNodes) || [],
    activeParentId:
      rawState && "activeParentId" in rawState ? rawState.activeParentId : null,
    expandedNodes: (rawState && rawState.expandedNodes) || new Set(),
    loadingNodes: (rawState && rawState.loadingNodes) || new Set(),
    selectedNode:
      rawState && "selectedNode" in rawState ? rawState.selectedNode : null,
    initialLevelsToShow:
      rawState && "initialLevelsToShow" in rawState
        ? rawState.initialLevelsToShow
        : 3,
    maxNodesInMemory:
      rawState && "maxNodesInMemory" in rawState
        ? rawState.maxNodesInMemory
        : 10000,
    statistics: (rawState && rawState.statistics) || {},
  };

  // Stable action creators with null checks
  const setActiveParent = useCallback(
    (parentId) => {
      if (
        dispatch &&
        actions &&
        typeof actions.setActiveParent === "function"
      ) {
        dispatch(actions.setActiveParent(parentId));
      }
    },
    [dispatch]
  );
  const setNodes = useCallback(
    (nodes) => {
      if (dispatch && actions && typeof actions.setNodes === "function") {
        dispatch(actions.setNodes(nodes));
      }
    },
    [dispatch]
  );
  const addNodes = useCallback(
    (nodes) => {
      if (dispatch && actions && typeof actions.addNodes === "function") {
        dispatch(actions.addNodes(nodes));
      }
    },
    [dispatch]
  );
  const expandNode = useCallback(
    (nodeId) => {
      if (dispatch && actions && typeof actions.expandNode === "function") {
        dispatch(actions.expandNode(nodeId));
      }
    },
    [dispatch]
  );
  const collapseNode = useCallback(
    (nodeId) => {
      if (dispatch && actions && typeof actions.collapseNode === "function") {
        dispatch(actions.collapseNode(nodeId));
      }
    },
    [dispatch]
  );
  const loadChildren = useCallback(
    (nodeId) => {
      if (dispatch && actions && typeof actions.loadChildren === "function") {
        dispatch(actions.loadChildren(nodeId));
      }
    },
    [dispatch]
  );
  const expandToLevel = useCallback(
    (level) => {
      if (dispatch && actions && typeof actions.expandToLevel === "function") {
        dispatch(actions.expandToLevel(level));
      }
    },
    [dispatch]
  );
  const collapseAll = useCallback(() => {
    if (dispatch && actions && typeof actions.collapseAll === "function") {
      dispatch(actions.collapseAll());
    }
  }, [dispatch]);
  const selectNode = useCallback(
    (nodeId) => {
      if (dispatch && actions && typeof actions.selectNode === "function") {
        dispatch(actions.selectNode(nodeId));
      }
    },
    [dispatch]
  );
  const initDownline = useCallback(() => {
    if (dispatch && actions && typeof actions.initDownline === "function") {
      dispatch(actions.initDownline());
    }
  }, [dispatch]);
  const clearTree = useCallback(() => {
    if (dispatch && actions && typeof actions.clearTree === "function") {
      dispatch(actions.clearTree());
    }
  }, [dispatch]);
  const updateStatistics = useCallback(() => {
    if (dispatch && actions && typeof actions.updateStatistics === "function") {
      dispatch(actions.updateStatistics());
    }
  }, [dispatch]);

  // Helpers that depend on state, all null safe
  const isNodeExpanded = useCallback(
    (nodeId) =>
      !!(
        state &&
        state.expandedNodes &&
        typeof state.expandedNodes.has === "function" &&
        state.expandedNodes.has(nodeId)
      ),
    [state.expandedNodes]
  );
  const isNodeLoading = useCallback(
    (nodeId) =>
      !!(
        state &&
        state.loadingNodes &&
        typeof state.loadingNodes.has === "function" &&
        state.loadingNodes.has(nodeId)
      ),
    [state.loadingNodes]
  );

  const getNode = useCallback(
    (nodeId) => {
      if (!state || !state.nodes || typeof state.nodes.get !== "function")
        return undefined;
      let node = state.nodes.get(nodeId);
      if (!node && typeof getGlobalCache === "function") {
        const cache = getGlobalCache();
        if (cache && typeof cache.get === "function") {
          node = cache.get(nodeId);
        }
      }
      return node;
    },
    [state.nodes]
  );

  const getNodeChildren = useCallback(
    (nodeId) => {
      const node = getNode ? getNode(nodeId) : undefined;
      if (!node || !Array.isArray(node.childrenIds)) return [];
      return node.childrenIds
        .map((childId) => (getNode ? getNode(childId) : undefined))
        .filter((child) => child !== undefined && child !== null);
    },
    [getNode]
  );

  const toggleNode = useCallback(
    (nodeId) => {
      if (
        isNodeExpanded &&
        typeof isNodeExpanded === "function" &&
        isNodeExpanded(nodeId)
      ) {
        if (collapseNode && typeof collapseNode === "function")
          collapseNode(nodeId);
      } else {
        if (expandNode && typeof expandNode === "function") expandNode(nodeId);
      }
    },
    [isNodeExpanded, collapseNode, expandNode]
  );

  // Compose API with stable references & null checks
  const api = useMemo(
    () => ({
      // State
      nodes: state && state.nodes ? state.nodes : new Map(),
      rootIds: state && state.rootIds ? state.rootIds : [],
      parentNodes: state && state.parentNodes ? state.parentNodes : [],
      activeParentId:
        state && "activeParentId" in state ? state.activeParentId : null,
      expandedNodes:
        state && state.expandedNodes ? state.expandedNodes : new Set(),
      loadingNodes:
        state && state.loadingNodes ? state.loadingNodes : new Set(),
      selectedNode:
        state && "selectedNode" in state ? state.selectedNode : null,
      initialLevelsToShow:
        state && "initialLevelsToShow" in state ? state.initialLevelsToShow : 3,
      maxNodesInMemory:
        state && "maxNodesInMemory" in state ? state.maxNodesInMemory : 10000,
      statistics: state && state.statistics ? state.statistics : {},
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
      initDownline,
      clearTree,
      updateStatistics,
      // Helpers
      isNodeExpanded,
      isNodeLoading,
      getNodeChildren,
      getNode,
    }),
    [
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
      initDownline,
      clearTree,
      updateStatistics,
      isNodeExpanded,
      isNodeLoading,
      getNodeChildren,
      getNode,
    ]
  );

  return selector && typeof selector === "function" ? selector(api) : api;
}

export const lazyLoadChildren = _lazyLoadChildren;
