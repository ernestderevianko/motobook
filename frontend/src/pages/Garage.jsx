import React, { useState, useEffect } from 'react';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { EditMotorcycleModal } from '../components/EditMotorcycleModal';
import { DeleteMotorcycleModal } from '../components/DeleteMotorcycleModal';
import { useNavigate } from 'react-router-dom';

export const Garage = () => {
    const navigate = useNavigate();
    const [motorcycles, setMotorcycles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeMenuId, setActiveMenuId] = useState(null);

    const [selectedMoto, setSelectedMoto] = useState(null);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    const [showAddForm, setShowAddForm] = useState(false);
    const [formData, setFormData] = useState({ brand: '', model: '', year: '', vin: '' });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchMotorcycles = async () => {
        setLoading(true);
        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:8085/api/motorcycles', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            setMotorcycles(data || []);
        } catch (err) {
            console.error('Помилка завантаження гаража:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchMotorcycles(); }, []);

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validateForm = () => {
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

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validateForm();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setIsSubmitting(true);
        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:8085/api/motorcycles', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ ...formData, year: parseInt(formData.year, 10) })
            });

            if (response.status === 201) {
                setFormData({ brand: '', model: '', year: '', vin: '' });
                setShowAddForm(false);
                fetchMotorcycles();
            } else {
                const data = await response.json().catch(() => ({}));
                setErrors(data.message ? { server: data.message } : data);
            }
        } catch (err) {
            setErrors({ server: "Не вдалося з'єднатися з сервером" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const toggleMenu = (e, id) => {
        e.stopPropagation();
        setActiveMenuId(activeMenuId === id ? null : id);
    };

    const openEdit = (moto) => { setSelectedMoto(moto); setIsEditOpen(true); setActiveMenuId(null); };
    const openDelete = (moto) => { setSelectedMoto(moto); setIsDeleteOpen(true); setActiveMenuId(null); };

    const handleUpdated = (updated) => {
        setMotorcycles(prev => prev.map(m => m.id === updated.id ? updated : m));
    };

    const handleDeleted = (id) => {
        setMotorcycles(prev => prev.filter(m => m.id !== id));
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border" style={{ color: '#8A60C2' }}></div></div>;

    return (
        <div className="content-area p-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold text-dark m-0">Мій гараж</h2>
                <button className="btn text-white fw-bold px-4 py-2"
                        style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}
                        onClick={() => setShowAddForm(!showAddForm)}>
                    <i className="bi bi-plus-lg me-2"></i>Додати мотоцикл
                </button>
            </div>

            {showAddForm && (
                <div className="bg-white shadow-sm p-4 mb-4" style={{ borderRadius: '12px', maxWidth: '500px' }}>
                    {errors.server && <div className="alert alert-danger py-2 px-3 small">{errors.server}</div>}
                    <form onSubmit={handleAddSubmit} noValidate>
                        <div className="row">
                            <div className="col-6 mb-3">
                                <label className="form-label fw-bold">Марка *</label>
                                <input type="text" name="brand" className={`form-control ${errors.brand ? 'is-invalid' : ''}`}
                                       value={formData.brand} onChange={handleFormChange} disabled={isSubmitting} />
                                {errors.brand && <div className="invalid-feedback">{errors.brand}</div>}
                            </div>
                            <div className="col-6 mb-3">
                                <label className="form-label fw-bold">Модель *</label>
                                <input type="text" name="model" className={`form-control ${errors.model ? 'is-invalid' : ''}`}
                                       value={formData.model} onChange={handleFormChange} disabled={isSubmitting} />
                                {errors.model && <div className="invalid-feedback">{errors.model}</div>}
                            </div>
                            <div className="col-6 mb-3">
                                <label className="form-label fw-bold">Рік випуску *</label>
                                <input type="number" name="year" className={`form-control ${errors.year ? 'is-invalid' : ''}`}
                                       value={formData.year} onChange={handleFormChange} disabled={isSubmitting} />
                                {errors.year && <div className="invalid-feedback">{errors.year}</div>}
                            </div>
                            <div className="col-6 mb-3">
                                <label className="form-label fw-bold">VIN *</label>
                                <input type="text" name="vin" className={`form-control ${errors.vin ? 'is-invalid' : ''}`}
                                       value={formData.vin} onChange={handleFormChange} disabled={isSubmitting} maxLength={17} />
                                {errors.vin && <div className="invalid-feedback">{errors.vin}</div>}
                            </div>
                        </div>
                        <button type="submit" className="btn text-white fw-bold w-100 py-2" disabled={isSubmitting}
                                style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}>
                            {isSubmitting ? 'Додавання...' : 'Додати'}
                        </button>
                    </form>
                </div>
            )}

            {motorcycles.length === 0 ? (
                <p className="text-muted">У вашому гаражі поки немає мотоциклів.</p>
            ) : (
                <div className="d-flex flex-wrap gap-4">
                    {motorcycles.map((moto) => (
                        <div key={moto.id} className="bg-white shadow-sm p-3 position-relative"
                             style={{ width: '260px', borderRadius: '16px' }}>
                            <div className="position-absolute top-0 end-0 m-2" style={{ cursor: 'pointer' }}
                                 onClick={(e) => toggleMenu(e, moto.id)}>
                                <i className="bi bi-three-dots fs-4 text-muted"></i>
                                {activeMenuId === moto.id && (
                                    <div className="position-absolute shadow bg-white" style={{
                                        top: '30px', right: '0px', zIndex: 110, borderRadius: '12px',
                                        minWidth: '150px', overflow: 'hidden', border: '1px solid #f0f0f0'
                                    }}>
                                        <div className="px-3 py-2 text-dark" style={{ cursor: 'pointer', fontSize: '14px' }}
                                             onClick={() => openEdit(moto)}>Редагувати</div>
                                        <div style={{ height: '1px', backgroundColor: '#eee' }}></div>
                                        <div className="px-3 py-2 text-dark" style={{ cursor: 'pointer', fontSize: '14px' }}
                                             onClick={() => openDelete(moto)}>Видалити</div>
                                        <div style={{ height: '1px', backgroundColor: '#eee' }}></div>
                                        <div className="px-3 py-2 text-dark" style={{ cursor: 'pointer', fontSize: '14px' }}
                                             onClick={() => { navigate(`/bookings?motorcycleId=${moto.id}`); setActiveMenuId(null); }}>
                                            Історія обслуговування
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="d-flex align-items-center justify-content-center mb-3"
                                 style={{ height: '100px', backgroundColor: '#F3F8FE', borderRadius: '12px' }}>
                                <i className="bi bi-bicycle" style={{ fontSize: '2.5rem', color: '#8A60C2' }}></i>
                            </div>

                            <h6 className="fw-bold text-dark mb-1">{moto.brand} {moto.model}</h6>
                            <p className="text-muted mb-0" style={{ fontSize: '13px' }}>{moto.year} рік</p>
                            <p className="text-muted mb-0" style={{ fontSize: '13px' }}>VIN: {moto.vin}</p>
                        </div>
                    ))}
                </div>
            )}

            <EditMotorcycleModal show={isEditOpen} motorcycle={selectedMoto}
                                 onClose={() => setIsEditOpen(false)} onUpdate={handleUpdated} />

            <DeleteMotorcycleModal show={isDeleteOpen} motorcycle={selectedMoto}
                                   onClose={() => setIsDeleteOpen(false)} onDeleted={handleDeleted} />
        </div>
    );
};