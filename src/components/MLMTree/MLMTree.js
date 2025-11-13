import { h } from "preact";
import { useCallback, useEffect, useState, useRef } from "react";
import html2canvas from "html2canvas";
import { useTreeStore } from "../../stores/treeStore.js";
import TreeNode from "./TreeNode.js";
import "./MLMTree.css";

const MLMTree = ({ parentId, onNodeClick }) => {
  const [zoom, setZoom] = useState(1);
  const treeContentRef = useRef(null);

  const {
    rootIds,
    expandNode,
    collapseNode,
    statistics,
    setActiveParent,
    activeParentId,
  } = useTreeStore((state) => ({
    rootIds: state && state.rootIds ? state.rootIds : [],
    expandNode: state && state.expandNode ? state.expandNode : () => {},
    collapseNode: state && state.collapseNode ? state.collapseNode : () => {},
    statistics: state && state.statistics ? state.statistics : {},
    setActiveParent:
      state && state.setActiveParent ? state.setActiveParent : () => {},
    activeParentId: state && state.activeParentId ? state.activeParentId : null,
  }));

  // Set the active parent when the component mounts or parentId changes
  useEffect(() => {
    if (parentId && parentId !== activeParentId && setActiveParent) {
      setActiveParent(parentId);
    }
  }, [parentId, setActiveParent, activeParentId]);

  const getNode = useTreeStore((s) =>
    s && s.getNode ? s.getNode : () => undefined
  );

  const handleExpand = useCallback(
    (nodeId) => {
      if (expandNode) expandNode(nodeId);
      if (onNodeClick && getNode) {
        const node = getNode(nodeId);
        if (node) onNodeClick(node);
      }
    },
    [expandNode, onNodeClick, getNode]
  );

  const handleCollapse = useCallback(
    (nodeId) => {
      if (collapseNode) collapseNode(nodeId);
    },
    [collapseNode]
  );

  const handleZoomIn = useCallback(
    () => setZoom((z) => Math.min(z + 0.1, 3)),
    []
  );
  const handleZoomOut = useCallback(
    () => setZoom((z) => Math.max(z - 0.1, 0.3)),
    []
  );
  const handleZoomReset = useCallback(() => setZoom(1), []);

  const handleDownloadImage = useCallback(async () => {
    if (!treeContentRef || !treeContentRef.current) return;
    const originalZoom = zoom;
    setZoom(1);
    await new Promise((res) => setTimeout(res, 100));
    try {
      const canvas = await html2canvas(treeContentRef.current, {
        backgroundColor: "#f9fafb",
        scale: 2,
        logging: false,
      });
      if (!canvas) throw new Error("Canvas could not be created");
      const link = document.createElement("a");
      link.download = `mlm-tree-${new Date().getTime()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (error) {
      if (typeof console !== "undefined" && console.error) {
        console.error("Failed to download image:", error);
      }
      if (typeof alert !== "undefined") {
        alert("Failed to download image.");
      }
    } finally {
      setZoom(originalZoom);
    }
  }, [zoom, treeContentRef]);

  // Null safe statistics
  const safeStatistics = statistics || {};
  const totalNodes = safeStatistics.totalNodes || 0;
  const loadedNodes = safeStatistics.loadedNodes || 0;
  const expandedNodes = safeStatistics.expandedNodes || 0;
  const estimatedMemory = safeStatistics.estimatedMemory || 0;

  if (!activeParentId || !Array.isArray(rootIds) || rootIds.length === 0) {
    return (
      <div className="mlm-tree-empty">
        <div className="empty-state">
          <h3>No Tree Data</h3>
          <p>Select a parent node to view its tree.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mlm-tree-container">
      <div className="mlm-tree-toolbar">
        <div className="mlm-tree-stats">
          {/* Statistics Display */}
          <div className="stat-item">
            <span className="stat-label">Total Nodes:</span>
            <span className="stat-value">
              {typeof totalNodes === "number" && totalNodes.toLocaleString
                ? totalNodes.toLocaleString()
                : "0"}
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Loaded:</span>
            <span className="stat-value">
              {typeof loadedNodes === "number" && loadedNodes.toLocaleString
                ? loadedNodes.toLocaleString()
                : "0"}
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Expanded:</span>
            <span className="stat-value">{expandedNodes}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Memory:</span>
            <span className="stat-value">{estimatedMemory}</span>
          </div>
        </div>
        <div className="mlm-tree-controls">
          {/* Zoom and Download Controls */}
          <div className="zoom-controls">
            <button onClick={handleZoomOut} disabled={zoom <= 0.3}>
              🔍−
            </button>
            <span>{Math.round(zoom * 100)}%</span>
            <button onClick={handleZoomIn} disabled={zoom >= 3}>
              🔍+
            </button>
            <button onClick={handleZoomReset}>↺</button>
          </div>
          <button onClick={handleDownloadImage}>📥 Download</button>
        </div>
      </div>
      <div className="mlm-tree-content" ref={treeContentRef}>
        <div
          className="root-nodes"
          style={{
            transform: `scale(${typeof zoom === "number" ? zoom : 1})`,
            transformOrigin: "top left",
          }}
        >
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
