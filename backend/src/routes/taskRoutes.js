const express = require('express');
const { body } = require('express-validator');
const { createTask, getTasks, updateTaskStatus } = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { TASK_STATUSES } = require('../models/Task');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getTasks)
  .post(
    [
      body('title').trim().notEmpty().withMessage('Task title is required'),
      body('lead').notEmpty().withMessage('Lead selection is required'),
      body('assignedTo').notEmpty().withMessage('Assigned user is required'),
      body('dueDate').notEmpty().withMessage('Due date is required'),
      body('status').optional().isIn(TASK_STATUSES).withMessage('Invalid task status'),
    ],
    createTask
  );

router.patch('/:id/status', updateTaskStatus);

module.exports = router;