const mongoose = require('mongoose');
const Request = require('../models/Request');
const Skill = require('../models/Skill');

// @desc    Send a learning request for a skill
// @route   POST /api/requests
// @access  Private
const createRequest = async (req, res, next) => {
  try {
    const skillId = req.body.skillId || req.body.skill;
    const { message } = req.body;

    if (!skillId || !mongoose.Types.ObjectId.isValid(skillId)) {
      return res.status(400).json({
        success: false,
        message: 'A valid skill ID is required.',
      });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a short message explaining what you want to learn.',
      });
    }

    const skill = await Skill.findById(skillId);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found.',
      });
    }

    if (skill.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot send a learning request for your own skill.',
      });
    }

    const existingPending = await Request.findOne({
      skill: skill._id,
      requester: req.user._id,
      status: 'pending',
    });

    if (existingPending) {
      return res.status(409).json({
        success: false,
        message: 'You already have a pending learning request for this skill.',
      });
    }

    const request = await Request.create({
      skill: skill._id,
      requester: req.user._id,
      receiver: skill.owner,
      message: message.trim(),
      status: 'pending',
    });

    const populatedRequest = await Request.findById(request._id)
      .populate('skill', 'title category level')
      .populate('requester', 'name email bio')
      .populate('receiver', 'name email bio');

    res.status(201).json({
      success: true,
      message: 'Learning request sent successfully.',
      request: populatedRequest,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get incoming learning requests for the logged-in skill owner
// @route   GET /api/requests/incoming
// @access  Private
const getIncomingRequests = async (req, res, next) => {
  try {
    const requests = await Request.find({ receiver: req.user._id })
      .populate('skill', 'title category level')
      .populate('requester', 'name email bio')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get outgoing learning requests sent by the logged-in student
// @route   GET /api/requests/outgoing
// @access  Private
const getOutgoingRequests = async (req, res, next) => {
  try {
    const requests = await Request.find({ requester: req.user._id })
      .populate('skill', 'title category level')
      .populate('receiver', 'name email bio')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept or reject an incoming learning request
// @route   PATCH /api/requests/:id/status
// @access  Private (Receiver only)
const updateRequestStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request ID.',
      });
    }

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either accepted or rejected.',
      });
    }

    const request = await Request.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Learning request not found.',
      });
    }

    if (request.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Only the intended skill owner can respond to this request.',
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `This request has already been ${request.status}.`,
      });
    }

    request.status = status;
    await request.save();

    const updatedRequest = await Request.findById(request._id)
      .populate('skill', 'title category level')
      .populate('requester', 'name email bio')
      .populate('receiver', 'name email bio');

    res.status(200).json({
      success: true,
      message: `Learning request ${status}.`,
      request: updatedRequest,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getIncomingRequests,
  getOutgoingRequests,
  updateRequestStatus,
};
