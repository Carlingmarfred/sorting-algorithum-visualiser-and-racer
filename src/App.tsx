import { useState, useCallback } from 'react';
import { Play, RotateCcw, BarChart3, Trophy } from 'lucide-react';
import { ALGORITHMS, Algorithm } from './utils/algorithms';
import Visualizer from './components/Visualizer';
import './App.css';

const DEFAULT_SIZE = 50;
const DEFAULT_SPEED = 50;

function App() {
  const [masterArray, setMasterArray] = useState<number[]>(() => 
    Array.from({ length: DEFAULT_SIZE }, () => Math.floor(Math.random() * 90) + 10)
  );
  const [selectedAlgo1, setSelectedAlgo1] = useState<Algorithm>('bubble');
  const [selectedAlgo2, setSelectedAlgo2] = useState<Algorithm>('quick');
  const [isRaceMode, setIsRaceMode] = useState(false);
  const [isSorting, setIsSorting] = useState(false);
  const [speed, setSpeed] = useState(DEFAULT_SPEED);
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [finishedCount, setFinishedCount] = useState(0);

  const resetArray = useCallback(() => {
    setIsSorting(false);
    setFinishedCount(0);
    const newArray = Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
    setMasterArray(newArray);
  }, [size]);

  const handleStart = () => {
    if (isSorting) return;

    const algosToConfirm = isRaceMode ? [selectedAlgo1, selectedAlgo2] : [selectedAlgo1];
    const slowAlgos = algosToConfirm.filter(a => ['slow', 'bogo', 'stooge'].includes(a));
    
    if (slowAlgos.length > 0 && size > 30) {
      if (!window.confirm(`One of the selected algorithms is extremely slow on large arrays. Continue with ${size} elements?`)) {
        return;
      }
    }

    setFinishedCount(0);
    setIsSorting(true);
  };

  const onVisualizerFinish = useCallback(() => {
    setFinishedCount(prev => {
      const next = prev + 1;
      const target = isRaceMode ? 2 : 1;
      if (next === target) {
        setIsSorting(false);
      }
      return next;
    }, [isRaceMode]);
  }, [isRaceMode]);

  const renderAlgorithmSelect = (value: Algorithm, onChange: (val: Algorithm) => void, label: string) => (
    <div className="control-group">
      <label>{label}</label>
      <select 
        value={value} 
        onChange={(e) => onChange(e.target.value as Algorithm)}
        disabled={isSorting}
      >
        <optgroup label="Classic Algorithms">
          {Object.entries(ALGORITHMS).filter(([k]) => !ALGORITHMS[k as Algorithm].name.includes('(Fun)')).map(([key, value]) => (
            <option key={key} value={key}>{value.name}</option>
          ))}
        </optgroup>
        <optgroup label="Fun / Esoteric">
          {Object.entries(ALGORITHMS).filter(([k]) => ALGORITHMS[k as Algorithm].name.includes('(Fun)')).map(([key, value]) => (
            <option key={key} value={key}>{value.name}</option>
          ))}
        </optgroup>
      </select>
    </div>
  );

  return (
    <div className="app-container">
      <header>
        <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BarChart3 size={32} color="#3b82f6" />
          <h1 style={{ margin: 0, fontSize: '1.2rem' }}>Sort Visualiser</h1>
        </div>

        <div className="controls">
          <button 
            className={`toggle ${isRaceMode ? 'active' : ''}`}
            onClick={() => {
              setIsRaceMode(!isRaceMode);
              setIsSorting(false);
              setFinishedCount(0);
            }}
            disabled={isSorting}
          >
            <Trophy size={18} style={{ marginRight: '0.5rem' }} />
            Race Mode: {isRaceMode ? 'ON' : 'OFF'}
          </button>

          {renderAlgorithmSelect(selectedAlgo1, setSelectedAlgo1, isRaceMode ? "Algoritm 1" : "Algorithm")}
          
          {isRaceMode && renderAlgorithmSelect(selectedAlgo2, setSelectedAlgo2, "Algorithm 2")}

          <div className="control-group">
            <label>Speed</label>
            <input 
              type="range" 
              min="1" 
              max="100" 
              value={speed} 
              onChange={(e) => setSpeed(Number(e.target.value))}
              disabled={isSorting}
            />
          </div>

          <div className="control-group">
            <label>Size</label>
            <input 
              type="range" 
              min="5" 
              max="300" 
              value={size} 
              onChange={(e) => setSize(Number(e.target.value))}
              disabled={isSorting}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button className="primary" onClick={handleStart} disabled={isSorting}>
              <Play size={18} style={{ marginRight: '0.5rem' }} />
              {isRaceMode ? 'Start Race' : 'Sort'}
            </button>
            <button onClick={resetArray} disabled={isSorting}>
              <RotateCcw size={18} style={{ marginRight: '0.5rem' }} />
              Reset
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <Visualizer 
          initialArray={masterArray}
          algorithm={selectedAlgo1}
          speed={speed}
          isStarted={isSorting}
          onFinish={onVisualizerFinish}
          title={isRaceMode ? ALGORITHMS[selectedAlgo1].name : undefined}
        />

        {isRaceMode && (
          <Visualizer 
            initialArray={masterArray}
            algorithm={selectedAlgo2}
            speed={speed}
            isStarted={isSorting}
            onFinish={onVisualizerFinish}
            title={ALGORITHMS[selectedAlgo2].name}
          />
        )}
      </main>
    </div>
  );
}

export default App;
