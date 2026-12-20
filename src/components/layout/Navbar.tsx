import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  Cpu,
  ArrowUpRight,
  Footprints,
  Menu,
  Presentation,
  Radio,
  ShieldAlert,
  SlidersHorizontal,
  Vibrate,
  Workflow,
  X,
  Info,
  House,
  ArrowLeftToLine,
  PanelLeftOpen,
} from 'lucide-react';
import { useSimulation } from '../../hooks/useSimulation';

export const STREAMLIT_DASHBOARD_URL = 'https://safestep-ai-c2d6rr6dd3ory4xg2sxewt.streamlit.app/';
const sections = [
  {
    name: 'Workspace',
    items: [
      { path: '/', label: 'Home', icon: House },
      { path: '/walking-simulation', label: 'Walking Simulation', icon: Activity },
      { path: '/sensor-monitoring', label: 'Live Sensors', icon: Radio },
      { path: '/calibration', label: 'Calibration', icon: SlidersHorizontal },
    ],
  },
  {
    name: 'Hardware',
    items: [
      { path: '/shoe-explorer', label: 'Explore Shoe', icon: Footprints },
      { path: '/components', label: 'Components', icon: Cpu },
      { path: '/risk-detection', label: 'Risk Engine', icon: ShieldAlert },
      { path: '/vibration-alert', label: 'Vibration Alert', icon: Vibrate },
      { path: '/hardware-workflow', label: 'Workflow', icon: Workflow },
    ],
  },
  {
    name: 'Project',
    items: [
      { path: '/presentation', label: 'Guided Demo', icon: Presentation },
      { path: '/about', label: 'About', icon: Info },
    ],
  },
];
export const NAV_ITEMS = sections.flatMap((s) => s.items);

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
    document.documentElement.scrollTop = 0;
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [open]);
  return (
    <header className={'rail' + (open ? ' menu-open' : '') + (narrow ? ' rail-small' : '')}>
      <a href="#workspace" className="skip">
        Skip to content
      </a>
      <div className="brand-row">
        <Link className="brand" to="/" aria-label="SafeStep AI home" onClick={() => setOpen(false)}>
          <img src="/mark.svg" width="34" height="34" alt="" />
          <span>
            SafeStep <em>AI</em>
          </span>
        </Link>
        <button
          ref={toggle}
          className="menu-toggle"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-controls="workspace-nav"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <nav id="workspace-nav" aria-label="Main">
        {sections.map((section) => (
          <div className="nav-block" key={section.name}>
            <div className="eyebrow">{section.name}</div>
            {section.items.map(({ icon: Icon, path, label }) => (
              <Link
                key={path}
                to={path}
                aria-current={(pathname.replace(/\/$/, '') || '/') === path ? 'page' : undefined}
                title={label}
                aria-label={label}
                onClick={() => setOpen(false)}
              >
                <Icon size={18} />
                <span>{label}</span>
              </Link>
            ))}
          </div>
        ))}
        <div className="rail-bottom">
          <a
            href={STREAMLIT_DASHBOARD_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open main SafeStep AI dashboard"
            title="Open main dashboard"
          >
            <ArrowUpRight size={18} />
            <span>Main dashboard</span>
          </a>
          <button
            aria-label={narrow ? 'Expand navigation' : 'Collapse navigation'}
            title={narrow ? 'Expand navigation' : 'Collapse navigation'}
            onClick={() => setNarrow(!narrow)}
          >
            {narrow ? <PanelLeftOpen size={18} /> : <ArrowLeftToLine size={18} />}
            <span>Collapse</span>
          </button>
        </div>
      </nav>
      {open && (
        <button
          tabIndex={-1}
          className="menu-shade"
          aria-label="Dismiss menu"
          onClick={() => setOpen(false)}
        />
      )}
    </header>
  );
}

export function Connection() {
  const { snapshot } = useSimulation();
  const connected = snapshot.hardwareStatus.mode === 'SERIAL_CONNECTED';
  return (
    <span
      className="connection"
      title={connected ? 'ESP32 serial interface ready' : 'No physical hardware connected'}
    >
      <i />
      {connected ? 'ESP32 connected' : 'Simulation mode'}
      {!connected && (
        <span className="sr-only">No physical hardware connected – simulation mode active</span>
      )}
    </span>
  );
}
