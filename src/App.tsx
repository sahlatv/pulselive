import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import CreatePollPage from './pages/CreatePollPage';
import PollManagementPage from './pages/PollManagementPage';
import PresentPage from './pages/PresentPage';
import PublicVotePage from './pages/PublicVotePage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/create" element={<CreatePollPage />} />
        <Route path="/poll/:id" element={<PollManagementPage />} />
        <Route path="/poll/:id/present" element={<PresentPage />} />
        <Route path="/vote/:id" element={<PublicVotePage />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
