import React, { useState } from 'react';
import TabManager from './components/TabManager';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>🚀 Syncly Tab Extension Test</h1>
        <p>Chrome Extension 연동 테스트 페이지</p>
      </header>

      <main className="App-main">
        <TabManager />
      </main>

      <footer className="App-footer">
        <p>💡 Extension을 먼저 설치하고 테스트하세요</p>
        <p>📖 상세 가이드: <a href="../INTEGRATION.md" target="_blank">INTEGRATION.md</a></p>
      </footer>
    </div>
  );
}

export default App;
