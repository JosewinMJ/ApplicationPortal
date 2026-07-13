import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';

import HRAnalytics from './pages/HRAnalytics';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import ApplicationPortal from './pages/ApplicationPortal';
import UserDashboard from './pages/UserDashboard';
import UserLogin from './pages/UserLogin';
import Home from './pages/Home';
import AdminInterviews from './pages/AdminInterviews';
import AdminQuestions from './pages/AdminQuestions';
import ForgotPassword from './pages/ForgotPassword';

// Placeholder for Register (to be fully ported later)
const Register = () => (
  <div className="flex items-center justify-center min-h-screen bg-slate-50">
    <div className="p-8 bg-white rounded-xl shadow-lg text-center">
      <h2 className="text-2xl font-bold mb-4">Registration Coming Soon</h2>
      <p className="text-gray-600 mb-6">We are finalizing the new registration experience.</p>
      <Link to="/login" className="text-blue-600 font-semibold underline">Back to Login</Link>
    </div>
  </div>
);

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/user-login" element={<UserLogin />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/apply" element={<ApplicationPortal />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/interviews" element={<AdminInterviews />} />
          <Route path="/admin/questions" element={<AdminQuestions />} />
          <Route path="/admin/analytics" element={<HRAnalytics />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
