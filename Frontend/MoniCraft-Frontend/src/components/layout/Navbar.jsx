import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSections } from '../../context/SectionsContext';

const LOGO_URL =
  'https://res.cloudinary.com/l5rpfuut/image/upload/v1796829067/FOLDING-M-Logo_LARGE.png';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isLoggedIn, isOwner, logout } = useAuth();
  const { getTitle } = useSections();
  const navigate = useNavigate();

  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    close();
    navigate('/');
  };

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand" onClick={close}>
        <img src={LOGO_URL} alt="MoniCraft home" className="navbar-logo" />
      </Link>

      <button
        className="hamburger"
        aria-label="Toggle menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        ☰
      </button>

      {open && (
        <nav className="menu">
          <NavLink to="/" onClick={close}>Home</NavLink>
          <NavLink to="/web-development" onClick={close}>{getTitle('webdev')}</NavLink>
          <NavLink to="/graphic-design" onClick={close}>{getTitle('graphicart')}</NavLink>
          <NavLink to="/about" onClick={close}>About Me</NavLink>

          {isOwner && (
            <>
              <NavLink to="/admin/projects" onClick={close}>Manage Projects</NavLink>
              <NavLink to="/admin/users" onClick={close}>Manage Users</NavLink>
            </>
          )}

          {isLoggedIn ? (
            <button onClick={handleLogout}>Logout ({user.username})</button>
          ) : (
            <NavLink to="/login" onClick={close}>Login</NavLink>
          )}
        </nav>
      )}
    </header>
  );
}