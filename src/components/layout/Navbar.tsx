import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About", end: false },
  { to: "/projects", label: "Projects", end: false },
];

export default function Navbar() {
  return (
    <header className="site-header">
      <NavLink className="wordmark" to="/" aria-label="Your Name, home">
        <span className="wordmark-mark" aria-hidden="true">
          y.
        </span>
        <span>Your Name</span>
      </NavLink>
      <nav className="main-nav" aria-label="Main navigation">
        {links.map(({ to, label, end }) => (
          <NavLink
            key={to}
            className={({ isActive }) =>
              isActive ? "nav-link nav-link-active" : "nav-link"
            }
            to={to}
            end={end}
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
