import React from 'react';
import Canvas from './components/Canvas';
import './index.css';

const App: React.FC = () => {
  return (
    <div className="app-container">
      <Canvas width={448} height={576} className="game-canvas" />
    </div>
  );
};

export default App;
