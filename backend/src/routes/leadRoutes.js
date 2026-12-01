const express = require('express');
const { body } = require('express-validator');
const {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  updateLeadStatus,
  softDeleteLead,
} = require('../controllers/leadController');
const { protect } = require('../middleware/authMiddleware');
const { LEAD_STATUSES } = require('../models/Lead');

const router = express.Router();

const leadValidation = [
  body('name').trim().notEmpty().withMessage('Lead name is required'),
  body('email').trim().isEmail().withMessage('Valid email is required'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('status').optional().isIn(LEAD_STATUSES).withMessage('Invalid lead status'),
  body('assignedTo').notEmpty().withMessage('Assigned user is required'),
];

router.use(protect);

router.route('/').get(getLeads).post(leadValidation, createLead);
router.route('/:id').get(getLeadById).put(leadValidation, updateLead).delete(softDeleteLead);
router.patch('/:id/status', updateLeadStatus);

module.exports = router;