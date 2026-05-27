import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { changePassword, getCurrentUser } from "../services/api.js";

function ChangePassword() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Nytt passord og bekreftelse er ikke like");
      return;
    }

    setLoading(true);

    try {
      await changePassword(currentPassword, newPassword);
      const updatedUser = { ...user, must_change_password: false };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setMessage("Passordet er endret");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => navigate("/"), 700);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-card narrow">
      <h1>Endre passord</h1>
      {user?.must_change_password && (
        <p className="error">Du maa endre standardpassordet foer du fortsetter.</p>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="currentPassword">Naaerende passord</label>
        <input
          id="currentPassword"
          type="password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          required
        />

        <label htmlFor="newPassword">Nytt passord</label>
        <input
          id="newPassword"
          type="password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          required
        />

        <label htmlFor="confirmPassword">Bekreft nytt passord</label>
        <input
          id="confirmPassword"
          type="password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
        />

        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Lagrer..." : "Endre passord"}
        </button>
      </form>
    </section>
  );
}

export default ChangePassword;
