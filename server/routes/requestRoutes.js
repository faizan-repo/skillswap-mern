const express = require('express');
const {
  createRequest,
  getIncomingRequests,
  getOutgoingRequests,
  updateRequestStatus,
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', createRequest);
router.get('/incoming', getIncomingRequests);
router.get('/outgoing', getOutgoingRequests);
router.patch('/:id/status', updateRequestStatus);

module.exports = router;
