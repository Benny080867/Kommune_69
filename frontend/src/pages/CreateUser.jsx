import { useState } from "react";
import { createUser, getCurrentUser } from "../services/api.js";

const roles = [
  { id: 1, name: "Administrasjon" },
  { id: 2, name: "IT-avdeling" },
  { id: 3, name: "Driftspersonell" }
];

function CreateUser() {
  const currentUser = getCurrentUser();
  const isIt = Number(currentUser?.role_id) === 2;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [roleId, setRoleId] = useState("3");
  const [password, setPassword] = useState("Passord123");
  const [active, setActive] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      await createUser({
        full_name: fullName,
        email,
        role_id: Number(roleId),
        password,
        active
      });

      setMessage("Bruker opprettet. Brukeren blir bedt om aa endre passord ved innlogging.");
      setFullName("");
      setEmail("");
      setRoleId("3");
      setPassword("Passord123");
      setActive(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-card narrow">
      <h1>Opprett bruker</h1>
      {!isIt && <p className="error">Kun IT-avdelingen kan opprette brukere.</p>}

      {isIt && (
        <form onSubmit={handleSubmit}>
          <label htmlFor="fullName">Fullt navn</label>
          <input
            id="fullName"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
          />

          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="roleId">Rolle</label>
          <select
            id="roleId"
            value={roleId}
            onChange={(event) => setRoleId(event.target.value)}
          >
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>

          <label htmlFor="password">Standardpassord</label>
          <input
            id="password"
            type="text"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={active}
              onChange={(event) => setActive(event.target.checked)}
            />
            Aktiv bruker
          </label>

          {message && <p className="success">{message}</p>}
          {error && <p className="error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Oppretter..." : "Opprett bruker"}
          </button>
        </form>
      )}
    </section>
  );
}

export default CreateUser;
