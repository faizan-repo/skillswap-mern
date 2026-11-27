import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { skillsApi } from '../services/api';
import { SKILL_CATEGORIES } from '../services/constants';
import SkillCard from '../components/SkillCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function BrowseSkills() {
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSkills = useCallback(async (searchValue, categoryValue) => {
    setLoading(true);
    setError('');
    try {
      const data = await skillsApi.getAll({
        search: searchValue,
        category: categoryValue,
      });
      setSkills(data.skills || []);
    } catch (err) {
      setError(err.message || 'Could not load skills.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadSkills(search, category);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, category, loadSkills]);

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
  };

  return (
    <div className="container py-4 py-md-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Skill Marketplace</h1>
          <p className="text-muted mb-0">
            Explore skills offered by fellow students and send learning requests.
          </p>
        </div>
        <Link to="/add-skill" className="btn btn-primary">
          + Publish a Skill
        </Link>
      </div>

      {/* Search & Category Filter */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-md-6">
              <label htmlFor="skill-search" className="form-label fw-semibold small">
                Search by Skill Title or Keyword
              </label>
              <input
                id="skill-search"
                type="search"
                className="form-control"
                placeholder="e.g., React, Photoshop, Python..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="col-md-4">
              <label htmlFor="skill-category" className="form-label fw-semibold small">
                Filter by Category
              </label>
              <select
                id="skill-category"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-2 d-grid">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleResetFilters}
                disabled={!search && category === 'All'}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      <ErrorMessage
        message={error}
        onRetry={() => loadSkills(search, category)}
      />

      {loading ? (
        <LoadingSpinner message="Loading available skills..." />
      ) : skills.length === 0 ? (
        <div className="card border-0 shadow-sm text-center py-5">
          <div className="card-body">
            <h5 className="fw-bold mb-2">No Matching Skills Found</h5>
            <p className="text-muted small mb-3">
              {search || category !== 'All'
                ? 'Try clearing your search keyword or selecting a different category.'
                : 'Be the first student to publish a skill on SkillSwap!'}
            </p>
            {search || category !== 'All' ? (
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={handleResetFilters}
              >
                Clear Filters
              </button>
            ) : (
              <Link to="/add-skill" className="btn btn-primary btn-sm">
                Publish a Skill
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {skills.map((skill) => (
            <div key={skill._id} className="col-md-6 col-lg-4">
              <SkillCard skill={skill} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
