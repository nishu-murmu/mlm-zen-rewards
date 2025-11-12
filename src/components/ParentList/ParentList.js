import { h } from "preact";
import { useTreeStore } from '../../stores/treeStore.js';
import { route } from 'preact-router';
import './ParentList.css';

const ParentList = () => {
  const parentNodes = useTreeStore((state) => state.parentNodes);
  const setActiveParent = useTreeStore((state) => state.setActiveParent);

  const handleParentClick = (parentId) => {
    setActiveParent(parentId);
    route(`/tree/${parentId}`);
  };

  if (parentNodes.length === 0) {
    return (
      <div className="parent-list-empty">
        <h3>No Parent Nodes</h3>
        <p>Generate some data to see a list of parent nodes.</p>
      </div>
    );
  }

  return (
    <div className="parent-list-container">
      <h2>Parent Nodes</h2>
      <table className="parent-list-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Direct Children</th>
            <th>Total Downline</th>
          </tr>
        </thead>
        <tbody>
          {parentNodes.map((node) => (
            <tr key={node.id} onClick={() => handleParentClick(node.id)}>
              <td>{node.id}</td>
              <td>{node.name}</td>
              <td>{node.childrenIds.length}</td>
              <td>{node.metadata.totalDownline || 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ParentList;
