import { Link } from 'react-router-dom';
import { getLevelBadgeClass } from '../services/constants';

export default function SkillCard({ skill, actions }) {
  const shortDescription =
    skill.description?.length > 115
      ? `${skill.description.slice(0, 115)}...`
      : skill.description;

  return (
    <div className="card h-100 shadow-sm border-0 skill-card">
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <span className="badge bg-light text-primary border border-primary-subtle">
            {skill.category}
          </span>
          <span className={`badge ${getLevelBadgeClass(skill.level)}`}>
            {skill.level}
          </span>
        </div>

        <h5 className="card-title fw-bold mb-2">{skill.title}</h5>
        <p className="card-text text-muted small flex-grow-1 mb-3">
          {shortDescription}
        </p>

        <div className="border-top pt-3 mt-auto">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="small text-secondary">
              Offered by <strong className="text-dark">{skill.owner?.name || 'Student'}</strong>
            </span>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <Link
              to={`/skills/${skill._id}`}
              className="btn btn-primary btn-sm flex-grow-1"
            >
              View Details
            </Link>
            {actions}
          </div>
        </div>
      </div>
    </div>
  );
}
