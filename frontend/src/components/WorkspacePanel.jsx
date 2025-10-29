// frontend/src/components/WorkspacePanel.jsx

import React, { useState, useCallback, useRef } from 'react'; // useRef was missing, adding it
import ReactFlow, {
  ReactFlowProvider,
  // --- 1. remove addEdge, useNodesState, useEdgesState ---
  Controls,
  Background,
} from 'reactflow';

let id = 0;
const getId = () => `dndnode_${id++}`;

// --- 2. Receive all state as props ---
const WorkspacePanel = ({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  setNodes,
  onNodeClick
}) => {
  // --- 3. All state (nodes, edges, onConnect) is REMOVED from here ---
  
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const reactFlowWrapper = useRef(null); // Add ref for onDrop

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      if (typeof type === 'undefined' || !type) {
        return;
      }

      // reactFlowInstance might be null on first load
      if (!reactFlowInstance) {
        return;
      }
      
      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = {
        id: getId(),
        type,
        position,
        data: { label: `${type} node` },
      };

      // --- 4. Use setNodes prop from App.jsx ---
      setNodes((nds) => nds.concat(newNode));
    },
    // --- 5. Add setNodes to dependency array ---
    [reactFlowInstance, setNodes],
  );

  return (
    <ReactFlowProvider>
      {/* --- 6. Add ref to wrapper div --- */}
      <div style={{ width: '100%', height: '100%' }} ref={reactFlowWrapper}>
        <ReactFlow
          // --- 7. Use all props from App.jsx ---
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={(event, node) => onNodeClick(node)}
          
          // --- 8. Standard event handlers ---
          onInit={setReactFlowInstance}
          onDrop={onDrop}
          onDragOver={onDragOver}
          fitView
        >
          <Controls />
          <Background />
        </ReactFlow>
      </div>
    </ReactFlowProvider>
  );
};

export default WorkspacePanel;