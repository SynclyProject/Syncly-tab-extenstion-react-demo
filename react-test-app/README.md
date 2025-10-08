# Syncly Extension React Test App

Chrome Extension과 Spring API 연동을 테스트하기 위한 React 앱입니다.

---

## 🚀 빠른 시작

### 1. 의존성 설치

```bash
cd react-test-app
npm install
```

### 2. 개발 서버 실행

```bash
npm run dev
```

브라우저가 자동으로 열리며 `http://localhost:3000`에서 앱을 확인할 수 있습니다.

---

## 📋 사전 준비

### 1. Chrome Extension 설치 (필수)

React 앱을 실행하기 전에 Chrome Extension을 먼저 설치해야 합니다.

1. Chrome에서 `chrome://extensions` 접속
2. 우측 상단 **개발자 모드** 활성화
3. **압축해제된 확장 프로그램 로드** 클릭
4. 프로젝트 루트 폴더(`Syncly-tab-extension/`) 선택
5. Extension이 로드되면 목록에 "Syncly Tab Extension" 표시

### 2. Spring API 서버 실행 (선택사항)

**Save Tabs** 기능과 **Open Saved Tabs** 기능을 완전히 테스트하려면 Spring API 서버가 실행되어 있어야 합니다.

- Spring Boot 서버를 `http://localhost:8080`에서 실행
- `/api/workspaces/tabs/save` (POST) 엔드포인트 구현 필요
- `/api/workspaces/tabs/saved/{id}` (GET) 엔드포인트 구현 필요

Spring API 없이도 Extension 연동은 테스트 가능합니다 (API 호출 에러는 발생).

---

## 🎮 사용 방법

### 1. JWT 토큰 입력

상단의 JWT 토큰 입력란에 토큰을 입력하세요.

- **실제 JWT 토큰**: Spring API에서 발급받은 토큰 입력
- **테스트용**: Spring API가 없다면 `test-token` 입력 (Extension 연동만 테스트)

### 2. Save Tabs 버튼 클릭

현재 Chrome 창에서 열려 있는 모든 탭을 저장합니다.

**동작 흐름:**
1. React → Extension: `SAVE_TABS` 메시지 전송 (JWT 토큰 포함)
2. Extension → Spring API: `POST /api/workspaces/tabs/save` 호출
3. Spring API → Extension: 저장된 세션 정보 반환
4. Extension → React: 결과 전달

**성공 시:**
- 저장된 세션 ID가 화면에 표시됩니다
- Activity Logs에 성공 로그가 기록됩니다
- Alert로 저장 완료 메시지 표시

**실패 시:**
- Activity Logs에 에러 로그가 기록됩니다
- Alert로 에러 메시지 표시

### 3. Open Saved Tabs 버튼 클릭

마지막으로 저장한 탭들을 다시 엽니다.

**동작 흐름:**
1. React → Spring API: `GET /api/workspaces/tabs/saved/{id}` 호출
2. Spring API → React: 저장된 URLs 반환
3. React → Extension: `OPEN_LINKS` 메시지 전송 (URLs 포함)
4. Extension: 각 URL을 새 탭으로 열기
5. Extension → React: 결과 전달

**성공 시:**
- 저장된 URL들이 새 탭으로 열립니다
- Activity Logs에 성공 로그가 기록됩니다

### 4. Open by Session ID 버튼 클릭

특정 세션 ID를 입력하여 해당 세션의 탭들을 엽니다.

- 버튼 클릭 시 prompt로 세션 ID 입력
- 입력한 세션 ID의 탭들을 불러와서 엽니다

---

## 📊 기능 설명

### Extension 상태 표시

화면 상단에 Extension 설치 여부가 표시됩니다:
- ✅ **Extension 설치됨**: 정상 작동
- ⚠️ **Extension 미설치**: Extension을 먼저 설치하세요

### JWT 토큰 입력

모든 API 호출에 JWT 토큰이 필요합니다:
- 토큰 없이는 버튼이 비활성화됩니다
- 테스트용으로 `test-token` 입력 가능 (Extension 연동만 확인)

### Activity Logs

모든 동작이 실시간으로 로그에 기록됩니다:
- 🔄 **파란색**: 진행 중인 작업
- ✅ **초록색**: 성공한 작업
- ❌ **빨간색**: 실패한 작업

로그는 "Clear" 버튼으로 초기화 가능합니다.

---

## 🧪 테스트 시나리오

### 시나리오 1: Extension 연동 테스트 (Spring API 없이)

1. Chrome Extension 설치
2. React 앱 실행 (`npm run dev`)
3. JWT 토큰에 `test-token` 입력
4. "Save Tabs" 버튼 클릭
5. Activity Logs에서 Extension으로 메시지가 전송되는지 확인
6. Spring API 에러 발생 확인 (정상, API 서버가 없으므로)

