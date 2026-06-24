import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { FilterProvider } from './hooks/useFilters';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/Dashboard';
import { RiskAnalysisPage } from './pages/RiskAnalysis';
import { DistrictPerformancePage } from './pages/DistrictPerformance';
import { BlockPerformancePage } from './pages/BlockPerformance';
import { ProgramReviewPage } from './pages/ProgramReview';
import { GrantsPage } from './pages/Grants';
import { ReportsPage } from './pages/Reports';
import { ImportPage } from './pages/Import';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <FilterProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<DashboardPage />} />
              <Route path="risk" element={<RiskAnalysisPage />} />
              <Route path="districts" element={<DistrictPerformancePage />} />
              <Route path="blocks" element={<BlockPerformancePage />} />
              <Route path="review" element={<ProgramReviewPage />} />
              <Route path="grants" element={<GrantsPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="import" element={<ImportPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </FilterProvider>
    </QueryClientProvider>
  );
}

export default App;
