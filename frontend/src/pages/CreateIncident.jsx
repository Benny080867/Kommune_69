import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createIncident, getAssignees, getCurrentUser } from "../services/api.js";

const categories = [
  { id: 1, name: "Nettverk" },
  { id: 2, name: "Server" },
  { id: 3, name: "Sikkerhet" },
  { id: 4, name: "Programvare" },
  { id: 5, name: "Annet" }
];

function CreateIncident() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("1");
  const [criticality, setCriticality] = useState("3");
  const [assignedTo, setAssignedTo] = useState("");
  const [assignees, setAssignees] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const user = getCurrentUser();
  const canCreateIncident = [2, 3].includes(Number(user?.role_id));

  useEffect(() => {
    async function loadAssignees() {
      if (!canCreateIncident) {
        return;
      }

      try {
        const data = await getAssignees();
        setAssignees(data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadAssignees();
  }, [canCreateIncident]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await createIncident({
        title,
        description,
        category_id: Number(categoryId),
        criticality: Number(criticality),
        assigned_to: assignedTo ? Number(assignedTo) : null
      });

      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-card narrow">
      <h1>Opprett hendelse</h1>
      {!canCreateIncident && (
        <p className="error">Du har ikke tilgang til å opprette hendelser.</p>
      )}
      {canCreateIncident && (
      <form onSubmit={handleSubmit}>
        <label htmlFor="title">Tittel</label>
        <input
          id="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />

        <label htmlFor="description">Beskrivelse</label>
        <textarea
          id="description"
          rows="5"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          required
        />

        <label htmlFor="category">Kategori</label>
        <select
          id="category"
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <label htmlFor="criticality">Kritikalitet</label>
        <select
          id="criticality"
          value={criticality}
          onChange={(event) => setCriticality(event.target.value)}
        >
          <option value="1">1 - Lav</option>
          <option value="2">2 - Moderat</option>
          <option value="3">3 - Høy</option>
          <option value="4">4 - Kritisk</option>
          <option value="5">5 - Svært kritisk</option>
        </select>

        <label htmlFor="assignedTo">Ansvarlig person</label>
        <select
          id="assignedTo"
          value={assignedTo}
          onChange={(event) => setAssignedTo(event.target.value)}
        >
          <option value="">Ikke tildelt</option>
          {assignees.map((assignee) => (
            <option key={assignee.user_id} value={assignee.user_id}>
              {assignee.full_name} ({assignee.role_name})
            </option>
          ))}
        </select>

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Lagrer..." : "Opprett"}
        </button>
      </form>
      )}
    </section>
  );
}

export default CreateIncident;
