import React, { useState } from 'react';
import type { TreeControlsProps } from '../../types/tree.types';
import './TreeControls.css';

/**
 * TreeControls - Control panel for tree operations
 * Provides expand/collapse functionality and level controls
 */
const TreeControls: React.FC<TreeControlsProps> = ({
  onExpandAll,
  onCollapseAll,
  onExpandToLevel,
  currentDepth,
  statistics,
}) => {
  const [expandLevel, setExpandLevel] = useState(3);

  const handleExpandToLevel = () => {
    onExpandToLevel(expandLevel);
  };

  return (
    <div className="tree-controls">
      <div className="controls-section">
        <h3>Tree Controls</h3>

        {/* Quick Actions */}
        <div className="control-buttons">
          <button className="control-button expand-all" onClick={onExpandAll}>
            📂 Expand All
          </button>

          <button className="control-button collapse-all" onClick={onCollapseAll}>
            📁 Collapse All
          </button>
        </div>

        {/* Expand to Level */}
        <div className="level-control">
          <label htmlFor="expand-level">
            Expand to Level:
            <span className="level-hint">(Max: {statistics.maxDepth})</span>
          </label>
          <div className="level-input-group">
            <input
              id="expand-level"
              type="number"
              min="1"
              max={statistics.maxDepth}
              value={expandLevel}
              onChange={(e) => setExpandLevel(parseInt(e.target.value) || 1)}
            />
            <button
              className="control-button apply-level"
              onClick={handleExpandToLevel}
              disabled={statistics.totalNodes === 0}
            >
              Apply
            </button>
          </div>
          <input
            type="range"
            min="1"
            max={Math.max(statistics.maxDepth, 1)}
            value={expandLevel}
            onChange={(e) => setExpandLevel(parseInt(e.target.value))}
            className="level-slider"
          />
        </div>

        {/* Statistics Info */}
        <div className="stats-info">
          <h4>Tree Statistics</h4>
          <div className="stats-list">
            <div className="stat-row">
              <span className="stat-name">Total Nodes:</span>
              <span className="stat-val">{statistics.totalNodes.toLocaleString()}</span>
            </div>
            <div className="stat-row">
              <span className="stat-name">Loaded Nodes:</span>
              <span className="stat-val">{statistics.loadedNodes.toLocaleString()}</span>
            </div>
            <div className="stat-row">
              <span className="stat-name">Expanded Nodes:</span>
              <span className="stat-val">{statistics.expandedNodes}</span>
            </div>
            <div className="stat-row">
              <span className="stat-name">Max Depth:</span>
              <span className="stat-val">{statistics.maxDepth}</span>
            </div>
            <div className="stat-row">
              <span className="stat-name">Max Width:</span>
              <span className="stat-val">{statistics.maxWidth}</span>
            </div>
            <div className="stat-row">
              <span className="stat-name">Memory Usage:</span>
              <span className="stat-val">{statistics.estimatedMemory}</span>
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
