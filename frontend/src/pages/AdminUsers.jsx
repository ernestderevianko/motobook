import React, { useState, useEffect } from 'react';

const ROLE_LABELS = { CLIENT: 'Клієнт', PARTNER: 'Партнер', MECHANIC: 'Механік' };

export const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [roleFilter, setRoleFilter] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        setLoading(true);
        const token = localStorage.getItem('token');
        let url = 'http://localhost:8085/api/admin/users';
        if (roleFilter) url += `?role=${roleFilter}`;
        const response = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
        setUsers(await response.json());
        setLoading(false);
    };

    useEffect(() => { fetchUsers(); }, [roleFilter]);

    const toggleBlock = async (user) => {
        const token = localStorage.getItem('token');
        const action = user.blocked ? 'unblock' : 'block';
        const response = await fetch(`http://localhost:8085/api/admin/users/${user.id}/${action}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
            const updated = await response.json();
            setUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
        } else {
            alert('Не вдалося змінити статус користувача');
        }
    };

    return (
        <div className="content-area p-5">
            <h2 className="fw-bold text-dark mb-4">Керування користувачами</h2>

            <select className="form-select mb-4" style={{ maxWidth: '250px' }}
                    value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                <option value="">Усі ролі</option>
                <option value="CLIENT">Клієнти</option>
                <option value="PARTNER">Партнери</option>
                <option value="MECHANIC">Механіки</option>
            </select>

            {loading ? (
                <div className="text-center mt-5"><div className="spinner-border" style={{ color: '#8A60C2' }}></div></div>
            ) : (
                <table className="table bg-white shadow-sm" style={{ borderRadius: '12px', overflow: 'hidden' }}>
                    <thead>
                    <tr>
                        <th>Ім'я</th>
                        <th>Email</th>
                        <th>Роль</th>
                        <th>Статус</th>
                        <th></th>
                    </tr>
                    </thead>
                    <tbody>
                    {users.map(u => (
                        <tr key={u.id}>
                            <td>{u.firstName} {u.lastName}</td>
                            <td>{u.email}</td>
                            <td>{ROLE_LABELS[u.role] || u.role}</td>
                            <td>
                  <span className={`badge ${u.blocked ? 'bg-danger' : 'bg-success'}`}>
                    {u.blocked ? 'Заблокований' : 'Активний'}
                  </span>
                            </td>
                            <td>
                                <button className={`btn btn-sm ${u.blocked ? 'btn-outline-success' : 'btn-outline-danger'}`}
                                        onClick={() => toggleBlock(u)}>
                                    {u.blocked ? 'Розблокувати' : 'Заблокувати'}
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};