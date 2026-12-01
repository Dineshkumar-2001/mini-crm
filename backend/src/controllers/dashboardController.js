const { Lead } = require('../models/Lead');
const { Task } = require('../models/Task');

const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const [leadStats] = await Lead.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: null,
          totalLeads: { $sum: 1 },
          qualifiedLeads: {
            $sum: { $cond: [{ $eq: ['$status', 'Qualified'] }, 1, 0] },
          },
        },
      },
    ]);

    const [taskStats] = await Task.aggregate([
      {
        $group: {
          _id: null,
          tasksDueToday: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ['$dueDate', startOfDay] },
                    { $lte: ['$dueDate', endOfDay] },
                    { $ne: ['$status', 'Completed'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          completedTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
          },
        },
      },
    ]);

    res.json({
      totalLeads: leadStats ? leadStats.totalLeads : 0,
      qualifiedLeads: leadStats ? leadStats.qualifiedLeads : 0,
      tasksDueToday: taskStats ? taskStats.tasksDueToday : 0,
      completedTasks: taskStats ? taskStats.completedTasks : 0,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };