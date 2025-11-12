import React, { useCallback, useEffect, useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import type { MLMTreeProps } from '../../types/tree.types';
import { useTreeStore } from '../../stores/treeStore';
import TreeNode from './TreeNode';
import './MLMTree.css';

/**
 * MLMTree - Main container component for the tree visualization
 * Handles root nodes and provides the tree structure
 */
const MLMTree: React.FC<MLMTreeProps> = ({
  initialConfig,
  onNodeClick,
  renderCustomNode,
}) => {
  const [zoom, setZoom] = useState(1);
  const treeContentRef = useRef<HTMLDivElement>(null);

  const rootIds = useTreeStore((state) => state.rootIds);
  const expandNode = useTreeStore((state) => state.expandNode);
  const collapseNode = useTreeStore((state) => state.collapseNode);
  const generateTree = useTreeStore((state) => state.generateTree);
  const statistics = useTreeStore((state) => state.statistics);

  // Generate initial tree if config is provided
  useEffect(() => {
    if (initialConfig && rootIds.length === 0) {
      const config = {
        rootNodes: initialConfig.rootNodes ?? 1,
        averageChildren: initialConfig.averageChildren ?? 5,
        maxDepth: initialConfig.maxDepth ?? 8,
        childVariance: initialConfig.childVariance ?? 0.3,
        generateMetadata: initialConfig.generateMetadata ?? true,
      };
      generateTree(config);
    }
  }, [initialConfig, rootIds.length, generateTree]);

  // Handle node expansion
  const handleExpand = useCallback(
    (nodeId: string) => {
      expandNode(nodeId);
      if (onNodeClick) {
        const node = useTreeStore.getState().getNode(nodeId);
        if (node) onNodeClick(node);
      }
    },
    [expandNode, onNodeClick]
  );

  // Handle node collapse
  const handleCollapse = useCallback(
    (nodeId: string) => {
      collapseNode(nodeId);
    },
    [collapseNode]
  );

  // Zoom handlers
  const handleZoomIn = useCallback(() => {
    setZoom((prev) => Math.min(prev + 0.1, 3)); // Max 3x zoom
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => Math.max(prev - 0.1, 0.3)); // Min 0.3x zoom
  }, []);

  const handleZoomReset = useCallback(() => {
    setZoom(1);
  }, []);

  // Download as image
  const handleDownloadImage = useCallback(async () => {
    if (!treeContentRef.current) return;

    try {
      // Temporarily reset zoom for clean capture
      const originalZoom = zoom;
      setZoom(1);

      // Wait for re-render
      await new Promise((resolve) => setTimeout(resolve, 100));

      const canvas = await html2canvas(treeContentRef.current, {
        backgroundColor: '#f9fafb',
        scale: 2, // Higher quality
        logging: false,
      });

      // Restore zoom
      setZoom(originalZoom);

      // Download
      const link = document.createElement('a');
      link.download = `mlm-tree-${new Date().getTime()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Failed to download image:', error);
      alert('Failed to download image. Please try again.');
    }
  }, [zoom]);

  // Render empty state
  if (rootIds.length === 0) {
    return (
      <div className="mlm-tree-empty">
        <div className="empty-state">
          <h3>No Tree Data</h3>
          <p>Generate a tree using the Data Generator to get started.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mlm-tree-container">
      {/* Toolbar with Stats and Controls */}
      <div className="mlm-tree-toolbar">
        {/* Statistics */}
        <div className="mlm-tree-stats">
          <div className="stat-item">
            <span className="stat-label">Nodes:</span>
            <span className="stat-value">{statistics.totalNodes.toLocaleString()}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Loaded:</span>
            <span className="stat-value">{statistics.loadedNodes.toLocaleString()}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Expanded:</span>
            <span className="stat-value">{statistics.expandedNodes}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Memory:</span>
            <span className="stat-value">{statistics.estimatedMemory}</span>
          </div>
        </div>

        {/* Zoom and Download Controls */}
        <div className="mlm-tree-controls">
          <div className="zoom-controls">
            <button
              className="control-btn zoom-out"
              onClick={handleZoomOut}
              title="Zoom Out"
              disabled={zoom <= 0.3}
            >
              🔍−
            </button>
            <span className="zoom-level">{Math.round(zoom * 100)}%</span>
            <button
              className="control-btn zoom-in"
              onClick={handleZoomIn}
              title="Zoom In"
              disabled={zoom >= 3}
            >
              🔍+
            </button>
            <button
              className="control-btn zoom-reset"
              onClick={handleZoomReset}
              title="Reset Zoom"
            >
              ↺
            </button>
          </div>
          <button
            className="control-btn download-btn"
            onClick={handleDownloadImage}
            title="Download as Image"
          >
            📥 Download
          </button>
        </div>
      </div>

      {/* Tree Content */}
      <div className="mlm-tree-content" ref={treeContentRef}>
        <div
          className="root-nodes"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
            transition: 'transform 0.2s ease',
          }}
        >
          {rootIds.map((rootId) => (
            <TreeNode
              key={rootId}
              nodeId={rootId}
              level={0}
              onExpand={handleExpand}
              onCollapse={handleCollapse}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default MLMTree;
