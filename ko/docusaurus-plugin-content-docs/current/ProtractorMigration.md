---
id: protractor-migration
title: Protractor에서 마이그레이션
description: "codemod를 활용하여 의존성, 설정 파일, 테스트 파일을 포함한 Protractor 테스트 스위트를 WebdriverIO로 단계별로 마이그레이션합니다."
---

이 튜토리얼은 Protractor를 사용 중이며 프레임워크를 WebdriverIO로 마이그레이션하려는 분들을 위한 것입니다. 이 튜토리얼은 Angular 팀이 Protractor를 더 이상 지원하지 않겠다고 [발표](https://github.com/angular/protractor/issues/5502)한 이후에 시작되었습니다. WebdriverIO는 Protractor의 많은 설계 결정에서 영향을 받았기 때문에, 아마도 마이그레이션하기에 가장 가까운 프레임워크일 것입니다. WebdriverIO 팀은 모든 Protractor 기여자 한 분 한 분의 노고에 감사드리며, 이 튜토리얼이 WebdriverIO로의 전환을 쉽고 간단하게 만들어 주기를 바랍니다.

이 과정을 완전히 자동화할 수 있다면 좋겠지만 현실은 그렇지 않습니다. 모든 사람이 서로 다른 설정을 가지고 있고 Protractor를 다양한 방식으로 사용합니다. 각 단계는 단계별 지침이라기보다는 가이드로 보아야 합니다. 마이그레이션 중 문제가 있다면 주저하지 말고 [문의해 주세요](https://github.com/webdriverio/codemod/discussions/new).

## 설정 {#setup}

Protractor와 WebdriverIO API는 실제로 매우 유사해서, 대부분의 명령어를 [codemod](https://github.com/webdriverio/codemod)를 통해 자동으로 다시 작성할 수 있을 정도입니다.

codemod를 설치하려면 다음을 실행하세요:

```sh
npm install jscodeshift @wdio/codemod
```

## 전략 {#strategy}

마이그레이션 전략은 여러 가지가 있습니다. 팀의 규모, 테스트 파일의 양, 마이그레이션의 시급성에 따라 모든 테스트를 한 번에 변환하거나 파일별로 변환할 수 있습니다. Protractor는 Angular 버전 15(2022년 말)까지 계속 유지 관리될 예정이므로 아직 충분한 시간이 있습니다. Protractor와 WebdriverIO 테스트를 동시에 실행하면서 새로운 테스트는 WebdriverIO로 작성하기 시작할 수 있습니다. 가용 시간에 따라 중요한 테스트 케이스부터 먼저 마이그레이션하고, 점차 삭제해도 될 만한 테스트까지 순서대로 진행할 수 있습니다.

## 먼저 설정 파일부터 {#first-the-config-file}

codemod를 설치했다면 첫 번째 파일 변환을 시작할 수 있습니다. 먼저 [WebdriverIO의 설정 옵션](configuration)을 살펴보세요. 설정 파일은 매우 복잡해질 수 있으므로, 필수적인 부분만 옮기고 나머지는 특정 옵션이 필요한 해당 테스트를 마이그레이션할 때 어떻게 추가할 수 있을지 살펴보는 것이 합리적일 수 있습니다.

첫 번째 마이그레이션에서는 설정 파일만 변환하며 다음을 실행합니다:

```sh
npx jscodeshift -t ./node_modules/@wdio/codemod/protractor ./conf.ts
```

:::info

 설정 파일 이름은 다를 수 있지만 원칙은 동일합니다: 먼저 설정 파일부터 마이그레이션을 시작하세요.

:::

## WebdriverIO 의존성 설치 {#install-webdriverio-dependencies}

다음 단계는 한 프레임워크에서 다른 프레임워크로 마이그레이션하면서 점차 확장해 나갈 최소한의 WebdriverIO 설정을 구성하는 것입니다. 먼저 다음 명령어로 WebdriverIO CLI를 설치합니다:

```sh
npm install --save-dev @wdio/cli
```

다음으로 설정 마법사를 실행합니다:

```sh
npx wdio config
```

몇 가지 질문이 표시됩니다. 이 마이그레이션 시나리오에서는 다음과 같이 진행하세요:
- 기본 선택 사항을 고릅니다
- 예제 파일은 자동 생성하지 않는 것을 권장합니다
- WebdriverIO 파일을 위한 별도의 폴더를 선택합니다
- 그리고 Jasmine보다 Mocha를 선택합니다.

:::info 왜 Mocha인가요?
이전에 Protractor를 Jasmine과 함께 사용했더라도, Mocha가 더 나은 재시도 메커니즘을 제공합니다. 선택은 여러분의 몫입니다!
:::

간단한 질문이 끝나면 마법사가 필요한 모든 패키지를 설치하고 `package.json`에 저장합니다.

## 설정 파일 마이그레이션 {#migrate-configuration-file}

변환된 `conf.ts`와 새로운 `wdio.conf.ts`가 준비되었다면, 이제 한 설정에서 다른 설정으로 구성을 마이그레이션할 차례입니다. 모든 테스트가 실행되는 데 필수적인 코드만 옮기도록 하세요. 예제에서는 hook 함수와 프레임워크 타임아웃을 옮깁니다.

이제부터는 `wdio.conf.ts` 파일만 가지고 작업을 계속하므로 원래 Protractor 설정은 더 이상 변경할 필요가 없습니다. 해당 변경 사항을 되돌려 두 프레임워크가 나란히 실행될 수 있도록 하고, 한 번에 하나의 파일씩 옮길 수 있습니다.

## 테스트 파일 마이그레이션 {#migrate-test-file}

이제 첫 번째 테스트 파일을 옮길 준비가 되었습니다. 간단하게 시작하기 위해, 서드파티 패키지나 PageObject 같은 다른 파일에 대한 의존성이 많지 않은 파일부터 시작해 봅시다. 예제에서 처음 마이그레이션할 파일은 `first-test.spec.ts`입니다. 먼저 새로운 WebdriverIO 설정이 파일을 찾을 디렉토리를 생성한 다음 파일을 옮깁니다:

```sh
mv mkdir -p ./test/specs/
mv test-suites/first-test.spec.ts ./test/specs
```

이제 이 파일을 변환해 봅시다:

```sh
npx jscodeshift -t ./node_modules/@wdio/codemod/protractor ./test/specs/first-test.spec.ts
```

끝입니다! 이 파일은 매우 간단해서 추가 변경이 전혀 필요 없으며, 바로 다음 명령어로 WebdriverIO를 실행해 볼 수 있습니다:

```sh
npx wdio run wdio.conf.ts
```

축하합니다 🥳 첫 번째 파일을 마이그레이션했습니다!

## 다음 단계 {#next-steps}

이제부터는 테스트 하나하나, 페이지 오브젝트 하나하나씩 계속 변환해 나가면 됩니다. 특정 파일에서는 codemod가 다음과 같은 오류와 함께 실패할 수도 있습니다:

```
ERR /path/to/project/test/testdata/failing_submit.js Transformation error (Error transforming /test/testdata/failing_submit.js:2)
Error transforming /test/testdata/failing_submit.js:2

> login_form.submit()
  ^

The command "submit" is not supported in WebdriverIO. We advise to use the click command to click on the submit button instead. For more information on this configuration, see https://webdriver.io/docs/api/element/click.
  at /path/to/project/test/testdata/failing_submit.js:132:0
```

일부 Protractor 명령어는 WebdriverIO에 대체할 수 있는 명령어가 없습니다. 이 경우 codemod가 리팩터링 방법에 대한 조언을 제공합니다. 이러한 오류 메시지를 너무 자주 접한다면, 언제든지 [이슈를 생성](https://github.com/webdriverio/codemod/issues/new)하여 특정 변환 기능 추가를 요청해 주세요. codemod가 이미 Protractor API의 대부분을 변환하지만 여전히 개선의 여지가 많습니다.

## 결론 {#conclusion}

이 튜토리얼이 WebdriverIO로의 마이그레이션 과정에 조금이나마 도움이 되기를 바랍니다. 커뮤니티는 다양한 조직의 여러 팀과 함께 codemod를 테스트하면서 계속 개선해 나가고 있습니다. 피드백이 있다면 주저하지 말고 [이슈를 생성](https://github.com/webdriverio/codemod/issues/new)하거나, 마이그레이션 과정에서 어려움을 겪고 있다면 [토론을 시작](https://github.com/webdriverio/codemod/discussions/new)해 주세요.