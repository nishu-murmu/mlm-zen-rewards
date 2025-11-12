import React, { memo } from 'react';
import type { NodeCardProps } from '../../types/tree.types';
import './NodeCard.css';

/**
 * NodeCard - Visual representation of a single tree node
 * Memoized to prevent unnecessary re-renders
 */
const NodeCard: React.FC<NodeCardProps> = memo(
  ({ node, isExpanded, isLoading, hasChildren, onToggle }) => {
    const { name, metadata, level } = node;

    return (
      <div
        className={`node-card level-${level} ${isExpanded ? 'expanded' : ''}`}
        onClick={(e) => {
          // Only toggle if clicking on the card itself, not the expand button
          if (e.target === e.currentTarget || (e.target as HTMLElement).closest('.node-content')) {
            onToggle();
          }
        }}
      >
        {/* Expand/Collapse Button */}
        {hasChildren && (
          <button
            className="expand-button"
            onClick={onToggle}
            aria-label={isExpanded ? 'Collapse node' : 'Expand node'}
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="spinner">⏳</span>
            ) : isExpanded ? (
              <span className="icon">▼</span>
            ) : (
              <span className="icon">▶</span>
            )}
          </button>
        )}

        {/* Node Content */}
        <div className="node-content">
          <div className="node-header">
            <h4 className="node-name">{name}</h4>
            {metadata.status && (
              <span className={`status-badge status-${metadata.status}`}>
                {metadata.status}
              </span>
            )}
          </div>

          {/* Metadata */}
          {metadata && (
            <div className="node-metadata">
              {metadata.sales !== undefined && (
                <div className="metadata-item">
                  <span className="metadata-label">Sales:</span>
                  <span className="metadata-value">
                    ${metadata.sales.toLocaleString()}
                  </span>
                </div>
              )}

              {metadata.directReferrals !== undefined && (
                <div className="metadata-item">
                  <span className="metadata-label">Direct:</span>
                  <span className="metadata-value">{metadata.directReferrals}</span>
                </div>
              )}

              {metadata.totalDownline !== undefined && (
                <div className="metadata-item">
                  <span className="metadata-label">Team:</span>
                  <span className="metadata-value">{metadata.totalDownline}</span>
                </div>
              )}

              {metadata.joinDate && (
                <div className="metadata-item">
                  <span className="metadata-label">Joined:</span>
                  <span className="metadata-value">
                    {new Date(metadata.joinDate).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Node Level Indicator */}
        <div className="node-level-indicator">L{level}</div>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison for memo optimization
    return (
      prevProps.node.id === nextProps.node.id &&
      prevProps.isExpanded === nextProps.isExpanded &&
      prevProps.isLoading === nextProps.isLoading &&
      prevProps.hasChildren === nextProps.hasChildren
    );
  }
);

NodeCard.displayName = 'NodeCard';

export default NodeCard;
