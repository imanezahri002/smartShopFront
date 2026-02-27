import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './state/AuthContext';
import { AppProvider } from './state/AppContext';
import Layout from './components/Layout';
import Notification from './components/Notification';
import Loading from './components/Loading';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ProductsPage from './pages/ProductsPage';
import ProductNew from './pages/ProductNew';
import ProductEdit from './pages/ProductEdit';
import ClientsPage from './pages/ClientsPage';
import ClientNew from './pages/ClientNew';
import ClientDetail from './pages/ClientDetail';
import ClientEdit from './pages/ClientEdit';
import OrdersPage from './pages/OrdersPage';
import OrderNew from './pages/OrderNew';
import OrderDetail from './pages/OrderDetail';
import './App.css';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <Loading />;
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Public Route Component (redirect to dashboard if authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <Loading />;
  }
  
  return !isAuthenticated ? children : <Navigate to="/" />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppProvider>
          <Notification />
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
            
            {/* Protected Routes */}
            <Route path="/" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
            
            {/* Products Routes */}
            <Route path="/products" element={<ProtectedRoute><Layout><ProductsPage /></Layout></ProtectedRoute>} />
            <Route path="/products/new" element={<ProtectedRoute><Layout><ProductNew /></Layout></ProtectedRoute>} />
            <Route path="/products/:id/edit" element={<ProtectedRoute><Layout><ProductEdit /></Layout></ProtectedRoute>} />
            
            {/* Clients Routes */}
            <Route path="/clients" element={<ProtectedRoute><Layout><ClientsPage /></Layout></ProtectedRoute>} />
            <Route path="/clients/new" element={<ProtectedRoute><Layout><ClientNew /></Layout></ProtectedRoute>} />
            <Route path="/clients/:id" element={<ProtectedRoute><Layout><ClientDetail /></Layout></ProtectedRoute>} />
            <Route path="/clients/:id/edit" element={<ProtectedRoute><Layout><ClientEdit /></Layout></ProtectedRoute>} />
            
            {/* Orders Routes */}
            <Route path="/orders" element={<ProtectedRoute><Layout><OrdersPage /></Layout></ProtectedRoute>} />
            <Route path="/orders/new" element={<ProtectedRoute><Layout><OrderNew /></Layout></ProtectedRoute>} />
            <Route path="/orders/:id" element={<ProtectedRoute><Layout><OrderDetail /></Layout></ProtectedRoute>} />
            
            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </AppProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
