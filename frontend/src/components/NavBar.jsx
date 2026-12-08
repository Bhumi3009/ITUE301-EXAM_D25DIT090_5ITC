import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <span className="brand">📦 SwiftParcel</span>
      <div className="links">
        {!token && <Link to="/">Login</Link>}
        {token && <Link to="/book">Book Parcel</Link>}
        {token && <Link to="/my-parcels">My Parcels</Link>}
        {token && role === 'agent' && <Link to="/agent">Agent Panel</Link>}
        {token && (
          <>
            <span className="user">{customer?.name} ({role})</span>
            <button className="btn small" onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}
