import { calculateTreeStatistics } from '../utils/treeStats.js';
import { getGlobalCache } from '../services/treeCache.js';
import { dummyNodes } from '../data/dummyTree.js';

// Action types
export const types = {
  SET_ACTIVE_PARENT: 'tree/SET_ACTIVE_PARENT',
  SET_NODES: 'tree/SET_NODES',
  ADD_NODES: 'tree/ADD_NODES',
  EXPAND_NODE: 'tree/EXPAND_NODE',
  COLLAPSE_NODE: 'tree/COLLAPSE_NODE',
  EXPAND_TO_LEVEL: 'tree/EXPAND_TO_LEVEL',
  COLLAPSE_ALL: 'tree/COLLAPSE_ALL',
  SELECT_NODE: 'tree/SELECT_NODE',
  CLEAR_TREE: 'tree/CLEAR_TREE',
  UPDATE_STATISTICS: 'tree/UPDATE_STATISTICS',
  SET_PARENT_NODES: 'tree/SET_PARENT_NODES',
  INIT_DUMMY: 'tree/INIT_DUMMY',
  LOAD_CHILDREN_REQUEST: 'tree/LOAD_CHILDREN_REQUEST',
  LOAD_CHILDREN_START: 'tree/LOAD_CHILDREN_START',
  LOAD_CHILDREN_FINISH: 'tree/LOAD_CHILDREN_FINISH',
  SET_TREE_STATE: 'tree/SET_TREE_STATE',
};

// Actions
export const actions = {
  setActiveParent: (parentId) => ({ type: types.SET_ACTIVE_PARENT, payload: parentId }),
  setNodes: (nodes) => ({ type: types.SET_NODES, payload: nodes }),
  addNodes: (nodes) => ({ type: types.ADD_NODES, payload: nodes }),
  expandNode: (nodeId) => ({ type: types.EXPAND_NODE, payload: nodeId }),
  collapseNode: (nodeId) => ({ type: types.COLLAPSE_NODE, payload: nodeId }),
  expandToLevel: (level) => ({ type: types.EXPAND_TO_LEVEL, payload: level }),
  collapseAll: () => ({ type: types.COLLAPSE_ALL }),
  selectNode: (nodeId) => ({ type: types.SELECT_NODE, payload: nodeId }),
  clearTree: () => ({ type: types.CLEAR_TREE }),
  updateStatistics: () => ({ type: types.UPDATE_STATISTICS }),
  setParentNodes: (nodes) => ({ type: types.SET_PARENT_NODES, payload: nodes }),
  initDummy: () => ({ type: types.INIT_DUMMY }),
  loadChildren: (nodeId) => ({ type: types.LOAD_CHILDREN_REQUEST, payload: nodeId }),
};

// Initial state
const initialState = {
  nodes: new Map(),
  rootIds: [],
  parentNodes: [],
  activeParentId: null,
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
};

// Reducer helpers
function computeStatistics(state) {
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
  return {
    totalNodes: stats.totalNodes,
    maxDepth: stats.maxDepth,
    maxWidth: stats.maxWidth,
    loadedNodes,
    expandedNodes,
    estimatedMemory,
  };
}

export function treeReducer(state = initialState, action) {
  switch (action.type) {
    case types.SET_ACTIVE_PARENT: {
      const parentId = action.payload;
      const newState = {
        ...state,
        nodes: new Map(),
        rootIds: [],
        expandedNodes: new Set(),
        loadingNodes: new Set(),
        activeParentId: parentId,
      };
      return { ...newState, statistics: computeStatistics(newState) };
    }
    case types.SET_NODES: {
      const nodes = action.payload;
      const nodesMap = new Map(nodes.map((n) => [n.id, n]));
      const rootIds = nodes.filter((n) => n.parentId === null).map((n) => n.id);
      const cache = getGlobalCache();
      cache.setMany(nodes);
      const initialExpanded = new Set();
      nodes.forEach((node) => {
        if (node.level < state.initialLevelsToShow) initialExpanded.add(node.id);
      });
      const newState = { ...state, nodes: nodesMap, rootIds, expandedNodes: initialExpanded };
      return { ...newState, statistics: computeStatistics(newState) };
    }
    case types.ADD_NODES: {
      const nodes = action.payload;
      const nodesMap = new Map(state.nodes);
      nodes.forEach((n) => nodesMap.set(n.id, n));
      const rootIds = [...state.rootIds];
      nodes.filter((n) => n.parentId === null).forEach((root) => {
        if (!rootIds.includes(root.id)) rootIds.push(root.id);
      });
      const cache = getGlobalCache();
      cache.setMany(nodes);
      const newState = { ...state, nodes: nodesMap, rootIds };
      return { ...newState, statistics: computeStatistics(newState) };
    }
    case types.EXPAND_NODE: {
      const expandedNodes = new Set(state.expandedNodes);
      expandedNodes.add(action.payload);
      const newState = { ...state, expandedNodes };
      return { ...newState, statistics: computeStatistics(newState) };
    }
    case types.COLLAPSE_NODE: {
      const expandedNodes = new Set(state.expandedNodes);
      expandedNodes.delete(action.payload);
      const newState = { ...state, expandedNodes };
      return { ...newState, statistics: computeStatistics(newState) };
    }
    case types.EXPAND_TO_LEVEL: {
      const level = action.payload;
      const nodesToExpand = new Set();
      state.nodes.forEach((node) => {
        if (node.level < level) nodesToExpand.add(node.id);
      });
      const newState = { ...state, expandedNodes: nodesToExpand };
      return { ...newState, statistics: computeStatistics(newState) };
    }
    case types.COLLAPSE_ALL: {
      const newState = { ...state, expandedNodes: new Set() };
      return { ...newState, statistics: computeStatistics(newState) };
    }
    case types.SELECT_NODE: {
      return { ...state, selectedNode: action.payload };
    }
    case types.CLEAR_TREE: {
      const cache = getGlobalCache();
      cache.clear();
      const newState = {
        ...state,
        nodes: new Map(),
        rootIds: [],
        parentNodes: [],
        activeParentId: null,
        expandedNodes: new Set(),
        loadingNodes: new Set(),
        selectedNode: null,
      };
      return { ...newState, statistics: computeStatistics(newState) };
    }
    case types.SET_PARENT_NODES: {
      return { ...state, parentNodes: action.payload };
    }
    case types.SET_TREE_STATE: {
      const { nodes, rootIds, expandedNodes } = action.payload;
      const nodesMap = new Map(nodes.map((n) => [n.id, n]));
      const newState = { ...state, nodes: nodesMap, rootIds, expandedNodes: new Set(expandedNodes) };
      return { ...newState, statistics: computeStatistics(newState) };
    }
    case types.LOAD_CHILDREN_START: {
      const loadingNodes = new Set(state.loadingNodes);
      loadingNodes.add(action.payload);
      return { ...state, loadingNodes };
    }
    case types.LOAD_CHILDREN_FINISH: {
      const loadingNodes = new Set(state.loadingNodes);
      loadingNodes.delete(action.payload);
      return { ...state, loadingNodes };
    }
    case types.UPDATE_STATISTICS: {
      return { ...state, statistics: computeStatistics(state) };
    }
    default:
      return state;
  }
}

