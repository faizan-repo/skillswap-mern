import { Link } from 'react-router-dom';
import { getStatusBadgeClass } from '../services/constants';

export default function RequestCard({
  request,
  type,
  onUpdateStatus,
  updatingId,
}) {
  const isIncoming = type === 'incoming';
  const counterpart = isIncoming ? request.requester : request.receiver;
  const isUpdating = updatingId === request._id;

  return (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <div>
            <span className="badge bg-light text-primary border border-primary-subtle me-2">
              {request.skill?.category || 'Skill'}
            </span>
            <span className="badge bg-secondary-subtle text-secondary-emphasis">
              {request.skill?.level || 'Level'}
            </span>
          </div>
          <span className={`badge text-capitalize ${getStatusBadgeClass(request.status)}`}>
            {request.status}
          </span>
        </div>

        <h5 className="card-title fw-bold mb-1">
          {request.skill ? (
            <Link
              to={`/skills/${request.skill._id}`}
              className="text-decoration-none text-dark"
            >
              {request.skill.title}
            </Link>
          ) : (
            'Deleted Skill'
          )}
        </h5>

        <p className="small text-muted mb-2">
          {isIncoming ? 'From: ' : 'To: '}
          <strong className="text-dark">{counterpart?.name || 'Student'}</strong>
          {counterpart?.email ? ` (${counterpart.email})` : ''}
        </p>

        <div className="bg-light rounded p-2 mb-3 flex-grow-1">
          <div className="small text-secondary fw-semibold mb-1">Message</div>
          <p className="mb-0 small">{request.message}</p>
        </div>

        <div className="d-flex justify-content-between align-items-center mt-auto pt-2 border-top">
          <span className="text-muted" style={{ fontSize: '0.78rem' }}>
            {new Date(request.createdAt).toLocaleDateString()}
          </span>

          {isIncoming && request.status === 'pending' && onUpdateStatus && (
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-success btn-sm"
                disabled={isUpdating}
                onClick={() => onUpdateStatus(request._id, 'accepted')}
              >
                {isUpdating ? 'Saving...' : 'Accept'}
              </button>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                disabled={isUpdating}
                onClick={() => onUpdateStatus(request._id, 'rejected')}
              >
                Reject
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
