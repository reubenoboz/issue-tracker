import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { BoardPage } from './pages/Board/BoardPage';
import { Navigation } from './components/Navigation';
import { IssueDetailPage } from './pages/IssueDetail/IssueDetailPage';
import { SettingsPage } from './pages/Settings/SettingsPage';

export const App = () => {
  return (
    <Router>
      <Navigation />
      <Routes>
        <Route path="/board" element={<BoardPage />} />
        <Route path="/issue/:id" element={<IssueDetailPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/board" />} />
      </Routes>
      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </Router>
  );
};
