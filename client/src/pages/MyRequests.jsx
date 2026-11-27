import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { requestsApi } from '../services/api';
import RequestCard from '../components/RequestCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';

export default function MyRequests() {
  const [activeTab, setActiveTab] = useState('incoming');
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [updatingId, setUpdatingId] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadRequests = async () => {
      try {
        const [inRes, outRes] = await Promise.all([
          requestsApi.getIncoming(),
          requestsApi.getOutgoing(),
        ]);
        if (!cancelled) {
          setIncoming(inRes.requests || []);
          setOutgoing(outRes.requests || []);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load learning requests.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadRequests();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadKey((prev) => prev + 1);
  };

  const handleUpdateStatus = async (requestId, status) => {
    setUpdatingId(requestId);
    setError('');
    setSuccessMsg('');
    try {
      const res = await requestsApi.updateStatus(requestId, status);
      setIncoming((prev) =>
        prev.map((item) => (item._id === requestId ? res.request : item))
      );
      setSuccessMsg(res.message || `Request marked as ${status}.`);
    } catch (err) {
      setError(err.message || 'Failed to update request status.');
    } finally {
      setUpdatingId('');
    }
  };

  const displayedRequests = activeTab === 'incoming' ? incoming : outgoing;

  return (
    <div className="container py-4 py-md-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Learning Requests</h1>
          <p className="text-muted mb-0">
            Respond to incoming requests for your skills and track requests you sent.
          </p>
        </div>
        <Link to="/skills" className="btn btn-outline-primary">
          Browse Marketplace
        </Link>
      </div>

      <SuccessMessage
        message={successMsg}
        onClose={() => setSuccessMsg('')}
      />
      <ErrorMessage
        message={error}
        onClose={() => setError('')}
        onRetry={handleRetry}
      />

      {/* Tabs */}
      <ul className="nav nav-pills mb-4 gap-2">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${activeTab === 'incoming' ? 'active' : ''}`}
            onClick={() => setActiveTab('incoming')}
          >
            Incoming Requests{' '}
            <span className="badge bg-light text-dark ms-1">{incoming.length}</span>
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${activeTab === 'outgoing' ? 'active' : ''}`}
            onClick={() => setActiveTab('outgoing')}
          >
            Outgoing Requests{' '}
            <span className="badge bg-light text-dark ms-1">{outgoing.length}</span>
          </button>
        </li>
      </ul>

      {loading ? (
        <LoadingSpinner message="Loading learning requests..." />
      ) : displayedRequests.length === 0 ? (
        <div className="card border-0 shadow-sm text-center py-5">
          <div className="card-body">
            <h5 className="fw-bold mb-2">
              {activeTab === 'incoming'
                ? 'No Incoming Learning Requests'
                : 'No Outgoing Learning Requests'}
            </h5>
            <p className="text-muted small mb-3">
              {activeTab === 'incoming'
                ? 'When students request to learn one of your published skills, it will appear here.'
                : 'Explore the Skill Marketplace and send a request to learn from a peer.'}
            </p>
            <Link
              to={activeTab === 'incoming' ? '/add-skill' : '/skills'}
              className="btn btn-primary btn-sm"
            >
              {activeTab === 'incoming' ? 'Publish a Skill' : 'Browse Skills'}
            </Link>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {displayedRequests.map((reqItem) => (
            <div key={reqItem._id} className="col-md-6">
              <RequestCard
                request={reqItem}
                type={activeTab}
                onUpdateStatus={handleUpdateStatus}
                updatingId={updatingId}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
