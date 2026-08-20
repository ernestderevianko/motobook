import React, { useState } from 'react';

export const PaymentModal = ({ show, booking, onClose, onPaid }) => {
    const [method, setMethod] = useState('CARD');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState(null); // { status, transactionId } або null

    if (!show) return null;

    const handleClose = () => {
        setResult(null);
        onClose();
    };

    const handlePay = async () => {
        setIsLoading(true);
        setResult(null);
        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:8085/api/payments', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ bookingId: booking.id, method })
            });
            const data = await response.json();

            if (response.ok) {
                setResult(data);
                if (data.status === 'SUCCESS') {
                    onPaid();
                }
            } else {
                setResult({ status: 'ERROR', message: data.message });
            }
        } catch (err) {
            setResult({ status: 'ERROR', message: "Не вдалося з'єднатися з сервером" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="modal-backdrop d-flex align-items-center justify-content-center"
             style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 1050 }}>
            <div className="bg-white p-4 shadow-lg position-relative" style={{ width: '400px', borderRadius: '16px' }}>
                <button className="btn-close position-absolute top-0 end-0 m-3 shadow-none" onClick={handleClose} disabled={isLoading}></button>
                <h5 className="fw-bold mb-3">Оплата ремонту</h5>
                <p className="text-muted mb-3">До сплати: <strong>{booking?.confirmedCost} грн</strong></p>

                {result?.status === 'SUCCESS' && (
                    <div className="alert alert-success py-2 px-3 small">
                        Оплата успішна! ID транзакції: {result.transactionId}
                    </div>
                )}
                {result?.status === 'FAILED' && (
                    <div className="alert alert-danger py-2 px-3 small">
                        Оплата не пройшла. Спробуйте ще раз або оберіть інший спосіб оплати.
                    </div>
                )}
                {result?.status === 'ERROR' && (
                    <div className="alert alert-danger py-2 px-3 small">{result.message}</div>
                )}

                {result?.status !== 'SUCCESS' && (
                    <>
                        <div className="mb-4 text-start">
                            <label className="form-label fw-bold">Спосіб оплати</label>
                            <select className="form-select" value={method} onChange={(e) => setMethod(e.target.value)} disabled={isLoading}>
                                <option value="CARD">Банківська картка</option>
                                <option value="APPLE_PAY">Apple Pay</option>
                                <option value="GOOGLE_PAY">Google Pay</option>
                            </select>
                        </div>

                        <button className="btn text-white fw-bold w-100 py-2" disabled={isLoading}
                                style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}
                                onClick={handlePay}>
                            {isLoading ? 'Обробка...' : 'Оплатити'}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};