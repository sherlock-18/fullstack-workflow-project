// src/apiService.js
import axios from 'axios';

// Create an Axios instance
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api', // Your backend's URL
});

/**
 * Uploads a document to the knowledge base.
 * @param {File} file The PDF file to upload
 * @returns {Promise<object>} The response data (e.g., { storage_id: '...' })
 */
export const uploadDocument = (file) => {
  const formData = new FormData();
  formData.append('file', file);

  return api.post('/knowledgebase/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

/**
 * Executes a workflow.
 * @param {object} workflow The workflow object (nodes and edges)
 * @param {string} query The user's query
 * @returns {Promise<object>} The response data (e.g., { response: '...' })
 */
export const executeWorkflow = (workflow, query) => {
  const payload = {
    workflow: workflow,
    query: query,
  };
  return api.post('/execute', payload);
};