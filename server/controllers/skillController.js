const mongoose = require('mongoose');
const Skill = require('../models/Skill');
const Request = require('../models/Request');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Get all published skills with optional search & category filters
// @route   GET /api/skills
// @access  Public / Authenticated
const getSkills = async (req, res, next) => {
  try {
    const { search = '', category = '' } = req.query;
    const filter = {};

    if (search.trim()) {
      const safePattern = escapeRegex(search.trim());
      filter.$or = [
        { title: { $regex: safePattern, $options: 'i' } },
        { description: { $regex: safePattern, $options: 'i' } },
      ];
    }

    if (category.trim() && category.trim() !== 'All') {
      filter.category = category.trim();
    }

    const skills = await Skill.find(filter)
      .populate('owner', 'name email bio')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: skills.length,
      skills,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get skills published by the logged-in user
// @route   GET /api/skills/mine
// @access  Private
const getMySkills = async (req, res, next) => {
  try {
    const skills = await Skill.find({ owner: req.user._id })
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: skills.length,
      skills,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single skill by ID
// @route   GET /api/skills/:id
// @access  Public / Authenticated
const getSkillById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid skill ID.',
      });
    }

    const skill = await Skill.findById(id).populate('owner', 'name email bio');

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found.',
      });
    }

    res.status(200).json({
      success: true,
      skill,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Publish a new skill
// @route   POST /api/skills
// @access  Private
const createSkill = async (req, res, next) => {
  try {
    const { title, category, description, level } = req.body;

    if (!title || !category || !description || !level) {
      return res.status(400).json({
        success: false,
        message: 'Title, category, description, and experience level are required.',
      });
    }

    const skill = await Skill.create({
      title: title.trim(),
      category: category.trim(),
      description: description.trim(),
      level: level.trim(),
      owner: req.user._id,
    });

    const populatedSkill = await skill.populate('owner', 'name email bio');

    res.status(201).json({
      success: true,
      message: 'Skill published successfully.',
      skill: populatedSkill,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a skill owned by the authenticated user
// @route   PUT /api/skills/:id
// @access  Private (Owner only)
const updateSkill = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid skill ID.',
      });
    }

    const skill = await Skill.findById(id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found.',
      });
    }

    if (skill.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only edit skills that you own.',
      });
    }

    const { title, category, description, level } = req.body;

    if (!title || !category || !description || !level) {
      return res.status(400).json({
        success: false,
        message: 'Title, category, description, and experience level are required.',
      });
    }

    skill.title = title.trim();
    skill.category = category.trim();
    skill.description = description.trim();
    skill.level = level.trim();

    await skill.save();
    const updatedSkill = await skill.populate('owner', 'name email bio');

    res.status(200).json({
      success: true,
      message: 'Skill updated successfully.',
      skill: updatedSkill,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a skill owned by the authenticated user
// @route   DELETE /api/skills/:id
// @access  Private (Owner only)
const deleteSkill = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid skill ID.',
      });
    }

    const skill = await Skill.findById(id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found.',
      });
    }

    if (skill.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only delete skills that you own.',
      });
    }

    await Request.deleteMany({ skill: skill._id });
    await skill.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Skill deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSkills,
  getMySkills,
  getSkillById,
  createSkill,
  updateSkill,
  deleteSkill,
};
