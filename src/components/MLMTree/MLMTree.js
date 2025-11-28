import { h } from "preact";
import { useCallback } from "react";
import { useTreeStore } from "../../stores/treeStore.js";
import TreeNode from "./TreeNode.js";
import "./MLMTree.css";

const MLMTree = () => {
  const { rootIds, expandNode, collapseNode, activeParentId } = useTreeStore(
    (state) => ({
      rootIds: state && state.rootIds ? state.rootIds : [],
      expandNode: state && state.expandNode ? state.expandNode : () => {},
      collapseNode: state && state.collapseNode ? state.collapseNode : () => {},
      activeParentId:
        state && state.activeParentId ? state.activeParentId : null,
    })
  );

  const handleExpand = useCallback(
    (nodeId) => {
      if (expandNode) expandNode(nodeId);
    },
    [expandNode]
  );

  const handleCollapse = useCallback(
    (nodeId) => {
      if (collapseNode) collapseNode(nodeId);
    },
    [collapseNode]
  );

  if (!activeParentId || !Array.isArray(rootIds) || rootIds.length === 0) {
    return (
      <div className="mlm-tree-empty">
        <div className="empty-state">
          <h3>No Tree Data</h3>
          <p>Tree will appear here once data is loaded.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mlm-tree-container">
      <div className="mlm-tree-content">
        <div className="root-nodes">
          {Array.isArray(rootIds) &&
            rootIds.map((rootId) =>
              rootId == null ? null : (
                <TreeNode
                  key={rootId}
                  nodeId={rootId}
                  level={0}
                  onExpand={handleExpand}
                  onCollapse={handleCollapse}
                />
              )
            )}
        </div>
      </div>
    </div>
  );
};

export default MLMTree;

