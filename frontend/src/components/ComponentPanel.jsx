// components/ComponentPanel.jsx
import React from 'react';

// This function tells the browser what data to "drag"
const onDragStart = (event, nodeType) => {
  // 'application/reactflow' is the "type" of data we're dragging
  event.dataTransfer.setData('application/reactflow', nodeType);
  event.dataTransfer.effectAllowed = 'move';
};

const ComponentPanel = () => {
  return (
    <>
      <h3>Components</h3>
      {/* The 'draggable' attribute makes this div draggable.
        'onDragStart' is called when the drag begins.
      */}
      <div 
        className="draggable-node" 
        onDragStart={(event) => onDragStart(event, 'userQuery')} 
        draggable
      >
        User Query
      </div>
      
      <div 
        className="draggable-node" 
        onDragStart={(event) => onDragStart(event, 'knowledgeBase')} 
        draggable
      >
        KnowledgeBase
      </div>

      <div 
        className="draggable-node" 
        onDragStart={(event) => onDragStart(event, 'llmEngine')} 
        draggable
      >
        LLM Engine
      </div>
      
      <div 
        className="draggable-node" 
        onDragStart={(event) => onDragStart(event, 'output')} 
        draggable
      >
        Output
      </div>
    </>
  );
};

export default ComponentPanel;