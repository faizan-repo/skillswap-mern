import { useState } from 'react';
import FormInput from './FormInput';
import ErrorMessage from './ErrorMessage';
import { SKILL_CATEGORIES, SKILL_LEVELS } from '../services/constants';

export default function SkillForm({
  initialValues = {
    title: '',
    category: '',
    level: '',
    description: '',
  },
  onSubmit,
  submitLabel = 'Save Skill',
  submitting = false,
  serverError = '',
  onClearError,
}) {
  const [formData, setFormData] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError && onClearError) {
      onClearError();
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.title.trim() || formData.title.trim().length < 2) {
      nextErrors.title = 'Skill title must be at least 2 characters.';
    }
    if (!formData.category) {
      nextErrors.category = 'Please select a category.';
    }
    if (!formData.level) {
      nextErrors.level = 'Please select an experience level.';
    }
    if (!formData.description.trim() || formData.description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      title: formData.title.trim(),
      category: formData.category,
      level: formData.level,
      description: formData.description.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <ErrorMessage message={serverError} onClose={onClearError} />

      <FormInput
        label="Skill Title"
        name="title"
        value={formData.title}
        onChange={handleChange}
        error={errors.title}
        placeholder="e.g., React.js Fundamentals, Adobe Photoshop Basics"
        required
        disabled={submitting}
      />

      <div className="row">
        <div className="col-md-6">
          <FormInput
            label="Category"
            name="category"
            type="select"
            value={formData.category}
            onChange={handleChange}
            error={errors.category}
            options={SKILL_CATEGORIES}
            required
            disabled={submitting}
          />
        </div>
        <div className="col-md-6">
          <FormInput
            label="Experience Level"
            name="level"
            type="select"
            value={formData.level}
            onChange={handleChange}
            error={errors.level}
            options={SKILL_LEVELS}
            required
            disabled={submitting}
          />
        </div>
      </div>

      <FormInput
        label="Description"
        name="description"
        type="textarea"
        rows={5}
        value={formData.description}
        onChange={handleChange}
        error={errors.description}
        placeholder="Describe what you can teach, topics you cover, and what kind of learner this is ideal for..."
        required
        disabled={submitting}
        helpText="Minimum 10 characters. Clear descriptions attract better skill-exchange matches."
      />

      <button type="submit" className="btn btn-primary px-4" disabled={submitting}>
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
