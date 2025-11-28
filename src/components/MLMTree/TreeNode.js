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

    const expectedChildCount =
      childIds.length ||
      node?.metadata?.directReferrals ||
      node?.metadata?.totalDownline ||
      node?.metadata?.total_downline_count ||
      0;

    // Intersection observer for lazy loading
    const { ref, inView } = useInView({
      threshold: 0.1,
      triggerOnce: false,
    });

    // Check if children are loaded in the store
    const childrenLoaded = useTreeStore((state) => {
      if (!node) return true;
      if (!Array.isArray(childIds) || childIds.length === 0) {
        return expectedChildCount === 0;
      }
      return childIds.every((childId) => state.nodes.has(childId));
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

    const hasChildren = expectedChildCount > 0;
    const nodeMetrics = node?.metadata?.metrics || {};
    const affiliateCount =
      node?.metadata?.directReferrals ??
      node?.metadata?.directRefereesCount ??
      node?.metadata?.total_downline_count ??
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
            ) : null}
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
