---
id: metadata
title: 메타데이터
description: "DevTools 메타데이터 탭에서 각 브라우저 세션의 capabilities, 환경 및 타이밍을 검사하여 환경별 실패를 진단하세요."
---

테스트가 여는 모든 브라우저 세션의 전체 컨텍스트를 검사하세요. 메타데이터 탭은 각 실행의 기반이 되는 capabilities, 환경 및 타이밍을 보여주므로, 로그를 일일이 뒤지지 않고도 테스트 대상이 정확히 무엇이었는지 확인할 수 있습니다.

**수집되는 항목:**
- **세션 capabilities** - 브라우저 이름 및 버전, 플랫폼, 협상된 WebDriver capabilities
- **세션 세부 정보** - 세션 ID, 기본 URL, 뷰포트 크기
- **실행 타이밍** - 테스트 소요 시간, 상태, 시작/종료 타임스탬프
- **세션별 보기** - 각 브라우저 세션(`browser.reloadSession()`으로 생성된 세션 포함)은 독립적으로 보존되며 드롭다운에서 선택할 수 있습니다

이는 환경별 실패를 진단하고, 올바른 capabilities가 적용되었는지 확인하며, 다중 세션 테스트가 어떻게 동작했는지 이해하는 데 매우 유용합니다.

## 데모 {#demo}

### 📋 메타데이터 {#-metadata}
![Metadata Demo](/img/devtools/metadata.gif)