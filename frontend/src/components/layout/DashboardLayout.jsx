import React, { useState } from 'react';
import Navbar from '../common/Navbar';
import Sidebar from '../common/Sidebar';
import AIChatbotModal from '../common/AIChatbotModal';
import CreateIssueModal from '../../pages/user/CreateIssueModal';
import { useAuth } from '../../context/AuthContext';

const DashboardLayout = ({ children, title, subtitle, actionButton }) => {
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const { isUser } = useAuth();

  return (
    <div className="min-h-screen bg-dark-bg flex flex-col">
      {/* Navbar */}
      <Navbar onOpenReportModal={isUser ? () => setReportModalOpen(true) : null} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Sidebar */}
        <Sidebar onOpenReportModal={isUser ? () => setReportModalOpen(true) : null} />

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {/* Header */}
          {(title || actionButton) && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-dark-border/60">
              <div>
                {title && <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">{title}</h1>}
                {subtitle && <p className="text-xs sm:text-sm text-slate-400 mt-1">{subtitle}</p>}
              </div>
              {actionButton && <div className="shrink-0">{actionButton}</div>}
            </div>
          )}

          {/* Children View */}
          {children}
        </main>
      </div>

      {/* Floating AI Concierge Chatbot */}
      <AIChatbotModal />

      {/* Issue Creation Modal */}
      {isUser && (
        <CreateIssueModal
          isOpen={reportModalOpen}
          onClose={() => setReportModalOpen(false)}
          onSuccess={() => {
            setReportModalOpen(false);
            window.location.reload();
          }}
        />
      )}
    </div>
  );
};

export default DashboardLayout;
