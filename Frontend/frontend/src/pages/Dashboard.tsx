import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import axios from 'axios';

interface TaskStats {
    total: number;
    byStatus: { _id: string; count: number }[];
    byAgent: { agentName: string; count: number }[];
}

interface AgentStats {
    total: number;
    active: number;
    inactive: number;
}

const Dashboard: React.FC = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const [taskStats, setTaskStats] = useState<TaskStats | null>(null);
    const [agentStats, setAgentStats] = useState<AgentStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            // Fetch task stats
            const taskResponse = await api.get('/tasks/stats');
            setTaskStats(taskResponse.data.stats);

            // Fetch agent stats
            const agentResponse = await api.get('/agents');
            const agents = agentResponse.data.agents || [];
            setAgentStats({
                total: agents.length,
                active: agents.filter((a: any) => a.isActive).length,
                inactive: agents.filter((a: any) => !a.isActive).length
            });
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message || 'Failed to fetch stats');
            } else {
                setError('Failed to fetch stats');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getStatusCount = (status: string) => {
        if (!taskStats) return 0;
        const found = taskStats.byStatus.find(s => s._id === status);
        return found ? found.count : 0;
    };

    if (loading) {
        return (
            <div className="dashboard-container">
                <div className="loading-container">
                    <div className="loading-spinner">Loading dashboard...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h1>Admin Dashboard</h1>
                <button onClick={handleLogout} className="btn-logout">
                    Logout
                </button>
            </div>

            {error && <div className="error-message" style={{ margin: '1rem 2rem' }}>{error}</div>}

            {/* Stats Overview */}
            <div className="stats-overview">
                <div className="stat-card">

                    <div className="stat-content">
                        <h3>Total Tasks</h3>
                        <p className="stat-value">{taskStats?.total || 0}</p>
                    </div>
                </div>

                <div className="stat-card">

                    <div className="stat-content">
                        <h3>Total Agents</h3>
                        <p className="stat-value">{agentStats?.total || 0}</p>
                    </div>
                </div>

                <div className="stat-card">

                    <div className="stat-content">
                        <h3>Active Agents</h3>
                        <p className="stat-value">{agentStats?.active || 0}</p>
                    </div>
                </div>

                <div className="stat-card">

                    <div className="stat-content">
                        <h3>Pending Tasks</h3>
                        <p className="stat-value">{getStatusCount('pending')}</p>
                    </div>
                </div>

                <div className="stat-card">

                    <div className="stat-content">
                        <h3>In Progress</h3>
                        <p className="stat-value">{getStatusCount('in_progress')}</p>
                    </div>
                </div>

                <div className="stat-card">

                    <div className="stat-content">
                        <h3>Completed</h3>
                        <p className="stat-value">{getStatusCount('completed')}</p>
                    </div>
                </div>
            </div>

            {/* Task Status Breakdown */}
            <div className="dashboard-insights">
                <div className="insight-card">
                    <h3>Task Status Breakdown</h3>
                    <div className="status-bars">
                        {taskStats?.byStatus.map((status) => (
                            <div key={status._id} className="status-bar-item">
                                <div className="status-label">
                                    <span className={`status-badge status-${status._id}`}>
                                        {status._id.replace('_', ' ').toUpperCase()}
                                    </span>
                                    <span className="status-count">{status.count}</span>
                                </div>
                                <div className="status-bar-container">
                                    <div
                                        className={`status-bar status-${status._id}`}
                                        style={{
                                            width: `${taskStats.total > 0 ? (status.count / taskStats.total) * 100 : 0}%`
                                        }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="insight-card">
                    <h3>Tasks by Agent</h3>
                    {taskStats?.byAgent && taskStats.byAgent.length > 0 ? (
                        <div className="agent-list">
                            {taskStats.byAgent.map((agent, index) => (
                                <div key={index} className="agent-item">
                                    <span className="agent-name">{agent.agentName}</span>
                                    <span className="agent-task-count">{agent.count} tasks</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="no-data">No agents with tasks yet</p>
                    )}
                </div>
            </div>

            {/* Navigation Cards */}
            <div className="dashboard-nav">
                <Link to="/add-agent" className="nav-card">
                    <h2>Add Agent</h2>
                    <p>Create a new agent account</p>
                </Link>

                <Link to="/upload" className="nav-card">
                    <h2>Upload CSV</h2>
                    <p>Upload and distribute CSV file</p>
                </Link>

                <Link to="/tasks" className="nav-card">
                    <h2>View Tasks</h2>
                    <p>View distributed tasks by agent</p>
                </Link>
            </div>
        </div>
    );
};

export default Dashboard;
