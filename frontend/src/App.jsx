import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './App.css';

import { Home } from './pages/Home';
import { Register } from './pages/Register';
import { RegisterPartner } from './pages/RegisterPartner';
import { Login } from './pages/Login';
import { Garage } from './pages/Garage';
import { ServiceCenters } from './pages/ServiceCenters';
import { ServiceCenterDetails } from './pages/ServiceCenterDetails';
import { BookingCreate } from './pages/BookingCreate';
import { Bookings } from './pages/Bookings';
import { Sidebar } from './components/Sidebar';
import { PartnerDashboard } from './pages/PartnerDashboard';
import { MechanicDashboard } from './pages/MechanicDashboard';
import { AdminServiceCenters } from './pages/AdminServiceCenters';
import { AdminUsers } from './pages/AdminUsers';
import { Admin } from './pages/Admin';
import { PartnerSlots } from './pages/PartnerSlots';
import { PartnerServices } from './pages/PartnerServices';
import { Profile } from './pages/Profile';
const ProtectedRoute = ({ children, allowedRole }) => {
    const role = localStorage.getItem('role');
    if (role !== allowedRole) return <Navigate to="/" replace />;
    return children;
};

const AppContent = () => {
    const location = useLocation();
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const isAuthPage = ['/register', '/register-partner', '/login'].includes(location.pathname);

    return (
        <div className="app-container min-vh-100 d-flex flex-column">
            <div className="main-layout d-flex flex-grow-1">
                {!isAuthPage && <Sidebar token={token} role={role} />}
                <div className="content-wrapper flex-grow-1">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/register-partner" element={<RegisterPartner />} />
                        <Route path="/service-centers" element={<ServiceCenters />} />
                        <Route path="/service-centers/:id" element={<ServiceCenterDetails />} />
                        <Route path="/admin"element={<ProtectedRoute allowedRole="ADMIN"><Admin /></ProtectedRoute>} />
                        <Route path="/admin/service-centers" element={<ProtectedRoute allowedRole="ADMIN"><AdminServiceCenters /></ProtectedRoute>} />
                        <Route path="/admin/users" element={<ProtectedRoute allowedRole="ADMIN"><AdminUsers /></ProtectedRoute>} />
                        <Route path="/garage" element={<ProtectedRoute allowedRole="CLIENT"><Garage /></ProtectedRoute>} />
                        <Route path="/service-centers/:id/book" element={<ProtectedRoute allowedRole="CLIENT"><BookingCreate /></ProtectedRoute>} />
                        <Route path="/bookings" element={<ProtectedRoute allowedRole="CLIENT"><Bookings /></ProtectedRoute>} />
                        <Route path="/partner/dashboard" element={<ProtectedRoute allowedRole="PARTNER"><PartnerDashboard /></ProtectedRoute>} />
                        <Route path="/mechanic/dashboard" element={<ProtectedRoute allowedRole="MECHANIC"><MechanicDashboard /></ProtectedRoute>} />
                        <Route path="*" element={<Navigate to="/" />} />
                        <Route path="/partner/slots" element={<ProtectedRoute allowedRole="PARTNER"><PartnerSlots /></ProtectedRoute>} />
                        <Route path="/partner/services" element={<ProtectedRoute allowedRole="PARTNER"><PartnerServices /></ProtectedRoute>} />
                        <Route path="/profile" element={<ProtectedRoute allowedRole="CLIENT"><Profile /></ProtectedRoute>} />
                        <Route path="/profile" element={token ? <Profile /> : <Navigate to="/login" />} />
                    </Routes>
                </div>
            </div>
        </div>
    );
};

const App = () => <Router><AppContent /></Router>;
export default App;