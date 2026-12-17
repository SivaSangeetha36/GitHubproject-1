import React, { useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useLibraryStore } from './services/libraryStore';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { BarcodeScannerModal } from './components/BarcodeScannerModal';
import { ConcurrencySimulatorModal } from './components/ConcurrencySimulatorModal';
import { NotificationDrawer } from './components/NotificationDrawer';
import { ReceiptModal } from './components/ReceiptModal';
import confetti from 'canvas-confetti';
import { useAuth } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';

// Views
import { LandingView } from './views/LandingView';
import { CatalogView } from './views/CatalogView';
import { StudentDashboardView } from './views/StudentDashboardView';
import { LibrarianDeskView } from './views/LibrarianDeskView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { BookManagementView } from './views/BookManagementView';
import { MemberManagementView } from './views/MemberManagementView';
import { ReservationManagementView } from './views/ReservationManagementView';
import { FineManagementView } from './views/FineManagementView';
import { AuditLogsView } from './views/AuditLogsView';
import { ReportsAnalyticsView } from './views/ReportsAnalyticsView';
import { SystemSettingsView } from './views/SystemSettingsView';
import { UserManagementView } from './views/UserManagementView';
import { MandatoryPasswordChangeModal } from './components/MandatoryPasswordChangeModal';

export function AppLayout() {
  const { books, copies, reserveBook } = useLibraryStore();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isConcurrencyTestOpen, setIsConcurrencyTestOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<any>(null);

  const handleReserveBook = async (bookId: string) => {
    const customMember = user ? {
      id: user.institutional_id || `user-${user.id}`,
      fullName: user.name || user.username,
      memberCode: user.institutional_id || user.username
    } : undefined;
    const memberId = user ? (user.institutional_id || `user-${user.id}`) : 'mem-1';
    const res = await reserveBook(bookId, memberId, customMember);
    if (res.success) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
    }
    return res;
  };

  const userRole = user?.role || 'GUEST';

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      <Header
        onOpenScanner={() => setIsScannerOpen(true)}
        onOpenConcurrencyTest={() => setIsConcurrencyTestOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onSearchQuery={q => {
          setSearchQuery(q);
          if (q.trim()) navigate('/catalog');
        }}
      />
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar userRole={userRole as any} />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <Routes>
            <Route path="/" element={
              <LandingView
                books={books}
                onSelectBook={() => navigate('/catalog')}
                onReserveBook={b => handleReserveBook(b.id)}
                onExploreCatalog={() => navigate('/catalog')}
              />
            } />
            <Route path="/catalog" element={
              <CatalogView
                books={books}
                copies={copies}
                onReserveBook={handleReserveBook}
                searchQuery={searchQuery}
              />
            } />
            
            {/* Student / Faculty / Guest History & Dashboard Routes */}
            <Route path="/student/dashboard" element={
              <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY', 'GUEST']}>
                <StudentDashboardView onPayFine={() => navigate('/admin/fines')} />
              </ProtectedRoute>
            } />
            <Route path="/faculty/dashboard" element={
              <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY', 'GUEST']}>
                <StudentDashboardView onPayFine={() => navigate('/admin/fines')} />
              </ProtectedRoute>
            } />
            
            {/* Librarian Routes */}
            <Route path="/librarian/dashboard" element={
              <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'LIBRARY_ADMIN', 'LIBRARIAN']}>
                <LibrarianDeskView onOpenReceipt={setActiveReceipt} onOpenScanner={() => setIsScannerOpen(true)} />
              </ProtectedRoute>
            } />
            
            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'LIBRARY_ADMIN']}>
                <AdminDashboardView />
              </ProtectedRoute>
            } />
            <Route path="/library-admin/dashboard" element={
              <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'LIBRARY_ADMIN']}>
                <AdminDashboardView />
              </ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'LIBRARY_ADMIN']}>
                <UserManagementView />
              </ProtectedRoute>
            } />
            <Route path="/admin/books" element={
              <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'LIBRARY_ADMIN']}>
                <BookManagementView />
              </ProtectedRoute>
            } />
            <Route path="/admin/members" element={
              <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'LIBRARY_ADMIN']}>
                <MemberManagementView />
              </ProtectedRoute>
            } />
            <Route path="/admin/reservations" element={
              <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'LIBRARY_ADMIN', 'LIBRARIAN']}>
                <ReservationManagementView onOpenConcurrencyTest={() => setIsConcurrencyTestOpen(true)} />
              </ProtectedRoute>
            } />
            <Route path="/admin/fines" element={
              <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'LIBRARY_ADMIN', 'LIBRARIAN']}>
                <FineManagementView onOpenReceipt={setActiveReceipt} />
              </ProtectedRoute>
            } />
            <Route path="/admin/reports" element={
              <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'LIBRARY_ADMIN']}>
                <ReportsAnalyticsView />
              </ProtectedRoute>
            } />
            <Route path="/admin/settings" element={
              <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'LIBRARY_ADMIN']}>
                <SystemSettingsView />
              </ProtectedRoute>
            } />
            
            {/* Super Admin Routes */}
            <Route path="/admin/logs" element={
              <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                <AuditLogsView />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
      </div>

      <BarcodeScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} />
      <ConcurrencySimulatorModal isOpen={isConcurrencyTestOpen} onClose={() => setIsConcurrencyTestOpen(false)} />
      <NotificationDrawer isOpen={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)} />
      <ReceiptModal receipt={activeReceipt} onClose={() => setActiveReceipt(null)} />
      <MandatoryPasswordChangeModal isOpen={!!user?.must_change_password} onSuccess={() => {}} />
    </div>
  );
}
