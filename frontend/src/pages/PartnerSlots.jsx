import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';

export const PartnerSlots = () => {
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingSlot, setEditingSlot] = useState(null);
    const [formData, setFormData] = useState({
        startTime: '',
        endTime: '',
        maxCapacity: ''
    });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [serverError, setServerError] = useState('');

    const token = localStorage.getItem('token');
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };

    const fetchSlots = async () => {
        setLoading(true);
        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:8086/api/partner/slots', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                throw new Error(`HTTP error ${response.status}`);
            }
            const data = await response.json();
            setSlots(data || []);
        } catch (err) {
            console.error('Помилка завантаження слотів:', err);
            setSlots([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchSlots(); }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
        setServerError('');
    };

    const validate = () => {
        const errs = {};
        if (!formData.startTime) errs.startTime = 'Вкажіть час початку';
        if (!formData.endTime) errs.endTime = 'Вкажіть час завершення';
        if (formData.startTime && formData.endTime && formData.startTime >= formData.endTime) {
            errs.endTime = 'Час завершення має бути пізнішим за час початку';
        }
        if (!formData.maxCapacity || parseInt(formData.maxCapacity) < 1) {
            errs.maxCapacity = 'Максимальна кількість місць має бути не менше 1';
        }
        return errs;
    };

    const resetForm = () => {
        setFormData({ startTime: '', endTime: '', maxCapacity: '' });
        setErrors({});
        setEditingSlot(null);
        setShowForm(false);
        setServerError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setIsSubmitting(true);
        setServerError('');

        const token = localStorage.getItem('token');
        try {
            const url = editingSlot
                ? `http://localhost:8086/api/partner/slots/${editingSlot.id}`
                : 'http://localhost:8086/api/partner/slots';
            const method = editingSlot ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    startTime: formData.startTime,
                    endTime: formData.endTime,
                    maxCapacity: parseInt(formData.maxCapacity, 10)
                })
            });

            if (response.ok) {
                resetForm();
                fetchSlots();
            } else {
                let errorMessage = 'Помилка при збереженні слота';
                try {
                    const data = await response.json();
                    errorMessage = data.message || errorMessage;
                } catch (e) {
                    // якщо тіло відповіді не JSON
                    console.error('Помилка парсингу відповіді:', e);
                }
                setServerError(errorMessage);
            }
        } catch (err) {
            setServerError("Не вдалося з'єднатися з сервером");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (slot) => {
        setEditingSlot(slot);
        setFormData({
            startTime: slot.startTime.slice(0, 16),
            endTime: slot.endTime.slice(0, 16),
            maxCapacity: slot.maxCapacity.toString()
        });
        setErrors({});
        setShowForm(true);
        setServerError('');
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Ви впевнені, що хочете видалити цей слот?')) return;

        try {
            const response = await fetch(`http://localhost:8086/api/partner/slots/${id}`, {
                method: 'DELETE',
                headers
            });
            if (response.ok) {
                fetchSlots();
            } else {
                const data = await response.json().catch(() => ({}));
                alert(data.message || 'Не вдалося видалити слот');
            }
        } catch (err) {
            alert("Не вдалося з'єднатися з сервером");
        }
    };

    const formatDateTime = (iso) => {
        if (!iso) return '';
        return new Date(iso).toLocaleString('uk-UA', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border" style={{ color: '#8A60C2' }}></div></div>;

    return (
        <div className="content-area p-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold text-dark m-0">Розклад прийому</h2>
                <button className="btn text-white fw-bold px-4 py-2"
                        style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}
                        onClick={() => { resetForm(); setShowForm(!showForm); }}>
                    <i className="bi bi-plus-lg me-2"></i>Додати слот
                </button>
            </div>

            {showForm && (
                <div className="bg-white shadow-sm p-4 mb-4" style={{ borderRadius: '12px', maxWidth: '600px' }}>
                    <h6 className="fw-bold mb-3">{editingSlot ? 'Редагувати слот' : 'Новий слот'}</h6>
                    {serverError && <div className="alert alert-danger py-2 px-3 small">{serverError}</div>}
                    <form onSubmit={handleSubmit} noValidate>
                        <div className="row">
                            <div className="col-6 mb-3">
                                <label className="form-label fw-bold">Початок *</label>
                                <input type="datetime-local" name="startTime"
                                       className={`form-control ${errors.startTime ? 'is-invalid' : ''}`}
                                       value={formData.startTime} onChange={handleChange}
                                       disabled={isSubmitting} />
                                {errors.startTime && <div className="invalid-feedback">{errors.startTime}</div>}
                            </div>
                            <div className="col-6 mb-3">
                                <label className="form-label fw-bold">Завершення *</label>
                                <input type="datetime-local" name="endTime"
                                       className={`form-control ${errors.endTime ? 'is-invalid' : ''}`}
                                       value={formData.endTime} onChange={handleChange}
                                       disabled={isSubmitting} />
                                {errors.endTime && <div className="invalid-feedback">{errors.endTime}</div>}
                            </div>
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-bold">Максимум місць *</label>
                            <input type="number" name="maxCapacity"
                                   className={`form-control ${errors.maxCapacity ? 'is-invalid' : ''}`}
                                   placeholder="2" min="1"
                                   value={formData.maxCapacity} onChange={handleChange}
                                   disabled={isSubmitting} />
                            {errors.maxCapacity && <div className="invalid-feedback">{errors.maxCapacity}</div>}
                        </div>
                        <div className="d-flex gap-2">
                            <button type="submit" className="btn text-white fw-bold px-4 py-2"
                                    style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}
                                    disabled={isSubmitting}>
                                {isSubmitting ? 'Збереження...' : (editingSlot ? 'Оновити' : 'Додати')}
                            </button>
                            <button type="button" className="btn btn-secondary px-4 py-2"
                                    onClick={resetForm} disabled={isSubmitting}>
                                Скасувати
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {slots.length === 0 ? (
                <p className="text-muted">У вас поки немає доданих слотів.</p>
            ) : (
                <div className="d-flex flex-column gap-3">
                    {slots.map((slot) => {
                        const bookedCount = slot.bookedCount || 0;
                        const freeSpots = slot.maxCapacity - bookedCount;
                        return (
                            <div key={slot.id} className="bg-white shadow-sm p-4 d-flex justify-content-between align-items-center"
                                 style={{ borderRadius: '16px' }}>
                                <div>
                                    <div className="d-flex align-items-center gap-3">
                                        <span className="fw-bold">{formatDateTime(slot.startTime)}</span>
                                        <span>—</span>
                                        <span>{formatDateTime(slot.endTime)}</span>
                                    </div>
                                    <p className="text-muted mb-0" style={{ fontSize: '14px' }}>
                                        Місць: {freeSpots} з {slot.maxCapacity} вільно
                                        {bookedCount > 0 && <span className="ms-2 text-warning">(заброньовано {bookedCount})</span>}
                                    </p>
                                </div>
                                <div className="d-flex gap-2">
                                    <button className="btn btn-outline-secondary btn-sm" onClick={() => handleEdit(slot)}>
                                        <i className="bi bi-pencil"></i>
                                    </button>
                                    <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(slot.id)}>
                                        <i className="bi bi-trash"></i>
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};