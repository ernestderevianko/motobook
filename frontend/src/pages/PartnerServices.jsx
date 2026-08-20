import React, { useState, useEffect } from 'react';

export const PartnerServices = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingService, setEditingService] = useState(null);
    const [formData, setFormData] = useState({ name: '', price: '', description: '' });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [serverError, setServerError] = useState('');

    const token = localStorage.getItem('token');
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };

    const fetchServices = async () => {
        setLoading(true);
        try {
            const response = await fetch('http://localhost:8086/api/partner/services', { headers });
            if (!response.ok) throw new Error(`HTTP error ${response.status}`);
            const data = await response.json();
            setServices(data || []);
        } catch (err) {
            console.error('Помилка завантаження послуг:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchServices(); }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
        setServerError('');
    };

    const validate = () => {
        const errs = {};
        if (!formData.name.trim()) errs.name = 'Вкажіть назву послуги';
        if (!formData.price || parseFloat(formData.price) < 0) {
            errs.price = 'Вкажіть коректну ціну (не менше 0)';
        }
        return errs;
    };

    const resetForm = () => {
        setFormData({ name: '', price: '', description: '' });
        setErrors({});
        setEditingService(null);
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

        try {
            const url = editingService
                ? `http://localhost:8086/api/partner/services/${editingService.id}`
                : 'http://localhost:8086/api/partner/services';
            const method = editingService ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers,
                body: JSON.stringify({
                    name: formData.name,
                    price: parseFloat(formData.price),
                    description: formData.description || ''
                })
            });

            if (response.ok) {
                resetForm();
                fetchServices();
            } else {
                const data = await response.json().catch(() => ({}));
                setServerError(data.message || 'Помилка при збереженні послуги');
            }
        } catch (err) {
            setServerError("Не вдалося з'єднатися з сервером");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (service) => {
        setEditingService(service);
        setFormData({
            name: service.name,
            price: service.price.toString(),
            description: service.description || ''
        });
        setShowForm(true);
        setServerError('');
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Ви впевнені, що хочете видалити цю послугу?')) return;
        try {
            const response = await fetch(`http://localhost:8086/api/partner/services/${id}`, {
                method: 'DELETE',
                headers
            });
            if (response.ok) fetchServices();
            else alert('Не вдалося видалити послугу');
        } catch (err) {
            alert("Не вдалося з'єднатися з сервером");
        }
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border" style={{ color: '#8A60C2' }}></div></div>;

    return (
        <div className="content-area p-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold text-dark m-0">Послуги</h2>
                <button className="btn text-white fw-bold px-4 py-2"
                        style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}
                        onClick={() => { resetForm(); setShowForm(!showForm); }}>
                    <i className="bi bi-plus-lg me-2"></i>Додати послугу
                </button>
            </div>

            {showForm && (
                <div className="bg-white shadow-sm p-4 mb-4" style={{ borderRadius: '12px', maxWidth: '500px' }}>
                    <h6 className="fw-bold mb-3">{editingService ? 'Редагувати послугу' : 'Нова послуга'}</h6>
                    {serverError && <div className="alert alert-danger py-2 px-3 small">{serverError}</div>}
                    <form onSubmit={handleSubmit} noValidate>
                        <div className="mb-3">
                            <label className="form-label fw-bold">Назва *</label>
                            <input type="text" name="name" className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                   value={formData.name} onChange={handleChange} disabled={isSubmitting} />
                            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-bold">Ціна (грн) *</label>
                            <input type="number" step="0.01" min="0" name="price"
                                   className={`form-control ${errors.price ? 'is-invalid' : ''}`}
                                   value={formData.price} onChange={handleChange} disabled={isSubmitting} />
                            {errors.price && <div className="invalid-feedback">{errors.price}</div>}
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-bold">Опис</label>
                            <textarea name="description" className="form-control" rows="2"
                                      value={formData.description} onChange={handleChange} disabled={isSubmitting}></textarea>
                        </div>
                        <div className="d-flex gap-2">
                            <button type="submit" className="btn text-white fw-bold px-4 py-2"
                                    style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}
                                    disabled={isSubmitting}>
                                {isSubmitting ? 'Збереження...' : (editingService ? 'Оновити' : 'Додати')}
                            </button>
                            <button type="button" className="btn btn-secondary px-4 py-2" onClick={resetForm} disabled={isSubmitting}>
                                Скасувати
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {services.length === 0 ? (
                <p className="text-muted">У вас поки немає доданих послуг.</p>
            ) : (
                <div className="d-flex flex-column gap-3">
                    {services.map(s => (
                        <div key={s.id} className="bg-white shadow-sm p-4 d-flex justify-content-between align-items-center"
                             style={{ borderRadius: '16px' }}>
                            <div>
                                <h6 className="fw-bold mb-1">{s.name}</h6>
                                <p className="text-muted mb-1" style={{ fontSize: '14px' }}>Ціна: {s.price} грн</p>
                                {s.description && <p className="text-muted mb-0" style={{ fontSize: '14px' }}>{s.description}</p>}
                            </div>
                            <div className="d-flex gap-2">
                                <button className="btn btn-outline-secondary btn-sm" onClick={() => handleEdit(s)}>
                                    <i className="bi bi-pencil"></i>
                                </button>
                                <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(s.id)}>
                                    <i className="bi bi-trash"></i>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};