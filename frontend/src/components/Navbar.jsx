import { Link, useNavigate } from "react-router-dom";
import { isLoggedIn, logout } from "../services/api.js";

function Navbar() {
  const navigate = useNavigate();
  const loggedIn = isLoggedIn();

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
          {loggedIn && <Link to="/create">Opprett hendelse</Link>}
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
