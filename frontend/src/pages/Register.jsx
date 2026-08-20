import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        phone: ''
    });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        if (errors[name]) setErrors({ ...errors, [name]: '' });
    };

    const validateForm = () => {
        const newErrors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formData.firstName.trim()) newErrors.firstName = "Це поле обов'язкове";
        if (!formData.lastName.trim()) newErrors.lastName = "Це поле обов'язкове";
        if (!formData.email.trim()) newErrors.email = "Це поле обов'язкове";
        else if (!emailRegex.test(formData.email)) newErrors.email = "Некоректна адреса пошти";
        if (!formData.password) newErrors.password = "Це поле обов'язкове";
        else if (formData.password.length < 8) newErrors.password = "Пароль має бути не менше 8 символів";

        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validateForm();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch('http://localhost:8085/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const data = await response.json();

            if (response.status === 201) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('role', data.role);
                navigate('/garage');
            } else if (response.status === 409) {
                setErrors({ email: data.message || 'Користувач з таким email вже існує' });
            } else if (response.status === 400) {
                setErrors(data);
            } else {
                alert('Сталася помилка');
            }
        } catch (error) {
            console.error('Помилка реєстрації:', error);
            alert('Не вдалося підключитися до сервера');
        }
            finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
            <div className="card p-4 shadow-sm" style={{ width: '400px' }}>
                <h2 className="text-center">Реєстрація</h2>
                <form onSubmit={handleSubmit} noValidate>
                    <div className="mb-3">
                        <label className="form-label">Ім'я *</label>
                        <input type="text" name="firstName" className={`form-control ${errors.firstName ? 'is-invalid' : ''}`} value={formData.firstName} onChange={handleChange} disabled={isLoading} />
                        {errors.firstName && <div className="text-danger small">{errors.firstName}</div>}
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Прізвище *</label>
                        <input type="text" name="lastName" className={`form-control ${errors.lastName ? 'is-invalid' : ''}`} value={formData.lastName} onChange={handleChange} disabled={isLoading} />
                        {errors.lastName && <div className="text-danger small">{errors.lastName}</div>}
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Email *</label>
                        <input type="email" name="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={formData.email} onChange={handleChange} disabled={isLoading} />
                        {errors.email && <div className="text-danger small">{errors.email}</div>}
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Пароль *</label>
                        <input type="password" name="password" className={`form-control ${errors.password ? 'is-invalid' : ''}`} value={formData.password} onChange={handleChange} disabled={isLoading} />
                        {errors.password && <div className="text-danger small">{errors.password}</div>}
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Телефон</label>
                        <input type="text" name="phone" className="form-control" value={formData.phone} onChange={handleChange} disabled={isLoading} />
                    </div>
                    <button type="submit" className="btn btn-primary w-100" disabled={isLoading}>
                        {isLoading ? 'Завантаження...' : 'Зареєструватися'}
                    </button>
                </form>
            </div>
        </div>
    );
};