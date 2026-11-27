import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Home() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-gradient text-white py-5">
        <div className="container py-4">
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <span className="badge bg-light text-primary fw-semibold mb-3 px-3 py-2">
                Peer-to-Peer Student Learning
              </span>
              <h1 className="display-5 fw-bold mb-3">
                Teach What You Know. Learn What You Need.
              </h1>
              <p className="lead text-light opacity-75 mb-4">
                SkillSwap connects university and college students for mutual skill
                exchange. Know React and want to learn Photoshop? Find a peer who
                teaches Photoshop and wants to learn React.
              </p>

              <div className="d-flex flex-wrap gap-3">
                {isAuthenticated ? (
                  <>
                    <Link to="/dashboard" className="btn btn-light btn-lg fw-semibold">
                      Go to Dashboard
                    </Link>
                    <Link to="/skills" className="btn btn-outline-light btn-lg">
                      Browse Skills
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/register" className="btn btn-light btn-lg fw-semibold">
                      Create Student Account
                    </Link>
                    <Link to="/login" className="btn btn-outline-light btn-lg">
                      Sign In
                    </Link>
                  </>
                )}
              </div>

              {isAuthenticated && (
                <p className="small text-light opacity-75 mt-3 mb-0">
                  Logged in as <strong>{user?.name}</strong>
                </p>
              )}
            </div>

            <div className="col-lg-5">
              <div className="card border-0 shadow-lg text-dark">
                <div className="card-body p-4">
                  <h5 className="fw-bold mb-3">Example Skill Swap</h5>
                  <div className="border rounded p-3 mb-3 bg-light">
                    <div className="small text-primary fw-semibold">Student A Teaches</div>
                    <div className="fw-bold">React.js &amp; Modern Frontend</div>
                    <div className="small text-muted">Wants to learn: UI/UX &amp; Photoshop</div>
                  </div>
                  <div className="text-center text-muted small my-2">
                    &#8597; Connected via Learning Request
                  </div>
                  <div className="border rounded p-3 bg-light">
                    <div className="small text-success fw-semibold">Student B Teaches</div>
                    <div className="fw-bold">Adobe Photoshop &amp; Visual Design</div>
                    <div className="small text-muted">Wants to learn: React.js</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-5">
        <div className="container">
          <div className="text-center mb-4">
            <h2 className="fw-bold">How SkillSwap Works</h2>
            <p className="text-muted">Simple 3-step student collaboration workflow</p>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="card h-100 border-0 shadow-sm">
                <div className="card-body p-4">
                  <span className="badge bg-primary-subtle text-primary mb-2 px-3 py-2">
                    Step 1
                  </span>
                  <h5 className="fw-bold">Publish Your Skills</h5>
                  <p className="text-muted small mb-0">
                    Share topics you are confident teaching along with your experience
                    level and a clear description.
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card h-100 border-0 shadow-sm">
                <div className="card-body p-4">
                  <span className="badge bg-primary-subtle text-primary mb-2 px-3 py-2">
                    Step 2
                  </span>
                  <h5 className="fw-bold">Explore Marketplace</h5>
                  <p className="text-muted small mb-0">
                    Search skills by title and filter by category to discover peers
                    offering what you want to master.
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card h-100 border-0 shadow-sm">
                <div className="card-body p-4">
                  <span className="badge bg-primary-subtle text-primary mb-2 px-3 py-2">
                    Step 3
                  </span>
                  <h5 className="fw-bold">Send &amp; Manage Requests</h5>
                  <p className="text-muted small mb-0">
                    Send personalized learning requests, track pending/accepted
                    statuses, and respond to incoming requests.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
