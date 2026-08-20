import React, { useState } from 'react';

export const CancelBookingModal = ({ show, onClose, onConfirm }) => {
    const [isLoading, setIsLoading] = useState(false);

    if (!show) return null;

    const handleConfirm = async () => {
        setIsLoading(true);
        await onConfirm();
        setIsLoading(false);
    };

    return (
        <div className="modal-backdrop d-flex align-items-center justify-content-center"
             style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 1050 }}>
            <div className="bg-white p-4 shadow-lg text-center position-relative" style={{ width: '420px', borderRadius: '24px' }}>
                <button className="btn-close position-absolute top-0 end-0 m-3 shadow-none" onClick={onClose} disabled={isLoading}></button>
                <h5 className="fw-bold mt-3 mb-2">Скасувати заявку?</h5>
                <p className="text-muted mb-4" style={{ fontSize: '14px' }}>Цю дію неможливо буде відмінити</p>
                <div className="d-flex gap-3 justify-content-center">
                    <button className="btn py-2 px-4 fw-medium" onClick={onClose} disabled={isLoading}
                            style={{ borderRadius: '12px', backgroundColor: '#EBEBEB', border: 'none', minWidth: '140px' }}>
                        Назад
                    </button>
                    <button className="btn py-2 px-4 fw-medium text-white" onClick={handleConfirm} disabled={isLoading}
                            style={{ borderRadius: '12px', backgroundColor: '#E74C3C', border: 'none', minWidth: '140px' }}>
                        {isLoading ? 'Скасування...' : 'Так, скасувати'}
                    </button>
                </div>
            </div>
        </div>
    );
};