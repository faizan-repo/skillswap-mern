import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container py-5 text-center my-5">
      <h1 className="display-3 fw-bold text-primary">404</h1>
      <h2 className="h4 fw-bold mb-2">Page Not Found</h2>
      <p className="text-muted mb-4">
        The page you are looking for does not exist or may have been moved.
      </p>
      <div className="d-flex justify-content-center gap-2">
        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
        <Link to="/skills" className="btn btn-outline-secondary">
          Browse Skills
        </Link>
      </div>
    </div>
  );
}
