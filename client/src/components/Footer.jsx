import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-dark text-light py-4 mt-auto">
      <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
        <div>
          <span className="fw-semibold">SkillSwap</span>
          <span className="text-secondary ms-2 small">
            Student-to-Student Skill Exchange Platform
          </span>
        </div>
        <div className="d-flex align-items-center gap-3 small text-secondary">
          <Link to="/" className="text-secondary text-decoration-none">
            Home
          </Link>
          <Link to="/skills" className="text-secondary text-decoration-none">
            Marketplace
          </Link>
          <Link to="/dashboard" className="text-secondary text-decoration-none">
            Dashboard
          </Link>
          <span>CAP646 MERN Project</span>
        </div>
      </div>
    </footer>
  );
}
