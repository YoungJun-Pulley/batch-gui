# 배포 가이드

## GitHub Actions를 통한 자동 배포

### 1. 사전 준비

#### GitHub Repository 설정
1. GitHub에 repository 생성 (예: `batch-gui`)
2. 로컬 프로젝트를 GitHub에 push

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/batch-gui.git
git push -u origin main
```

#### Repository 설정 확인
`package.json`의 `publish` 섹션이 올바른지 확인:

```json
"publish": {
  "provider": "github",
  "owner": "YoungJun-Pulley",
  "repo": "batch-gui",
  "releaseType": "release"
}
```

✅ 이미 설정되어 있습니다!

### 2. Release 배포하기

#### Step 1: 버전 태그 생성
```bash
# 버전 태그 생성 (예: v1.0.0)
git tag v1.0.0

# GitHub에 태그 push
git push origin v1.0.0
```

#### Step 2: GitHub Actions 자동 실행
- Tag가 push되면 자동으로 GitHub Actions가 실행됩니다
- Mac runner에서 `.dmg` 빌드
- Windows runner에서 `.exe` 빌드
- 두 파일 모두 GitHub Releases에 자동 업로드

#### Step 3: Release 확인
1. GitHub repository 페이지 → **Releases** 탭
2. 생성된 Release 확인:
   - `Batch Job Launcher-1.0.0-arm64.dmg` (Mac)
   - `Batch Job Launcher Setup 1.0.0.exe` (Windows)

### 3. 다운로드 링크 공유

Release 페이지 URL을 공유하면 외부 사용자가 다운로드 가능:
```
https://github.com/YOUR_USERNAME/batch-gui/releases/latest
```

각 파일의 직접 다운로드 링크:
```
https://github.com/YOUR_USERNAME/batch-gui/releases/download/v1.0.0/Batch.Job.Launcher-1.0.0-arm64.dmg
https://github.com/YOUR_USERNAME/batch-gui/releases/download/v1.0.0/Batch.Job.Launcher.Setup.1.0.0.exe
```

### 4. 새 버전 배포

```bash
# 코드 수정 후
git add .
git commit -m "Update features"
git push

# 새 버전 태그
git tag v1.1.0
git push origin v1.1.0
```

→ 자동으로 새 버전이 빌드되고 Release에 추가됩니다.

---

## 로컬에서 직접 빌드 (GitHub Actions 없이)

### Mac에서
```bash
npm run package:mac
# 결과: release/Batch Job Launcher-1.0.0-arm64.dmg
```

### Windows에서
```bash
npm run package:win
# 결과: release/Batch Job Launcher Setup 1.0.0.exe
```

---

## 문제 해결

### GitHub Actions가 실행되지 않음
- `.github/workflows/build.yml` 파일이 main 브랜치에 있는지 확인
- Tag가 `v*` 형식인지 확인 (예: v1.0.0, v2.1.3)

### Release에 파일이 업로드되지 않음
- GitHub Actions logs 확인
- `package.json`의 `publish` 설정 확인
- Repository 권한 확인 (Settings → Actions → General → Workflow permissions → Read and write permissions)

### 빌드 실패
- `npm ci` 실패: `package-lock.json` 커밋 확인
- Mac 빌드 실패: `resources/` 디렉토리와 파일들이 커밋되었는지 확인
- Windows 빌드 실패: 경로 이슈 (대부분 자동 해결됨)
