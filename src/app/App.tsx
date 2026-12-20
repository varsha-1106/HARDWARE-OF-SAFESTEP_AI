import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SimulationProvider } from '../simulation/engine/SimulationContext';
import { Navbar } from '../components/layout/Navbar';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { Footer } from '../components/layout/Footer';
import { HomePage } from '../pages/Home/HomePage';

const ShoeExplorerPage = lazy(() =>
  import('../pages/ShoeExplorer/ShoeExplorerPage').then((m) => ({
    default: m.ShoeExplorerPage,
  }))
);
const ComponentsPage = lazy(() =>
  import('../pages/Components/ComponentsPage').then((m) => ({
    default: m.ComponentsPage,
  }))
);
const WalkingSimulatorPage = lazy(() =>
  import('../pages/WalkingSimulator/WalkingSimulatorPage').then((m) => ({
    default: m.WalkingSimulatorPage,
  }))
);
const SensorMonitoringPage = lazy(() =>
  import('../pages/SensorMonitoring/SensorMonitoringPage').then((m) => ({
    default: m.SensorMonitoringPage,
  }))
);
const CalibrationPage = lazy(() =>
  import('../pages/Calibration/CalibrationPage').then((m) => ({
    default: m.CalibrationPage,
  }))
);
const RiskDetectionPage = lazy(() =>
  import('../pages/RiskDetection/RiskDetectionPage').then((m) => ({
    default: m.RiskDetectionPage,
  }))
);
const VibrationPage = lazy(() =>
  import('../pages/Vibration/VibrationPage').then((m) => ({
    default: m.VibrationPage,
  }))
);
const HardwareWorkflowPage = lazy(() =>
  import('../pages/HardwareWorkflow/HardwareWorkflowPage').then((m) => ({
    default: m.HardwareWorkflowPage,
  }))
);
const PresentationPage = lazy(() =>
  import('../pages/Presentation/PresentationPage').then((m) => ({
    default: m.PresentationPage,
  }))
);
const AboutPage = lazy(() =>
  import('../pages/About/AboutPage').then((m) => ({
    default: m.AboutPage,
  }))
);

const PageLoader: React.FC = () => (
  <div className="card" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
    Loading SafeStep AI module...
  </div>
);

export const App: React.FC = () => {
  return (
    <SimulationProvider>
      <BrowserRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <div className="app-shell tech-grid-bg">
          <Navbar />
          <main id="workspace" className="page-container">
            <Breadcrumbs />
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/shoe-explorer" element={<ShoeExplorerPage />} />
                <Route path="/components" element={<ComponentsPage />} />
                <Route path="/walking-simulation" element={<WalkingSimulatorPage />} />
                <Route path="/sensor-monitoring" element={<SensorMonitoringPage />} />
                <Route path="/calibration" element={<CalibrationPage />} />
                <Route path="/risk-detection" element={<RiskDetectionPage />} />
                <Route path="/vibration-alert" element={<VibrationPage />} />
                <Route path="/hardware-workflow" element={<HardwareWorkflowPage />} />
                <Route path="/presentation" element={<PresentationPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </SimulationProvider>
  );
};
export default App;
