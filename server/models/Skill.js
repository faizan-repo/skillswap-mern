const mongoose = require('mongoose');

const SKILL_CATEGORIES = [
  'Web Development',
  'Programming',
  'Data Science & AI',
  'UI/UX & Design',
  'Mobile Development',
  'Database & Cloud',
  'Communication & Soft Skills',
  'Other',
];

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const skillSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Skill title is required'],
      trim: true,
      minlength: [2, 'Skill title must be at least 2 characters'],
      maxlength: [100, 'Skill title cannot exceed 100 characters'],
    },
    category: {
      type: String,
      required: [true, 'Skill category is required'],
      trim: true,
      enum: {
        values: SKILL_CATEGORIES,
        message: 'Please select a valid skill category',
      },
    },
    description: {
      type: String,
      required: [true, 'Skill description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    level: {
      type: String,
      required: [true, 'Experience level is required'],
      enum: {
        values: SKILL_LEVELS,
        message: 'Experience level must be Beginner, Intermediate, or Advanced',
      },
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Skill owner is required'],
    },
  },
  {
    timestamps: true,
  }
);

skillSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Skill', skillSchema);
module.exports.SKILL_CATEGORIES = SKILL_CATEGORIES;
module.exports.SKILL_LEVELS = SKILL_LEVELS;
