import { useState } from "react";

const statuses = ["Open", "In Progress", "Resolved", "Closed"];

function formatDate(value) {
  if (!value) {
    return "Ukjent";
  }

  return new Date(value).toLocaleString("no-NO", {
    dateStyle: "short",
    timeStyle: "short"
  });
}

function statusClass(status) {
  return `status-badge status-${status.toLowerCase().replaceAll(" ", "-")}`;
}

function IncidentTable({
  incidents,
  canUpdateStatus,
  canAddLog,
  canViewLogs,
  assignees,
  onStatusChange,
  onAssigneeChange,
  onViewLogs,
  onAddLog
}) {
  const [logText, setLogText] = useState({});

  if (incidents.length === 0) {
    return <p>Ingen hendelser funnet.</p>;
  }

  async function handleAddLog(incidentId) {
    const text = logText[incidentId];

    if (!text || text.trim() === "") {
      return;
    }

    await onAddLog(incidentId, text.trim());
    setLogText({ ...logText, [incidentId]: "" });
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Tittel</th>
            <th>Beskrivelse</th>
            <th>Kategori</th>
            <th>Opprettet</th>
            <th>Status</th>
            <th>Kritikalitet</th>
            <th>Laget av</th>
            <th>Ansvarlig</th>
            {(canUpdateStatus || canAddLog || canViewLogs) && <th>Tiltak</th>}
          </tr>
        </thead>
        <tbody>
          {incidents.map((incident) => (
            <tr key={incident.incident_id}>
              <td>{incident.title}</td>
              <td className="description-cell">{incident.description}</td>
              <td>{incident.category_name || incident.category_id}</td>
              <td>{formatDate(incident.created_at)}</td>
              <td>
                {canUpdateStatus ? (
                  <select
                    value={incident.status}
                    onChange={(event) => onStatusChange(incident.incident_id, event.target.value)}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className={statusClass(incident.status)}>{incident.status}</span>
                )}
              </td>
              <td>
                <span className={`criticality criticality-${incident.criticality}`}>
                  {incident.criticality}
                </span>
              </td>
              <td>{incident.created_by_name || incident.created_by || "Ukjent"}</td>
              <td>
                {canUpdateStatus ? (
                  <select
                    value={incident.assigned_to || ""}
                    onChange={(event) => onAssigneeChange(incident.incident_id, event.target.value)}
                  >
                    <option value="">Ikke tildelt</option>
                    {assignees.map((assignee) => (
                      <option key={assignee.user_id} value={assignee.user_id}>
                        {assignee.full_name}
                      </option>
                    ))}
                  </select>
                ) : (
                  incident.assigned_to_name || "Ikke tildelt"
                )}
              </td>
              {(canUpdateStatus || canAddLog || canViewLogs) && (
                <td>
                  {canViewLogs && (
                    <button className="secondary-button" type="button" onClick={() => onViewLogs(incident.incident_id)}>
                      Vis logg
                    </button>
                  )}
                  {canAddLog && (
                    <div className="inline-form">
                      <input
                        value={logText[incident.incident_id] || ""}
                        onChange={(event) =>
                          setLogText({
                            ...logText,
                            [incident.incident_id]: event.target.value
                          })
                        }
                        placeholder="Skriv tiltak"
                      />
                      <button type="button" onClick={() => handleAddLog(incident.incident_id)}>
                        Legg til
                      </button>
                    </div>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default IncidentTable;
