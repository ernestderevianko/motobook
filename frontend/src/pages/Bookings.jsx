import React, { useState, useEffect } from 'react';
import { CancelBookingModal } from '../components/CancelBookingModal';
import { PaymentModal } from '../components/PaymentModal';
import { ReviewModal } from '../components/ReviewModal';
import { useSearchParams } from 'react-router-dom';


const STATUS_LABELS = {
    PENDING: { label: 'Прийом заявки', color: '#6c757d' },
    CONFIRMED: { label: 'Діагностика', color: '#0d6efd' },
    REPAIR: { label: 'Ремонт', color: '#fd7e14' },
    TESTING: { label: 'Тестування після ремонту', color: '#6610f2' },
    DONE: { label: 'Готово до видачі', color: '#198754' },
    CANCELLED: { label: 'Скасовано', color: '#dc3545' },
};

export const Bookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancelModal, setCancelModal] = useState({ show: false, bookingId: null });
    const [paymentModal, setPaymentModal] = useState({ show: false, booking: null });
    const [reviewModal, setReviewModal] = useState({ show: false, bookingId: null });
    const [reviewedIds, setReviewedIds] = useState(new Set());
    const [searchParams] = useSearchParams();
    const motorcycleId = searchParams.get('motorcycleId');

    const fetchBookings = async () => {
        setLoading(true);
        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:8085/api/bookings/my', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            setBookings(data || []);
        } catch (err) {
            console.error('Помилка завантаження заявок:', err);
        } finally {
            setLoading(false);
        }
        const url = motorcycleId
            ? `http://localhost:8086/api/bookings/my?motorcycleId=${motorcycleId}`
            : 'http://localhost:8086/api/bookings/my';
    };

    useEffect(() => { fetchBookings(); }, []);

    const openCancelModal = (bookingId) => setCancelModal({ show: true, bookingId });
    const closeCancelModal = () => setCancelModal({ show: false, bookingId: null });

    const handleCancelConfirm = async () => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:8085/api/bookings/${cancelModal.bookingId}/cancel`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.status === 204) {
                closeCancelModal();
                fetchBookings();
            } else {
                const data = await response.json().catch(() => ({}));
                alert(data.message || 'Не вдалося скасувати заявку');
                closeCancelModal();
            }
        } catch (err) {
            alert("Не вдалося з'єднатися з сервером");
            closeCancelModal();
        }
    };

    const handleConfirmCost = async (bookingId) => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:8085/api/bookings/${bookingId}/confirm-cost`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                fetchBookings();
            } else {
                const data = await response.json().catch(() => ({}));
                alert(data.message || 'Не вдалося підтвердити вартість');
            }
        } catch (err) {
            alert("Не вдалося з'єднатися з сервером");
        }
    };

    const formatDate = (iso) => {
        if (!iso) return '';
        return new Date(iso).toLocaleString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border" style={{ color: '#8A60C2' }}></div></div>;

    return (
        <div className="content-area p-5">
            <h2 className="fw-bold text-dark mb-4">Мої заявки</h2>

            {bookings.length === 0 ? (
                <p className="text-muted">У вас поки немає заявок на обслуговування.</p>
            ) : (
                <div className="d-flex flex-column gap-3">
                    {bookings.map((b) => {
                        const statusInfo = STATUS_LABELS[b.status] || { label: b.status, color: '#6c757d' };
                        return (
                            <div key={b.id} className="bg-white shadow-sm p-4" style={{ borderRadius: '16px' }}>
                                <div className="d-flex justify-content-between align-items-start">
                                    <div>
                                        <div className="d-flex align-items-center gap-2 mb-1">
                                            <h6 className="fw-bold m-0">{b.motorcycleBrand} {b.motorcycleModel}</h6>
                                            <span className="badge text-white" style={{ backgroundColor: statusInfo.color, borderRadius: '8px' }}>
                        {statusInfo.label}
                      </span>
                                            {b.paid && (
                                                <span className="badge text-white" style={{ backgroundColor: '#198754', borderRadius: '8px' }}>
                          Оплачено
                        </span>
                                            )}
                                        </div>
                                        <p className="text-muted mb-1" style={{ fontSize: '14px' }}>{b.serviceCenterName}</p>
                                        <p className="text-muted mb-1" style={{ fontSize: '14px' }}>Час прийому: {formatDate(b.slotStartTime)}</p>
                                        <p className="text-muted mb-0" style={{ fontSize: '14px' }}>{b.issueDescription}</p>

                                        {b.estimatedCost && !b.confirmedCost && (
                                            <div className="alert alert-info mt-2 py-2 px-3 small d-flex justify-content-between align-items-center mb-0">
                                                <span>Орієнтовна вартість ремонту: <strong>{b.estimatedCost} грн</strong></span>
                                                <button className="btn btn-sm text-white fw-medium"
                                                        style={{ backgroundColor: '#8A60C2', borderRadius: '6px', border: 'none' }}
                                                        onClick={() => handleConfirmCost(b.id)}>
                                                    Підтвердити
                                                </button>
                                            </div>
                                        )}

                                        {b.confirmedCost && (
                                            <p className="text-success fw-medium mt-2 mb-0" style={{ fontSize: '14px' }}>
                                                Підтверджена вартість: {b.confirmedCost} грн
                                            </p>
                                        )}
                                    </div>

                                    <div className="d-flex flex-column gap-2" style={{ minWidth: '150px' }}>
                                        {b.status === 'PENDING' && (
                                            <button className="btn text-white fw-medium px-3 py-2"
                                                    style={{ backgroundColor: 'rgba(220,54,46,0.85)', borderRadius: '8px', border: 'none' }}
                                                    onClick={() => openCancelModal(b.id)}>
                                                Скасувати
                                            </button>
                                        )}

                                        {b.status === 'DONE' && b.confirmedCost && !b.paid && (
                                            <button className="btn text-white fw-medium px-3 py-2"
                                                    style={{ backgroundColor: '#198754', borderRadius: '8px', border: 'none' }}
                                                    onClick={() => setPaymentModal({ show: true, booking: b })}>
                                                Оплатити
                                            </button>
                                        )}

                                        {b.status === 'DONE' && b.paid && !reviewedIds.has(b.id) && (
                                            <button className="btn fw-medium px-3 py-2"
                                                    style={{ backgroundColor: '#E6DAF6', color: '#8A60C2', borderRadius: '8px', border: 'none' }}
                                                    onClick={() => setReviewModal({ show: true, bookingId: b.id })}>
                                                Залишити відгук
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <CancelBookingModal show={cancelModal.show} onClose={closeCancelModal} onConfirm={handleCancelConfirm} />

            <PaymentModal show={paymentModal.show} booking={paymentModal.booking}
                          onClose={() => setPaymentModal({ show: false, booking: null })}
                          onPaid={fetchBookings} />

            <ReviewModal show={reviewModal.show} bookingId={reviewModal.bookingId}
                         onClose={() => setReviewModal({ show: false, bookingId: null })}
                         onSubmitted={() => {
                             setReviewedIds(prev => new Set(prev).add(reviewModal.bookingId));
                             fetchBookings();
                         }} />
        </div>
    );
};