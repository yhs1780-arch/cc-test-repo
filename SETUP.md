# 대상 레포 설치 순서

이 폴더의 파일들은 `command-center` 대시보드가 아니라, 실제 작업을 수행할 대상 레포에 복사해 넣는 자산입니다.

## 1. 템플릿 파일 복사 후 커밋

아래 파일 2개를 대상 레포 루트 기준 같은 위치로 복사합니다.

- `.github/workflows/claude.yml`
- `CLAUDE.md`

복사 후 PR을 만들거나 기본 브랜치에 반영 가능한 절차로 커밋합니다.

## 2. GitHub Secrets 설정

대상 레포의 `Settings -> Secrets and variables -> Actions`에서 아래 시크릿을 추가합니다.

- `ANTHROPIC_API_KEY`

이 값은 `anthropics/claude-code-action@v1`에서 사용되며, 절대 워크플로 파일에 하드코딩하지 않습니다.

## 3. 기본 브랜치 보호

`Settings -> Branches`에서 기본 브랜치(`main` 권장)에 보호 규칙을 설정합니다.

- Pull request 필수
- 직접 푸시 제한 권장
- 필요한 경우 상태 체크 통과 후 머지

## 4. 대시보드 Webhook 등록

`Settings -> Webhooks`에서 Command Center 대시보드의 GitHub webhook URL을 등록합니다.

- URL: 대시보드 배포 후 `/api/webhooks/github`
- Content type: `application/json`
- Secret: 대시보드의 `GITHUB_WEBHOOK_SECRET`와 동일한 값

권장 이벤트:
- Pull requests
- Issue comments
- Workflow runs
- Deployment statuses

## 5. 동작 확인

1. 대상 레포에서 새 Issue를 만들고 본문에 `@claude`를 포함합니다.
2. Actions 탭에서 `Claude Code` 워크플로가 실행되는지 확인합니다.
3. Claude가 새 브랜치/PR을 생성하는지 확인합니다.
4. 이후 대시보드에서 `Order-ID` 기반으로 상태가 연결되는지 점검합니다.
