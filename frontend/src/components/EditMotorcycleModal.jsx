import React, { useState, useEffect } from 'react';

export const EditMotorcycleModal = ({ show, motorcycle, onClose, onUpdate }) => {
    const [formData, setFormData] = useState({ brand: '', model: '', year: '', vin: '' });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (motorcycle) {
            setFormData({
                brand: motorcycle.brand || '',
                model: motorcycle.model || '',
                year: motorcycle.year || '',
                vin: motorcycle.vin || ''
            });
            setErrors({});
        }
    }, [motorcycle]);

    if (!show) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validate = () => {
        const errs = {};
        const currentYear = new Date().getFullYear();
        if (!formData.brand.trim()) errs.brand = "Це поле обов'язкове";
        if (!formData.model.trim()) errs.model = "Це поле обов'язкове";
        if (!formData.year || formData.year < 1980 || formData.year > currentYear) {
            errs.year = `Рік має бути від 1980 до ${currentYear}`;
        }
        if (!formData.vin || formData.vin.length !== 17) {
            errs.vin = "VIN має містити рівно 17 символів";
        }
        return errs;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setIsLoading(true);
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:8085/api/motorcycles/${motorcycle.id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...formData,
                    year: parseInt(formData.year, 10)
                })
            });

            if (response.ok) {
                const updated = await response.json();
                onUpdate(updated);
                onClose();
            } else {
                const data = await response.json().catch(() => ({}));
                setErrors({ server: data.message || 'Помилка при збереженні' });
            }
        } catch (err) {
            setErrors({ server: "Не вдалося з'єднатися з сервером" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="modal-backdrop d-flex align-items-center justify-content-center"
             style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 1050 }}>
            <div className="bg-white p-4 shadow-lg position-relative" style={{ width: '420px', borderRadius: '16px' }}>
                <button className="btn-close position-absolute top-0 end-0 m-3 shadow-none" onClick={onClose} disabled={isLoading}></button>
                <h5 className="fw-bold mb-3">Редагувати мотоцикл</h5>

                {errors.server && <div className="alert alert-danger py-2 px-3 small">{errors.server}</div>}

                <form onSubmit={handleSubmit} noValidate>
                    <div className="mb-3 text-start">
                        <label className="form-label fw-bold">Марка *</label>
                        <input type="text" name="brand" className={`form-control ${errors.brand ? 'is-invalid' : ''}`}
                               value={formData.brand} onChange={handleChange} disabled={isLoading} />
                        {errors.brand && <div className="invalid-feedback">{errors.brand}</div>}
                    </div>

                    <div className="mb-3 text-start">
                        <label className="form-label fw-bold">Модель *</label>
                        <input type="text" name="model" className={`form-control ${errors.model ? 'is-invalid' : ''}`}
                               value={formData.model} onChange={handleChange} disabled={isLoading} />
                        {errors.model && <div className="invalid-feedback">{errors.model}</div>}
                    </div>

                    <div className="mb-3 text-start">
                        <label className="form-label fw-bold">Рік випуску *</label>
                        <input type="number" name="year" className={`form-control ${errors.year ? 'is-invalid' : ''}`}
                               value={formData.year} onChange={handleChange} disabled={isLoading} />
                        {errors.year && <div className="invalid-feedback">{errors.year}</div>}
                    </div>

                    <div className="mb-4 text-start">
                        <label className="form-label fw-bold">VIN *</label>
                        <input type="text" name="vin" className={`form-control ${errors.vin ? 'is-invalid' : ''}`}
                               value={formData.vin} onChange={handleChange} disabled={isLoading} maxLength={17} />
                        {errors.vin && <div className="invalid-feedback">{errors.vin}</div>}
                    </div>

                    <button type="submit" className="btn btn-purple w-100 py-2" disabled={isLoading}
                            style={{ backgroundColor: '#8A60C2', color: 'white', borderRadius: '8px', border: 'none' }}>
                        {isLoading ? 'Збереження...' : 'Зберегти'}
                    </button>
                </form>
            </div>
        </div>
    );
};