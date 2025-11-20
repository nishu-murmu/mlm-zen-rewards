import { h } from "preact";
import { memo } from "react";
import "./NodeCard.css";

/**
 * NodeCard - Visual representation of a single tree node
 * Memoized to prevent unnecessary re-renders
 */
const NodeCard = memo(
  ({
    name,
    level,
    metrics = {},
    affiliateCount = 0,
    isExpanded,
    isLoading,
    hasChildren,
    onToggle,
  }) => {
    const formatMetric = (value) => {
      if (value === null || value === undefined || Number.isNaN(value)) {
        return "-";
      }
      return Number(value);
    };

    return (
      <div
        className={`node-card level-${level} ${isExpanded ? "expanded" : ""}`}
        onClick={(e) => {
          // Only toggle if clicking on the card itself, not the expand button
          if (
            e.target === e.currentTarget ||
            e.target.closest(".node-content")
          ) {
            onToggle();
          }
        }}
      >
        {/* Expand/Collapse Button */}
        {hasChildren && (
          <button
            className="expand-button"
            onClick={onToggle}
            aria-label={isExpanded ? "Collapse node" : "Expand node"}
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
          </div>

          <div className="node-metrics">
            <div className="metric-item">
              <span className="metric-label">MCR</span>
              <span className="metric-value">
                {formatMetric(metrics.mcr ?? metrics.MCR)}
              </span>
            </div>
            <div className="metric-separator" />
            <div className="metric-item">
              <span className="metric-label">TR</span>
              <span className="metric-value">
                {formatMetric(metrics.tr ?? metrics.TR)}
              </span>
            </div>
            <div className="metric-separator" />
            <div className="metric-item">
              <span className="metric-label">OR</span>
              <span className="metric-value">
                {formatMetric(metrics.or ?? metrics.OR)}
              </span>
            </div>
          </div>

          <div className="node-affiliates">
            <span className="affiliates-label">Affiliates</span>
            <span className="affiliates-value">{affiliateCount ?? 0}</span>
          </div>
        </div>

        {/* Node Level Indicator */}
        <div className="node-level-indicator">L{level}</div>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison for memo optimization
    return (
      prevProps.name === nextProps.name &&
      prevProps.level === nextProps.level &&
      prevProps.affiliateCount === nextProps.affiliateCount &&
      prevProps.metrics?.mcr === nextProps.metrics?.mcr &&
      prevProps.metrics?.tr === nextProps.metrics?.tr &&
      prevProps.metrics?.or === nextProps.metrics?.or &&
      prevProps.isExpanded === nextProps.isExpanded &&
      prevProps.isLoading === nextProps.isLoading &&
      prevProps.hasChildren === nextProps.hasChildren
    );
  }
);

NodeCard.displayName = "NodeCard";

export default NodeCard;
