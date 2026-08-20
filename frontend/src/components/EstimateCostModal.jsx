import React, { useState } from 'react';

export const EstimateCostModal = ({ show, bookingId, onClose, onSaved }) => {
    const [cost, setCost] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    if (!show) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!cost || parseFloat(cost) < 0) {
            setError('Вкажіть коректну суму');
            return;
        }

        setIsLoading(true);
        setError('');
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:8085/api/bookings/${bookingId}/estimate-cost`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ estimatedCost: parseFloat(cost) })
            });

            if (response.ok) {
                setCost('');
                onSaved();
                onClose();
            } else {
                const data = await response.json().catch(() => ({}));
                setError(data.message || 'Не вдалося зберегти вартість');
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
            <div className="bg-white p-4 shadow-lg position-relative" style={{ width: '380px', borderRadius: '16px' }}>
                <button className="btn-close position-absolute top-0 end-0 m-3 shadow-none" onClick={onClose} disabled={isLoading}></button>
                <h5 className="fw-bold mb-3">Орієнтовна вартість ремонту</h5>

                {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="input-group mb-3">
                        <input type="number" step="0.01" min="0" className="form-control" placeholder="0.00"
                               value={cost} onChange={(e) => { setCost(e.target.value); setError(''); }} disabled={isLoading} />
                        <span className="input-group-text">грн</span>
                    </div>
                    <button type="submit" className="btn text-white fw-bold w-100 py-2" disabled={isLoading}
                            style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}>
                        {isLoading ? 'Збереження...' : 'Зберегти'}
                    </button>
                </form>
            </div>
        </div>
    );
};