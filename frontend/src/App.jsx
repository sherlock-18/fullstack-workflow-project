// frontend/src/App.jsx

import React, { useState, useCallback } from 'react';
import { useNodesState, useEdgesState, addEdge } from 'reactflow';
import './App.css';

// Component Imports
import ComponentPanel from './components/ComponentPanel';
import WorkspacePanel from './components/WorkspacePanel';
import ConfigPanel from './components/ConfigPanel';
import ChatModal from './components/ChatModal';

// API Import
import { executeWorkflow } from './apiService';

const initialNodes = [];

function App() {
  // --- State for React Flow ---
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);

  // --- State for Chat/Execution ---
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [workflowResponse, setWorkflowResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // --- React Flow Callbacks ---
  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  // --- Config Panel Callback ---
  // This function updates the data inside a node
  const onNodeDataChange = (nodeId, newData) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          // Create a new node object with updated data
          return {
            ...node,
            data: {
              ...node.data,
              ...newData,
            },
          };
        }
        return node;
      })
    );
  };

  // --- Chat Modal Callback ---
  // This function runs the entire workflow
  const handleSendMessage = async (query) => {
    setIsLoading(true);
    setWorkflowResponse(null); // Clear old response

    // This is the workflow definition!
    const workflow = { nodes, edges };

    try {
      // Call your API service
      const response = await executeWorkflow(workflow, query);
      
      // Set the bot's response
      setWorkflowResponse(response.data.response);
    } catch (error) {
      console.error('Workflow execution failed:', error);
      setWorkflowResponse('An error occurred. Check the console.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <aside className="component-panel">
        <ComponentPanel />
      </aside>
      
      <main className="workspace-panel">
        <div className="workspace-controls">
          <button className="control-button" onClick={() => alert('Workflow Validated!')}>
            Build Stack
          </button>
          <button className="control-button chat-button" onClick={() => setIsChatModalOpen(true)}>
            Chat with Stack
          </button>
        </div>

        <WorkspacePanel 
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          setNodes={setNodes}
          onNodeClick={(node) => setSelectedNode(node)}
        />
      </main>
      
      <aside className="config-panel">
        <ConfigPanel 
          node={selectedNode}
          onNodeDataChange={onNodeDataChange} 
        />
      </aside>

      <ChatModal
        isOpen={isChatModalOpen}
        onClose={() => setIsChatModalOpen(false)}
        onSendMessage={handleSendMessage}
        response={workflowResponse}
        isLoading={isLoading}
      />
    </div>
  );
}

export default App;