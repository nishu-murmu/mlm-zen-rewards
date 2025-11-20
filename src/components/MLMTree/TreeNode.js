import { h } from "preact";
import { memo, useCallback } from "react";
import { useInView } from "react-intersection-observer";
import { useTreeStore } from "../../stores/treeStore.js";
import NodeCard from "./NodeCard.js";
import "./TreeNode.css";

/**
 * TreeNode - Individual node component with lazy loading
 * Memoized to prevent unnecessary re-renders
 */
const TreeNode = memo(
  ({ nodeId, level, onExpand, onCollapse }) => {
    const node = useTreeStore((state) => state.getNode(nodeId));
    const isExpanded = useTreeStore((state) => state.isNodeExpanded(nodeId));
    const isLoading = useTreeStore((state) => state.isNodeLoading(nodeId));
    const addNodes = useTreeStore((state) => state.addNodes);

    // Get child IDs from the node itself (stable reference)
    const childIds = node?.childrenIds || [];

    // Intersection observer for lazy loading
    const { ref, inView } = useInView({
      threshold: 0.1,
      triggerOnce: false,
    });

    // Check if children are loaded in the store
    const childrenLoaded = useTreeStore((state) => {
      if (!node || childIds.length === 0) return true;
      // Check if at least one child is loaded
      return childIds.some((childId) => state.nodes.has(childId));
    });

    // Lazy load children when node comes into view and is expanded
    // useEffect(() => {
    //   if (inView && isExpanded && !childrenLoaded && childIds.length > 0) {
    //     // Load children
    //     lazyLoadChildren(nodeId).then((loadedChildren) => {
    //       if (loadedChildren.length > 0) {
    //         addNodes(loadedChildren);
    //       }
    //     });
    //   }
    // }, [inView, isExpanded, childrenLoaded, childIds.length, nodeId, addNodes]);

    // Handle toggle
    const handleToggle = useCallback(() => {
      if (isExpanded) {
        onCollapse(nodeId);
      } else {
        onExpand(nodeId);
      }
    }, [isExpanded, nodeId, onExpand, onCollapse]);

    if (!node) {
      return null;
    }

    const hasChildren = node.childrenIds.length > 0;
    const nodeMetrics = node?.metadata?.metrics || {};
    const affiliateCount =
      node?.metadata?.directReferrals ??
      node?.metadata?.directRefereesCount ??
      node?.metadata?.direct_referees_count ??
      node?.metadata?.direct_referees ??
      childIds.length;

    return (
      <div
        className="tree-node"
        ref={ref}
        data-node-id={nodeId}
        data-level={level}
      >
        {/* Node Card */}
        <NodeCard
          name={node?.name ?? "Unknown"}
          level={node?.level ?? level ?? 0}
          metrics={nodeMetrics}
          affiliateCount={affiliateCount}
          isExpanded={isExpanded}
          isLoading={isLoading}
          hasChildren={hasChildren}
          onToggle={handleToggle}
        />

        {/* Children Container */}
        {isExpanded && hasChildren && (
          <div className="tree-node-children">
            {childrenLoaded ? (
              <div className="children-list">
                {childIds.map((childId) => (
                  <TreeNode
                    key={childId}
                    nodeId={childId}
                    level={level + 1}
                    onExpand={onExpand}
                    onCollapse={onCollapse}
                  />
                ))}
              </div>
            ) : (
              <div className="loading-placeholder">
                <span className="loading-spinner">Loading children...</span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison for memo optimization
    return (
      prevProps.nodeId === nextProps.nodeId &&
      prevProps.level === nextProps.level
    );
  }
);

TreeNode.displayName = "TreeNode";

export default TreeNode;
