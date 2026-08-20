import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

export const ServiceCenterDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [center, setCenter] = useState(null);
    const [loading, setLoading] = useState(true);
    const [reviews, setReviews] = useState([]);

    // Завантаження даних центру
    useEffect(() => {
        fetch(`http://localhost:8085/api/service-centers/${id}`)
            .then((r) => {
                if (!r.ok) throw new Error('СЦ не знайдено');
                return r.json();
            })
            .then(setCenter)
            .catch(() => navigate('/service-centers'))
            .finally(() => setLoading(false));
    }, [id, navigate]);

    // Завантаження відгуків
    useEffect(() => {
        fetch(`http://localhost:8085/api/service-centers/${id}/reviews`)
            .then(r => r.json())
            .then(setReviews)
            .catch(() => setReviews([]));
    }, [id]);

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>;
    if (!center) return <div className="text-center mt-5"><h3>Сервісний центр не знайдено</h3></div>;

    return (
        <div className="container p-4">
            <button className="btn btn-outline-secondary mb-4" onClick={() => navigate(-1)}>
                <i className="bi bi-arrow-left"></i> Назад
            </button>
            <h2 className="fw-bold">{center.name}</h2>
            <p className="text-muted">{center.address}</p>
            <p><strong>Графік роботи:</strong> {center.workingHours}</p>

            <h4 className="mt-4">Послуги</h4>
            <table className="table table-striped">
                <thead><tr><th>Назва</th><th>Ціна</th></tr></thead>
                <tbody>
                {(center.services || []).map((s) => (
                    <tr key={s.id}><td>{s.name}</td><td>{s.price}</td></tr>
                ))}
                </tbody>
            </table>

            <Link to={`/service-centers/${center.id}/book`} className="btn text-white fw-bold px-4 py-2"
                  style={{ backgroundColor: '#8A60C2', borderRadius: '8px', border: 'none' }}>
                Забронювати
            </Link>

            <h6 className="fw-bold mt-4 mb-3">Відгуки {center?.rating > 0 && `(★ ${center.rating})`}</h6>
            {reviews.length === 0 ? (
                <p className="text-muted">Відгуків поки немає.</p>
            ) : (
                <div className="d-flex flex-column gap-2">
                    {reviews.map(r => (
                        <div key={r.id} className="bg-white shadow-sm p-3" style={{ borderRadius: '12px' }}>
                            <div className="d-flex justify-content-between">
                                <strong>{r.clientFirstName}</strong>
                                <span style={{ color: '#ffc107' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                            </div>
                            {r.commentText && <p className="text-muted mb-0 mt-1" style={{ fontSize: '14px' }}>{r.commentText}</p>}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};