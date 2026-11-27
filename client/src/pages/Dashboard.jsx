import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { requestsApi, skillsApi } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { getStatusBadgeClass } from '../services/constants';

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mySkills, setMySkills] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const [skillsRes, incomingRes, outgoingRes] = await Promise.all([
          skillsApi.getMine(),
          requestsApi.getIncoming(),
          requestsApi.getOutgoing(),
        ]);

        if (!cancelled) {
          setMySkills(skillsRes.skills || []);
          setIncoming(incomingRes.requests || []);
          setOutgoing(outgoingRes.requests || []);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load dashboard summary.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadKey((prev) => prev + 1);
  };

  const allRequests = [...incoming, ...outgoing];
  const pendingCount = allRequests.filter((r) => r.status === 'pending').length;
  const acceptedCount = allRequests.filter((r) => r.status === 'accepted').length;
  const rejectedCount = allRequests.filter((r) => r.status === 'rejected').length;

  return (
    <div className="container py-4 py-md-5">
      {/* Header & Quick Actions */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Welcome back, {user?.name}</h1>
          <p className="text-muted mb-0">
            Here is an overview of your published skills and learning requests.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Link to="/add-skill" className="btn btn-primary">
            + Add New Skill
          </Link>
          <Link to="/skills" className="btn btn-outline-primary">
            Browse Marketplace
          </Link>
        </div>
      </div>

      <ErrorMessage message={error} onRetry={handleRetry} />

      {loading ? (
        <LoadingSpinner message="Loading dashboard statistics..." />
      ) : (
        <>
          {/* Primary Summary Cards */}
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <div className="text-muted small fw-semibold mb-1">
                    My Published Skills
                  </div>
                  <div className="display-6 fw-bold text-primary">{mySkills.length}</div>
                  <Link to="/my-skills" className="small text-decoration-none">
                    Manage skills &rarr;
                  </Link>
                </div>
              </div>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <div className="text-muted small fw-semibold mb-1">
                    Incoming Requests
                  </div>
                  <div className="display-6 fw-bold text-dark">{incoming.length}</div>
                  <Link to="/my-requests" className="small text-decoration-none">
                    Review incoming &rarr;
                  </Link>
                </div>
              </div>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <div className="text-muted small fw-semibold mb-1">
                    Outgoing Requests
                  </div>
                  <div className="display-6 fw-bold text-dark">{outgoing.length}</div>
                  <Link to="/my-requests" className="small text-decoration-none">
                    Track outgoing &rarr;
                  </Link>
                </div>
              </div>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <div className="text-muted small fw-semibold mb-2">
                    Request Status Breakdown
                  </div>
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Pending</span>
                    <span className="badge bg-warning text-dark">{pendingCount}</span>
                  </div>
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Accepted</span>
                    <span className="badge bg-success">{acceptedCount}</span>
                  </div>
                  <div className="d-flex justify-content-between small">
                    <span>Rejected</span>
                    <span className="badge bg-danger">{rejectedCount}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity Lists */}
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-header bg-white border-bottom d-flex justify-content-between align-items-center py-3">
                  <h5 className="mb-0 fw-bold">Recent Incoming Requests</h5>
                  <Link to="/my-requests" className="small text-decoration-none">
                    View all
                  </Link>
                </div>
                <div className="card-body">
                  {incoming.length === 0 ? (
                    <p className="text-muted small mb-0">
                      No incoming learning requests yet. Publish detailed skills so
                      students can reach out!
                    </p>
                  ) : (
                    <ul className="list-group list-group-flush">
                      {incoming.slice(0, 4).map((reqItem) => (
                        <li
                          key={reqItem._id}
                          className="list-group-item px-0 d-flex justify-content-between align-items-start gap-2"
                        >
                          <div>
                            <div className="fw-semibold">
                              {reqItem.skill?.title || 'Skill'}
                            </div>
                            <div className="small text-muted">
                              From {reqItem.requester?.name || 'Student'}
                            </div>
                          </div>
                          <span
                            className={`badge text-capitalize ${getStatusBadgeClass(
                              reqItem.status
                            )}`}
                          >
                            {reqItem.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-header bg-white border-bottom d-flex justify-content-between align-items-center py-3">
                  <h5 className="mb-0 fw-bold">Recent Outgoing Requests</h5>
                  <Link to="/my-requests" className="small text-decoration-none">
                    View all
                  </Link>
                </div>
                <div className="card-body">
                  {outgoing.length === 0 ? (
                    <p className="text-muted small mb-0">
                      You have not sent any learning requests yet. Browse the skill
                      marketplace to get started!
                    </p>
                  ) : (
                    <ul className="list-group list-group-flush">
                      {outgoing.slice(0, 4).map((reqItem) => (
                        <li
                          key={reqItem._id}
                          className="list-group-item px-0 d-flex justify-content-between align-items-start gap-2"
                        >
                          <div>
                            <div className="fw-semibold">
                              {reqItem.skill?.title || 'Skill'}
                            </div>
                            <div className="small text-muted">
                              To {reqItem.receiver?.name || 'Student'}
                            </div>
                          </div>
                          <span
                            className={`badge text-capitalize ${getStatusBadgeClass(
                              reqItem.status
                            )}`}
                          >
                            {reqItem.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
