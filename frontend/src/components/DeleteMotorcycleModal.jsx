import React, { useState } from 'react';

export const DeleteMotorcycleModal = ({ show, motorcycle, onClose, onDeleted }) => {
    const [isDeleting, setIsDeleting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    if (!show) return null;

    const handleClose = () => {
        if (isDeleting) return;
        setErrorMessage('');
        onClose();
    };

    const confirmDelete = async () => {
        setIsDeleting(true);
        setErrorMessage('');
        const token = localStorage.getItem('token');

        try {
            const response = await fetch(`http://localhost:8085/api/motorcycles/${motorcycle.id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });

            if (response.status === 204) {
                onDeleted(motorcycle.id);
                onClose();
            } else if (response.status === 409) {
                // Мотоцикл має активну заявку — сервер поясняє чому не можна видалити
                const data = await response.json();
                setErrorMessage(data.message);
            } else {
                setErrorMessage('Не вдалося видалити мотоцикл');
            }
        } catch (err) {
            setErrorMessage("Не вдалося з'єднатися з сервером");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="modal-backdrop d-flex align-items-center justify-content-center"
             style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 1050 }}>
            <div className="bg-white p-4 shadow-lg text-center position-relative" style={{ width: '420px', borderRadius: '24px' }}>
                <button className="btn-close position-absolute top-0 end-0 m-3 shadow-none" onClick={handleClose} disabled={isDeleting}></button>
                <h5 className="fw-bold mt-3 mb-2">Видалити мотоцикл?</h5>
                <p className="text-muted mb-3" style={{ fontSize: '14px' }}>
                    {motorcycle?.brand} {motorcycle?.model} ({motorcycle?.year})
                </p>

                {errorMessage && (
                    <div className="alert alert-warning py-2 px-3 small text-start">{errorMessage}</div>
                )}

                <div className="d-flex gap-3 justify-content-center mt-3">
                    <button className="btn py-2 px-4 fw-medium" onClick={handleClose} disabled={isDeleting}
                            style={{ borderRadius: '12px', backgroundColor: '#EBEBEB', border: 'none', minWidth: '140px' }}>
                        Скасувати
                    </button>
                    <button className="btn py-2 px-4 fw-medium text-white" onClick={confirmDelete} disabled={isDeleting}
                            style={{ borderRadius: '12px', backgroundColor: '#E74C3C', border: 'none', minWidth: '140px' }}>
                        {isDeleting ? 'Видалення...' : 'Видалити'}
                    </button>
                </div>
            </div>
        </div>
    );
};