import { useEffect, useState } from "react";
import IncidentTable from "../components/IncidentTable.jsx";
import { getCriticalIncidents } from "../services/api.js";

function Dashboard() {
  const [incidents, setIncidents] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadIncidents() {
      try {
        const data = await getCriticalIncidents();
        setIncidents(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadIncidents();
  }, []);

  return (
    <section className="page-card">
      <div className="page-header">
        <div>
          <h1>Kritiske hendelser</h1>
          <p>Hendelser med kritikalitet 3 eller høyere.</p>
        </div>
      </div>

      {loading && <p>Laster hendelser...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && <IncidentTable incidents={incidents} />}
    </section>
  );
}

export default Dashboard;
