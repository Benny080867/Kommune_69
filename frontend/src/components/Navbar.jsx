import { Link, useNavigate } from "react-router-dom";
import { getCurrentUser, isLoggedIn, logout } from "../services/api.js";

function Navbar() {
  const navigate = useNavigate();
  const loggedIn = isLoggedIn();
  const user = getCurrentUser();
  const isAdmin = Number(user?.role_id) === 1;
  const isIt = Number(user?.role_id) === 2;
  const canCreateIncident = [2, 3].includes(Number(user?.role_id));

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link className="brand" to="/">Kommune Incident</Link>

        <div className="nav-links">
          {loggedIn && <Link to="/">Dashboard</Link>}
          {loggedIn && <Link to="/mine-saker">Mine saker</Link>}
          {loggedIn && canCreateIncident && <Link to="/create">Opprett hendelse</Link>}
          {loggedIn && isIt && <Link to="/create-user">Opprett bruker</Link>}
          {loggedIn && isAdmin && <Link to="/users">Brukere</Link>}
          {loggedIn && isAdmin && <Link to="/reports">Rapport</Link>}
          {loggedIn && <Link to="/change-password">Endre passord</Link>}
          {loggedIn ? (
            <button className="link-button" onClick={handleLogout}>Logg ut</button>
          ) : (
            <Link to="/login">Logg inn</Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
