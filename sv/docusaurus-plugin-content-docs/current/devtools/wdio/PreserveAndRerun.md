---
id: preserve-and-rerun
title: Bevara & kör om (Jämför)
description: "Ta en ögonblicksbild av en misslyckad körning och kör om testet med ett klick med Bevara & kör om, och jämför sedan båda körningarna för att se vad som ändrades."
---

När ett test misslyckas ser den vanliga felsökningsloopen ut så här: kör om det och jämför sedan två väggar av loggar för att lista ut vad som ändrades. Bevara & kör om (Preserve & Rerun) kokar ner det till ett enda klick. Funktionen **tar en ögonblicksbild av den misslyckade körningen och kör om testet i en och samma åtgärd**, och visar sedan båda körningarna sida vid sida i en **Compare**-vy som är justerad kommando för kommando – så att du ser exakt var de två skilde sig åt utan att behöva läsa om något.

Det här är det snabbaste sättet att diagnostisera ett instabilt (flaky) test: kommandot som betedde sig olika mellan den lyckade och den misslyckade körningen markeras åt dig, tillsammans med den assertion som gick sönder.

Tillgängligt för alla adaptrar – **WebdriverIO**, **[Selenium WebDriver](/docs/devtools/selenium)** (JavaScript och Python) och **[Nightwatch.js](/docs/devtools/nightwatch)**. Omkörningsfiltret skiljer sig mellan ramverken (WebdriverIO `--spec` plus en grep, Selenium `--grep` / `--testNamePattern`, Nightwatch `DEVTOOLS_RERUN_LABEL`, pytest node ids); dashboarden är identisk.

## Demo {#demo}

![Preserve & Rerun Demo](/img/devtools/preserve-rerun.gif)

## Så fungerar det {#how-it-works}

