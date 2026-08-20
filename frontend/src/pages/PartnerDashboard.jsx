import React, { useState, useEffect } from 'react';
import { ConfirmBookingModal } from '../components/ConfirmBookingModal';
import { EstimateCostModal } from '../components/EstimateCostModal';

const STATUS_LABELS = {
    PENDING: { label: 'Прийом заявки', color: '#6c757d' },
    CONFIRMED: { label: 'Діагностика', color: '#0d6efd' },
    REPAIR: { label: 'Ремонт', color: '#fd7e14' },
    TESTING: { label: 'Тестування', color: '#6610f2' },
    DONE: { label: 'Готово до видачі', color: '#198754' },
    CANCELLED: { label: 'Скасовано', color: '#dc3545' },
};

const NEXT_ACTION = {
    CONFIRMED: { next: 'REPAIR', label: 'Почати ремонт' },
    REPAIR: { next: 'TESTING', label: 'Відправити на тестування' },
    TESTING: { next: 'DONE', label: 'Видати клієнту' },
};

export const PartnerDashboard = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [confirmModal, setConfirmModal] = useState({ show: false, booking: null });
    const [statusError, setStatusError] = useState({});
    const [estimateModal, setEstimateModal] = useState({ show: false, bookingId: null });
    const fetchBookings = async () => {
        setLoading(true);
        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:8085/api/partner/bookings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setBookings(await response.json());
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchBookings(); }, []);

    const openConfirm = (booking) => setConfirmModal({ show: true, booking });
    const closeConfirm = () => setConfirmModal({ show: false, booking: null });

    const advanceStatus = async (booking) => {
        const action = NEXT_ACTION[booking.status];
        if (!action) return;

        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:8085/api/bookings/${booking.id}/status`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: action.next })
            });

            if (response.ok) {
                setStatusError(prev => ({ ...prev, [booking.id]: '' }));
                fetchBookings();
            } else {
                const data = await response.json().catch(() => ({}));
                setStatusError(prev => ({ ...prev, [booking.id]: data.message || 'Помилка зміни статусу' }));
            }
        } catch (err) {
            setStatusError(prev => ({ ...prev, [booking.id]: "Не вдалося з'єднатися з сервером" }));
        }
    };

    const formatDate = (iso) => iso ? new Date(iso).toLocaleString('uk-UA', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';

    if (loading) return <div className="text-center mt-5"><div className="spinner-border" style={{ color: '#8A60C2' }}></div></div>;

    return (
        <div className="content-area p-5">
            <h2 className="fw-bold text-dark mb-4">Заявки на обслуговування</h2>

            {bookings.length === 0 ? (
                <p className="text-muted">Заявок поки немає.</p>
            ) : (
                <div className="d-flex flex-column gap-3">
                    {bookings.map((b) => {
                        const statusInfo = STATUS_LABELS[b.status] || { label: b.status, color: '#6c757d' };
                        const action = NEXT_ACTION[b.status];
                        return (
                            <div key={b.id} className="bg-white shadow-sm p-4" style={{ borderRadius: '16px' }}>
                                <div className="d-flex justify-content-between align-items-start">
                                    <div>
                                        <div className="d-flex align-items-center gap-2 mb-1">
                                            <h6 className="fw-bold m-0">{b.motorcycleBrand} {b.motorcycleModel}</h6>
                                            <span className="badge text-white" style={{ backgroundColor: statusInfo.color, borderRadius: '8px' }}>
                        {statusInfo.label}
                      </span>
                                        </div>
                                        <p className="text-muted mb-1" style={{ fontSize: '14px' }}>
                                            Клієнт: {b.clientFirstName} {b.clientLastName} · {b.clientPhone}
                                        </p>
                                        <p className="text-muted mb-1" style={{ fontSize: '14px' }}>Прийом: {formatDate(b.slotStartTime)}</p>
                                        <p className="text-muted mb-1" style={{ fontSize: '14px' }}>{b.issueDescription}</p>
                                        {b.mechanicFirstName ? (
                                            <p className="text-muted mb-0" style={{ fontSize: '14px' }}>
                                                Механік: {b.mechanicFirstName} {b.mechanicLastName}
                                            </p>
                                        ) : (
                                            b.status !== 'PENDING' && <p className="text-warning mb-0" style={{ fontSize: '14px' }}>Механік не призначений</p>
                                        )}
                                    </div>

                                    <div className="d-flex flex-column gap-2" style={{ minWidth: '160px' }}>
                                        {b.status === 'PENDING' && (
                                            <button className="btn text-white fw-medium py-2"
                                                    style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}
                                                    onClick={() => openConfirm(b)}>
                                                Підтвердити
                                            </button>
                                        )}
                                        {action && (
                                            <button className="btn text-white fw-medium py-2"
                                                    style={{ backgroundColor: '#198754', borderRadius: '8px', border: 'none' }}
                                                    onClick={() => advanceStatus(b)}>
                                                {action.label}
                                            </button>
                                        )}

                                        {b.status === 'CONFIRMED' && !b.estimatedCost && (
                                            <button className="btn text-white fw-medium py-2"
                                                    style={{ backgroundColor: '#fd7e14', borderRadius: '8px', border: 'none' }}
                                                    onClick={() => setEstimateModal({ show: true, bookingId: b.id })}>
                                                Вказати вартість
                                            </button>
                                        )}
                                    </div>
                                </div>
                                {statusError[b.id] && (
                                    <div className="alert alert-warning mt-3 mb-0 py-2 px-3 small">{statusError[b.id]}</div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            <ConfirmBookingModal show={confirmModal.show} booking={confirmModal.booking}
                                 onClose={closeConfirm} onConfirmed={fetchBookings} />
            <EstimateCostModal show={estimateModal.show} bookingId={estimateModal.bookingId}
                               onClose={() => setEstimateModal({ show: false, bookingId: null })} onSaved={fetchBookings} />
        </div>
    );
};