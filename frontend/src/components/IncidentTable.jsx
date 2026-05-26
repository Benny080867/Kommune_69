function IncidentTable({ incidents }) {
  if (incidents.length === 0) {
    return <p>Ingen kritiske hendelser funnet.</p>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Tittel</th>
            <th>Kategori</th>
            <th>Status</th>
            <th>Kritikalitet</th>
            <th>Ansvarlig</th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((incident) => (
            <tr key={incident.incident_id}>
              <td>{incident.title}</td>
              <td>{incident.category_name || incident.category_id}</td>
              <td>{incident.status}</td>
              <td>{incident.criticality}</td>
              <td>{incident.assigned_to_name || "Ikke tildelt"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default IncidentTable;
