const express = require('express');
const {
  getSkills,
  getMySkills,
  getSkillById,
  createSkill,
  updateSkill,
  deleteSkill,
} = require('../controllers/skillController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getSkills);
// Must be defined before '/:id' so 'mine' is not parsed as an ObjectId
router.get('/mine', protect, getMySkills);
router.get('/:id', getSkillById);
router.post('/', protect, createSkill);
router.put('/:id', protect, updateSkill);
router.delete('/:id', protect, deleteSkill);

module.exports = router;
