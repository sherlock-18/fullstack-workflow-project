// components/ConfigPanel.jsx
import React, { useState } from 'react';
import { uploadDocument } from '../apiService';

const ConfigPanel = ({ node, onNodeDataChange }) => {
  const [uploadStatus, setUploadStatus] = useState('');

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    const newData = {
      [name]: type === 'checkbox' ? checked : value,
    };
    onNodeDataChange(node.id, newData);
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploadStatus('Uploading...');
    try {
      const response = await uploadDocument(file);
      const { storage_id } = response.data;
      onNodeDataChange(node.id, { storage_id: storage_id, filename: file.name });
      setUploadStatus(`Uploaded: ${file.name}`);
    } catch (error) {
      console.error('Upload failed:', error);
      setUploadStatus('Upload failed. Check console.');
    }
  };

  if (!node) {
    return (
      <>
        <h3>Configuration</h3>
        <p>Click on a node to configure it.</p>
      </>
    );
  }

  const renderConfig = () => {
    const nodeData = node.data || {};

    switch (node.type) {
      case 'userQuery':
        return <p>This is the entry point. It provides the query.</p>;
      
      case 'knowledgeBase':
        return (
          <div>
            <label>Upload PDF:</label>
            <input type="file" onChange={handleFileUpload} accept=".pdf" />
            <p style={{ fontSize: '0.8em' }}>
              {nodeData.filename ? `Active: ${nodeData.filename}` : uploadStatus || 'No file uploaded.'}
            </p>
          </div>
        );
        
      case 'llmEngine':
        return (
          <div>
            <div style={{ marginBottom: '10px' }}>
              <label>Model:</label>
              <select
                name="model"
                value={nodeData.model || 'gemini-pro'} // <-- FIX
                onChange={handleChange}
                style={{ width: '100%' }}
              >
                <option value="gemini-pro">Gemini Pro (Free)</option> {/* <-- FIX */}
                <option value="gpt-4o">OpenAI GPT-4o (Paid)</option>
                <option value="gpt-3.5-turbo">OpenAI GPT-3.5 (Paid)</option>
              </select>
            </div>
            <div style={{ marginBottom: '10px' }}>
              <label>Custom Prompt:</label>
              <textarea
                name="prompt"
                rows="4"
                value={nodeData.prompt || ''}
                onChange={handleChange}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label>
                <input
                  type="checkbox"
                  name="use_web_search"
                  checked={nodeData.use_web_search || false}
                  onChange={handleChange}
                /> Use Web Search
              </label>
            </div>
          </div>
        );
        
      case 'output':
        return <p>This is the final output node.</p>;
        
      default:
        return <p>Unknown node type.</p>;
    }
  };

  return (
    <>
      <h3>Configuration</h3>
      <p>Type: <strong>{node.type}</strong></p>
      <hr />
      {renderConfig()}
    </>
  );
};

export default ConfigPanel;