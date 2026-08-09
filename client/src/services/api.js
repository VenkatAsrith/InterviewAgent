const API_BASE = import.meta.env.VITE_API_URL || 'https://interviewagent-w8q6.onrender.com/api';

/**
 * Helper to fetch with mock auth headers automatically.
 */
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('mock_candidate_id');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const config = {
    ...options,
    headers
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok || !data.success) {
    const errMsg = data?.error?.message || `API request failed with status ${response.status}`;
    const err = new Error(errMsg);
    err.code = data?.error?.code || 'API_ERROR';
    err.status = response.status;
    err.details = data?.error?.details || null;
    throw err;
  }

  return data.data;
}

export const api = {
  // Candidate list
  listCandidates: () => apiRequest('/candidates'),

  // Register candidate
  registerCandidate: (candidateData) => apiRequest('/candidates/register', {
    method: 'POST',
    body: JSON.stringify(candidateData)
  }),

  // Verify candidate
  verifyCandidate: (candidateId) => apiRequest(`/candidates/${candidateId}/verify`),

  // Fetch candidate intelligence summary
  fetchCandidateIntelligence: (candidateId) => apiRequest(`/candidates/${candidateId}/intelligence`),

  // Cohort Analytics
  fetchCohortAnalytics: () => apiRequest('/analytics/cohort'),

  // Start Interview (logs user in as candidate by storing ID in localStorage)
  startInterview: async (candidateId) => {
    const result = await apiRequest('/interview/start', {
      method: 'POST',
      body: JSON.stringify({ candidateId })
    });
    // Store token
    localStorage.setItem('mock_candidate_id', candidateId);
    return result;
  },

  // Resume Interview (loads auth token for candidate)
  resumeSession: (candidateId) => {
    localStorage.setItem('mock_candidate_id', candidateId);
  },

  // Logout / clear session
  logout: () => {
    localStorage.removeItem('mock_candidate_id');
  },

  // Fetch the next question
  fetchQuestion: (sessionId) => apiRequest('/interview/question', {
    method: 'POST',
    body: JSON.stringify({ sessionId })
  }),

  // Submit candidate answer
  submitAnswer: (sessionId, questionId, answerText) => apiRequest('/interview/answer', {
    method: 'POST',
    body: JSON.stringify({ sessionId, questionId, answerText })
  }),

  // Get live session state
  fetchSessionState: (sessionId) => apiRequest(`/interview/session/${sessionId}`),

  // Fetch report (cached or generated)
  fetchReport: (sessionId) => apiRequest(`/interview/report/${sessionId}`),

  // Fetch interview audit trail timeline events
  fetchInterviewLog: (sessionId) => apiRequest(`/interview/log/${sessionId}`)
};
export default api;

