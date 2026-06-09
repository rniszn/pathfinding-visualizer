import Node from './Node';
import { useState, useRef, useEffect } from 'react';
import { bfs, getNodesInShortestPathOrder } from '../algorithms/bfs';
import { dfs } from '../algorithms/dfs';
import { dijkstra } from '../algorithms/dijkstra';
import { aStar } from '../algorithms/astar';

const ROWS = 20;
const COLS = 50;

export default function Pathfinder() {
  const createInitialNode = (row, col) => {
    return {
      row,
      col,
      isStart: row === 10 && col === 15,
      isFinish: row === 10 && col === 35,
      isWall: false,
      isVisited: false,
      distance: Infinity,
      previousNode: null,
    };
  };

  const timeoutIds = useRef([]);
  const lastRunData = useRef({ visited: [], path: [] }); // NEW: Memory bank

  const getInitialGrid = () => {
    const grid = [];
    for (let row = 0; row < ROWS; row++) {
      const currentRow = [];
      for (let col = 0; col < COLS; col++) {
        currentRow.push(createInitialNode(row, col));
      }
      grid.push(currentRow);
    }
    return grid;
  };

  const [grid, setGrid] = useState(getInitialGrid());
  const [mouseIsPressed, setMouseIsPressed] = useState(false);
  const [algorithm, setAlgorithm] = useState('BFS');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [resetKey, setResetKey] = useState(0)
  const [speed, setSpeed] = useState({ label: 'Fast', search: 10, path: 50 });
  const [stats, setStats] = useState({ explored: 0, path: 0, time: 0 });
  const [hasRun, setHasRun] = useState(false);
  const [isRunning, setIsRunning] = useState(false); 

  const [startNodePos, setStartNodePos] = useState({ row: 10, col: 15 });
  const [finishNodePos, setFinishNodePos] = useState({ row: 10, col: 35 });
  
  const [isDraggingStart, setIsDraggingStart] = useState(false);
  const [isDraggingFinish, setIsDraggingFinish] = useState(false);

  const getNewGridWithNodeMoved = (grid, newRow, newCol, property) => {
    const newGrid = grid.map(row => {
      return row.map(node => {
        if (node[property]) {
          return { ...node, [property]: false };
        }
        return node;
      });
    });
    
    newGrid[newRow][newCol] = { ...newGrid[newRow][newCol], [property]: true, isWall: false };
    
    return newGrid;
  };

  const handleMouseDown = (row, col) => {
    if (isRunning || hasRun) return; 

    if (row === startNodePos.row && col === startNodePos.col) {
      setIsDraggingStart(true);
      return;
    }
    if (row === finishNodePos.row && col === finishNodePos.col) {
      setIsDraggingFinish(true);
      return;
    }
    const newGrid = getNewGridWithWallToggled(grid, row, col);
    setGrid(newGrid);
    setMouseIsPressed(true);
  };

  const handleMouseEnter = (row, col) => {
    if (isRunning || hasRun) return; 

    if (isDraggingStart) {
      if (row === finishNodePos.row && col === finishNodePos.col) return; 
      setGrid(prevGrid => getNewGridWithNodeMoved(prevGrid, row, col, 'isStart'));
      setStartNodePos({ row, col });
      return;
    }
    
    if (isDraggingFinish) {
      if (row === startNodePos.row && col === startNodePos.col) return; 
      setGrid(prevGrid => getNewGridWithNodeMoved(prevGrid, row, col, 'isFinish'));
      setFinishNodePos({ row, col });
      return;
    }
    
    if (!mouseIsPressed) return;
    
    if (row === startNodePos.row && col === startNodePos.col) return;
    if (row === finishNodePos.row && col === finishNodePos.col) return;

    setGrid(prevGrid => getNewGridWithWallToggled(prevGrid, row, col));
  };

  const handleMouseUp = () => {
    setIsDraggingStart(false);
    setIsDraggingFinish(false);
    setMouseIsPressed(false);
  };

  const getNewGridWithWallToggled = (grid, row, col) => {
    const newGrid = grid.slice();
    const newRow = [...newGrid[row]]; 
    const node = newRow[col];
    
    newRow[col] = {
      ...node,
      isWall: !node.isWall,
    };
    newGrid[row] = newRow;
    
    return newGrid;
  };

  const animateShortestPath = (nodesInShortestPathOrder, pathSpeed) => {
    for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
      const timeoutId = setTimeout(() => {
        const node = nodesInShortestPathOrder[i];
        if (!node.isStart && !node.isFinish) {
          const element = document.getElementById(`node-${node.row}-${node.col}`);
          if (element) element.className = 'w-6 h-6 border transition-all duration-100 ease-in-out node-shortest-path';
        }
      }, pathSpeed * i); 
      
      timeoutIds.current.push(timeoutId);
    }
  };

  const animateAlgorithm = (visitedNodesInOrder, nodesInShortestPathOrder, searchSpeed, pathSpeed) => {
    for (let i = 0; i <= visitedNodesInOrder.length; i++) {
      if (i === visitedNodesInOrder.length) {
        const timeoutId = setTimeout(() => {
          animateShortestPath(nodesInShortestPathOrder, pathSpeed);
        }, searchSpeed * i);
        timeoutIds.current.push(timeoutId);
        return;
      }

      const timeoutId = setTimeout(() => {
        const node = visitedNodesInOrder[i];
        if (!node.isStart && !node.isFinish) {
          const element = document.getElementById(`node-${node.row}-${node.col}`);
          if (element) element.className = 'w-6 h-6 border transition-all duration-100 ease-in-out node-visited';
        }
      }, searchSpeed * i); 
      
      timeoutIds.current.push(timeoutId);
    }
  };

  const visualizeAlgorithm = () => {
    if (isRunning || hasRun) return; 
    setIsRunning(true);    

    timeoutIds.current.forEach(clearTimeout);
    timeoutIds.current = [];

    const startNode = grid[startNodePos.row][startNodePos.col];
    const finishNode = grid[finishNodePos.row][finishNodePos.col];
    let visitedNodesInOrder = [];
    
    const startTime = performance.now();
    
    switch (algorithm) {
      case 'DFS':
        visitedNodesInOrder = dfs(grid, startNode, finishNode);
        break;
      case 'Dijkstra':
        visitedNodesInOrder = dijkstra(grid, startNode, finishNode);
        break;
      case 'A*':
        visitedNodesInOrder = aStar(grid, startNode, finishNode);
        break;
      default:
        visitedNodesInOrder = bfs(grid, startNode, finishNode);
    }
    
    const nodesInShortestPathOrder = getNodesInShortestPathOrder(finishNode);
    
    const pathExists = finishNode.previousNode !== null;
    const actualPathSteps = pathExists ? nodesInShortestPathOrder.length : 0;
    
    const endTime = performance.now();
    setStats({
      explored: visitedNodesInOrder.length,
      path: actualPathSteps, 
      time: (endTime - startTime).toFixed(2)
    });

    // NEW: Save the exact nodes to our memory bank!
    lastRunData.current = {
      visited: visitedNodesInOrder,
      path: nodesInShortestPathOrder
    };
    
    const totalSearchTime = visitedNodesInOrder.length * speed.search;
    const totalPathTime = actualPathSteps * speed.path; 
    const exactRevealTime = totalSearchTime + totalPathTime;
    
    const dashboardTimeout = setTimeout(() => {
      setHasRun(true); 
      setIsRunning(false); 
    }, exactRevealTime);
    
    timeoutIds.current.push(dashboardTimeout);

    animateAlgorithm(visitedNodesInOrder, nodesInShortestPathOrder, speed.search, speed.path);
  };

  // NEW: The Auto-Restore Hook
  useEffect(() => {
    if (hasRun && !isRunning) {
      lastRunData.current.visited.forEach(node => {
        if (!node.isStart && !node.isFinish) {
          const element = document.getElementById(`node-${node.row}-${node.col}`);
          if (element) element.className = 'w-6 h-6 border transition-all duration-100 ease-in-out node-visited';
        }
      });
      lastRunData.current.path.forEach(node => {
        if (!node.isStart && !node.isFinish) {
          const element = document.getElementById(`node-${node.row}-${node.col}`);
          if (element) element.className = 'w-6 h-6 border transition-all duration-100 ease-in-out node-shortest-path';
        }
      });
    }
  }, [isDarkMode, hasRun, isRunning]);

  const clearBoard = () => {
    timeoutIds.current.forEach(clearTimeout);
    timeoutIds.current = []; 
    lastRunData.current = { visited: [], path: [] }; // Wipe memory bank on reset

    const newGrid = grid.map(row =>
      row.map(node => ({
        ...node,
        isWall: false,
        isVisited: false,
        distance: Infinity,
        fCost: 0,
        previousNode: null
      }))
    );
    setGrid(newGrid);
    setHasRun(false);
    setIsRunning(false); 
    
    setResetKey(prevKey => prevKey + 1);
  };

  return (
    <div className={`min-h-screen flex flex-col items-center py-10 transition-colors duration-300 ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
      
      <h1 className={`text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r ${isDarkMode ? 'from-blue-400 to-cyan-400' : 'from-blue-600 to-cyan-600'}`}>
        Pathfinding Visualizer
      </h1>

      {/* MOBILE DISCLAIMER - Only visible on small screens */}
      <div className={`md:hidden w-11/12 max-w-sm mx-auto mb-6 px-4 py-3 rounded-xl border text-sm font-medium text-center shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-700 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>
        📱 <strong>Note:</strong> This engineering tool is heavily optimized for desktop mouse interactions. Mobile dragging may be limited.
      </div>
      
      <div className="flex flex-wrap justify-center gap-4 mb-4">
        <select 
          value={algorithm} 
          onChange={(e) => setAlgorithm(e.target.value)}
          disabled={isRunning}
          className={`px-4 py-2 border rounded-lg outline-none font-medium transition-colors ${isDarkMode ? 'bg-slate-800 text-slate-200 border-slate-600 focus:border-blue-500' : 'bg-white text-slate-800 border-slate-300 focus:border-blue-500 shadow-sm'} ${isRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <option value="BFS">Breadth-First Search</option>
          <option value="DFS">Depth-First Search</option>
          <option value="Dijkstra">Dijkstra's Algorithm</option>
          <option value="A*">A* Search</option>
        </select>

        <select 
          value={speed.label} 
          onChange={(e) => {
            const val = e.target.value;
            if (val === 'Fast') setSpeed({ label: 'Fast', search: 10, path: 50 });
            if (val === 'Normal') setSpeed({ label: 'Normal', search: 30, path: 100 });
            if (val === 'Slow') setSpeed({ label: 'Slow', search: 100, path: 250 });
          }}
          disabled={isRunning}
          className={`px-4 py-2 border rounded-lg outline-none font-medium transition-colors ${isDarkMode ? 'bg-slate-800 text-slate-200 border-slate-600 focus:border-blue-500' : 'bg-white text-slate-800 border-slate-300 focus:border-blue-500 shadow-sm'} ${isRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <option value="Fast">Fast Speed</option>
          <option value="Normal">Normal Speed</option>
          <option value="Slow">Slow Speed</option>
        </select>

        <button 
          onClick={visualizeAlgorithm}
          disabled={isRunning || hasRun} 
          className={`px-6 py-2 bg-blue-600 text-white font-bold rounded-lg shadow-md transition-all ${(isRunning || hasRun) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700 active:scale-95'}`}
        >
          {isRunning ? 'Visualizing...' : `Visualize ${algorithm}`}
        </button>

        <button 
          onClick={clearBoard}
          className={`px-6 py-2 font-bold rounded-lg shadow-sm transition-all active:scale-95 ${isDarkMode ? 'bg-slate-700 hover:bg-slate-600 text-slate-200' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'}`}
        >
          ↻ Reset Board
        </button>

        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          disabled={isRunning} 
          className={`px-6 py-2 font-bold rounded-lg shadow-sm transition-all ${isRunning ? 'opacity-50 cursor-not-allowed' : 'active:scale-95'} ${isDarkMode ? 'bg-slate-800 text-yellow-400 border border-slate-700' : 'bg-white text-slate-800 border border-slate-300'}`}
        >
          {isDarkMode ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>

      <div className={`h-12 mb-6 flex items-center gap-8 px-8 rounded-full border transition-all duration-500 ${hasRun ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'} ${isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-white border-slate-200 text-slate-600 shadow-sm'}`}>
        <div className="flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">Explored</span>
          <span className={`font-mono font-bold leading-tight ${isDarkMode ? 'text-cyan-400' : 'text-blue-600'}`}>{stats.explored} nodes</span>
        </div>
        <div className="w-px h-6 bg-slate-400 opacity-20"></div>
        <div className="flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">Shortest Path</span>
          <span className={`font-mono font-bold leading-tight ${stats.path === 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
            {stats.path === 0 ? 'Not Found' : `${stats.path} steps`}
          </span>
        </div>
        <div className="w-px h-6 bg-slate-400 opacity-20"></div>
        <div className="flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">Math Compute</span>
          <span className="font-mono font-bold leading-tight text-rose-500">{stats.time} ms</span>
        </div>
      </div>
      
      <div 
        key={resetKey} 
        className={`flex flex-col p-2 border-2 shadow-2xl overflow-x-auto max-w-full ${isDarkMode ? 'border-slate-800' : 'border-slate-200'} ${isRunning ? 'pointer-events-none' : ''}`}
        onMouseLeave={() => {
          setMouseIsPressed(false);
          setIsDraggingStart(false);  // NEW: Drop the start node if they leave the grid!
          setIsDraggingFinish(false); // NEW: Drop the finish node if they leave the grid!
        }}
      >
        {grid.map((row, rowIdx) => {
          return (
            <div key={rowIdx} className="flex">
              {row.map((node, nodeIdx) => {
                const { row, col, isFinish, isStart, isWall } = node;
                return (
                  <Node
                    key={nodeIdx}
                    col={col}
                    row={row}
                    isFinish={isFinish}
                    isStart={isStart}
                    isWall={isWall}
                    isDarkMode={isDarkMode}
                    onMouseDown={(row, col) => handleMouseDown(row, col)}
                    onMouseEnter={(row, col) => handleMouseEnter(row, col)}
                    onMouseUp={() => handleMouseUp()}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}