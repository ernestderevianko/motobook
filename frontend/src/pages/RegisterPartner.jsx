import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const RegisterPartner = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        phone: '',
        serviceCenterName: '',
        address: '',
        workingHoursStart: '',
        workingHoursEnd: ''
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

        if (!formData.firstName.trim()) newErrors.firstName = "Обов'язкове поле";
        if (!formData.lastName.trim()) newErrors.lastName = "Обов'язкове поле";
        if (!formData.email.trim()) newErrors.email = "Обов'язкове поле";
        else if (!emailRegex.test(formData.email)) newErrors.email = "Некоректний email";
        if (!formData.password || formData.password.length < 8) newErrors.password = "Мін. 8 символів";
        if (!formData.serviceCenterName.trim()) newErrors.serviceCenterName = "Вкажіть назву СЦ";
        if (!formData.address.trim()) newErrors.address = "Вкажіть адресу";
        if (formData.workingHoursStart && formData.workingHoursEnd &&
            formData.workingHoursStart >= formData.workingHoursEnd) {
            newErrors.workingHoursEnd = "Час завершення має бути пізнішим";
        }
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
            const response = await fetch('http://localhost:8085/api/auth/register-partner', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const data = await response.json();

            if (response.status === 201) {
                alert('Реєстрація успішна! Очікуйте підтвердження адміністратора.');
                navigate('/login');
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
            <div className="card p-4 shadow-sm" style={{ width: '450px' }}>
                <h2 className="text-center">Реєстрація СЦ</h2>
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
                    <hr />
                    <div className="mb-3">
                        <label className="form-label">Назва СЦ *</label>
                        <input type="text" name="serviceCenterName" className={`form-control ${errors.serviceCenterName ? 'is-invalid' : ''}`} value={formData.serviceCenterName} onChange={handleChange} disabled={isLoading} />
                        {errors.serviceCenterName && <div className="text-danger small">{errors.serviceCenterName}</div>}
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Адреса *</label>
                        <input type="text" name="address" className={`form-control ${errors.address ? 'is-invalid' : ''}`} value={formData.address} onChange={handleChange} disabled={isLoading} />
                        {errors.address && <div className="text-danger small">{errors.address}</div>}
                    </div>
                    <div className="mb-3 d-flex gap-2">
                        <div className="flex-grow-1">
                            <label className="form-label">Початок роботи</label>
                            <input type="time" name="workingHoursStart" className="form-control" value={formData.workingHoursStart} onChange={handleChange} disabled={isLoading} />
                        </div>
                        <div className="flex-grow-1">
                            <label className="form-label">Кінець роботи</label>
                            <input type="time" name="workingHoursEnd" className={`form-control ${errors.workingHoursEnd ? 'is-invalid' : ''}`} value={formData.workingHoursEnd} onChange={handleChange} disabled={isLoading} />
                            {errors.workingHoursEnd && <div className="text-danger small">{errors.workingHoursEnd}</div>}
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary w-100" disabled={isLoading}>
                        {isLoading ? 'Завантаження...' : 'Зареєструвати СЦ'}
                    </button>
                </form>
            </div>
        </div>
    );
};