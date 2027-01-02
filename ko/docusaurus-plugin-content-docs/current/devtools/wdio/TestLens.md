---
id: testlens
title: TestLens
description: "TestLens를 사용하면 DevTools UI의 테스트나 명령에서 Source 탭 또는 VS Code의 해당 소스 라인으로 바로 이동할 수 있습니다."
---

TestLens는 DevTools UI와 테스트 소스 파일 간의 지능적인 코드 탐색 기능을 제공합니다. UI에서 테스트나 명령을 클릭하면 대시보드의 **Source** 탭에서 해당 소스의 정확한 라인이 열리며, 그곳에서 VS Code로 파일을 열 수 있습니다.

**작동 방식:**
- **시각적 테스트 계층 구조** - 테스트 구조(스위트, 테스트, 시나리오)를 트리 뷰로 확인할 수 있습니다
- **소스 매핑** - 각 테스트는 소스 파일 내의 정확한 위치로 연결됩니다
- **원클릭 탐색** - 테스트나 명령을 클릭하면 **Source** 탭에 해당 소스 라인이 표시됩니다
- **에디터 링크** - Source 탭의 **Open in editor** 링크를 클릭하면 VS Code에서 해당 라인의 파일이 열립니다 (`vscode://file/...`)

UI와 코드 간의 이러한 매끄러운 연결 덕분에 테스트 실패를 조사할 때 코드를 직접 찾아볼 필요가 없어 디버깅 속도가 빨라집니다.

## 데모 {#demo}

### 🔍︎ TestLens {#︎-testlens}
![TestLens Demo](/img/devtools/testlens.gif)