1. Kör dina tester som vanligt. När ett test avslutas i ett **misslyckat** tillstånd, håll muspekaren över dess rad i sidofältet.
2. En bug-play-ikon (🐞▶) visas bredvid den vanliga ▶-knappen för omkörning. Den visas bara på rader för misslyckade tester/sviter, där en vanlig omkörning redan stöds (t.ex. Cucumber-scenarier på scenarioraden, Mocha/Jasmine-tester på test- eller svitraden).
3. Klicka på den. DevTools tar en ögonblicksbild av den misslyckade körningen och startar sedan om just det testet med de nätverkssvar som den misslyckade körningen spelade in (se [Spela upp det inspelade nätverket, eller kör om live](#replay-the-recorded-network-or-rerun-live)).
4. Fliken **Compare** öppnas med de två körningarna justerade per kommando. Punkten där de skiljer sig åt och assertion-felet (**Expected vs Received**) lyfts fram.

## Spela upp det inspelade nätverket, eller kör om live {#replay-the-recorded-network-or-rerun-live}

Bevara & kör om kör om felet precis som det inträffade: med de nätverkssvar som den misslyckade körningen spelade in. När du väl har valt **Rerun live** i Compare kör även Bevara & kör om för det testet om live, tills du väljer **Replay network** igen. Fliken **Compare** kör sedan om testet mot samma baslinje, så ofta du vill, på två sätt:

- **Replay network** kör om testet där varje `fetch`- / `XMLHttpRequest`-anrop besvaras från baslinjens inspelning i stället för från servern. Ett anrop matchas på metod och URL, och på hur många gånger testet hade gjort det, så att det tredje anropet till en endpoint får det tredje inspelade svaret. Räkningen börjar när testet startar, så förfrågningar som görs av sessionsuppsättningen och `before`-hooks lämnas orörda. I Firefox spelas även sidladdningar och formulärinskick upp.
- **Rerun live** kör om testet mot den riktiga servern.

Compare markerar knappen som den senaste körningen kom från. Kör båda och läs dem tillsammans:

| Rerun live | Replay network | Vad det säger dig |
|---|---|---|
| lyckas | misslyckas | Datan som servern skickade den gången orsakade felet, och uppspelningen återskapar det på begäran |
| misslyckas | lyckas | Inte datan: titta på timing, ordning eller appen |
| lyckas | lyckas | Ett timing-race som den inspelade datan inte återskapar |
| misslyckas | misslyckas | Inte instabilt: testet eller appen är trasig |

Compare tolkar paret åt dig: när den senaste uppspelade och den senaste live-omkörningen båda har avslutats visas tolkningen under **Latest run**, till exempel "Failed when replayed, passed live: the recorded data caused it." Efter bara en av dem anges vilken omkörning du bör prova härnäst. Endast omkörningar som startats från dashboarden räknas: en körning som startats från en terminal registrerar ingenting, och det gör inte heller en omkörning som startats medan testet fortfarande körs.

I en uppspelad omkörning markerar Compares nätverkssektion varje förfrågan som besvarats från inspelningen som **replayed**, och nätverksflikens förfrågningsdetaljer anger att den betjänades från baslinjens inspelning. En omarkerad förfrågan nådde servern. Nightwatch markerar dem bara med sitt alternativ `bidi: true`, eftersom dess nätverksrader annars inte kommer från WebDriver BiDi.

Uppspelning kräver WebDriver BiDi, som Chrome, Edge och Firefox tillhandahåller. I Chrome och Edge når sidladdningar, skript och bilder alltid servern: ChromeDriver kan inte besvara en sidladdning som hålls kvar medan ett klick eller ett annat WebDriver-kommando väntar på den. Om baslinjen inte spelade in något som den här webbläsaren kan betjänas med (en serverrenderad sida i Chrome, eller en Safari- eller Appium-session), kör Bevara & kör om om live i stället och **Replay network** kör inte om, och ett meddelande i dashboarden förklarar varför. En omkörningswebbläsare utan BiDi loggar en varning och låter sina förfrågningar nå servern.

## Nyckelfunktioner {#key-features}

- **Ögonblicksbild + omkörning med ett klick** – Bevara den misslyckade körningen och kör om den med dess inspelade nätverk i en enda åtgärd, utan kodändringar eller omstart av hela sviten.
- **Justering kommando för kommando** – Båda körningarna läggs ut sida vid sida och justeras per kommando, så att skillnader syns direkt.
- **Felpunkten markeras** – Tar dig direkt till kommandot där de två körningarna skilde sig åt.
- **Assertion-diff** – Visar den assertion som gick sönder med Expected vs Received sida vid sida.
- **Nätverksskillnader** – Under kommandona listar Compare båda körningarnas förfrågningar och markerar var och en vars ordning, status, svarskropp eller närvaro skiljer sig mellan dem; med **Differences only** aktiverat listas bara dessa. Varje förfrågan visar kommandot den avslutades före, så ett svar som kom före ett klick i en körning och efter det i den andra markeras `order`; klicka på dess position för att öppna det kommandot. Förfrågningar matchas på metod, sökväg och antal anrop, så ändrade värdar, portar och query strings räknas inte som skillnader. Varje förfrågan visar sin värd, och förfrågningar till andra webbplatser än sidans (annonser, analys, typsnitt) viks ihop under **Other sites** med ett eget antal, eftersom de skiljer sig vid varje körning.
- **Svarsordning** – En `fetch` eller XHR som besvarades före en annan i en körning och efter den i den andra markeras `answer order`, och varje körnings cell visar dess plats bland den körningens svar ("answered 1st", "answered 2nd"). Ett test som misslyckas när samma svar anländer i en annan ordning visar racet här: till exempel en hälsning som ritas upp innan användaren den behöver har besvarats. Andra webbplatsers förfrågningar och misslyckade förfrågningar utelämnas. En uppspelning utan inspelad ordning besvarar varje inspelad förfrågan så snart sidan frågar, så de förfrågningar den besvarade har varken markering eller rangordning; dess live-förfrågningar jämförs fortfarande.
- **Svarskroppar sida vid sida** – Klicka på en förfrågan för att öppna båda körningarnas svarskroppar bredvid varandra, med de rader som skiljer sig markerade. JSON indenteras med ett fält per rad, och varje värde behålls som servern skickade det.
- **Svaret bakom felet** – När den bevarade körningen misslyckades på ett mottaget värde, som `Received string: "playa"`, markeras svaret som innehåller det värdet med `has "playa"` och listas först, även med **Differences only** aktiverat, och dess matchande rader ramas in. Ett värde räknas bara när det står för sig självt, så `100` hittas inte i `1000`.
- **Utbrytningsfönster** – Öppna jämförelsen i ett separat, temaanpassat fönster för en rymligare vy.
- **Felsökning av instabila tester** – Se vilket kommando som skilde sig mellan en lyckad och en misslyckad körning utan att läsa om loggar.
- **Spela upp eller kör om live** – Kör om mot samma baslinje med inspelade eller live API-svar, för att skilja en dataorsak från en timing- eller kodorsak.

## Begränsningar {#limitations}

- **Replay** betjänar bara anrop som sidan gjorde med `fetch` eller `XMLHttpRequest` (och, i Firefox, sidladdningar vars HTML spelades in). En omdirigering spelas inte upp i sig; förfrågan den leder till gör det.
- **Nätverksordning och klockavvikelse**: en förfrågans position beräknas utifrån webbläsarens klocka och varje kommandos utifrån testkörarens. På ett fjärrgrid där klockorna skiljer sig kan en förfrågan hamna på fel sida av ett kommando och visa en `order`-skillnad som inte inträffade.
- **Cucumber**: omkörning per steg är inaktiverad eftersom Cucumbers `--name`-filter riktar sig mot scenarier, inte enskilda Gherkin-steg. Bevara & kör om på scenarionivå fungerar fortfarande.

## Spela in ordningen för sidhändelser {#recording-the-order-of-page-events}

En uppspelad omkörning besvarar varje förfrågan med den kropp den hade i den bevarade körningen. Ett test som bara misslyckas när samma svar anländer i en annan ordning, en timing-relaterad instabilitet, skulle fortfarande lyckas eller misslyckas slumpmässigt om uppspelningen ignorerade den ordningen. `recordOrder: true` spelar in den, och Replay network upprepar den sedan.

Med alternativet aktiverat numrerar varje sida de händelser som når den utifrån, i den ordning den såg dem:

- en `fetch` eller `XMLHttpRequest` som besvarades eller misslyckades;
- en `setTimeout`- eller `setInterval`-callback, och en animationsram;
- ett klick, en tangenttryckning, input, change eller formulärinskick som skickats av webbläsaren (händelser som ett sidskript skapar själv utelämnas).

Varje testkommando placeras också i den ordningen: innan det körs läser adaptern sidans position, vilket kostar ett sidanrop per kommando. Alla adaptrar spelar in den: WebdriverIO, Selenium (JavaScript) och Nightwatch med `recordOrder: true`, och Python-adaptern med `record_order` (se [Selenium](/docs/devtools/selenium)). Ordningen sparas med testet som Bevara & kör om bevarar, och trace-filer bär den som `trace.order`. Med alternativet avaktiverat, som är standard, spelas ingenting in och inga extra anrop görs.

### Uppspelning i den inspelade ordningen {#replaying-in-the-recorded-order}

När den bevarade körningen spelade in sin ordning spelar Replay network upp den ordningen såväl som kropparna. Varje `fetch`- eller `XMLHttpRequest`-svar, timer och animationsram hålls kvar och släpps sedan en i taget i den ordning som den bevarade körningens sida såg dem, före det testkommando som kom efter i den körningen. Sidans klocka flyttas bara till varje släppt händelses inspelade tid, och `Math.random` seedas. Ett fel som orsakas av ordningen saker hände i, som att ett svar anländer före ett annat eller efter ett klick, misslyckas då vid varje uppspelning.

Det som uppspelningen inte kan följa (en förfrågan som sidan aldrig gör, en timer som den aldrig sätter) hoppas över och loggas, och testets egna assertions avgör resultatet. Endast den översta ramen (top frame) ordnas, och en kvarhållen timer som uppspelningen inte har släppt 5 sekunder efter att den skulle ha körts körs av sig själv, så att ett skript som väntar på den inte kan hänga sig.

### Ordningsmarkeringar i Compare {#order-marks-in-compare}

Compares nätverkssektion markerar en förfrågan med `order` när dess svar anlände före ett kommando i en körning och efter det i den andra, och med `answer order` när den besvarades före en annan förfrågan i en körning och efter den i den andra. Varje `fetch` eller XHR som besvarades i båda körningarna visar sin plats bland den körningens svar ("answered 1st"), i rött där den flyttades. Med `recordOrder` anger raden under utlåtandet också i vilken ordning den misslyckade körningens sida såg sina svar, timers och input, till exempel "Failed run's page saw: answer /settings › timer › answer /user › click", så att en uppspelning som behöll den ordningen, och därför matchar den på varje rad, ändå nämner den.

En uppspelning utan inspelad ordning besvarar varje inspelad förfrågan så snart sidan frågar, så de förfrågningar den besvarade har varken markering eller rangordning; dess live-förfrågningar jämförs fortfarande.

### Om en uppspelning följde inspelningen {#whether-a-replay-followed-the-recording}

Varje uppspelning kontrollerar sig själv mot inspelningen, och Compares tolkning under **Latest run** börjar med resultatet. Det finns inget separat läge att välja.

- "Replay followed the recording: 4 recorded events released in order, the page matched at every check" betyder att uppspelningen motsvarade den inspelade körningen, så att dess lyckade eller misslyckade resultat gäller baslinjen.
- "Replay left the recording: ..." anger det första stället där den inte gjorde det, och ger sedan ingen tolkning, eftersom det resultatet inte hör till baslinjen. Sådana ställen inkluderar förfrågningar som uppspelningen inte kunde fånga upp (ingen WebDriver BiDi), en inspelad händelse som den inte kunde släppa, ett inspelat kommando som testet avslutades före, ett anrop till en inspelad URL som nådde servern (inspelningen har inget svar för det, eller webbläsaren vägrade det inspelade) eller att sidan ser annorlunda ut än den inspelade sidan.
- En uppspelning utan inspelad ordning anger hur många inspelade svar den betjänade.

WebdriverIO, Selenium (JavaScript) och Nightwatch jämför sidan med inspelningen när körningen spelade in sin ordning. Python-adaptern rapporterar händelserna och anropen, utan sidjämförelsen.

### Förfrågningar som inspelningen inte har {#requests-the-recording-does-not-have}

En `fetch` eller `XMLHttpRequest` som inspelningen inte har når aldrig servern under en uppspelning. Sidan vägrar en förfrågan vars metod och sökväg den bevarade körningen aldrig begärde innan den lämnar sidan, som ett nätverksfel skulle göra, och ett anrop utöver de som inspelningen gjorde till en URL får misslyckas vid uppfångningen. En förfrågan vars URL ändras vid varje körning, som en cache-busting- eller sessionsquery, matchar ändå: när dess exakta URL inte träffar tar den nästa inspelade anrop till samma metod och sökväg.

Ett anrop som den inspelade körningen aldrig fick svar på, som en long poll som fortfarande var öppen när den avslutades, förblir öppet i uppspelningen tills körningen avslutas, då det får misslyckas så att inget överlever körningen; uppspelningen räknar det varken som betjänat eller som att det nått servern. Ett inspelat svar utan innehåll (en 204-beacon) betjänas från inspelningen.

En uppspelning som blockerade förfrågningar följde ändå inspelningen, och Compares tolkning lägger till vad den blockerade, till exempel "1 request the recording does not have was blocked (first: GET http://127.0.0.1:4570/extra)". Sidladdningar, skript, stilmallar, typsnitt och bilder når fortfarande servern, och endast den översta ramen skyddas.