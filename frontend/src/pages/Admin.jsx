import React, { useState, useEffect } from 'react';

export const Admin = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        fetch('http://localhost:8085/api/admin/stats', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(r => r.json())
            .then(setStats)
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="text-center mt-5"><div className="spinner-border" style={{ color: '#8A60C2' }}></div></div>;

    const cards = [
        { label: 'Активні сервісні центри', value: stats?.activeServiceCenters ?? 0, icon: 'bi-shop' },
        { label: 'Заявок усього', value: stats?.totalBookings ?? 0, icon: 'bi-calendar-check' },
        { label: 'Заявок цього місяця', value: stats?.bookingsThisMonth ?? 0, icon: 'bi-calendar-week' },
        { label: 'Середній рейтинг платформи', value: stats?.averageRating ?? 0, icon: 'bi-star-fill' },
        { label: 'Зареєстрованих клієнтів', value: stats?.totalClients ?? 0, icon: 'bi-people' },
    ];

    return (
        <div className="content-area p-5">
            <h2 className="fw-bold text-dark mb-4">Дашборд адміністратора</h2>
            <div className="d-flex flex-wrap gap-3">
                {cards.map((c, i) => (
                    <div key={i} className="bg-white shadow-sm p-4" style={{ borderRadius: '16px', minWidth: '220px' }}>
                        <i className={`bi ${c.icon}`} style={{ fontSize: '1.5rem', color: '#8A60C2' }}></i>
                        <h3 className="fw-bold mt-2 mb-0">{c.value}</h3>
                        <p className="text-muted mb-0" style={{ fontSize: '13px' }}>{c.label}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};