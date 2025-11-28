import { h } from "preact";
import { useEffect } from "preact/hooks";
import MLMTree from "../MLMTree/MLMTree.js";
import RankTable from "../RankTable/RankTable.js";
import { useTreeStore } from "../../stores/treeStore.js";
import "./MLMTreeWrapper.css";

const MLMTreeWrapper = () => {
  const initDownline = useTreeStore((state) => state.initDownline);

  useEffect(() => {
    // Load initial dummy data (from API / sample payload)
    initDownline();
  }, [initDownline]);

  return (
    <div className="mlm-tree-wrapper">
      <RankTable />
      <div className="wrapper-layout">
        <main className="wrapper-main">
          <MLMTree />
        </main>
      </div>
    </div>
  );
};

export default MLMTreeWrapper;
