export const SKILL_CATEGORIES = [
  'Web Development',
  'Programming',
  'Data Science & AI',
  'UI/UX & Design',
  'Mobile Development',
  'Database & Cloud',
  'Communication & Soft Skills',
  'Other',
];

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const getLevelBadgeClass = (level) => {
  switch (level) {
    case 'Beginner':
      return 'bg-success-subtle text-success-emphasis border border-success-subtle';
    case 'Intermediate':
      return 'bg-primary-subtle text-primary-emphasis border border-primary-subtle';
    case 'Advanced':
      return 'bg-dark-subtle text-dark-emphasis border border-dark-subtle';
    default:
      return 'bg-secondary-subtle text-secondary-emphasis';
  }
};

export const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'accepted':
      return 'bg-success text-white';
    case 'rejected':
      return 'bg-danger text-white';
    case 'pending':
    default:
      return 'bg-warning text-dark';
  }
};
