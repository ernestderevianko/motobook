import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export const BookingCreate = () => {
    const { id } = useParams(); // id сервісного центру
    const navigate = useNavigate();

    const [motorcycles, setMotorcycles] = useState([]);
    const [slots, setSlots] = useState([]);
    const [loadingData, setLoadingData] = useState(true);

    const [formData, setFormData] = useState({ motorcycleId: '', slotId: '', issueDescription: '' });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const loadData = async () => {
        setLoadingData(true);
        const token = localStorage.getItem('token');
        try {
            const [motoRes, slotsRes] = await Promise.all([
                fetch('http://localhost:8085/api/motorcycles', { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`http://localhost:8085/api/service-centers/${id}/slots`)
            ]);
            const motoData = await motoRes.json();
            const slotsData = await slotsRes.json();
            setMotorcycles(motoData || []);
            setSlots(slotsData || []);
        } catch (err) {
            console.error('Помилка завантаження даних для бронювання:', err);
        } finally {
            setLoadingData(false);
        }
    };

    useEffect(() => { loadData(); }, [id]);

    const formatSlotLabel = (slot) => {
        const start = new Date(slot.startTime);
        const dateStr = start.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit' });
        const timeStr = start.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
        const freeSpots = slot.maxCapacity - slot.bookedCount;
        return `${dateStr}, ${timeStr} — вільно ${freeSpots} з ${slot.maxCapacity}`;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validate = () => {
        const errs = {};
        if (!formData.motorcycleId) errs.motorcycleId = 'Оберіть мотоцикл';
        if (!formData.slotId) errs.slotId = 'Оберіть час прийому';
        if (formData.issueDescription.trim().length < 10) {
            errs.issueDescription = 'Опишіть несправність детальніше (мінімум 10 символів)';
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

        setIsSubmitting(true);
        setErrors({});
        const token = localStorage.getItem('token');

        try {
            const response = await fetch('http://localhost:8085/api/bookings', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    motorcycleId: parseInt(formData.motorcycleId, 10),
                    slotId: parseInt(formData.slotId, 10),
                    issueDescription: formData.issueDescription
                })
            });

            if (response.status === 201) {
                navigate('/bookings');
                return;
            }

            const data = await response.json().catch(() => ({}));

            if (response.status === 409) {
                // Слот щойно зайняли — показуємо помилку саме під вибором часу і оновлюємо список
                setErrors({ slotId: data.message });
                setFormData(prev => ({ ...prev, slotId: '' }));
                const slotsRes = await fetch(`http://localhost:8085/api/service-centers/${id}/slots`);
                setSlots(await slotsRes.json());
            } else if (response.status === 400) {
                setErrors(data);
            } else {
                setErrors({ server: data.message || 'Помилка при створенні заявки' });
            }
        } catch (err) {
            setErrors({ server: "Не вдалося з'єднатися з сервером" });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loadingData) return <div className="text-center mt-5"><div className="spinner-border" style={{ color: '#8A60C2' }}></div></div>;

    return (
        <div className="d-flex justify-content-center p-5">
            <div className="bg-white shadow-sm p-4" style={{ width: '100%', maxWidth: '520px', borderRadius: '16px' }}>
                <h4 className="fw-bold mb-4">Запис на обслуговування</h4>

                {errors.server && <div className="alert alert-danger py-2 px-3 small">{errors.server}</div>}

                <form onSubmit={handleSubmit} noValidate>
                    <div className="mb-3 text-start">
                        <label className="form-label fw-bold">Мотоцикл *</label>
                        <select name="motorcycleId" className={`form-select ${errors.motorcycleId ? 'is-invalid' : ''}`}
                                value={formData.motorcycleId} onChange={handleChange} disabled={isSubmitting}>
                            <option value="">Оберіть мотоцикл</option>
                            {motorcycles.map(m => (
                                <option key={m.id} value={m.id}>{m.brand} {m.model} ({m.year})</option>
                            ))}
                        </select>
                        {errors.motorcycleId && <div className="invalid-feedback">{errors.motorcycleId}</div>}
                        {motorcycles.length === 0 && (
                            <div className="form-text text-warning">
                                У вас немає жодного мотоцикла. Спершу додайте його в «Мій гараж».
                            </div>
                        )}
                    </div>

                    <div className="mb-3 text-start">
                        <label className="form-label fw-bold">Час прийому *</label>
                        <select name="slotId" className={`form-select ${errors.slotId ? 'is-invalid' : ''}`}
                                value={formData.slotId} onChange={handleChange} disabled={isSubmitting}>
                            <option value="">Оберіть вільний час</option>
                            {slots.map(s => (
                                <option key={s.id} value={s.id}>{formatSlotLabel(s)}</option>
                            ))}
                        </select>
                        {errors.slotId && <div className="invalid-feedback d-block">{errors.slotId}</div>}
                        {slots.length === 0 && (
                            <div className="form-text text-warning">Наразі немає вільних слотів у цього сервісного центру.</div>
                        )}
                    </div>

                    <div className="mb-4 text-start">
                        <label className="form-label fw-bold">Опис несправності *</label>
                        <textarea name="issueDescription" rows="4"
                                  className={`form-control ${errors.issueDescription ? 'is-invalid' : ''}`}
                                  placeholder="Наприклад: стукіт у двигуні під час розгону, не заводиться після дощу..."
                                  value={formData.issueDescription} onChange={handleChange} disabled={isSubmitting}></textarea>
                        {errors.issueDescription && <div className="invalid-feedback">{errors.issueDescription}</div>}
                    </div>

                    <button type="submit" className="btn text-white fw-bold w-100 py-2" disabled={isSubmitting}
                            style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}>
                        {isSubmitting ? 'Відправка...' : 'Записатися'}
                    </button>
                </form>
            </div>
        </div>
    );
};