import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';

interface Task {
    _id: string;
    firstName: string;
    phone: string;
    notes: string;
    agent: {
        _id: string;
        name: string;
        email: string;
    };
    createdAt: string;
}

interface GroupedTasks {
    [agentId: string]: {
        agentName: string;
        tasks: Task[];
    };
}

interface PaginationInfo {
    currentPage: number;
    totalPages: number;
    total: number;
    limit: number;
}

const ViewTasks: React.FC = () => {
    const [groupedTasks, setGroupedTasks] = useState<GroupedTasks>({});
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState<PaginationInfo>({
        currentPage: 1,
        totalPages: 1,
        total: 0,
        limit: 10
    });

    useEffect(() => {
        fetchTasks(pagination.currentPage, pagination.limit);
    }, []);

    const fetchTasks = async (page: number, limit: number) => {
        setLoading(true);
        try {
            const response = await api.get(`/tasks?page=${page}&limit=${limit}`);
            const tasks: Task[] = response.data.groupedByAgent;

            const grouped: GroupedTasks = {};
            tasks.forEach((taskGroup: any) => {
                const agentId = taskGroup.agent._id;
                if (!grouped[agentId]) {
                    grouped[agentId] = {
                        agentName: taskGroup.agent.name,
                        tasks: [],
                    };
                }
                grouped[agentId].tasks.push(...taskGroup.tasks);
            });
            setGroupedTasks(grouped);
            setPagination({
                currentPage: response.data.currentPage,
                totalPages: response.data.totalPages,
                total: response.data.total,
                limit: limit
            });
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message || 'Failed to fetch tasks');
            } else {
                setError('Failed to fetch tasks');
            }
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            fetchTasks(newPage, pagination.limit);
        }
    };

    const handleLimitChange = (newLimit: number) => {
        fetchTasks(1, newLimit);
    };

    if (loading) {
        return (
            <div className="page-container">
                <div className="loading-container">
                    <div className="loading-spinner">Loading tasks...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <div className="page-header">
                <Link to="/dashboard" className="back-link">← Back to Dashboard</Link>
                <h1>View Distributed Tasks</h1>
            </div>

            {error && <div className="error-message">{error}</div>}

            {Object.keys(groupedTasks).length === 0 ? (
                <div className="empty-state">
                    <p>No tasks found. Upload a CSV file to distribute tasks.</p>
                </div>
            ) : (
                <>
                    <div className="pagination-info">
                        <span>Showing {pagination.currentPage} of {pagination.totalPages} pages</span>
                        <span>Total: {pagination.total} tasks</span>
                        <select
                            value={pagination.limit}
                            onChange={(e) => handleLimitChange(Number(e.target.value))}
                            className="limit-select"
                        >
                            <option value={5}>5 per page</option>
                            <option value={10}>10 per page</option>
                            <option value={25}>25 per page</option>
                            <option value={50}>50 per page</option>
                        </select>
                    </div>

                    <div className="tasks-container">
                        {Object.entries(groupedTasks).map(([agentId, { agentName, tasks }]) => (
                            <div key={agentId} className="agent-tasks">
                                <h2 className="agent-name">{agentName}</h2>
                                <p className="task-count">{tasks.length} tasks</p>

                                <div className="tasks-table-wrapper">
                                    <table className="tasks-table">
                                        <thead>
                                            <tr>
                                                <th>FirstName</th>
                                                <th>Phone</th>
                                                <th>Notes</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {tasks.map((task) => (
                                                <tr key={task._id}>
                                                    <td>{task.firstName}</td>
                                                    <td>{task.phone}</td>
                                                    <td>{task.notes || '-'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="pagination-controls">
                        <button
                            onClick={() => handlePageChange(1)}
                            disabled={pagination.currentPage === 1}
                            className="pagination-btn"
                        >
                            «« First
                        </button>
                        <button
                            onClick={() => handlePageChange(pagination.currentPage - 1)}
                            disabled={pagination.currentPage === 1}
                            className="pagination-btn"
                        >
                            « Prev
                        </button>

                        <span className="pagination-page-info">
                            Page {pagination.currentPage} of {pagination.totalPages}
                        </span>

                        <button
                            onClick={() => handlePageChange(pagination.currentPage + 1)}
                            disabled={pagination.currentPage === pagination.totalPages}
                            className="pagination-btn"
                        >
                            Next »
                        </button>
                        <button
                            onClick={() => handlePageChange(pagination.totalPages)}
                            disabled={pagination.currentPage === pagination.totalPages}
                            className="pagination-btn"
                        >
                            Last »»
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default ViewTasks;
