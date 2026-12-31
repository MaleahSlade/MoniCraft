import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import ProtectedRoute from '../components/routing/ProtectedRoute';
import OwnerRoute from '../components/routing/OwnerRoute';
import Home from '../pages/Home';
import About from '../pages/About';
import WebDev from '../pages/WebDev';
import GraphicArt from '../pages/GraphicArt';
import FineArt from '../pages/FineArt';
import ProjectPage from '../pages/ProjectPage';
import Pcapp from '../pages/Pcapp';
import Dftd from '../pages/Dftd';
import Newsletter from '../pages/Newsletter';
import Login from '../pages/Login';
import ForgotPassword from '../pages/ForgotPassword';
import ResetPassword from '../pages/ResetPassword';
import AuthCallback from '../pages/AuthCallback';
import Testimonials from '../pages/Testimonials';
import ManageProjects from '../pages/admin/ManageProjects';
import ManageUsers from '../pages/admin/ManageUsers';
import ManageTestimonials from '../pages/admin/ManageTestimonials';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Anyone */}
        <Route path="/" element={<Home />} />
        <Route path="/web-development" element={<WebDev />} />
        <Route path="/graphic-design" element={<GraphicArt />} />
        <Route path="/graphic-design/pcapp" element={<Pcapp />} />
        <Route path="/graphic-design/designs-from-the-desk" element={<Dftd />} />
        <Route path="/fine-art" element={<FineArt />} />
        <Route path="/projects/:id" element={<ProjectPage />} />
        <Route path="/newsletter/ms447" element={<Newsletter />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/register" element={<Navigate to="/login" replace />} />
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* Logged-in users only */}
        <Route element={<ProtectedRoute />}>
          <Route path="/testimonials/manage" element={<Testimonials />} />
        </Route>

        {/* Site Owner only */}
        <Route element={<OwnerRoute />}>
          <Route path="/admin/projects" element={<ManageProjects />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/testimonials" element={<ManageTestimonials />} />
        </Route>

        <Route path="*" element={<h1>Page not found</h1>} />
      </Route>
    </Routes>
  );
}