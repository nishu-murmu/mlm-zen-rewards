import { h } from "preact";
import { useState } from 'preact/hooks';
// Removed DataGenerator; using dummy data instead
import ParentList from "../ParentList/ParentList.js";
import MLMTree from "../MLMTree/MLMTree.js";
import TreeControls from "../MLMTree/TreeControls.js";
import { useTreeStore } from "../../stores/treeStore.js";
import "./MLMTreeWrapper.css";

import { useEffect } from 'preact/hooks';

const MLMTreeWrapper = () => {
  const [view, setView] = useState('table'); // 'table' | 'tree'
  const { activeParentId, setActiveParent, expandToLevel, collapseAll, statistics, initDummy } = useTreeStore((state) => ({
    activeParentId: state.activeParentId,
    setActiveParent: state.setActiveParent,
    expandToLevel: state.expandToLevel,
    collapseAll: state.collapseAll,
    statistics: state.statistics,
    initDummy: state.initDummy,
  }));

  useEffect(() => {
    // Seed dummy data on first load
    initDummy();
  }, [initDummy]);

  const handleShowTable = () => setView('table');
  const handleShowTree = () => setView('tree');

  const handleParentSelected = (parentId) => {
    setActiveParent(parentId);
    setView('tree');
  };

  const handleExpandAll = () => expandToLevel(statistics.maxDepth);
  const handleCollapseAll = () => collapseAll();
  const handleExpandToLevel = (level) => expandToLevel(level);

  return (
    <div className="mlm-tree-wrapper">
      <div className="wrapper-header" style={{ display: 'flex', gap: '8px', padding: '8px' }}>
        <button onClick={handleShowTable} disabled={view === 'table'}>Table View</button>
        <button onClick={handleShowTree} disabled={view === 'tree'}>MLM Tree View</button>
      </div>

      {view === 'table' ? (
        <div className="wrapper-layout">
          <aside className="wrapper-sidebar">
            <div>
              <h3>Parent Nodes</h3>
              <p>Select a parent from the table to view its MLM tree.</p>
            </div>
          </aside>
          <main className="wrapper-main">
            <ParentList onSelectParent={handleParentSelected} />
          </main>
        </div>
      ) : (
        <div className="wrapper-layout">
          <aside className="wrapper-sidebar">
            <TreeControls
              onExpandAll={handleExpandAll}
              onCollapseAll={handleCollapseAll}
              onExpandToLevel={handleExpandToLevel}
              currentDepth={statistics.maxDepth}
              statistics={statistics}
            />
          </aside>
          <main className="wrapper-main">
            <MLMTree parentId={activeParentId} />
          </main>
        </div>
      )}
    </div>
  );
};

// Removed route-based MainView/TreeView; handled via view state in MLMTreeWrapper

export default MLMTreeWrapper;
