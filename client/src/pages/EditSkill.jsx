import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { skillsApi } from '../services/api';
import SkillForm from '../components/SkillForm';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function EditSkill() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const currentUserId = user?._id;

  const [skill, setSkill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadSkill = async () => {
      try {
        const data = await skillsApi.getById(id);
        if (!cancelled) {
          if (data.skill?.owner?._id !== currentUserId) {
            setLoadError('You are not authorized to edit this skill.');
          } else {
            setSkill(data.skill);
            setLoadError('');
          }
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message || 'Could not load skill for editing.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadSkill();

    return () => {
      cancelled = true;
    };
  }, [id, currentUserId]);

  const handleUpdateSkill = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      await skillsApi.update(id, payload);
      navigate('/my-skills', {
        state: { successMessage: 'Skill updated successfully!' },
      });
    } catch (err) {
      setServerError(err.message || 'Failed to update skill.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullPage message="Loading skill details..." />;
  }

  return (
    <div className="container py-4 py-md-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h1 className="h3 fw-bold mb-1">Edit Skill</h1>
              <p className="text-muted small mb-0">
                Update your published skill details.
              </p>
            </div>
            <Link to="/my-skills" className="btn btn-outline-secondary btn-sm">
              &larr; Back to My Skills
            </Link>
          </div>

          {loadError ? (
            <ErrorMessage message={loadError} />
          ) : (
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <SkillForm
                  initialValues={{
                    title: skill.title,
                    category: skill.category,
                    level: skill.level,
                    description: skill.description,
                  }}
                  onSubmit={handleUpdateSkill}
                  submitLabel="Save Changes"
                  submitting={submitting}
                  serverError={serverError}
                  onClearError={() => setServerError('')}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
