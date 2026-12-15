import { auth } from './firebase';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '');

async function getAuthHeaders() {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (auth?.currentUser) {
    const token = await auth.currentUser.getIdToken();
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function requestJson(path, options = {}) {
  const headers = await getAuthHeaders();
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 90000);
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: options.signal || controller.signal,
      headers: {
        ...headers,
        ...(options.headers || {}),
      },
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('The request timed out. Check the local AI service and retry.');
    }
    throw new Error('Unable to reach the CareerPilot analysis service. Please verify the service is running.');
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let message = 'Request failed. Please try again.';
    try {
      const errBody = await response.json();
      if (typeof errBody.detail === 'string') {
        message = errBody.detail;
      } else if (Array.isArray(errBody.detail) && errBody.detail[0]?.msg) {
        message = errBody.detail[0].msg;
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  return response.json();
}

export function checkHealthApi() {
  return requestJson('/api/health', { method: 'GET' });
}

export function analyzeJobDescriptionApi(payload) {
  return requestJson('/api/analyze-job-description', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function analyzeSkillGapApi(payload) {
  return requestJson('/api/analyze-skill-gap', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function generateRoadmapApi(payload) {
  return requestJson('/api/generate-roadmap', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function compareCompaniesApi(payload) {
  return requestJson('/api/compare-companies', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function careerAssistantApi(payload) {
  return requestJson('/api/career-assistant', { method: 'POST', body: JSON.stringify(payload) });
}

export function careerAssistantHistoryApi(conversationId) {
  return requestJson(`/api/career-assistant/history?conversation_id=${encodeURIComponent(conversationId)}`, { method: 'GET' });
}

export function generateInterviewQuestionsApi(payload) {
  return requestJson('/api/interview/questions', { method: 'POST', body: JSON.stringify(payload) });
}

export function evaluateInterviewAnswerApi(payload) {
  return requestJson('/api/interview/evaluate', { method: 'POST', body: JSON.stringify(payload) });
}

export async function downloadPdfReportApi(payload) {
  const headers = await getAuthHeaders();
  let response;
  try {
    response = await fetch(`${API_BASE}/api/generate-pdf-report`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error('Unable to reach the PDF report service right now.');
  }

  if (!response.ok) {
    let message = 'Unable to generate your PDF report.';
    try {
      const errBody = await response.json();
      if (typeof errBody.detail === 'string') message = errBody.detail;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  const blob = await response.blob();
  const disposition = response.headers.get('Content-Disposition') || '';
  const match = disposition.match(/filename="?([^";]+)"?/i);
  const filename = match ? match[1] : 'CareerPilot_Readiness_Report.pdf';
  return { blob, filename };
}

export function deleteAccountBackendApi() {
  return requestJson('/api/account', {
    method: 'DELETE',
  });
}