**확인 사항:**
- Extension 상태가 "✅ Extension 설치됨"으로 표시
- "Save Tabs" 버튼 클릭 가능
- Activity Logs에 "Extension에 SAVE_TABS 요청 전송" 로그 표시
- API 에러 발생 (예상된 동작)

### 시나리오 2: 전체 플로우 테스트 (Spring API 포함)

1. Spring Boot 서버 실행 (`http://localhost:8080`)
2. Chrome Extension 설치
3. React 앱 실행
4. 실제 JWT 토큰 입력 (Spring API에서 발급)
5. 여러 탭 열어두기 (3~5개)
6. "Save Tabs" 버튼 클릭
7. 세션 ID 확인
8. 모든 탭 닫기
9. "Open Saved Tabs" 버튼 클릭
10. 저장했던 탭들이 다시 열리는지 확인

**확인 사항:**
- 모든 단계에서 Activity Logs에 성공 로그 표시
- 저장된 세션 ID가 화면에 표시
- 탭들이 정확히 다시 열림

### 시나리오 3: 특정 세션 ID로 열기

1. 먼저 "Save Tabs"로 탭 저장
2. 세션 ID 기억 (예: 1, 2, 3...)
3. "Open by Session ID" 버튼 클릭
4. 원하는 세션 ID 입력
5. 해당 세션의 탭들이 열리는지 확인

---

## 🔍 트러블슈팅

### 1. "Extension 미설치" 표시

**원인:** Chrome Extension이 설치되지 않았거나 인식되지 않음

**해결:**
1. `chrome://extensions`에서 Extension 설치 확인
2. Extension이 활성화되어 있는지 확인
3. React 앱 새로고침 (F5)

### 2. "Failed to fetch" 에러

**원인:** Spring API 서버가 실행되지 않음

**해결:**
1. Spring Boot 서버가 `http://localhost:8080`에서 실행 중인지 확인
2. `TabManager.jsx`의 `API_BASE_URL` 확인
3. CORS 설정 확인 (Spring에서 `http://localhost:3000` 허용 필요)

### 3. "API request failed with status 401" 에러

**원인:** JWT 토큰이 유효하지 않음

**해결:**
1. JWT 토큰이 올바른지 확인
2. 토큰이 만료되었다면 새 토큰 발급
3. Spring API에서 토큰 검증 로직 확인

### 4. "API request failed with status 403" 에러

**원인:** CORS 설정 문제

**해결:**
Spring에서 CORS 설정 추가:
```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:3000", "chrome-extension://*")
                .allowedMethods("GET", "POST", "PUT", "DELETE")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
```

### 5. 버튼이 비활성화됨

**가능한 원인:**
- Extension이 설치되지 않음
- JWT 토큰이 입력되지 않음
- 이미 처리 중 (loading 상태)
- "Open Saved Tabs": 저장된 세션이 없음

**해결:**
- Extension 설치 확인
- JWT 토큰 입력
- 로딩 완료 대기
- "Save Tabs" 먼저 실행

---

## 📁 프로젝트 구조

```
react-test-app/
├── index.html              # HTML 엔트리포인트
├── package.json            # 의존성 및 스크립트
├── vite.config.js          # Vite 설정
├── README.md               # 이 파일
└── src/
    ├── main.jsx            # React 엔트리포인트
    ├── App.jsx             # 메인 App 컴포넌트
    ├── App.css             # App 스타일
    ├── index.css           # 글로벌 스타일
    └── components/
        ├── TabManager.jsx  # 탭 관리 컴포넌트
        └── TabManager.css  # 탭 관리 스타일
```

---

## 🛠️ 개발

### 빌드

```bash
npm run build
```

빌드된 파일은 `dist/` 폴더에 생성됩니다.

### 프리뷰

```bash
npm run preview
```

빌드된 앱을 프리뷰합니다.

---

## 📚 참고 문서

- [INTEGRATION.md](../INTEGRATION.md) - React-Spring-Extension 연동 가이드
- [AUTH.md](../AUTH.md) - JWT 인증 가이드
- [TEST.md](../TEST.md) - Extension 테스트 가이드
- [API_SPEC.md](../API_SPEC.md) - Spring API 명세

---

## 💡 Tips

1. **개발자 도구 활용**: F12를 눌러 Console에서 상세 로그 확인
2. **Extension Service Worker**: `chrome://extensions`에서 "Service Worker" 클릭하여 Extension 로그 확인
3. **Network 탭**: Spring API 호출 상태 확인
4. **Activity Logs**: 실시간으로 모든 동작 추적 가능

---

## 🎯 다음 단계

1. Spring API 구현 완료
2. 실제 JWT 인증 시스템 연동
3. 토큰 갱신 로직 추가
4. 에러 핸들링 강화
5. UI/UX 개선