// Sagas
import { put, takeEvery, select, call, all } from 'redux-saga/effects';

export function* initDummySaga() {
  const cache = getGlobalCache();
  cache.clear();
  cache.setMany(dummyNodes);
  const parentNodes = dummyNodes.filter((n) => n.parentId === null);
  yield put(actions.setParentNodes(parentNodes));
  yield put(actions.setActiveParent(null));
  yield put(actions.updateStatistics());
}

export function* expandNodeSaga(action) {
  const nodeId = action.payload;
  const state = yield select((s) => s.tree);
  const node = state.nodes.get(nodeId);
  if (node && node.childrenIds.length > 0) {
    const hasLoadedChildren = node.childrenIds.some((childId) => state.nodes.has(childId));
    if (!hasLoadedChildren) {
      yield put(actions.loadChildren(nodeId));
    }
  }
}

export function* loadChildrenSaga(action) {
  const nodeId = action.payload;
  const state = yield select((s) => s.tree);
  if (state.loadingNodes.has(nodeId)) return;
  yield put({ type: types.LOAD_CHILDREN_START, payload: nodeId });
  const children = yield call(lazyLoadChildren, nodeId);
  if (children && children.length > 0) {
    yield put(actions.addNodes(children));
  }
  yield put({ type: types.LOAD_CHILDREN_FINISH, payload: nodeId });
}

export function* setActiveParentSaga(action) {
  const parentId = action.payload;
  const cache = getGlobalCache();
  const initialLevelsToShow = yield select((s) => s.tree.initialLevelsToShow);

  if (!parentId) {
    // Clear current tree state
    yield put({ type: types.SET_TREE_STATE, payload: { nodes: [], rootIds: [], expandedNodes: [] } });
    yield put(actions.updateStatistics());
    return;
  }

  const parentNode = cache.get(parentId);
  if (!parentNode) {
    yield put({ type: types.SET_TREE_STATE, payload: { nodes: [], rootIds: [], expandedNodes: [] } });
    yield put(actions.updateStatistics());
    return;
  }

  const nodesToLoad = [parentNode];
  const initialExpanded = new Set([parentNode.id]);

  const getInitialChildren = (pId, level) => {
    if (level >= initialLevelsToShow) return;
    const parent = cache.get(pId);
    if (parent && parent.childrenIds) {
      parent.childrenIds.forEach((childId) => {
        const childNode = cache.get(childId);
        if (childNode) {
          nodesToLoad.push(childNode);
          if (childNode.level < initialLevelsToShow) initialExpanded.add(childNode.id);
          getInitialChildren(childId, childNode.level + 1);
        }
      });
    }
  };

  getInitialChildren(parentNode.id, parentNode.level);

  yield put({
    type: types.SET_TREE_STATE,
    payload: { nodes: nodesToLoad, rootIds: [parentNode.id], expandedNodes: Array.from(initialExpanded) },
  });
  yield put(actions.updateStatistics());
}

export function* rootTreeSaga() {
  yield all([
    takeEvery(types.INIT_DUMMY, initDummySaga),
    takeEvery(types.SET_ACTIVE_PARENT, setActiveParentSaga),
    takeEvery(types.EXPAND_NODE, expandNodeSaga),
    takeEvery(types.LOAD_CHILDREN_REQUEST, loadChildrenSaga),
  ]);
}

// Helper function to get all descendants of a node from cache
function getAllDescendants(nodeId, cache) {
  const descendants = [];
  const queue = [nodeId];
  const visited = new Set([nodeId]);
  while (queue.length > 0) {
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

// Helper function to lazy load children from cache (exported for components using it)
export async function lazyLoadChildren(nodeId) {
  await new Promise((resolve) => setTimeout(resolve, 50));
  const cache = getGlobalCache();
  const parentNode = cache.get(nodeId);
  if (!parentNode) return [];
  return parentNode.childrenIds
    .map((childId) => cache.get(childId))
    .filter((child) => child !== undefined);
}
