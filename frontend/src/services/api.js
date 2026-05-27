const API_URL = import.meta.env.VITE_API_URL || "http://10.0.30.10:3000/api";

export function getToken() {
  return localStorage.getItem("token");
}

export function getCurrentUser() {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}

export function isLoggedIn() {
  return Boolean(getToken());
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Noe gikk galt");
  }

  return data;
}

export function login(email, password) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export function changePassword(currentPassword, newPassword) {
  return request("/auth/change-password", {
    method: "POST",
    body: JSON.stringify({
      current_password: currentPassword,
      new_password: newPassword
    })
  });
}

export function getCriticalIncidents() {
  return request("/incidents/critical");
}

export function getIncidents() {
  return request("/incidents");
}

export function getIncidentStats() {
  return request("/incidents/stats");
}

export function createIncident(incident) {
  return request("/incidents", {
    method: "POST",
    body: JSON.stringify(incident)
  });
}

export function updateIncidentStatus(incidentId, status) {
  return request(`/incidents/${incidentId}/status`, {
    method: "PUT",
    body: JSON.stringify({ status })
  });
}

export function updateIncidentAssignee(incidentId, assignedTo) {
  return request(`/incidents/${incidentId}/assign`, {
    method: "PUT",
    body: JSON.stringify({ assigned_to: assignedTo || null })
  });
}

export function createLog(incidentId, actionText) {
  return request("/logs", {
    method: "POST",
    body: JSON.stringify({
      incident_id: incidentId,
      action_text: actionText
    })
  });
}

export function getLogs(incidentId) {
  return request(`/logs/${incidentId}`);
}

export function getUsers() {
  return request("/users");
}

export function createUser(user) {
  return request("/users", {
    method: "POST",
    body: JSON.stringify(user)
  });
}

export function getAssignees() {
  return request("/users/assignees");
}
