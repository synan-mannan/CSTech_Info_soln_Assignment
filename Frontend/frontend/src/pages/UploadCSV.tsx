import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';

const UploadCSV: React.FC = () => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        setError('');
        setSuccess('');

        if (!file) return;

        const validExtensions = ['.csv', '.xlsx', '.xls'];
        const fileName = file.name.toLowerCase();
        const isValidExtension = validExtensions.some(ext => fileName.endsWith(ext));

        if (!isValidExtension) {
            setError('Please select a valid file (.csv, .xlsx, .xls)');
            setSelectedFile(null);
            return;
        }

        setSelectedFile(file);
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            setError('Please select a file first');
            return;
        }

        setError('');
        setSuccess('');
        setLoading(true);

        const formData = new FormData();
        formData.append('file', selectedFile);

        try {
            await api.post('/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setSuccess('File uploaded and distributed successfully!');
            setSelectedFile(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message || 'Failed to upload file');
            } else {
                setError('Failed to upload file');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <Link to="/dashboard" className="back-link">← Back to Dashboard</Link>
                <h1>Upload CSV</h1>
            </div>

            <div className="form-card">
                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}

                <div className="upload-area">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv,.xlsx,.xls"
                        onChange={handleFileChange}
                        className="file-input"
                        id="file-upload"
                    />
                    <label htmlFor="file-upload" className="file-label">
                        {selectedFile ? selectedFile.name : 'Choose a file (.csv, .xlsx, .xls)'}
                    </label>
                </div>

                {selectedFile && (
                    <div className="file-info">
                        <p>Selected: {selectedFile.name}</p>
                        <p>Size: {(selectedFile.size / 1024).toFixed(2)} KB</p>
                    </div>
                )}

                <button
                    onClick={handleUpload}
                    className="btn-primary"
                    disabled={loading || !selectedFile}
                >
                    {loading ? 'Uploading...' : 'Upload and Distribute'}
                </button>
            </div>
        </div>
    );
};

export default UploadCSV;
