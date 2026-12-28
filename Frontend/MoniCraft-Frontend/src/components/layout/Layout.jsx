import { useLayoutEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { useSections } from '../../context/SectionsContext';
import usePageTitle from '../../hooks/usePageTitle';

// Project pages set their own title once the project has loaded
const PAGE_NAMES = {
  '/': 'Home',
  '/about': 'About Me',
  '/login': 'Log in',
  '/forgot-password': 'Forgot password',
  '/reset-password': 'New password',
  '/testimonials/manage': 'Testimonials',
  '/admin/projects': 'Manage Projects',
  '/admin/users': 'Manage Users',
  '/admin/testimonials': 'Manage Testimonials',
};

export default function Layout() {
  const { pathname } = useLocation();
  const { getTitle } = useSections();
  const path = pathname.replace(/\/+$/, '') || '/';
  const sectionNames = {
    '/web-development': getTitle('webdev'),
    '/graphic-design': getTitle('graphicart'),
    '/fine-art': getTitle('fineart'),
  };
  const fallback = path.startsWith('/projects/') || path.startsWith('/newsletter/') ? null : 'Page not found';
  usePageTitle(sectionNames[path] ?? PAGE_NAMES[path] ?? fallback);

  // Every page starts at the top, including after Back and Forward
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);

  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}