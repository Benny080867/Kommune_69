import { useEffect, useState } from "react";
import IncidentTable from "../components/IncidentTable.jsx";
import {
  createLog,
  getAssignees,
  getCurrentUser,
  getIncidents,
  updateIncidentAssignee,
  updateIncidentStatus
} from "../services/api.js";

function MyIncidents() {
  const [incidents, setIncidents] = useState([]);
  const [assignees, setAssignees] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const user = getCurrentUser();
  const roleId = Number(user?.role_id);
  const canUpdate = [2, 3].includes(roleId);

  async function loadIncidents() {
    try {
      const data = await getIncidents();
      const myIncidents = data.filter((incident) => Number(incident.assigned_to) === Number(user?.user_id));
      setIncidents(myIncidents);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadAssignees() {
    if (!canUpdate) {
      return;
    }

    try {
      const data = await getAssignees();
      setAssignees(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadIncidents();
    loadAssignees();
  }, []);

  async function handleStatusChange(incidentId, status) {
    setError("");
    setMessage("");

    try {
      await updateIncidentStatus(incidentId, status);
      setMessage("Status oppdatert");
      await loadIncidents();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAssigneeChange(incidentId, assignedTo) {
    setError("");
    setMessage("");

    try {
      await updateIncidentAssignee(incidentId, assignedTo);
      setMessage("Ansvarlig oppdatert");
      await loadIncidents();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddLog(incidentId, actionText) {
    setError("");
    setMessage("");

    try {
      await createLog(incidentId, actionText);
      setMessage("Tiltak lagt til");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="page-card">
      <div className="page-header">
        <div>
          <h1>Mine saker</h1>
          <p>Hendelser der du er satt som ansvarlig person.</p>
        </div>
      </div>

      {loading && <p>Laster saker...</p>}
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && (
        <IncidentTable
          incidents={incidents}
          canUpdateStatus={canUpdate}
          canAddLog={canUpdate}
          canViewLogs={false}
          assignees={assignees}
          onStatusChange={handleStatusChange}
          onAssigneeChange={handleAssigneeChange}
          onViewLogs={() => {}}
          onAddLog={handleAddLog}
        />
      )}
    </section>
  );
}

export default MyIncidents;
