const { validationResult } = require('express-validator');
const { Task, TASK_STATUSES } = require('../models/Task');
const { Lead } = require('../models/Lead');
const User = require('../models/User');

const createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { title, lead, assignedTo, dueDate, status } = req.body;

    const foundLead = await Lead.findOne({ _id: lead, isDeleted: false });
    if (!foundLead) {
      return res.status(400).json({ message: 'Active lead not found' });
    }

    const assignee = await User.findById(assignedTo);
    if (!assignee) {
      return res.status(400).json({ message: 'Assigned user does not exist' });
    }

    const task = await Task.create({
      title: title.trim(),
      lead: foundLead._id,
      assignedTo: assignee._id,
      dueDate: new Date(dueDate),
      status: status || 'Pending',
      createdBy: req.user._id,
    });

    const populated = await Task.findById(task._id)
      .populate('lead', 'name email status')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    res.status(201).json({ task: populated });
  } catch (error) {
    next(error);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find()
      .populate('lead', 'name email status')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ dueDate: 1, createdAt: -1 });

    res.json({ tasks });
  } catch (error) {
    next(error);
  }
};

const updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!TASK_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid task status' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const isAssignedUser = task.assignedTo.toString() === req.user._id.toString();
    if (!isAssignedUser) {
      return res.status(403).json({
        message: 'Forbidden: Only the assigned user can update this task status',
      });
    }

    task.status = status;
    await task.save();

    const populated = await Task.findById(task._id)
      .populate('lead', 'name email status')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    res.json({ task: populated });
  } catch (error) {
    next(error);
  }
};

module.exports = { createTask, getTasks, updateTaskStatus };