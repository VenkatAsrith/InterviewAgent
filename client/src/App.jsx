import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import CandidateSelection from './pages/CandidateSelection.jsx';
import Interview from './pages/Interview.jsx';
import Report from './pages/Report.jsx';
import Dashboard from './pages/Dashboard.jsx';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/candidates" element={<CandidateSelection />} />
        <Route path="/interview/:sessionId" element={<Interview />} />
        <Route path="/report/:sessionId" element={<Report />} />
        <Route path="/cohort-dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
