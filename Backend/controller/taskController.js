/**
 * Task Controller
 * Handles task distribution and retrieval
 */

const Task = require("../models/Task");
const Agent = require("../models/Agent");
const { distributeTasks } = require("../services/distributionService");

/**
 * @desc    Get all tasks grouped by agent
 * @route   GET /api/tasks
 * @access  Private
 */
const getTasks = async (req, res, next) => {
  try {
    // Pagination parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get total count
    const total = await Task.countDocuments();

    // Get paginated tasks
    const tasks = await Task.find()
      .populate("agent", "name email")
      .sort({ assignedAt: -1 })
      .skip(skip)
      .limit(limit);

    // Group tasks by agent
    const tasksByAgent = tasks.reduce((acc, task) => {
      const agentId = task.agent._id.toString();
      if (!acc[agentId]) {
        acc[agentId] = {
          agent: task.agent,
          tasks: [],
        };
      }
      acc[agentId].tasks.push(task);
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      count: tasks.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      groupedByAgent: Object.values(tasksByAgent),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get tasks for a specific agent
 * @route   GET /api/tasks/agent/:agentId
 * @access  Private
 */
const getTasksByAgent = async (req, res, next) => {
  try {
    // Pagination parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get total count for the agent
    const total = await Task.countDocuments({ agent: req.params.agentId });

    // Get paginated tasks for the agent
    const tasks = await Task.find({ agent: req.params.agentId })
      .populate("agent", "name email")
      .sort({ assignedAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: tasks.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload CSV and distribute tasks
 * @route   POST /api/tasks/upload
 * @access  Private
 */
const uploadTasks = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a file" });
    }

    const parsedData = req.body.parsedData || [];

    if (parsedData.length === 0) {
      return res.status(400).json({ message: "No valid data found in file" });
    }

    // Get all active agents
    const agents = await Agent.find({ isActive: true }).sort({ createdAt: 1 });

    if (agents.length === 0) {
      return res.status(400).json({
        message: "No active agents available. Please add agents first.",
      });
    }

    // Distribute tasks among agents
    const distributedTasks = distributeTasks(parsedData, agents);

    // Save tasks to database
    const tasksToCreate = distributedTasks.map((task) => ({
      firstName: task.firstName,
      phone: task.phone,
      notes: task.notes,
      agent: task.agentId,
    }));

    const tasks = await Task.insertMany(tasksToCreate);

    // Populate agent info for response
    const populatedTasks = await Task.find({
      _id: { $in: tasks.map((t) => t._id) },
    }).populate("agent", "name email");

    res.status(201).json({
      success: true,
      message: `Successfully distributed ${tasks.length} tasks among ${agents.length} agents`,
      count: tasks.length,
      tasks: populatedTasks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update task status
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
const updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const validStatuses = ["pending", "in_progress", "completed", "failed"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    task.status = status;

    if (status === "completed") {
      task.completedAt = new Date();
    }

    await task.save();

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get task statistics
 * @route   GET /api/tasks/stats
 * @access  Private
 */
const getTaskStats = async (req, res, next) => {
  try {
    const totalTasks = await Task.countDocuments();

    const statusCounts = await Task.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const agentTaskCounts = await Task.aggregate([
      {
        $group: {
          _id: "$agent",
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "agents",
          localField: "_id",
          foreignField: "_id",
          as: "agentInfo",
        },
      },
      {
        $unwind: "$agentInfo",
      },
      {
        $project: {
          agentName: "$agentInfo.name",
          count: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        total: totalTasks,
        byStatus: statusCounts,
        byAgent: agentTaskCounts,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTasksByAgent,
  uploadTasks,
  updateTaskStatus,
  getTaskStats,
};
