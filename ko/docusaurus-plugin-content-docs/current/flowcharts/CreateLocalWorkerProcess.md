---
id: createlocalworkerprocess
title: 워커 프로세스 생성
description: "WebdriverIO 로컬 러너가 스펙 파일을 실행하기 위해 워커 프로세스를 생성하는 과정을 플로우차트로 살펴봅니다."
---
이 플로우차트는 워커 프로세스가 생성되는 과정을 설명합니다.

```mermaid
graph TD
    STARTINSTANCE("@wdio/cli:launcher startInstance()")-->
    CALLRUNNERRUNMETHOD["Call @wdio/local-runner:index.js run()<br>return @wdio/local-runner:worker instance"]-->
    ADDLISTENERS["Add message, error, exit event<br>listeners to worker instance."]-->
    CALLPOSTMESSAGE["Call @wdio/local-runner:worker postMessage().<br>If an instance is not created, call startProcess()<br>and fork a child process."]-->
    FORKCHILDPROCESS["@wdio/local-runner:worker startProcess() forks a<br>child process using the child_process fork() method."]-->
    CREATERUNNERINSTANCE["The args passed to  child_process fork execute the code in the<br>@wdio/local-runner run.js.This action creates a new instance<br>of @wdio/runner index.js. "]-->
    ADDHANDLERS["Add message, error and exit listeners to the forked process.<br>These listeners will process commands."]-->
    RUNWDIORUNNERINDEXJS["@wdio/local-runner postMessage() instructs the child process to<br>run the code @wdio/runner index.js."]-->
    POSTMESSAGE["@wdio/local-runner postMessage() sends child process a message that<br>contains the capability id,'run' command, config file, CLI args,<br>capabilties, config details about automation backend, number of retries.<br>When the child process receives this message, all services, reports and<br>services are setup. The tests are them executed."]-->
    CONTROLPASSEDTORUNNERINDEXJS["Control passed to @wdio/runner:index"]-->
    TESTINITCOMPLETE("All services, reports and services are setup. The tests are them executed.<br>See Test Execution flow chart for more information.")
```