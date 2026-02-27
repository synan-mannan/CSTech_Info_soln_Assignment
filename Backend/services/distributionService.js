/**
 * Distribution Service
 * Handles task distribution logic among agents
 */

/**
 * Distribute tasks equally among agents
 * If not evenly divisible, remaining tasks are distributed sequentially
 *
 * @param {Array} tasks - Array of task objects
 * @param {Array} agents - Array of agent objects
 * @returns {Array} - Tasks with assigned agent IDs
 */
const distributeTasks = (tasks, agents) => {
  if (!tasks || tasks.length === 0) {
    return [];
  }

  if (!agents || agents.length === 0) {
    throw new Error("No agents available for distribution");
  }

  const numberOfAgents = agents.length;
  const totalTasks = tasks.length;

  // Calculate base tasks per agent
  const baseTasksPerAgent = Math.floor(totalTasks / numberOfAgents);
  const remainder = totalTasks % numberOfAgents;

  // Initialize result array
  const distributedTasks = [];

  // Track current agent index
  let agentIndex = 0;

  // Distribute tasks
  tasks.forEach((task, index) => {
    // Calculate how many tasks this agent should get
    // First 'remainder' agents get one extra task
    const extraTask = agentIndex < remainder ? 1 : 0;
    const tasksForThisAgent = baseTasksPerAgent + extraTask;

    // Assign task to current agent
    distributedTasks.push({
      ...task,
      agentId: agents[agentIndex]._id,
      agentName: agents[agentIndex].name,
    });

    // Check if we need to move to next agent
    const tasksAssignedSoFar = index + 1;
    if (tasksAssignedSoFar % tasksForThisAgent === 0) {
      agentIndex++;
    }
  });

  return distributedTasks;
};

/**
 * Get distribution statistics
 *
 * @param {Array} tasks - Array of distributed tasks
 * @param {Array} agents - Array of agent objects
 * @returns {Object} - Distribution statistics
 */
const getDistributionStats = (tasks, agents) => {
  const stats = {
    totalTasks: tasks.length,
    totalAgents: agents.length,
    distribution: [],
  };

  agents.forEach((agent) => {
    const agentTasks = tasks.filter(
      (t) => t.agentId.toString() === agent._id.toString(),
    );
    stats.distribution.push({
      agentId: agent._id,
      agentName: agent.name,
      taskCount: agentTasks.length,
      percentage: ((agentTasks.length / tasks.length) * 100).toFixed(2),
    });
  });

  return stats;
};

module.exports = {
  distributeTasks,
  getDistributionStats,
};
