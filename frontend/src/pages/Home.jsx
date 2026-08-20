
import { Link } from 'react-router-dom';

export const Home = () => {
    return (
        <div className="container py-5">
            <h1 className="display-4 fw-bold">MotoBook</h1>
            <p className="lead">Знаходь сервісні центри, бронюй ремонт онлайн.</p>
            <Link to="/service-centers" className="btn btn-primary btn-lg">Переглянути каталог</Link>
        </div>
    );
};