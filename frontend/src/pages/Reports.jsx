import { useEffect, useState } from "react";
import { getCurrentUser, getIncidentStats } from "../services/api.js";

function Reports() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const currentUser = getCurrentUser();
  const isAdmin = Number(currentUser?.role_id) === 1;

  useEffect(() => {
    async function loadStats() {
      if (!isAdmin) {
        setError("Du har ikke tilgang til rapporter");
        setLoading(false);
        return;
      }

      try {
        const data = await getIncidentStats();
        setStats(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, [isAdmin]);

  return (
    <section className="page-card">
      <h1>Rapport</h1>

      {loading && <p>Laster statistikk...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && stats && (
        <>
          <div className="summary-grid">
            <div className="summary-box">
              <span>Totalt</span>
              <strong>{stats.total}</strong>
            </div>
            <div className="summary-box">
              <span>Kritiske</span>
              <strong>{stats.critical}</strong>
            </div>
          </div>

          <h2>Status</h2>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Antall</th>
                </tr>
              </thead>
              <tbody>
                {stats.by_status.map((item) => (
                  <tr key={item.status}>
                    <td>{item.status}</td>
                    <td>{item.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>Kritikalitet</h2>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Kritikalitet</th>
                  <th>Antall</th>
                </tr>
              </thead>
              <tbody>
                {stats.by_criticality.map((item) => (
                  <tr key={item.criticality}>
                    <td>{item.criticality}</td>
                    <td>{item.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

export default Reports;
