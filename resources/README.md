# Resources Directory

이 디렉토리에는 애플리케이션 실행에 필요한 리소스 파일들을 배치합니다.

## 필수 파일

1. **pulley-batch.jar**
   - Spring Batch 애플리케이션 JAR 파일
   - 이 파일이 없으면 배치 작업을 실행할 수 없습니다

2. **jobs.json**
   - 이미 템플릿이 제공되어 있습니다
   - 실제 프로젝트에 맞게 수정하세요

## 설정 방법

### 1. JAR 파일 배치
```bash
cp /path/to/your/pulley-batch.jar ./resources/
```

### 2. jobs.json 커스터마이징
프로젝트의 실제 Job들에 맞게 `jobs.json`을 수정하세요.

```json
{
  "profiles": ["staging-local", "staging", "production"],
  "jobs": [
    {
      "name": "your-job-name",
      "displayName": "표시될 작업 이름",
      "description": "작업 설명",
      "parameters": [
        {
          "name": "parameterName",
          "type": "string",
          "required": true,
          "label": "파라미터 레이블",
          "description": "파라미터 설명"
        }
      ]
    }
  ]
}
```

## 파라미터 타입
- `string`: 텍스트 입력
- `number`: 숫자 입력
- `boolean`: 체크박스
