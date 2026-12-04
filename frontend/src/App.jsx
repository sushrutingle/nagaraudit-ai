import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

  return (
    <div className="bg-slate-50 min-h-screen">
      <BrowserRouter>
        <Routes>
          {!isAuthenticated ? (
            <>
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route
                path="/login"
                element={<Login onLogin={() => setIsAuthenticated(true)} />}
              />
            </>
          ) : (
            <>
              <Route path="/" element={<AdminDashboard />} />
            </>
          )}
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;