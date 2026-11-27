import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { requestsApi, skillsApi } from '../services/api';
import { getLevelBadgeClass } from '../services/constants';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';
import FormInput from '../components/FormInput';

export default function SkillDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [skill, setSkill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [message, setMessage] = useState('');
  const [messageError, setMessageError] = useState('');
  const [requestError, setRequestError] = useState('');
  const [requestSuccess, setRequestSuccess] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadSkill = async () => {
      try {
        const data = await skillsApi.getById(id);
        if (!cancelled) {
          setSkill(data.skill);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load skill details.');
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
  }, [id, reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadKey((prev) => prev + 1);
  };

  const isOwner = Boolean(user && skill?.owner?._id === user._id);

  const handleSendRequest = async (e) => {
    e.preventDefault();
    setMessageError('');
    setRequestError('');
    setRequestSuccess('');

    if (!message.trim() || message.trim().length < 5) {
      setMessageError('Please write a message of at least 5 characters.');
      return;
    }

    setSending(true);
    try {
      const res = await requestsApi.create({
        skillId: skill._id,
        message: message.trim(),
      });
      setRequestSuccess(
        res.message || 'Learning request sent! You can track it in My Requests.'
      );
      setMessage('');
    } catch (err) {
      setRequestError(err.message || 'Failed to send learning request.');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullPage message="Loading skill details..." />;
  }

  if (error) {
    return (
      <div className="container py-5">
        <ErrorMessage message={error} onRetry={handleRetry} />
        <Link to="/skills" className="btn btn-outline-secondary mt-2">
          &larr; Back to Marketplace
        </Link>
      </div>
    );
  }

  if (!skill) {
    return null;
  }

  return (
    <div className="container py-4 py-md-5">
      <div className="mb-3">
        <Link to="/skills" className="text-decoration-none small fw-semibold">
          &larr; Back to Skill Marketplace
        </Link>
      </div>

      <div className="row g-4">
        {/* Skill Details Card */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <div className="d-flex flex-wrap gap-2 mb-3">
                <span className="badge bg-light text-primary border border-primary-subtle px-3 py-2">
                  {skill.category}
                </span>
                <span className={`badge px-3 py-2 ${getLevelBadgeClass(skill.level)}`}>
                  {skill.level}
                </span>
              </div>

              <h1 className="h2 fw-bold mb-3">{skill.title}</h1>

              <h6 className="text-uppercase text-muted small fw-bold mb-2">
                About This Skill
              </h6>
              <p className="mb-4" style={{ whiteSpace: 'pre-line' }}>
                {skill.description}
              </p>

              <div className="border-top pt-3">
                <h6 className="text-uppercase text-muted small fw-bold mb-2">
                  Offered By
                </h6>
                <div className="fw-bold">{skill.owner?.name}</div>
                <div className="small text-muted">{skill.owner?.email}</div>
                {skill.owner?.bio && (
                  <p className="small text-secondary mt-2 mb-0">{skill.owner.bio}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Send Learning Request Card */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h4 className="fw-bold mb-2">Send Learning Request</h4>

              {isOwner ? (
                <div>
                  <div className="alert alert-info mb-3">
                    You published this skill, so you cannot send a learning request
                    to yourself.
                  </div>
                  <div className="d-flex gap-2">
                    <Link
                      to={`/edit-skill/${skill._id}`}
                      className="btn btn-outline-primary btn-sm"
                    >
                      Edit This Skill
                    </Link>
                    <Link to="/my-skills" className="btn btn-outline-secondary btn-sm">
                      Go to My Skills
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-muted small mb-3">
                    Introduce yourself to <strong>{skill.owner?.name}</strong> and
                    mention what you want to learn or swap in return.
                  </p>

                  <ErrorMessage
                    message={requestError}
                    onClose={() => setRequestError('')}
                  />
                  <SuccessMessage
                    message={requestSuccess}
                    onClose={() => setRequestSuccess('')}
                  />

                  <form onSubmit={handleSendRequest} noValidate>
                    <FormInput
                      label="Your Message"
                      name="message"
                      type="textarea"
                      rows={4}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (messageError) setMessageError('');
                      }}
                      error={messageError}
                      placeholder="Hi! I'd love to learn this from you. I can teach React/Node.js in exchange..."
                      required
                      disabled={sending}
                    />

                    <button
                      type="submit"
                      className="btn btn-primary w-100 fw-semibold"
                      disabled={sending}
                    >
                      {sending ? 'Sending Request...' : 'Send Learning Request'}
                    </button>
                  </form>

                  {requestSuccess && (
                    <div className="mt-3 text-center">
                      <Link to="/my-requests" className="small fw-semibold">
                        View Request Status in My Requests &rarr;
                      </Link>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
