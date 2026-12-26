import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSections } from '../../context/SectionsContext';

const LOGO_URL =
  'https://res.cloudinary.com/l5rpfuut/image/upload/v1797808638/Cream_Folded_M_2.png';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isLoggedIn, isOwner, logout } = useAuth();
  const { getTitle } = useSections();
  const navigate = useNavigate();

  const toggleRef = useRef(null);

  const close = () => setOpen(false);

  // Escape closes the menu and puts focus back on the menu button
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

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
        ref={toggleRef}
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
          <NavLink to="/about" onClick={close}>About Me</NavLink>
          <NavLink to="/web-development" onClick={close}>{getTitle('webdev')}</NavLink>
          <NavLink to="/graphic-design" onClick={close}>{getTitle('graphicart')}</NavLink>
          <NavLink to="/fine-art" onClick={close}>{getTitle('fineart')}</NavLink>

          {isOwner && (
            <>
              <NavLink to="/admin/projects" onClick={close}>Manage Projects</NavLink>
              <NavLink to="/admin/users" onClick={close}>Manage Users</NavLink>
              <NavLink to="/admin/testimonials" onClick={close}>Manage Testimonials</NavLink>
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