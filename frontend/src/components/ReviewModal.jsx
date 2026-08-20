import React, { useState } from 'react';

export const ReviewModal = ({ show, bookingId, onClose, onSubmitted }) => {
    const [rating, setRating] = useState(5);
    const [commentText, setCommentText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    if (!show) return null;

    const handleClose = () => {
        setRating(5);
        setCommentText('');
        setError('');
        onClose();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:8085/api/reviews', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ bookingId, rating, commentText })
            });

            if (response.status === 201) {
                onSubmitted();
                handleClose();
            } else {
                const data = await response.json().catch(() => ({}));
                setError(data.message || 'Не вдалося зберегти відгук');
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
                <button className="btn-close position-absolute top-0 end-0 m-3 shadow-none" onClick={handleClose} disabled={isLoading}></button>
                <h5 className="fw-bold mb-3">Залишити відгук</h5>

                {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3 text-start">
                        <label className="form-label fw-bold">Оцінка</label>
                        <div className="d-flex gap-2">
                            {[1, 2, 3, 4, 5].map(n => (
                                <i key={n} className={`bi ${n <= rating ? 'bi-star-fill' : 'bi-star'}`}
                                   style={{ fontSize: '1.8rem', color: '#ffc107', cursor: 'pointer' }}
                                   onClick={() => setRating(n)}></i>
                            ))}
                        </div>
                    </div>

                    <div className="mb-4 text-start">
                        <label className="form-label fw-bold">Коментар</label>
                        <textarea className="form-control" rows="3" placeholder="Поділіться враженням про обслуговування..."
                                  value={commentText} onChange={(e) => setCommentText(e.target.value)} disabled={isLoading}></textarea>
                    </div>

                    <button type="submit" className="btn text-white fw-bold w-100 py-2" disabled={isLoading}
                            style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}>
                        {isLoading ? 'Надсилання...' : 'Залишити відгук'}
                    </button>
                </form>
            </div>
        </div>
    );
};