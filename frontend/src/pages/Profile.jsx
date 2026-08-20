import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const Profile = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState({ firstName: '', lastName: '', phone: '' });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const token = localStorage.getItem('token');
    const API_BASE = 'http://localhost:8086'; // або використовуйте змінну середовища

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE}/api/users/me`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to load profile');
            const data = await response.json();
            setUser(data);
            setFormData({
                firstName: data.firstName || '',
                lastName: data.lastName || '',
                phone: data.phone || ''
            });
        } catch (err) {
            setError('Не вдалося завантажити профіль');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            navigate('/login');
            return;
        }
        fetchProfile();
    }, [token, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError('');
        setSuccess('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        setSuccess('');
        try {
            const response = await fetch(`${API_BASE}/api/users/me`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                throw new Error(data.message || 'Помилка оновлення');
            }
            const updated = await response.json();
            setUser(updated);
            setFormData({
                firstName: updated.firstName || '',
                lastName: updated.lastName || '',
                phone: updated.phone || ''
            });
            setSuccess('Профіль оновлено успішно!');
        } catch (err) {
            setError(err.message || 'Не вдалося оновити профіль');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border" style={{ color: '#8A60C2' }}></div></div>;

    return (
        <div className="container p-5" style={{ maxWidth: '500px' }}>
            <h2 className="fw-bold mb-4">Мій профіль</h2>
            {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}
            {success && <div className="alert alert-success py-2 px-3 small">{success}</div>}
            <form onSubmit={handleSubmit}>
                <div className="mb-3">
                    <label className="form-label fw-bold">Email</label>
                    <input type="email" className="form-control" value={user?.email || ''} disabled />
                </div>
                <div className="mb-3">
                    <label className="form-label fw-bold">Ім'я</label>
                    <input type="text" name="firstName" className="form-control" value={formData.firstName} onChange={handleChange} />
                </div>
                <div className="mb-3">
                    <label className="form-label fw-bold">Прізвище</label>
                    <input type="text" name="lastName" className="form-control" value={formData.lastName} onChange={handleChange} />
                </div>
                <div className="mb-3">
                    <label className="form-label fw-bold">Телефон</label>
                    <input type="text" name="phone" className="form-control" value={formData.phone} onChange={handleChange} />
                </div>
                <button type="submit" className="btn text-white fw-bold w-100 py-2"
                        style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}
                        disabled={saving}>
                    {saving ? 'Збереження...' : 'Зберегти зміни'}
                </button>
            </form>
        </div>
    );
};