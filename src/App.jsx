import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import Overview from './pages/Overview';
import LinkedinPlanner from './pages/LinkedinPlanner';
import GoogleAdsPlanner from './pages/GoogleAdsPlanner';
import MetaPlanner from './pages/MetaPlanner';
import RedditPlanner from './pages/RedditPlanner';
import Summary from './pages/Summary';
import './App.css';

import { PlanProvider } from './context/PlanContext';

function App() {
  return (
    <PlanProvider>
      <Router>
        <Routes>
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<Overview />} />
            <Route path="linkedin" element={<LinkedinPlanner />} />
            <Route path="google-ads" element={<GoogleAdsPlanner />} />
            <Route path="meta" element={<MetaPlanner />} />
            <Route path="reddit" element={<RedditPlanner />} />
            <Route path="summary" element={<Summary />} />
          </Route>
        </Routes>
      </Router>
    </PlanProvider>
  );
}

export default App;
