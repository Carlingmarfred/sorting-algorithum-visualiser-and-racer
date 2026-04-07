import { useState, useEffect, useRef } from 'react';
import { AnimationStep, ALGORITHMS, Algorithm } from '../utils/algorithms';

interface VisualizerProps {
  initialArray: number[];
  algorithm: Algorithm;
  speed: number;
  isStarted: boolean;
  onFinish: () => void;
  title?: string;
}

const Visualizer = ({ initialArray, algorithm, speed, isStarted, onFinish, title }: VisualizerProps) => {
  const [array, setArray] = useState<number[]>(initialArray);
  const [comparing, setComparing] = useState<number[]>([]);
  const [swapping, setSwapping] = useState<number[]>([]);
  const [active, setActive] = useState<number[]>([]);
  const [sorted, setSorted] = useState<number[]>([]);
  
  const timerRef = useRef<number[]>([]);
  const isSortingRef = useRef(false);

  useEffect(() => {
    setArray([...initialArray]);
    setComparing([]);
    setSwapping([]);
    setActive([]);
    setSorted([]);
    stopSorting();
  }, [initialArray]);

  useEffect(() => {
    if (isStarted && !isSortingRef.current) {
      handleSort();
    } else if (!isStarted && isSortingRef.current) {
      stopSorting();
    }
  }, [isStarted]);

  const stopSorting = () => {
    timerRef.current.forEach(id => window.clearTimeout(id));
    timerRef.current = [];
    isSortingRef.current = false;
  };

  const handleSort = () => {
    isSortingRef.current = true;
    setSorted([]);
    
    const animations = ALGORITHMS[algorithm].fn([...array]);
    const delay = 101 - speed;

    animations.forEach((step, i) => {
      const timerId = window.setTimeout(() => {
        if (!isSortingRef.current) return;

        const { type, indices, values } = step;
        
        if (type === 'compare') {
          setComparing(indices);
          setSwapping([]);
        } else if (type === 'swap') {
          setSwapping(indices);
          setComparing([]);
          if (values) {
            setArray(prev => {
              const next = [...prev];
              next[indices[0]] = values[0];
              next[indices[1]] = values[1];
              return next;
            });
          }
        } else if (type === 'overwrite') {
          setComparing([]);
          setSwapping([]);
          if (values) {
            setArray(prev => {
              const next = [...prev];
              next[indices[0]] = values[0];
              return next;
            });
          }
        } else if (type === 'active') {
          setActive(indices);
        }

        if (i === animations.length - 1) {
          isSortingRef.current = false;
          setComparing([]);
          setSwapping([]);
          setActive([]);
          const sortedIndices = Array.from({ length: array.length }, (_, i) => i);
          setSorted(sortedIndices);
          onFinish();
        }
      }, i * delay);
      
      timerRef.current.push(timerId);
    });
  };

  return (
    <div className="visualizer-wrapper">
      {title && <h3 className="visualizer-title">{title}</h3>}
      <div className="visualizer-container">
        {array.map((value, idx) => (
          <div 
            key={idx}
            className={`bar ${
              comparing.includes(idx) ? 'comparing' : 
              swapping.includes(idx) ? 'swapping' : 
              active.includes(idx) ? 'active' :
              sorted.includes(idx) ? 'sorted' : ''
            }`}
            style={{ 
              height: `${value}%`,
              width: `${100 / array.length}%`
            }}
          />
        ))}
      </div>
      <div className="visualizer-info">
        <div className="info-item">
          <span className="info-label">Time</span>
          <span className="info-value">{ALGORITHMS[algorithm].complexity.time}</span>
        </div>
        <div className="info-item">
          <span className="info-label">Space</span>
          <span className="info-value">{ALGORITHMS[algorithm].complexity.space}</span>
        </div>
      </div>
    </div>
  );
};

export default Visualizer;
