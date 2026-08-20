import React, { useState, useEffect } from 'react';

export const EditServiceCenterModal = ({ show, center, onClose, onUpdated }) => {
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        workingHoursStart: '',
        workingHoursEnd: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (center) {
            setFormData({
                name: center.name || '',
                address: center.address || '',
                workingHoursStart: center.workingHoursStart || '',
                workingHoursEnd: center.workingHoursEnd || ''
            });
        }
    }, [center]);

    if (!show) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        const token = localStorage.getItem('token');

        try {
            const response = await fetch(`http://localhost:8086/api/admin/service-centers/${center.id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                const updated = await response.json();
                onUpdated(updated);
                onClose();
            } else {
                const data = await response.json().catch(() => ({}));
                setError(data.message || 'Не вдалося зберегти зміни');
            }
        } catch (err) {
            setError("Не вдалося з'єднатися з сервером");
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="modal-backdrop d-flex align-items-center justify-content-center"
             style={{
                 position: 'fixed',
                 top: 0,
                 left: 0,
                 width: '100vw',
                 height: '100vh',
                 backgroundColor: 'rgba(0,0,0,0.4)',
                 zIndex: 1050
             }}>
            <div className="bg-white p-4 shadow-lg position-relative" style={{ width: '420px', borderRadius: '16px' }}>
                <button
                    className="btn-close position-absolute top-0 end-0 m-3 shadow-none"
                    onClick={onClose}
                    disabled={isLoading}
                ></button>

                <h5 className="fw-bold mb-3">Редагувати сервісний центр</h5>

                {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3 text-start">
                        <label className="form-label fw-bold">Назва</label>
                        <input
                            type="text"
                            name="name"
                            className="form-control"
                            value={formData.name}
                            onChange={handleChange}
                            disabled={isLoading}
                        />
                    </div>

                    <div className="mb-3 text-start">
                        <label className="form-label fw-bold">Адреса</label>
                        <input
                            type="text"
                            name="address"
                            className="form-control"
                            value={formData.address}
                            onChange={handleChange}
                            disabled={isLoading}
                        />
                    </div>

                    <div className="row mb-4">
                        <div className="col-6 text-start">
                            <label className="form-label fw-bold">Початок роботи</label>
                            <input
                                type="time"
                                name="workingHoursStart"
                                className="form-control"
                                value={formData.workingHoursStart}
                                onChange={handleChange}
                                disabled={isLoading}
                            />
                        </div>
                        <div className="col-6 text-start">
                            <label className="form-label fw-bold">Кінець роботи</label>
                            <input
                                type="time"
                                name="workingHoursEnd"
                                className="form-control"
                                value={formData.workingHoursEnd}
                                onChange={handleChange}
                                disabled={isLoading}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn text-white fw-bold w-100 py-2"
                        disabled={isLoading}
                        style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}
                    >
                        {isLoading ? 'Збереження...' : 'Зберегти'}
                    </button>
                </form>
            </div>
        </div>
    );
};