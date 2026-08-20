import React, { useState, useEffect } from 'react';
import { EstimateCostModal } from '../components/EstimateCostModal';

const STATUS_LABELS = {
    CONFIRMED: { label: 'Діагностика', color: '#0d6efd' },
    REPAIR: { label: 'Ремонт', color: '#fd7e14' },
    TESTING: { label: 'Тестування', color: '#6610f2' },
    DONE: { label: 'Готово до видачі', color: '#198754' },
};

const NEXT_ACTION = {
    CONFIRMED: { next: 'REPAIR', label: 'Почати ремонт' },
    REPAIR: { next: 'TESTING', label: 'Відправити на тестування' },
    TESTING: { next: 'DONE', label: 'Видати клієнту' },
};

export const MechanicDashboard = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);
    const [notesByBooking, setNotesByBooking] = useState({});
    const [noteForm, setNoteForm] = useState({ noteText: '', partsUsed: '' });
    const [isSubmittingNote, setIsSubmittingNote] = useState(false);
    const [error, setError] = useState({});
    const [estimateModal, setEstimateModal] = useState({ show: false, bookingId: null });
    const fetchBookings = async () => {
        setLoading(true);
        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:8085/api/mechanic/bookings', {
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

    const toggleExpand = async (bookingId) => {
        if (expandedId === bookingId) {
            setExpandedId(null);
            return;
        }
        setExpandedId(bookingId);
        if (!notesByBooking[bookingId]) {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8085/api/bookings/${bookingId}/notes`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            setNotesByBooking(prev => ({ ...prev, [bookingId]: data }));
        }
    };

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
                setError(prev => ({ ...prev, [booking.id]: '' }));
                fetchBookings();
            } else {
                const data = await response.json().catch(() => ({}));
                setError(prev => ({ ...prev, [booking.id]: data.message || 'Помилка зміни статусу' }));
            }
        } catch (err) {
            setError(prev => ({ ...prev, [booking.id]: "Не вдалося з'єднатися з сервером" }));
        }
    };

    const handleNoteSubmit = async (e, bookingId) => {
        e.preventDefault();
        if (!noteForm.noteText.trim()) return;

        setIsSubmittingNote(true);
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:8085/api/bookings/${bookingId}/notes`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(noteForm)
            });
            if (response.status === 201) {
                const newNote = await response.json();
                setNotesByBooking(prev => ({ ...prev, [bookingId]: [...(prev[bookingId] || []), newNote] }));
                setNoteForm({ noteText: '', partsUsed: '' });
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsSubmittingNote(false);
        }
    };

    const formatDate = (iso) => iso ? new Date(iso).toLocaleString('uk-UA', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';

    if (loading) return <div className="text-center mt-5"><div className="spinner-border" style={{ color: '#8A60C2' }}></div></div>;

    return (
        <div className="content-area p-5">
            <h2 className="fw-bold text-dark mb-4">Мої завдання</h2>

            {bookings.length === 0 ? (
                <p className="text-muted">Наразі вам не призначено жодної заявки.</p>
            ) : (
                <div className="d-flex flex-column gap-3">
                    {bookings.map((b) => {
                        const statusInfo = STATUS_LABELS[b.status] || { label: b.status, color: '#6c757d' };
                        const action = NEXT_ACTION[b.status];
                        const isExpanded = expandedId === b.id;

                        return (
                            <div key={b.id} className="bg-white shadow-sm p-4" style={{ borderRadius: '16px' }}>
                                <div className="d-flex justify-content-between align-items-start" style={{ cursor: 'pointer' }}
                                     onClick={() => toggleExpand(b.id)}>
                                    <div>
                                        <div className="d-flex align-items-center gap-2 mb-1">
                                            <h6 className="fw-bold m-0">{b.motorcycleBrand} {b.motorcycleModel}</h6>
                                            <span className="badge text-white" style={{ backgroundColor: statusInfo.color, borderRadius: '8px' }}>
                        {statusInfo.label}
                      </span>
                                        </div>
                                        <p className="text-muted mb-1" style={{ fontSize: '14px' }}>Клієнт: {b.clientFirstName} {b.clientLastName}</p>
                                        <p className="text-muted mb-0" style={{ fontSize: '14px' }}>{b.issueDescription}</p>
                                    </div>
                                    {action && (
                                        <button className="btn text-white fw-medium py-2 px-3"
                                                style={{ backgroundColor: '#198754', borderRadius: '8px', border: 'none' }}
                                                onClick={(e) => { e.stopPropagation(); advanceStatus(b); }}>
                                            {action.label}
                                        </button>
                                    )}
                                </div>

                                {error[b.id] && <div className="alert alert-warning mt-3 mb-0 py-2 px-3 small">{error[b.id]}</div>}

                                {isExpanded && (
                                    <div className="mt-3 pt-3" style={{ borderTop: '1px solid #eee' }}>
                                        <h6 className="fw-bold mb-2" style={{ fontSize: '14px' }}>Нотатки та запчастини</h6>

                                        {(notesByBooking[b.id] || []).map(note => (
                                            <div key={note.id} className="mb-2 p-2" style={{ backgroundColor: '#F3F8FE', borderRadius: '8px', fontSize: '13px' }}>
                                                <div>{note.noteText}</div>
                                                {note.partsUsed && <div className="text-muted mt-1">Запчастини: {note.partsUsed}</div>}
                                                <div className="text-muted mt-1" style={{ fontSize: '11px' }}>{formatDate(note.createdAt)}</div>
                                            </div>
                                        ))}

                                        {b.status === 'CONFIRMED' && !b.estimatedCost && (
                                            <button className="btn text-white fw-medium py-2 px-3"
                                                    style={{ backgroundColor: '#fd7e14', borderRadius: '8px', border: 'none' }}
                                                    onClick={(e) => { e.stopPropagation(); setEstimateModal({ show: true, bookingId: b.id }); }}>
                                                Вказати вартість
                                            </button>
                                        )}

                                        <form onSubmit={(e) => handleNoteSubmit(e, b.id)} className="mt-3">
                      <textarea className="form-control mb-2" rows="2" placeholder="Текст нотатки"
                                value={noteForm.noteText}
                                onChange={(e) => setNoteForm(prev => ({ ...prev, noteText: e.target.value }))}
                                disabled={isSubmittingNote}></textarea>
                                            <input type="text" className="form-control mb-2" placeholder="Використані запчастини (необов'язково)"
                                                   value={noteForm.partsUsed}
                                                   onChange={(e) => setNoteForm(prev => ({ ...prev, partsUsed: e.target.value }))}
                                                   disabled={isSubmittingNote} />
                                            <button type="submit" className="btn btn-sm text-white fw-medium px-3 py-2" disabled={isSubmittingNote}
                                                    style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}>
                                                {isSubmittingNote ? 'Додавання...' : 'Додати нотатку'}
                                            </button>
                                        </form>
                                    </div>

                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
    <EstimateCostModal show={estimateModal.show} bookingId={estimateModal.bookingId}
                       onClose={() => setEstimateModal({ show: false, bookingId: null })} onSaved={fetchBookings} />
};