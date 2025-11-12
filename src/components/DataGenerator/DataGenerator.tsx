import React, { useState, useMemo } from 'react';
import type { GeneratorConfig } from '../../types/tree.types';
import { useTreeStore } from '../../stores/treeStore';
import {
  GENERATOR_PRESETS,
  estimateNodeCount,
  estimateMemoryUsage,
  validateConfig,
} from '../../utils/treeDataGenerator';
import './DataGenerator.css';

const DataGenerator: React.FC = () => {
  const generateTree = useTreeStore((state) => state.generateTree);
  const clearTree = useTreeStore((state) => state.clearTree);

  const [config, setConfig] = useState<GeneratorConfig>({
    rootNodes: 1,
    averageChildren: 5,
    maxDepth: 8,
    childVariance: 0.3,
    generateMetadata: true,
  });

  const [isGenerating, setIsGenerating] = useState(false);

  // Calculate estimates
  const estimates = useMemo(() => {
    const nodeCount = estimateNodeCount(config);
    const memory = estimateMemoryUsage(nodeCount);
    return { nodeCount, memory };
  }, [config]);

  // Validate config
  const validation = useMemo(() => validateConfig(config), [config]);

  // Handle input changes
  const handleChange = (field: keyof GeneratorConfig, value: number | boolean) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
  };

  // Handle preset selection
  const handlePresetClick = (presetConfig: GeneratorConfig) => {
    setConfig(presetConfig);
  };

  // Handle generate button
  const handleGenerate = async () => {
    if (!validation.valid) return;

    setIsGenerating(true);

    // Use setTimeout to allow UI to update
    setTimeout(() => {
      generateTree(config);
      setIsGenerating(false);
    }, 100);
  };

  // Handle clear button
  const handleClear = () => {
    clearTree();
  };

  return (
    <div className="data-generator">
      <div className="generator-header">
        <h2>Tree Data Generator</h2>
        <p>Configure and generate sample MLM tree data for testing</p>
      </div>

      {/* Presets */}
      <div className="presets-section">
        <h3>Quick Presets</h3>
        <div className="preset-buttons">
          {GENERATOR_PRESETS.map((preset) => (
            <button
              key={preset.name}
              className="preset-button"
              onClick={() => handlePresetClick(preset.config)}
              title={preset.description}
            >
              <span className="preset-name">{preset.name}</span>
              <span className="preset-description">{preset.description}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Configuration */}
      <div className="config-section">
        <h3>Custom Configuration</h3>

        <div className="config-form">
          {/* Root Nodes */}
          <div className="form-group">
            <label htmlFor="rootNodes">
              Root Nodes
              <span className="label-hint">(1-10)</span>
            </label>
            <input
              id="rootNodes"
              type="number"
              min="1"
              max="10"
              value={config.rootNodes}
              onChange={(e) => handleChange('rootNodes', parseInt(e.target.value))}
            />
          </div>

          {/* Average Children */}
          <div className="form-group">
            <label htmlFor="averageChildren">
              Average Children per Node
              <span className="label-hint">(1-50)</span>
            </label>
            <input
              id="averageChildren"
              type="number"
              min="1"
              max="50"
              value={config.averageChildren}
              onChange={(e) =>
                handleChange('averageChildren', parseInt(e.target.value))
              }
            />
          </div>

          {/* Max Depth */}
          <div className="form-group">
            <label htmlFor="maxDepth">
              Maximum Depth
              <span className="label-hint">(1-50)</span>
            </label>
            <input
              id="maxDepth"
              type="number"
              min="1"
              max="50"
              value={config.maxDepth}
              onChange={(e) => handleChange('maxDepth', parseInt(e.target.value))}
            />
          </div>

          {/* Child Variance */}
          <div className="form-group">
            <label htmlFor="childVariance">
              Child Count Variance
              <span className="label-hint">(0.0-1.0)</span>
            </label>
            <input
              id="childVariance"
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={config.childVariance}
              onChange={(e) =>
                handleChange('childVariance', parseFloat(e.target.value))
              }
            />
            <span className="range-value">{config.childVariance.toFixed(1)}</span>
          </div>

          {/* Generate Metadata */}
          <div className="form-group checkbox-group">
            <label htmlFor="generateMetadata">
              <input
                id="generateMetadata"
                type="checkbox"
                checked={config.generateMetadata}
                onChange={(e) => handleChange('generateMetadata', e.target.checked)}
              />
              <span>Generate Metadata (sales, dates, etc.)</span>
            </label>
          </div>
        </div>
      </div>

      {/* Estimates */}
      <div className="estimates-section">
        <h3>Estimates</h3>
        <div className="estimates-grid">
          <div className="estimate-item">
            <span className="estimate-label">Estimated Nodes:</span>
            <span className="estimate-value">
              {estimates.nodeCount.toLocaleString()}
            </span>
          </div>
          <div className="estimate-item">
            <span className="estimate-label">Estimated Memory:</span>
            <span className="estimate-value">{estimates.memory}</span>
          </div>
        </div>
      </div>

      {/* Validation Errors */}
      {!validation.valid && (
        <div className="validation-errors">
          <h4>Validation Errors:</h4>
          <ul>
            {validation.errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Buttons */}
      <div className="action-buttons">
        <button
          className="generate-button"
          onClick={handleGenerate}
          disabled={!validation.valid || isGenerating}
        >
          {isGenerating ? (
            <>
              <span className="spinner">⏳</span> Generating...
            </>
          ) : (
            '🌳 Generate Tree'
          )}
        </button>

        <button className="clear-button" onClick={handleClear}>
          🗑️ Clear Tree
        </button>
      </div>
    </div>
  );
};

export default DataGenerator;
