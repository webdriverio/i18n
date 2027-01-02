---
id: setuptypes
title: Installationstyper
description: "Jämför de olika sätten att använda WebdriverIO, från råa protokollbindningar till fristående läge och WDIO-testrunnern, och välj det som passar dig."
---

WebdriverIO kan användas för olika ändamål. Det implementerar WebDriver-protokollets API och kan köra en webbläsare på ett automatiserat sätt. Ramverket är utformat för att fungera i vilken miljö som helst och för alla typer av uppgifter. Det är oberoende av tredjepartsramverk och kräver endast Node.js för att köras.

## Protokollbindningar {#protocol-bindings}

För grundläggande interaktioner med WebDriver-protokollet använder WebdriverIO sina egna protokollbindningar baserade på NPM-paketet [`webdriver`](https://www.npmjs.com/package/webdriver):

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/webdriver.js#L5-L20
```

Alla [protokollkommandon](api/webdriver) returnerar det råa svaret från automatiseringsdrivrutinen. Paketet är mycket lättviktigt och det finns __ingen__ smart logik som automatiska väntetider för att förenkla interaktionen med protokollet.

Vilka protokollkommandon som tillämpas på instansen beror på drivrutinens initiala sessionssvar. Om svaret till exempel indikerar att en mobilsession har startats, tillämpar paketet Appium-kommandona på instansens prototyp.

För mer information om gränssnittet för paketet `webdriver`, se [Modules API](/docs/api/modules).

[WebdriverIO DevTools](/docs/devtools) är inte ett automatiseringsprotokoll. Det är felsökningsgränssnittet för att följa en körning live och spela upp spårningar i efterhand.

## Fristående läge {#standalone-mode}

För att förenkla interaktionen med WebDriver-protokollet implementerar paketet `webdriverio` en mängd kommandon ovanpå protokollet (t.ex. kommandot [`dragAndDrop`](api/element/dragAndDrop)) samt kärnkoncept som [smarta selektorer](selectors) eller [automatiska väntetider](autowait). Exemplet ovan kan förenklas så här:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/standalone.js#L2-L19
```

Att använda WebdriverIO i fristående läge ger dig fortfarande tillgång till alla protokollkommandon, men tillhandahåller också en uppsättning ytterligare kommandon som ger en interaktion med webbläsaren på högre nivå. Det gör att du kan integrera detta automatiseringsverktyg i ditt eget (test)projekt för att skapa ett nytt automatiseringsbibliotek. Populära exempel är [Oxygen](https://github.com/oxygenhq/oxygen) och [CodeceptJS](http://codecept.io). Du kan också skriva vanliga Node-skript för att skrapa webben på innehåll (eller vad som helst annat som kräver en körande webbläsare).

Om inga specifika alternativ anges kommer WebdriverIO alltid att försöka ladda ner och konfigurera den webbläsardrivrutin som matchar egenskapen `browserName` i dina capabilities. För Chrome och Firefox kan det även installera webbläsarna, beroende på om det hittar motsvarande webbläsare på maskinen.

För mer information om gränssnitten för paketet `webdriverio`, se [Modules API](/docs/api/modules).

## WDIO-testrunnern {#the-wdio-testrunner}

Huvudsyftet med WebdriverIO är dock end-to-end-testning i stor skala. Vi har därför implementerat en testrunner som hjälper dig att bygga en pålitlig testsvit som är lätt att läsa och underhålla.

Testrunnern tar hand om många problem som är vanliga när man arbetar med rena automatiseringsbibliotek. Dels organiserar den dina testkörningar och delar upp testspecifikationer så att dina tester kan köras med maximal parallellitet. Den hanterar också sessionshantering och erbjuder många funktioner som hjälper dig att felsöka problem och hitta fel i dina tester.

Här är samma exempel som ovan, skrivet som en testspecifikation och kört av WDIO:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/testrunner.js
```

Testrunnern är en abstraktion av populära testramverk som Mocha, Jasmine eller Cucumber. För att köra dina tester med WDIO-testrunnern, se avsnittet [Kom igång](gettingstarted) för mer information.

För mer information om gränssnittet för testrunner-paketet `@wdio/cli`, se [Modules API](/docs/api/modules).