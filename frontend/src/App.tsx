import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useAppStore } from './store/appStore';
import { getHospitals } from './api/hospitals';
import { getAmbulances } from './api/ambulances';
import { useWebSocket } from './hooks/useWebSocket';
import { useDijkstra } from './hooks/useDijkstra';
import GraphCanvas from './components/graph/GraphCanvas';
import DijkstraOverlay from './components/graph/DijkstraOverlay';
import MSTOverlay from './components/graph/MSTOverlay';
import MinHeapPanel from './components/panels/MinHeapPanel';
import DijkstraTable from './components/panels/DijkstraTable';
import IncidentForm from './components/panels/IncidentForm';
import DispatchPanel from './components/panels/DispatchPanel';
import HospitalRouting from './components/panels/HospitalRouting';
import AnalyticsDashboard from './components/dashboard/AnalyticsDashboard';
import type { Node, Hospital, Ambulance, DijkstraStep } from './types';

const App: React.FC = () => {
  const setHospitals   = useAppStore((s) => s.setHospitals);
  const setAmbulances  = useAppStore((s) => s.setAmbulances);
  const setSelectedNode = useAppStore((s) => s.setSelectedNode);
  const activeDispatch  = useAppStore((s) => s.activeDispatch);

  const { connectionStatus } = useWebSocket();

  const [clickedLocation, setClickedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [showIncidentForm, setShowIncidentForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'heap' | 'dijkstra'>('heap');
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [dijkstraSteps, setDijkstraSteps] = useState<DijkstraStep[]>([]);

  // Dijkstra hook — controls playback
  const { play, reset } = useDijkstra(dijkstraSteps);

  // Auto-play when new steps arrive after dispatch
  const prevStepsLen = useRef(0);
  useEffect(() => {
    if (dijkstraSteps.length > 0 && dijkstraSteps.length !== prevStepsLen.current) {
      prevStepsLen.current = dijkstraSteps.length;
      reset();
      // Small delay so canvas can render the incident node first
      setTimeout(() => play(), 400);
      // Switch to dijkstra tab automatically
      setActiveTab('dijkstra');
    }
  }, [dijkstraSteps, reset, play]);

  // Fetch hospitals and ambulances on mount
  useEffect(() => {
    async function loadData() {
      try {
        const [hospitals, ambulances] = await Promise.all([
          getHospitals(),
          getAmbulances(),
        ]);
        setHospitals(hospitals);
        setAmbulances(ambulances);
      } catch (err) {
        console.warn('Could not load data from backend:', err);
      }
    }
    loadData();
  }, [setHospitals, setAmbulances]);

  const handleCanvasClick = useCallback((lat: number, lng: number) => {
    setClickedLocation({ lat, lng });
    setShowIncidentForm(true);
  }, []);

  const handleNodeClick = useCallback(
    (node: Node | Hospital | Ambulance) => {
      setSelectedNode(node);
    },
    [setSelectedNode]
  );

  const handleIncidentSubmit = useCallback(() => {
    setShowIncidentForm(false);
    setClickedLocation(null);
  }, []);

  const handleIncidentCancel = useCallback(() => {
    setShowIncidentForm(false);
    setClickedLocation(null);
  }, []);

  // Callback from IncidentForm when dijkstra steps arrive
  const handleDijkstraSteps = useCallback((steps: DijkstraStep[]) => {
    setDijkstraSteps(steps ?? []);
  }, []);

  const isConnected = connectionStatus === 'connected';

  return (
    <div className="w-screen h-screen bg-[#ffffff] flex flex-col overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 flex items-center justify-between px-4 bg-[#f8f8f8] border-b border-[#e0e0e0] shrink-0">
        <div className="flex items-center gap-3">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <rect x="2" y="7" width="20" height="12" rx="3" fill="#E24B4A"/>
            <line x1="12" y1="9" x2="12" y2="17" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            <line x1="8" y1="13" x2="16" y2="13" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            <circle cx="6.5" cy="20" r="1.5" fill="#666"/>
            <circle cx="17.5" cy="20" r="1.5" fill="#666"/>
          </svg>
          <div className="flex flex-col">
            <span className="text-[#1a1a1a] text-sm font-semibold tracking-wide leading-tight">Smart Ambulance</span>
            <span className="text-[#666666] text-[9px] uppercase tracking-[0.1em] leading-tight">DAA Visualization</span>
          </div>
        </div>

        <div className="hidden md:block">
          <MSTOverlay />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{
                background: isConnected ? '#5cb85c' : '#E24B4A',
                boxShadow: isConnected ? '0 0 6px #5cb85c' : '0 0 6px #E24B4A',
              }}
            />
            <span className="text-[10px] text-[#666666] hidden sm:inline font-mono">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          <button
            onClick={() => setShowAnalytics(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-mono font-medium bg-[#f0f0f0] text-[#666666] border border-[#e0e0e0] hover:bg-[#e8e8e8] hover:text-[#1a1a1a] cursor-pointer transition-all"
          >
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <rect x="1" y="7" width="3" height="5" rx="0.5" fill="currentColor" opacity="0.5"/>
              <rect x="5" y="4" width="3" height="8" rx="0.5" fill="currentColor" opacity="0.7"/>
              <rect x="9" y="1" width="3" height="11" rx="0.5" fill="currentColor"/>
            </svg>
            Analytics
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Canvas */}
        <div className="flex-1 flex flex-col relative">
          <div className="flex-1 relative">
            <GraphCanvas
              onNodeClick={handleNodeClick}
              onCanvasClick={handleCanvasClick}
            />

            {showIncidentForm && clickedLocation && (
              <div
                className="absolute inset-0 flex items-center justify-center z-50"
                style={{ background: 'rgba(0,0,0,0.25)' }}
              >
                <IncidentForm
                  lat={clickedLocation.lat}
                  lng={clickedLocation.lng}
                  onSubmit={handleIncidentSubmit}
                  onCancel={handleIncidentCancel}
                  onDijkstraSteps={handleDijkstraSteps}
                />
              </div>
            )}
          </div>

          <div className="shrink-0 p-2 border-t border-[#e0e0e0]">
            <DijkstraOverlay dijkstraSteps={dijkstraSteps} />
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-80 bg-[#f4f4f4] border-l border-[#e0e0e0] flex flex-col shrink-0 hidden lg:flex">
          {/* Tab Switcher */}
          <div className="flex border-b border-[#e0e0e0] shrink-0">
            {(['heap', 'dijkstra'] as const).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="flex-1 py-3 text-[11px] font-mono font-semibold uppercase tracking-[0.08em] cursor-pointer transition-all"
                  style={{
                    color: isActive ? '#1a1a1a' : '#999999',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: isActive ? '2px solid #1a1a1a' : '2px solid transparent',
                  }}
                >
                  {tab === 'heap' ? 'Heap Queue' : 'Dijkstra Table'}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            {activeTab === 'heap' ? <MinHeapPanel /> : <DijkstraTable />}
          </div>

          <div className="border-t border-[#e0e0e0]" />

          <div className="shrink-0 p-2 max-h-[280px] overflow-y-auto">
            <DispatchPanel />
          </div>

          {activeDispatch && (
            <div className="shrink-0 p-2 border-t border-[#e0e0e0] max-h-[300px] overflow-y-auto">
              <HospitalRouting ambulanceId={activeDispatch.ambulanceId} />
            </div>
          )}
        </div>
      </div>

      <AnalyticsDashboard isOpen={showAnalytics} onClose={() => setShowAnalytics(false)} />
    </div>
  );
};

export default App;