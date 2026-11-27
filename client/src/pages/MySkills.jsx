import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { skillsApi } from '../services/api';
import SkillCard from '../components/SkillCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';

export default function MySkills() {
  const location = useLocation();
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState(
    location.state?.successMessage || ''
  );
  const [skillToDelete, setSkillToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadMySkills = async () => {
      try {
        const data = await skillsApi.getMine();
        if (!cancelled) {
          setSkills(data.skills || []);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load your skills.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadMySkills();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadKey((prev) => prev + 1);
  };

  const handleConfirmDelete = async () => {
    if (!skillToDelete) return;
    setDeleting(true);
    setError('');
    try {
      await skillsApi.remove(skillToDelete._id);
      setSkills((prev) => prev.filter((item) => item._id !== skillToDelete._id));
      setSuccessMsg(`Deleted "${skillToDelete.title}" successfully.`);
      setSkillToDelete(null);
    } catch (err) {
      setError(err.message || 'Failed to delete skill.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="container py-4 py-md-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">My Published Skills</h1>
          <p className="text-muted mb-0">
            Edit or remove skills you offer to fellow students.
          </p>
        </div>
        <Link to="/add-skill" className="btn btn-primary">
          + Add New Skill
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

      {/* Delete Confirmation Alert Banner */}
      {skillToDelete && (
        <div className="alert alert-warning border d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <strong>Confirm Deletion:</strong> Are you sure you want to delete{' '}
            <strong>&ldquo;{skillToDelete.title}&rdquo;</strong>? Any related learning
            requests for this skill will also be removed.
          </div>
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={deleting}
              onClick={handleConfirmDelete}
            >
              {deleting ? 'Deleting...' : 'Yes, Delete'}
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              disabled={deleting}
              onClick={() => setSkillToDelete(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingSpinner message="Loading your published skills..." />
      ) : skills.length === 0 ? (
        <div className="card border-0 shadow-sm text-center py-5">
          <div className="card-body">
            <h5 className="fw-bold mb-2">You Have Not Published Any Skills Yet</h5>
            <p className="text-muted small mb-3">
              Publish a skill you are good at to start receiving learning requests.
            </p>
            <Link to="/add-skill" className="btn btn-primary btn-sm">
              Publish Your First Skill
            </Link>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {skills.map((skill) => (
            <div key={skill._id} className="col-md-6 col-lg-4">
              <SkillCard
                skill={skill}
                actions={
                  <>
                    <Link
                      to={`/edit-skill/${skill._id}`}
                      className="btn btn-outline-secondary btn-sm"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => setSkillToDelete(skill)}
                    >
                      Delete
                    </button>
                  </>
                }
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
