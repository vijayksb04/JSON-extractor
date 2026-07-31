// Purpose: Provides API client functions for document uploads, text extraction requests, and backend health checks.
const API_BASE_URL = 'http://localhost:5001';

/**
 * Uploads a PDF, TXT, JPG, or JPEG document to the extraction backend
 * @param {File} file 
 * @param {Function} onProgress 
 * @returns {Promise<Object>}
 */
export async function uploadDocument(file, onProgress) {
  const formData = new FormData();
  formData.append('file', file);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE_URL}/upload`, true);

    if (onProgress && xhr.upload) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      };
    }

    xhr.onload = () => {
      try {
        const response = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          if (response.success) {
            resolve(response);
          } else {
            reject(new Error(response.message || 'Extraction failed.'));
          }
        } else {
          reject(new Error(response.message || `Server error (${xhr.status})`));
        }
      } catch (err) {
        reject(new Error('Invalid JSON response from server.'));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error. Unable to connect to backend server.'));
    };

    xhr.send(formData);
  });
}

/**
 * Uploads raw text content by converting it into a Blob File
 * @param {string} textContent 
 * @param {string} filename 
 * @returns {Promise<Object>}
 */
export async function uploadTextContent(textContent, filename = 'pasted_text.txt') {
  const blob = new Blob([textContent], { type: 'text/plain' });
  const file = new File([blob], filename, { type: 'text/plain' });
  return uploadDocument(file);
}

/**
 * Check health status of the backend API
 * @returns {Promise<boolean>}
 */
export async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    const data = await response.json();
    return data.status === 'healthy';
  } catch (error) {
    return false;
  }
}
