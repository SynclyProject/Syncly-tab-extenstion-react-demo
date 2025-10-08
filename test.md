# Syncly Tab Extension - React 데모 코드 테스트 가이드

## 📋 개요

이 프로젝트는 **Syncly Tab Extension**의 기능을 테스트하기 위한 React 데모 애플리케이션입니다.

- **Extension 원본 코드 위치**: `/Users/eeh/hee/Syncly-tab-extension`
- **React 데모 코드 위치**: `/Users/eeh/hee/Syncly-tab-extenstion-react-demo`

## 🎯 Extension 주요 기능

Syncly Tab Extension은 다음 기능을 제공합니다:

1. **SAVE_TABS**: 현재 Chrome 창의 모든 탭을 Spring API 서버에 저장
2. **OPEN_LINKS**: 저장된 URL 목록을 새 탭으로 열기
3. **JWT 토큰 관리**: Chrome Storage에 인증 토큰 저장/조회

## 🔧 Extension 설치 방법

### 1. Chrome Extension 설치

Extension을 테스트하려면 반드시 Chrome에 설치해야 합니다.

```bash
# Extension 코드 위치로 이동
cd /Users/eeh/hee/Syncly-tab-extension
```

Chrome에서 Extension 설치:

1. Chrome 브라우저에서 `chrome://extensions` 접속
2. 우측 상단 **"개발자 모드"** 활성화
3. 좌측 상단 **"압축해제된 확장 프로그램 로드"** 클릭
4. `/Users/eeh/hee/Syncly-tab-extension` 폴더 선택
5. Extension이 설치되면 ID를 확인 (예: `abcdefghijklmnop...`)

### 2. Extension ID 확인

설치 후 Extension ID를 확인하려면:

- `chrome://extensions` 페이지에서 "Syncly Tab Extension" 카드의 ID 복사
- React 앱이 자동으로 Extension ID를 감지하지만, 수동 확인 필요시 사용

## 🚀 React 데모 앱 실행

### 1. 프로젝트 설치 및 실행

```bash
# React 데모 프로젝트로 이동
cd /Users/eeh/hee/Syncly-tab-extenstion-react-demo/react-test-app

# 의존성 설치 (최초 1회)
npm install

# 개발 서버 실행
npm run dev
```

### 2. 브라우저에서 접속

개발 서버가 실행되면 브라우저에서 다음 주소로 접속:

```
http://localhost:3000
```

또는 Vite가 제공하는 주소 (예: `http://localhost:5173`)

## 🧪 테스트 시나리오

### 전제 조건

- Spring API 서버가 `http://localhost:8080`에서 실행 중이어야 함
- JWT 토큰 필요 (Spring API 로그인 후 획득)
- Chrome Extension 설치 완료

### 테스트 1: Extension 연동 확인

1. React 앱 실행 후 브라우저에서 접속
2. 상단에 **"✅ Extension 설치됨 (ID: ...)"** 메시지 확인
3. Extension ID가 자동으로 감지되는지 확인

만약 **"⚠️ Extension 미설치"** 표시 시:
- Extension이 Chrome에 제대로 설치되었는지 확인
- 페이지 새로고침 (`F5`)
- Chrome 개발자 도구 콘솔에서 에러 확인

### 테스트 2: 탭 저장 (SAVE_TABS)

1. Spring API에 로그인하여 JWT 토큰 획득
2. React 앱의 **"JWT 토큰을 입력하세요"** 필드에 토큰 입력
3. **"Workspace ID"** 필드에 workspace ID 입력 (기본값: 3)
4. Chrome에서 여러 개의 탭 열기 (예: google.com, github.com, stackoverflow.com 등)
5. **"💾 Save Tabs"** 버튼 클릭
6. Activity Logs에서 저장 과정 확인:
   - `🔄 탭 저장 시작...`
   - `📤 Extension에 SAVE_TABS 요청 전송`
   - `✅ 탭 저장 성공!`
   - `📊 세션 ID: {id}`
   - `📊 저장된 URL 개수: {count}`

### 테스트 3: 저장된 탭 불러오기 (OPEN_LINKS)

