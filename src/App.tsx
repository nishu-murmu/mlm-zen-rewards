import { useState } from 'react';
import MLMTree from './components/MLMTree/MLMTree';
import TreeControls from './components/MLMTree/TreeControls';
import DataGenerator from './components/DataGenerator/DataGenerator';
import { useTreeStore } from './stores/treeStore';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState<'tree' | 'generator'>('generator');

  const expandToLevel = useTreeStore((state) => state.expandToLevel);
  const collapseAll = useTreeStore((state) => state.collapseAll);
  const statistics = useTreeStore((state) => state.statistics);
  const rootIds = useTreeStore((state) => state.rootIds);

  const handleExpandAll = () => {
    expandToLevel(statistics.maxDepth);
  };

  const handleCollapseAll = () => {
    collapseAll();
  };

  const handleExpandToLevel = (level: number) => {
    expandToLevel(level);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🌳 MLM Tree Visualizer</h1>
        <p className="app-subtitle">
          High-performance tree visualization with lazy loading and virtualization
        </p>
      </header>

      <div className="app-layout">
        {/* Sidebar */}
        <aside className="app-sidebar">
          {/* Tab Navigation */}
          <div className="tab-navigation">
            <button
              className={`tab-button ${activeTab === 'generator' ? 'active' : ''}`}
              onClick={() => setActiveTab('generator')}
            >
              📊 Generator
            </button>
            <button
              className={`tab-button ${activeTab === 'tree' ? 'active' : ''}`}
              onClick={() => setActiveTab('tree')}
              disabled={rootIds.length === 0}
            >
              🎛️ Controls
            </button>
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {activeTab === 'generator' ? (
              <DataGenerator />
            ) : (
              <TreeControls
                onExpandAll={handleExpandAll}
                onCollapseAll={handleCollapseAll}
                onExpandToLevel={handleExpandToLevel}
                currentDepth={statistics.maxDepth}
                statistics={statistics}
              />
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="app-main">
          <MLMTree />
        </main>
      </div>

      <footer className="app-footer">
        <p>
          Built with React 19, Zustand, @tanstack/react-virtual, and Immer |{' '}
          <strong>Performance-optimized</strong> for large datasets
        </p>
      </footer>
    </div>
  );
}

export default App;
