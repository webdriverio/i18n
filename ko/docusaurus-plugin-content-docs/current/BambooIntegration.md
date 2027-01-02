---
id: bamboo
title: Bamboo
description: "Atlassian Bamboo에서 WebdriverIO 테스트를 실행하고 JUnit 결과를 게시하여 빌드별로 통과, 실패 및 수정된 테스트를 추적할 수 있습니다."
---

WebdriverIO는 [Bamboo](https://www.atlassian.com/software/bamboo)와 같은 CI 시스템과의 긴밀한 통합을 제공합니다. [JUnit](https://webdriver.io/docs/junit-reporter.html) 또는 [Allure](https://webdriver.io/docs/allure-reporter.html) 리포터를 사용하면 테스트를 쉽게 디버깅할 수 있을 뿐만 아니라 테스트 결과도 추적할 수 있습니다. 통합 방법은 매우 간단합니다.

1. JUnit 테스트 리포터를 설치합니다: `$ npm install @wdio/junit-reporter --save-dev`)
1. Bamboo가 찾을 수 있는 위치에 JUnit 결과를 저장하도록 설정을 업데이트합니다(그리고 `junit` 리포터를 지정합니다):

```js
// wdio.conf.js
module.exports = {
    // ...
    reporters: [
        'dot',
        ['junit', {
            outputDir: './testresults/'
        }]
    ],
    // ...
}
```
참고: *테스트 결과는 루트 폴더가 아닌 별도의 폴더에 보관하는 것이 항상 좋은 관행입니다.*

```js
// wdio.conf.js - For tests running in parallel
module.exports = {
    // ...
    reporters: [
        'dot',
        ['junit', {
            outputDir: './testresults/',
            outputFileFormat: function (options) {
                return `results-${options.cid}.xml`;
            }
        }]
    ],
    // ...
}
```

리포트는 모든 프레임워크에서 유사하므로 Mocha, Jasmine, Cucumber 중 어떤 것을 사용해도 됩니다.

이제 테스트가 작성되어 있고, 결과가 ```./testresults/``` 폴더에 생성되며, Bamboo가 실행 중이라고 가정하겠습니다.

## Bamboo에 테스트 통합하기 {#integrate-your-tests-in-bamboo}

1. Bamboo 프로젝트를 엽니다
    > 새 플랜을 생성하고, 리포지토리를 연결한 다음(항상 리포지토리의 최신 버전을 가리키도록 하세요) 스테이지를 생성합니다

    ![Plan Details](/img/bamboo/plancreation.png "Plan Details")

    여기서는 기본 스테이지와 잡을 사용하겠습니다. 여러분의 경우에는 직접 스테이지와 잡을 생성할 수 있습니다

    ![Default Stage](/img/bamboo/defaultstage.png "Default Stage")
2. 테스트 잡을 열고 Bamboo에서 테스트를 실행할 태스크를 생성합니다
    >**태스크 1:** 소스 코드 체크아웃

    >**태스크 2:** 테스트를 실행합니다 ```npm i && npm run test```. *Script* 태스크와 *Shell Interpreter*를 사용하여 위 명령을 실행할 수 있습니다(이렇게 하면 테스트 결과가 생성되어 ```./testresults/``` 폴더에 저장됩니다)

    ![Test Run](/img/bamboo/testrun.png "Test Run")

    >**태스크: 3** 저장된 테스트 결과를 파싱하기 위해 *jUnit Parser* 태스크를 추가합니다. 여기에 테스트 결과 디렉터리를 지정하세요(Ant 스타일 패턴도 사용할 수 있습니다)

    ![jUnit Parser](/img/bamboo/junitparser.png "jUnit Parser")

    참고: *테스트 태스크가 실패하더라도 항상 실행되도록 결과 파서 태스크를 *Final* 섹션에 두어야 합니다*

    >**태스크: 4** (선택 사항) 테스트 결과가 이전 파일과 섞이지 않도록, Bamboo로 파싱이 성공적으로 완료된 후 ```./testresults/``` 폴더를 삭제하는 태스크를 생성할 수 있습니다. 결과를 삭제하려면 ```rm -f ./testresults/*.xml```과 같은 셸 스크립트를, 폴더 전체를 삭제하려면 ```rm -r testresults```를 추가할 수 있습니다

위의 *고난도 작업*이 완료되면 플랜을 활성화하고 실행하세요. 최종 결과는 다음과 같습니다:

## 성공한 테스트 {#successful-test}

![Successful Test](/img/bamboo/successfulltest.png "Successful Test")

## 실패한 테스트 {#failed-test}

![Failed Test](/img/bamboo/failedtest.png "Failed Test")

## 실패 후 수정됨 {#failed-and-fixed}

![Failed and Fixed](/img/bamboo/failedandfixed.png "Failed and Fixed")

야호!! 이것으로 끝입니다. WebdriverIO 테스트를 Bamboo에 성공적으로 통합했습니다.