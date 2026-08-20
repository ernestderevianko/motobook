import React, { useState, useEffect } from 'react';
import { EditServiceCenterModal } from '../components/EditServiceCenterModal';
export const AdminServiceCenters = () => {
    const [centers, setCenters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editModal, setEditModal] = useState({ show: false, center: null });

    const fetchPending = async () => {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:8085/api/admin/service-centers', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        setCenters(await response.json());
        setLoading(false);
    };

    useEffect(() => { fetchPending(); }, []);

    const handleDecision = async (id, action) => {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:8085/api/admin/service-centers/${id}/${action}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
            setCenters(prev => prev.filter(c => c.id !== id));
        } else {
            alert('Не вдалося виконати дію');
        }
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border" style={{ color: '#8A60C2' }}></div></div>;

    return (
        <div className="content-area p-5">
            <h2 className="fw-bold text-dark mb-4">Модерація сервісних центрів</h2>

            {centers.length === 0 ? (
                <p className="text-muted">Немає заявок на модерації.</p>
            ) : (
                <div className="d-flex flex-column gap-3">
                    {centers.map(c => (
                        <div key={c.id} className="bg-white shadow-sm p-4 d-flex justify-content-between align-items-center" style={{ borderRadius: '16px' }}>
                            <div>
                                <h6 className="fw-bold mb-1">{c.name}</h6>
                                <p className="text-muted mb-1" style={{ fontSize: '14px' }}>{c.address}</p>
                                <p className="text-muted mb-0" style={{ fontSize: '14px' }}>Партнер: {c.ownerEmail}</p>
                            </div>
                            <button className="btn btn-outline-secondary px-3 py-2"
                                    onClick={() => setEditModal({ show: true, center: c })}>
                                Редагувати
                            </button>
                            <div className="d-flex gap-2">
                                <button className="btn text-white fw-medium px-3 py-2"
                                        style={{ backgroundColor: '#198754', borderRadius: '8px', border: 'none' }}
                                        onClick={() => handleDecision(c.id, 'approve')}>
                                    Підтвердити
                                </button>
                                <button className="btn text-white fw-medium px-3 py-2"
                                        style={{ backgroundColor: '#dc3545', borderRadius: '8px', border: 'none' }}
                                        onClick={() => handleDecision(c.id, 'reject')}>
                                    Відхилити
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>

    );
    <EditServiceCenterModal show={editModal.show} center={editModal.center}
                            onClose={() => setEditModal({ show: false, center: null })}
                            onUpdated={(updated) => setCenters(prev => prev.map(x => x.id === updated.id ? { ...x, ...updated } : x))} />
};