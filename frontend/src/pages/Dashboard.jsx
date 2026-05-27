import { useEffect, useState } from "react";
import IncidentTable from "../components/IncidentTable.jsx";
import {
  createLog,
  getAssignees,
  getCurrentUser,
  getIncidents,
  getLogs,
  updateIncidentAssignee,
  updateIncidentStatus
} from "../services/api.js";

function Dashboard() {
  const [incidents, setIncidents] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [assignees, setAssignees] = useState([]);
  const [logs, setLogs] = useState([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);
  const [criticalitySort, setCriticalitySort] = useState("newest");

  const user = getCurrentUser();
  const roleId = Number(user?.role_id);
  const canUpdateStatus = [2, 3].includes(roleId);
  const canAddLog = [2, 3].includes(roleId);
  const canViewLogs = [1, 2].includes(roleId);
  const sortedIncidents = [...incidents].sort((a, b) => {
    if (criticalitySort === "high-low") {
      return b.criticality - a.criticality;
    }

    if (criticalitySort === "low-high") {
      return a.criticality - b.criticality;
    }

    return new Date(b.created_at) - new Date(a.created_at);
  });

  async function loadIncidents() {
    try {
      const data = await getIncidents();
      setIncidents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadAssignees() {
    if (!canUpdateStatus) {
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

  async function handleViewLogs(incidentId) {
    setError("");
    setMessage("");
    setSelectedIncidentId(incidentId);

    try {
      const data = await getLogs(incidentId);
      setLogs(data);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="page-card">
      <div className="page-header">
        <div>
          <h1>Hendelser</h1>
          <p>Oversikt over registrerte hendelser i kommunen.</p>
        </div>
      </div>

      {loading && <p>Laster hendelser...</p>}
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && (
        <>
        <div className="toolbar">
          <label htmlFor="criticalitySort">Sorter kritikalitet</label>
          <select
            id="criticalitySort"
            value={criticalitySort}
            onChange={(event) => setCriticalitySort(event.target.value)}
          >
            <option value="newest">Nyeste først</option>
            <option value="high-low">Høy til lav</option>
            <option value="low-high">Lav til høy</option>
          </select>
        </div>
        <IncidentTable
          incidents={sortedIncidents}
          canUpdateStatus={canUpdateStatus}
          canAddLog={canAddLog}
          canViewLogs={canViewLogs}
          assignees={assignees}
          onStatusChange={handleStatusChange}
          onAssigneeChange={handleAssigneeChange}
          onViewLogs={handleViewLogs}
          onAddLog={handleAddLog}
        />
        </>
      )}
      {selectedIncidentId && canViewLogs && (
        <section className="subsection">
          <h2>Logg for hendelse #{selectedIncidentId}</h2>
          {logs.length === 0 ? (
            <p>Ingen logger funnet.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Tidspunkt</th>
                    <th>Bruker</th>
                    <th>Tiltak</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.log_id}>
                      <td>{new Date(log.created_at).toLocaleString("no-NO")}</td>
                      <td>{log.full_name || log.user_id}</td>
                      <td>{log.action_text}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </section>
  );
}

export default Dashboard;
