import React, { useState, useEffect } from 'react';

export const ConfirmBookingModal = ({ show, booking, onClose, onConfirmed }) => {
    const [mechanics, setMechanics] = useState([]);
    const [mechanicId, setMechanicId] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!show) return;
        const token = localStorage.getItem('token');
        fetch('http://localhost:8085/api/partner/mechanics', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(r => r.json())
            .then(setMechanics)
            .catch(() => setMechanics([]));
        setMechanicId('');
        setError('');
    }, [show]);

    if (!show) return null;

    const handleConfirm = async () => {
        setIsLoading(true);
        setError('');
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:8085/api/partner/bookings/${booking.id}/confirm`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ mechanicId: mechanicId ? parseInt(mechanicId, 10) : null })
            });

            if (response.ok) {
                onConfirmed();
                onClose();
            } else {
                const data = await response.json().catch(() => ({}));
                setError(data.message || 'Не вдалося підтвердити заявку');
            }
        } catch (err) {
            setError("Не вдалося з'єднатися з сервером");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="modal-backdrop d-flex align-items-center justify-content-center"
             style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 1050 }}>
            <div className="bg-white p-4 shadow-lg position-relative" style={{ width: '420px', borderRadius: '16px' }}>
                <button className="btn-close position-absolute top-0 end-0 m-3 shadow-none" onClick={onClose} disabled={isLoading}></button>
                <h5 className="fw-bold mb-3">Підтвердити заявку</h5>
                <p className="text-muted mb-3" style={{ fontSize: '14px' }}>
                    {booking?.motorcycleBrand} {booking?.motorcycleModel} — {booking?.clientFirstName} {booking?.clientLastName}
                </p>

                {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}

                <div className="mb-4 text-start">
                    <label className="form-label fw-bold">Механік (необов'язково)</label>
                    <select className="form-select" value={mechanicId} onChange={(e) => setMechanicId(e.target.value)} disabled={isLoading}>
                        <option value="">Призначити пізніше</option>
                        {mechanics.map(m => (
                            <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
                        ))}
                    </select>
                    {mechanics.length === 0 && (
                        <div className="form-text text-warning">У вас поки немає доданих механіків.</div>
                    )}
                </div>

                <button className="btn text-white fw-bold w-100 py-2" disabled={isLoading}
                        style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}
                        onClick={handleConfirm}>
                    {isLoading ? 'Підтвердження...' : 'Підтвердити заявку'}
                </button>
            </div>
        </div>
    );
};