1. JWT 토큰과 Workspace ID 입력 (위와 동일)
2. **"📂 Open Tabs"** 버튼 클릭
3. Spring API에서 해당 workspace의 모든 탭 목록 조회
4. 프롬프트 창에서 열고 싶은 Tab ID 선택
5. 선택한 탭의 모든 URL이 새 탭으로 열림
6. Activity Logs에서 프로세스 확인:
   - `🔄 Workspace {id}의 탭 목록 가져오는 중...`
   - `📤 Spring API에 GET 요청`
   - `✅ {count}개의 탭 조회 성공!`
   - `📤 Extension에 OPEN_LINKS 요청 전송`
   - `✅ 링크 열기 성공!`

### 테스트 4: 에러 처리

다음 시나리오로 에러 처리 테스트:

1. **토큰 없이 요청**: JWT 토큰 입력 없이 버튼 클릭 (버튼 비활성화 확인)
2. **잘못된 토큰**: 잘못된 JWT 토큰 입력 후 요청 (401 에러 확인)
3. **Extension 미설치**: Extension 비활성화 후 테스트 (경고 메시지 확인)

## 📁 Extension 코드 구조

### 주요 파일 설명

```
/Users/eeh/hee/Syncly-tab-extension/
├── manifest.json          # Extension 설정 파일
├── background.js          # Background Service Worker (메인 로직)
├── content.js            # Content Script (웹 페이지 ↔ Extension 통신)
├── inject.js             # Injected Script (페이지 컨텍스트에서 실행)
└── README.md             # Extension 설명
```

### Extension API 통신 흐름

1. **React App** → Chrome Runtime API → **Extension Background**
2. **Extension Background** → Spring API (`/api/workspaces/tabs/save`)
3. **Extension Background** → React App (응답 반환)

```mermaid
graph LR
    A[React App] -->|chrome.runtime.sendMessage| B[Extension Background]
    B -->|fetch| C[Spring API]
    C -->|response| B
    B -->|sendResponse| A
```

## 🔑 Extension Manifest 주요 설정

### manifest.json 핵심 내용:

```json
{
  "manifest_version": 3,
  "name": "Syncly Tab Extension",
  "permissions": ["tabs", "storage"],
  "host_permissions": [
    "http://localhost:8080/*",
    "https://api.syncly-io.com/*"
  ],
  "externally_connectable": {
    "matches": [
      "http://localhost:3000/*",
      "http://localhost:*/*"
    ]
  }
}
```

- **permissions**: `tabs` (탭 접근), `storage` (토큰 저장)
- **host_permissions**: Spring API 호출 권한
- **externally_connectable**: React 앱에서 Extension 접근 허용

## 🛠️ 개발 환경 설정

### Extension 개발 모드 변경

`/Users/eeh/hee/Syncly-tab-extension/background.js`의 8번째 줄:

```javascript
const IS_PRODUCTION = false; // 배포 시 true로 변경
```

- `false`: `http://localhost:8080` 사용
- `true`: `https://api.syncly-io.com` 사용

### React 앱 API 주소 설정

`react-test-app/src/components/TabManager.jsx`의 5번째 줄:

```javascript
const API_BASE_URL = 'http://localhost:8080'; // Spring API URL
```

## 📝 Extension 주요 함수

### background.js 핵심 함수:

1. **handleSaveTabs(token, sendResponse)**
   - 현재 창의 모든 탭 URL 수집
   - Spring API `/api/workspaces/tabs/save`에 POST 요청
   - JWT 토큰으로 인증

2. **handleOpenLinks(urls, sendResponse)**
   - URL 배열을 받아 각각 새 탭으로 열기
   - `chrome.tabs.create()` 사용

3. **handleSetToken(token, sendResponse)**
   - JWT 토큰을 Chrome Storage에 저장
   - `chrome.storage.local.set()` 사용

4. **handleGetToken(sendResponse)**
   - Chrome Storage에서 JWT 토큰 조회
   - `chrome.storage.local.get()` 사용

## 🐛 트러블슈팅

### 1. Extension ID를 찾을 수 없습니다

