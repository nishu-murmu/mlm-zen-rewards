import { h } from "preact";
import React from "react";
import { Router, Route } from "preact-router";
import DataGenerator from "../DataGenerator/DataGenerator.js";
import ParentList from "../ParentList/ParentList.js";
import MLMTree from "../MLMTree/MLMTree.js";
import TreeControls from "../MLMTree/TreeControls.js";
import { useTreeStore } from "../../stores/treeStore.js";
import "./MLMTreeWrapper.css";

const MLMTreeWrapper = () => {
  return (
    <div className="mlm-tree-wrapper">
      <Router>
        <Route path="/" component={MainView} />
        <Route path="/tree/:parentId" component={TreeView} />
      </Router>
    </div>
  );
};

const MainView = () => (
  <div className="wrapper-layout">
    <aside className="wrapper-sidebar">
      <DataGenerator />
    </aside>
    <main className="wrapper-main">
      <ParentList />
    </main>
  </div>
);

const TreeView = ({ parentId }) => {
  const { expandToLevel, collapseAll, statistics } = useTreeStore((state) => ({
    expandToLevel: state.expandToLevel,
    collapseAll: state.collapseAll,
    statistics: state.statistics,
  }));

  const handleExpandAll = () => expandToLevel(statistics.maxDepth);
  const handleCollapseAll = () => collapseAll();
  const handleExpandToLevel = (level) => expandToLevel(level);

  return (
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
        <MLMTree parentId={parentId} />
      </main>
    </div>
  );
};

export default MLMTreeWrapper;
