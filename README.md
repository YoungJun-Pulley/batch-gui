# Batch Job Launcher

Spring Batch 애플리케이션을 GUI로 실행할 수 있는 Electron 기반 데스크탑 애플리케이션입니다.

## 특징

- 🖥️ Mac과 Windows에서 모두 실행 가능
- 📋 드롭다운으로 Job 선택
- 🎯 Job별 맞춤형 파라미터 입력 폼
- 🔄 Profile 선택 지원 (staging-local, staging, production 등)
- ✅ 실행 상태 실시간 표시 (실행중/성공/실패)
- ⚙️ jobs.json으로 간편한 설정 관리

## 사전 준비

### 개발 환경
- Node.js 18 이상
- npm 또는 yarn

### 필수 파일
1. **pulley-batch.jar**: Spring Batch JAR 파일
2. **jobs.json**: Job 설정 파일 (템플릿 제공됨)

## 설치 및 실행

### 1. 의존성 설치
```bash
cd batch-gui-app
npm install
```

### 2. 리소스 파일 배치
```bash
# JAR 파일을 resources 디렉토리에 복사
cp /path/to/your/pulley-batch.jar ./resources/

# jobs.json은 이미 템플릿이 제공되어 있습니다
# 필요시 수정: ./resources/jobs.json
```

### 3. 개발 모드 실행
```bash
npm run dev
```

## 빌드 및 배포

### Mac용 빌드 (.dmg)
```bash
npm run package:mac
```
생성 위치: `release/Batch Job Launcher-1.0.0-arm64.dmg` (Apple Silicon)  
또는 `release/Batch Job Launcher-1.0.0-x64.dmg` (Intel)

### Windows용 빌드 (.exe)
```bash
npm run package:win
```
생성 위치: `release/Batch Job Launcher Setup 1.0.0.exe`

### 모든 플랫폼 빌드
```bash
npm run package
```

## jobs.json 설정

`resources/jobs.json` 파일을 수정하여 Job과 파라미터를 정의합니다.

### 기본 구조
```json
{
  "profiles": ["staging-local", "staging", "production"],
  "jobs": [
    {
      "name": "job-name",
      "displayName": "사용자에게 표시될 이름",
      "description": "작업 설명 (선택사항)",
      "parameters": [
        {
          "name": "parameterName",
          "type": "string",
          "required": true,
          "label": "파라미터 레이블",
          "description": "도움말 텍스트",
          "defaultValue": "기본값 (선택사항)"
        }
      ]
    }
  ]
}
```

### 파라미터 타입
- **string**: 텍스트 입력 필드
- **number**: 숫자 입력 필드
- **boolean**: 체크박스

### 예시
```json
{
  "profiles": ["staging-local", "staging", "production"],
  "jobs": [
    {
      "name": "integrated-bulk-save-job",
      "displayName": "통합 일괄 저장 작업",
      "description": "학생 정보를 엑셀 파일에서 읽어 일괄 저장합니다",
      "parameters": [
        {
          "name": "fileName",
          "type": "string",
          "required": true,
          "label": "파일 경로",
          "description": "S3에 저장된 엑셀 파일 경로"
        },
        {
          "name": "hthtUniversityId",
          "type": "number",
          "required": true,
          "label": "대학교 ID"
        },
        {
          "name": "dryRun",
          "type": "boolean",
          "required": false,
          "label": "테스트 실행",
          "defaultValue": false
        }
      ]
    }
  ]
}
```

## 사용 방법

1. 애플리케이션 실행
2. Profile 선택 (예: staging-local)
3. Job 선택 (드롭다운에서)
4. 파라미터 입력
5. "실행" 버튼 클릭
6. 실행 결과 확인 (성공/실패)

## 디렉토리 구조

```
batch-gui-app/
├── electron/           # Electron 메인 프로세스
│   ├── main.ts        # 메인 프로세스 (Java 실행 로직)
│   └── preload.ts     # Preload 스크립트
├── resources/         # 애플리케이션 리소스
│   ├── jobs.json      # Job 설정 파일
│   └── pulley-batch.jar  # Spring Batch JAR (직접 배치)
├── src/               # React 프론트엔드
│   ├── App.tsx        # 메인 UI 컴포넌트
│   ├── App.css        # 스타일
│   └── types/         # TypeScript 타입 정의
└── package.json       # 프로젝트 설정
```

## 문제 해결

### JAR 파일을 찾을 수 없습니다
- `resources/pulley-batch.jar` 파일이 존재하는지 확인
- 개발 모드: `batch-gui-app/resources/` 경로 확인
- 배포 버전: JAR 파일이 앱에 포함되었는지 확인

### Java 실행 오류
- 시스템에 Java가 설치되어 있는지 확인
- 터미널에서 `java -version` 명령어로 확인 가능
- Java 11 이상 권장

### Jobs.json 파싱 오류
- JSON 문법이 올바른지 확인
- 온라인 JSON validator로 검증 추천

## 기술 스택

- **Electron**: 크로스 플랫폼 데스크탑 앱 프레임워크
- **React**: UI 라이브러리
- **TypeScript**: 타입 안정성
- **Vite**: 빠른 개발 서버 및 빌드 도구
- **electron-builder**: 앱 패키징 및 배포

## 라이선스

MIT
