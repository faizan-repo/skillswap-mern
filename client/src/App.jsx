import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BrowseSkills from './pages/BrowseSkills';
import SkillDetails from './pages/SkillDetails';
import AddSkill from './pages/AddSkill';
import EditSkill from './pages/EditSkill';
import MySkills from './pages/MySkills';
import MyRequests from './pages/MyRequests';
import NotFound from './pages/NotFound';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <main className="flex-grow-1">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />

            {/* Protected Student Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/skills"
              element={
                <ProtectedRoute>
                  <BrowseSkills />
                </ProtectedRoute>
              }
            />
            <Route
              path="/skills/:id"
              element={
                <ProtectedRoute>
                  <SkillDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/add-skill"
              element={
                <ProtectedRoute>
                  <AddSkill />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-skill/:id"
              element={
                <ProtectedRoute>
                  <EditSkill />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-skills"
              element={
                <ProtectedRoute>
                  <MySkills />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-requests"
              element={
                <ProtectedRoute>
                  <MyRequests />
                </ProtectedRoute>
              }
            />

            {/* 404 Fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
