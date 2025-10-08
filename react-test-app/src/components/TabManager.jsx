import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './TabManager.css';

const API_BASE_URL = 'https://api.syncly-io.com'; // Spring API URL

function TabManager() {
  const [savedSessionId, setSavedSessionId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [jwtToken, setJwtToken] = useState('');
  const [workspaceId, setWorkspaceId] = useState('3'); // 기본 workspace ID
  const [extensionId, setExtensionId] = useState(null);

  // Extension ID 동적으로 가져오기
  useEffect(() => {
    const handleExtensionReady = (event) => {
      const { extensionId: id } = event.detail;
      setExtensionId(id);
      console.log('✅ Extension ID 감지:', id);
    };

    // CustomEvent 리스너 등록
    window.addEventListener('SYNCLY_EXTENSION_READY', handleExtensionReady);

    // 이미 발생했을 수도 있으니 chrome.runtime 체크
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      // Extension ID를 직접 요청할 수도 있지만, CustomEvent를 기다림
      // 만약 이미 발생했다면 다시 트리거
      setTimeout(() => {
        if (!extensionId) {
          console.log('⏳ Extension ID 대기 중...');
        }
      }, 1000);
    }

    return () => {
      window.removeEventListener('SYNCLY_EXTENSION_READY', handleExtensionReady);
    };
  }, []);

  // 로그 추가 함수
  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { timestamp, message, type }]);
  };

  // Extension 설치 확인
  const isExtensionInstalled = () => {
    return typeof chrome !== 'undefined' && !!chrome.runtime && !!extensionId;
  };

  // Extension 메시지 전송
  const sendMessageToExtension = (message) => {
    return new Promise((resolve, reject) => {
      if (!isExtensionInstalled()) {
        reject(new Error('Chrome Extension이 설치되지 않았습니다.'));
        return;
      }

      if (!extensionId) {
        reject(new Error('Extension ID를 찾을 수 없습니다.'));
        return;
      }

      chrome.runtime.sendMessage(extensionId, message, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }

        if (response?.success) {
          resolve(response);
        } else {
          reject(new Error(response?.error || '알 수 없는 에러'));
        }
      });
    });
  };

  // 1. Save Tabs 기능
  const handleSaveTabs = async () => {
    setLoading(true);
    addLog('🔄 탭 저장 시작...', 'info');

    try {
      // JWT 토큰 검증
      if (!jwtToken.trim()) {
        throw new Error('JWT 토큰을 입력하세요. (테스트용: "test-token" 입력 가능)');
      }

      addLog(`📤 Extension에 SAVE_TABS 요청 전송 (토큰: ${jwtToken.substring(0, 20)}...)`, 'info');

      // Extension에 저장 요청
      const response = await sendMessageToExtension({
        action: 'SAVE_TABS',
        token: jwtToken
      });

      addLog('✅ 탭 저장 성공!', 'success');
      addLog(`📊 응답 데이터: ${JSON.stringify(response.data)}`, 'success');

      if (response.data?.id) {
        addLog(`📊 세션 ID: ${response.data.id}`, 'success');
        setSavedSessionId(response.data.id);
      }

      const count = response.count || response.data?.count || 0;
      addLog(`📊 저장된 URL 개수: ${count}`, 'success');

      if (response.data?.urls && Array.isArray(response.data.urls)) {
        addLog(`📋 URLs: ${JSON.stringify(response.data.urls.slice(0, 3))}${response.data.urls.length > 3 ? '...' : ''}`, 'success');
      }

      alert(`✅ ${count}개의 탭이 저장되었습니다!${response.data?.id ? ` (ID: ${response.data.id})` : ''}`);

    } catch (error) {
      addLog(`❌ 탭 저장 실패: ${error.message}`, 'error');
      alert(`❌ 저장 실패: ${error.message}`);
      console.error('탭 저장 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  // 2. Workspace의 모든 탭 정보 가져오기
  const handleOpenTabsById = async () => {
    setLoading(true);
    addLog(`🔄 Workspace ${workspaceId}의 탭 목록 가져오는 중...`, 'info');

    try {
      // JWT 토큰 검증
      if (!jwtToken.trim()) {
        throw new Error('JWT 토큰을 입력하세요.');
      }

      if (!workspaceId.trim()) {
        throw new Error('Workspace ID를 입력하세요.');
      }

      // 1. Spring API에서 workspace의 모든 탭 조회
      addLog(`📤 Spring API에 GET 요청: /api/workspaces/${workspaceId}/tabs-with-urls`, 'info');

      const response = await axios.get(
        `${API_BASE_URL}/api/workspaces/${workspaceId}/tabs-with-urls`,
        {
          headers: {
            'Authorization': `Bearer ${jwtToken}`
          }
        }
      );

      const tabs = response.data.result.tabs;
      addLog(`✅ ${tabs.length}개의 탭 조회 성공!`, 'success');

      // 탭 목록 출력
      const tabList = tabs.map(tab =>
        `ID: ${tab.tabId} | ${tab.tabName} (${tab.urls.length} URLs)`
      ).join('\n');

      addLog(`📋 탭 목록:\n${tabList}`, 'info');

      // 2. 사용자에게 탭 선택하도록 프롬프트
      const tabId = prompt(
        `열고 싶은 Tab ID를 입력하세요:\n\n${tabList}`,
        tabs[0]?.tabId || ''
      );

      if (!tabId) {
        setLoading(false);
        return;
      }

      // 3. 선택한 탭 찾기
      const selectedTab = tabs.find(tab => tab.tabId === parseInt(tabId));
      if (!selectedTab) {
        throw new Error(`Tab ID ${tabId}를 찾을 수 없습니다.`);
      }

      addLog(`🎯 선택된 탭: ${selectedTab.tabName} (${selectedTab.urls.length}개 URL)`, 'info');

      // 4. URL 추출
      const urls = selectedTab.urls.map(urlItem => urlItem.url);
      addLog(`📋 URLs: ${JSON.stringify(urls.slice(0, 3))}${urls.length > 3 ? '...' : ''}`, 'info');

      // 5. Extension으로 링크 열기
      addLog('📤 Extension에 OPEN_LINKS 요청 전송', 'info');

      const openResponse = await sendMessageToExtension({
        action: 'OPEN_LINKS',
        urls: urls
      });

      addLog(`✅ 링크 열기 성공! ${openResponse.count}개의 탭이 열렸습니다.`, 'success');
      alert(`✅ ${openResponse.count}개의 탭이 열렸습니다!`);

    } catch (error) {
      addLog(`❌ 탭 열기 실패: ${error.message}`, 'error');
      alert(`❌ 탭 열기 실패: ${error.message}`);
      console.error('탭 열기 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  // 로그 초기화
  const clearLogs = () => {
    setLogs([]);
    addLog('로그가 초기화되었습니다.', 'info');
  };

  return (
    <div className="tab-manager">
      {/* Extension 상태 표시 */}
      <div className={`status-badge ${isExtensionInstalled() ? 'installed' : 'not-installed'}`}>
        {isExtensionInstalled() ? `✅ Extension 설치됨 (ID: ${extensionId?.substring(0, 8)}...)` : '⚠️ Extension 미설치'}
      </div>

      {/* JWT 토큰 & Workspace ID 입력 */}
      <div className="token-section">
        <h3>🔐 인증 정보</h3>
        <input
          type="text"
          className="token-input"
          placeholder="JWT 토큰을 입력하세요"
          value={jwtToken}
          onChange={(e) => setJwtToken(e.target.value)}
        />
        <input
          type="text"
          className="token-input"
          placeholder="Workspace ID (기본값: 3)"
          value={workspaceId}
          onChange={(e) => setWorkspaceId(e.target.value)}
          style={{ marginTop: '10px' }}
        />
        <p className="hint">
          💡 Spring API 로그인 후 받은 JWT 토큰과 Workspace ID를 입력하세요
        </p>
      </div>

      {/* 버튼 그룹 */}
      <div className="button-group">
        <button
          className="btn btn-primary"
          onClick={handleSaveTabs}
          disabled={loading || !isExtensionInstalled() || !jwtToken.trim() || !workspaceId.trim()}
        >
          {loading ? '⏳ 처리 중...' : '💾 Save Tabs'}
        </button>

        <button
          className="btn btn-success"
          onClick={handleOpenTabsById}
          disabled={loading || !isExtensionInstalled() || !jwtToken.trim() || !workspaceId.trim()}
        >
          {loading ? '⏳ 처리 중...' : '📂 Open Tabs'}
        </button>
      </div>

      {/* 세션 정보 */}
      {savedSessionId && (
        <div className="session-info">
          <h4>📌 마지막 저장된 세션</h4>
          <p>세션 ID: <strong>{savedSessionId}</strong></p>
        </div>
      )}

      {/* 로그 섹션 */}
      <div className="log-section">
        <div className="log-header">
          <h3>📋 Activity Logs</h3>
          <button className="btn-clear" onClick={clearLogs}>Clear</button>
        </div>
        <div className="log-container">
          {logs.length === 0 ? (
            <p className="log-empty">로그가 없습니다. 버튼을 클릭하여 시작하세요.</p>
          ) : (
            logs.map((log, index) => (
              <div key={index} className={`log-item log-${log.type}`}>
                <span className="log-time">[{log.timestamp}]</span>
                <span className="log-message">{log.message}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Extension 미설치 경고 */}
      {!isExtensionInstalled() && (
        <div className="warning-box">
          <h3>⚠️ Chrome Extension이 설치되지 않았습니다</h3>
          <ol>
            <li>Chrome에서 <code>chrome://extensions</code> 접속</li>
            <li>우측 상단 "개발자 모드" 활성화</li>
            <li>"압축해제된 확장 프로그램 로드" 클릭</li>
            <li>프로젝트 루트 폴더 선택</li>
            <li>이 페이지 새로고침</li>
          </ol>
        </div>
      )}
    </div>
  );
}

export default TabManager;
