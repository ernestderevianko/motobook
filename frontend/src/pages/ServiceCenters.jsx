import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pagination } from '../components/Pagination';

export const ServiceCenters = () => {
    const navigate = useNavigate();
    const [centers, setCenters] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const fetchCenters = async (query = '', page = 0) => {
        setLoading(true);
        let url = `http://localhost:8085/api/service-centers?page=${page}&size=12`;
        if (query.trim()) url += `&query=${encodeURIComponent(query)}`;
        try {
            const response = await fetch(url);
            const data = await response.json();
            setCenters(data.content || []);
            setTotalPages(data.totalPages || 0);
        } catch (err) {
            console.error('Помилка завантаження каталогу:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCenters(searchTerm, currentPage);
    }, [currentPage]);

    const handleSearch = () => {
        setCurrentPage(0);
        fetchCenters(searchTerm, 0);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleSearch();
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="container-fluid p-4">
            <h2 className="fw-bold mb-4">Каталог сервісних центрів</h2>
            <div className="search-container position-relative mb-4" style={{ maxWidth: '450px' }}>
                <input
                    type="text"
                    className="form-control search-input py-2 shadow-sm"
                    placeholder="Пошук за назвою або адресою"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={handleKeyDown}
                />
                <i
                    className="bi bi-search position-absolute top-50 end-0 translate-middle-y me-3 text-muted"
                    style={{ cursor: 'pointer' }}
                    onClick={handleSearch}
                ></i>
            </div>

            <div className="row g-4">
                {centers.map((sc) => (
                    <div key={sc.id} className="col-md-4 col-lg-3">
                        <div
                            className="card shadow-sm h-100"
                            style={{ cursor: 'pointer' }}
                            onClick={() => navigate(`/service-centers/${sc.id}`)}
                        >
                            <div className="card-body">
                                <h5 className="card-title fw-bold">{sc.name}</h5>
                                <p className="card-text text-muted">{sc.address}</p>
                                <div className="d-flex align-items-center">
                                    <span className="text-warning">★</span>
                                    <span className="ms-1">{sc.rating || '—'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {totalPages > 1 && (
                <div className="d-flex justify-content-center mt-4">
                    <Pagination currentPage={currentPage + 1} totalPages={totalPages} onPageChange={(p) => setCurrentPage(p - 1)} />
                </div>
            )}
        </div>
    );
};