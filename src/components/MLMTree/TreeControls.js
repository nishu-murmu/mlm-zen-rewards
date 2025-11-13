import { h } from "preact";
import { useState } from "react";
import "./TreeControls.css";

/**
 * TreeControls - Control panel for tree operations
 * Provides expand/collapse functionality and level controls
 */
const TreeControls = ({
  onExpandAll,
  onCollapseAll,
  onExpandToLevel,
  currentDepth,
  statistics,
}) => {
  const [expandLevel, setExpandLevel] = useState(3);

  const handleExpandToLevel = () => {
    if (typeof onExpandToLevel === "function") {
      onExpandToLevel(expandLevel);
    }
  };

  // Provide fallbacks for statistics to avoid null/undefined access
  const safeStats = {
    totalNodes:
      statistics && typeof statistics.totalNodes === "number"
        ? statistics.totalNodes
        : 0,
    loadedNodes:
      statistics && typeof statistics.loadedNodes === "number"
        ? statistics.loadedNodes
        : 0,
    expandedNodes:
      statistics && typeof statistics.expandedNodes === "number"
        ? statistics.expandedNodes
        : 0,
    maxDepth:
      statistics && typeof statistics.maxDepth === "number"
        ? statistics.maxDepth
        : 1,
    maxWidth:
      statistics && typeof statistics.maxWidth === "number"
        ? statistics.maxWidth
        : "-",
    estimatedMemory:
      statistics && statistics.estimatedMemory != null
        ? statistics.estimatedMemory
        : "-",
  };

  return (
    <div className="tree-controls">
      <div className="controls-section">
        <h3>Tree Controls</h3>

        {/* Quick Actions */}
        <div className="control-buttons">
          <button
            className="control-button expand-all"
            onClick={
              typeof onExpandAll === "function" ? onExpandAll : undefined
            }
            disabled={typeof onExpandAll !== "function"}
          >
            📂 Expand All
          </button>

          <button
            className="control-button collapse-all"
            onClick={
              typeof onCollapseAll === "function" ? onCollapseAll : undefined
            }
            disabled={typeof onCollapseAll !== "function"}
          >
            📁 Collapse All
          </button>
        </div>

        {/* Expand to Level */}
        <div className="level-control">
          <label htmlFor="expand-level">
            Expand to Level:
            <span className="level-hint">(Max: {safeStats.maxDepth})</span>
          </label>
          <div className="level-input-group">
            <input
              id="expand-level"
              type="number"
              min="1"
              max={safeStats.maxDepth}
              value={expandLevel}
              onChange={(e) =>
                setExpandLevel(
                  // use 1 as fallback if parse fails or out of bounds
                  (() => {
                    const val = parseInt(e.target.value);
                    if (isNaN(val) || val < 1) return 1;
                    if (val > safeStats.maxDepth) return safeStats.maxDepth;
                    return val;
                  })()
                )
              }
            />
            <button
              className="control-button apply-level"
              onClick={handleExpandToLevel}
              disabled={
                safeStats.totalNodes === 0 ||
                typeof onExpandToLevel !== "function"
              }
            >
              Apply
            </button>
          </div>
          <input
            type="range"
            min="1"
            max={Math.max(safeStats.maxDepth, 1)}
            value={expandLevel}
            onChange={(e) =>
              setExpandLevel(
                (() => {
                  const val = parseInt(e.target.value);
                  if (isNaN(val) || val < 1) return 1;
                  if (val > safeStats.maxDepth) return safeStats.maxDepth;
                  return val;
                })()
              )
            }
            className="level-slider"
          />
        </div>

        {/* Statistics Info */}
        <div className="stats-info">
          <h4>Tree Statistics</h4>
          <div className="stats-list">
            <div className="stat-row">
              <span className="stat-name">Total Nodes:</span>
              <span className="stat-val">
                {safeStats.totalNodes &&
                typeof safeStats.totalNodes.toLocaleString === "function"
                  ? safeStats.totalNodes.toLocaleString()
                  : "0"}
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-name">Loaded Nodes:</span>
              <span className="stat-val">
                {safeStats.loadedNodes &&
                typeof safeStats.loadedNodes.toLocaleString === "function"
                  ? safeStats.loadedNodes.toLocaleString()
                  : "0"}
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-name">Expanded Nodes:</span>
              <span className="stat-val">
                {safeStats.expandedNodes != null ? safeStats.expandedNodes : 0}
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-name">Max Depth:</span>
              <span className="stat-val">
                {safeStats.maxDepth != null ? safeStats.maxDepth : "-"}
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-name">Max Width:</span>
              <span className="stat-val">
                {safeStats.maxWidth != null ? safeStats.maxWidth : "-"}
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-name">Memory Usage:</span>
              <span className="stat-val">
                {safeStats.estimatedMemory != null
                  ? safeStats.estimatedMemory
                  : "-"}
              </span>
            </div>
          </div>
        </div>

        {/* Performance Tips */}
        <div className="performance-tips">
          <h4>💡 Performance Tips</h4>
          <ul>
            <li>Nodes are loaded lazily as you expand them</li>
            <li>Only visible nodes are rendered</li>
            <li>Collapse unused branches to save memory</li>
            <li>Use "Expand to Level" for quick navigation</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default TreeControls;
