/**
 * Agent Controller
 * Handles agent CRUD operations
 */

const Agent = require("../models/Agent");

/**
 * @desc    Get all agents
 * @route   GET /api/agents
 * @access  Private
 */
const getAgents = async (req, res, next) => {
  try {
    // Get all agents (both active and inactive)
    const agents = await Agent.find().select("-password");

    res.status(200).json({
      success: true,
      count: agents.length,
      agents,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single agent
 * @route   GET /api/agents/:id
 * @access  Private
 */
const getAgent = async (req, res, next) => {
  try {
    const agent = await Agent.findById(req.params.id).select("-password");

    if (!agent) {
      return res.status(404).json({ message: "Agent not found" });
    }

    res.status(200).json({
      success: true,
      agent,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new agent
 * @route   POST /api/agents
 * @access  Private
 */
const createAgent = async (req, res, next) => {
  try {
    const { name, email, mobile, password } = req.body;

    // Check if agent already exists
    const existingAgent = await Agent.findOne({ email });
    if (existingAgent) {
      return res
        .status(400)
        .json({ message: "Agent with this email already exists" });
    }

    const agent = await Agent.create({
      name,
      email,
      mobile,
      password,
    });

    res.status(201).json({
      success: true,
      agent: {
        id: agent._id,
        name: agent.name,
        email: agent.email,
        mobile: agent.mobile,
        isActive: agent.isActive,
        createdAt: agent.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update agent
 * @route   PUT /api/agents/:id
 * @access  Private
 */
const updateAgent = async (req, res, next) => {
  try {
    const { name, email, mobile, isActive } = req.body;

    let agent = await Agent.findById(req.params.id);

    if (!agent) {
      return res.status(404).json({ message: "Agent not found" });
    }

    // Check if email is being changed and if it's already taken
    if (email && email !== agent.email) {
      const existingAgent = await Agent.findOne({ email });
      if (existingAgent) {
        return res.status(400).json({ message: "Email already in use" });
      }
    }

    agent = await Agent.findByIdAndUpdate(
      req.params.id,
      { name, email, mobile, isActive },
      { new: true, runValidators: true },
    ).select("-password");

    res.status(200).json({
      success: true,
      agent,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete agent (soft delete)
 * @route   DELETE /api/agents/:id
 * @access  Private
 */
const deleteAgent = async (req, res, next) => {
  try {
    const agent = await Agent.findById(req.params.id);

    if (!agent) {
      return res.status(404).json({ message: "Agent not found" });
    }

    // Soft delete - just set isActive to false
    agent.isActive = false;
    await agent.save();

    res.status(200).json({
      success: true,
      message: "Agent deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAgents,
  getAgent,
  createAgent,
  updateAgent,
  deleteAgent,
};
