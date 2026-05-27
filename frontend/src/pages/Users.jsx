import { useEffect, useState } from "react";
import { getCurrentUser, getUsers } from "../services/api.js";

function Users() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const currentUser = getCurrentUser();
  const isAdmin = Number(currentUser?.role_id) === 1;

  useEffect(() => {
    async function loadUsers() {
      if (!isAdmin) {
        setError("Du har ikke tilgang til brukerliste");
        setLoading(false);
        return;
      }

      try {
        const data = await getUsers();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
  }, [isAdmin]);

  return (
    <section className="page-card">
      <h1>Brukere</h1>

      {loading && <p>Laster brukere...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Navn</th>
                <th>Email</th>
                <th>Rolle</th>
                <th>Aktiv</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.user_id}>
                  <td>{user.full_name}</td>
                  <td>{user.email}</td>
                  <td>{user.role_name}</td>
                  <td>{user.active ? "Ja" : "Nei"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default Users;
