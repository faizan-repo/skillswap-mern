import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { skillsApi } from '../services/api';
import SkillForm from '../components/SkillForm';

export default function AddSkill() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleCreateSkill = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      await skillsApi.create(payload);
      navigate('/my-skills', {
        state: { successMessage: 'Skill published successfully!' },
      });
    } catch (err) {
      setServerError(err.message || 'Failed to publish skill.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4 py-md-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h1 className="h3 fw-bold mb-1">Publish a New Skill</h1>
              <p className="text-muted small mb-0">
                Share what you can teach so other students can send learning requests.
              </p>
            </div>
            <Link to="/my-skills" className="btn btn-outline-secondary btn-sm">
              My Skills
            </Link>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <SkillForm
                onSubmit={handleCreateSkill}
                submitLabel="Publish Skill"
                submitting={submitting}
                serverError={serverError}
                onClearError={() => setServerError('')}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