**증상**: React 앱에서 "Extension ID를 찾을 수 없습니다" 에러

**해결**:
- Extension이 Chrome에 설치되어 있는지 확인
- `chrome://extensions`에서 Extension 활성화 확인
- 페이지 새로고침 (F5)
- Chrome 개발자 도구에서 `SYNCLY_EXTENSION_READY` 이벤트 확인

### 2. CORS 에러 발생

**증상**: Spring API 호출 시 CORS 에러

**해결**:
- Spring API 서버의 CORS 설정 확인
- `manifest.json`의 `host_permissions`에 API URL 포함 확인
- Background.js에서 fetch 호출 확인 (Extension에서는 CORS 제약 없음)

### 3. 토큰 인증 실패

**증상**: 401 Unauthorized 에러

**해결**:
- JWT 토큰이 유효한지 확인 (만료 여부)
- Spring API에서 새 토큰 발급
- Authorization 헤더 형식 확인: `Bearer {token}`

### 4. 탭이 저장되지 않음

**증상**: Save Tabs 버튼 클릭 후 아무 반응 없음

**해결**:
- Chrome 개발자 도구 → Extensions → Background page 콘솔 확인
- Spring API 서버가 실행 중인지 확인 (`http://localhost:8080`)
- Network 탭에서 API 요청 확인

## 📚 추가 문서

Extension 원본 폴더의 추가 문서:

- `/Users/eeh/hee/Syncly-tab-extension/INTEGRATION.md`: Extension 연동 가이드
- `/Users/eeh/hee/Syncly-tab-extension/AUTH.md`: 인증 관련 문서
- `/Users/eeh/hee/Syncly-tab-extension/TEST.md`: 테스트 가이드

## 🚦 빠른 시작 체크리스트

- [ ] Chrome Extension 설치 (`chrome://extensions`)
- [ ] Extension이 활성화되어 있는지 확인
- [ ] Spring API 서버 실행 (`http://localhost:8080`)
- [ ] React 앱 실행 (`npm run dev`)
- [ ] 브라우저에서 `http://localhost:3000` 접속
- [ ] Extension 설치 상태 확인 (✅ 표시)
- [ ] JWT 토큰 입력
- [ ] Workspace ID 입력
- [ ] Save Tabs / Open Tabs 기능 테스트

## 💡 프론트 개발자를 위한 참고사항

### React 앱에서 Extension 통신 방법

```javascript
// 1. Extension ID 가져오기 (CustomEvent 리스너)
window.addEventListener('SYNCLY_EXTENSION_READY', (event) => {
  const extensionId = event.detail.extensionId;
});

// 2. Extension에 메시지 전송
chrome.runtime.sendMessage(extensionId, {
  action: 'SAVE_TABS',
  token: 'your-jwt-token'
}, (response) => {
  if (response.success) {
    console.log('성공:', response.data);
  } else {
    console.error('실패:', response.error);
  }
});
```

### 지원되는 Extension Actions

| Action | 설명 | 파라미터 | 응답 |
|--------|------|----------|------|
| `SAVE_TABS` | 탭 저장 | `token` (string) | `{ success, data, count }` |
| `OPEN_LINKS` | 링크 열기 | `urls` (string[]) | `{ success, count, tabIds }` |
| `SET_TOKEN` | 토큰 저장 | `token` (string) | `{ success, message }` |
| `GET_TOKEN` | 토큰 조회 | - | `{ success, token }` |
| `CHECK_TABS` | URL 수집 확인 | - | `{ success, urls, validUrls, totalTabs }` |

### Spring API 엔드포인트

- **POST** `/api/workspaces/tabs/save`: 탭 저장
  - Body: `{ urls: string[] }`
  - Headers: `Authorization: Bearer {token}`

- **GET** `/api/workspaces/{workspaceId}/tabs-with-urls`: 워크스페이스 탭 조회
  - Headers: `Authorization: Bearer {token}`

---

이 데모 코드를 통해 Syncly Tab Extension의 모든 기능을 테스트할 수 있습니다. 추가 질문이나 이슈는 개발팀에 문의하세요!
