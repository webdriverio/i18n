---
id: headless-and-display-servers
title: Tryb headless i serwery wyświetlania
description: Uruchamiaj przeglądarki w trybie z interfejsem oraz aplikacje desktopowe na linuksowym CI i w kontenerach z wirtualnym wyświetlaczem Weston lub Xvfb uruchamianym przez testrunner. Poznaj jego opcje, przepisy dla CI i rozwiązywanie problemów.
---

W systemie Linux, gdy żaden wyświetlacz nie jest dostępny, testrunner uruchamia na czas przebiegu wirtualny serwer wyświetlania: [Weston](https://gitlab.freedesktop.org/wayland/weston) w trybie headless lub, awaryjnie, [Xvfb](https://xorg.freedesktop.org/archive/current/doc/man/man1/Xvfb.1.xhtml) (X Virtual Framebuffer). Ta strona opisuje, kiedy to się dzieje, jak to skonfigurować i jak zachowuje się to w CI oraz w Dockerze. W większości konfiguracji wystarczy zainstalować Weston lub Xvfb w obrazie albo ustawić `displayServerAutoInstall: true` w konfiguracji.

## Kiedy używać wirtualnego wyświetlacza, a kiedy natywnego trybu headless {#when-to-use-a-virtual-display-vs-native-headless}

Wirtualny wyświetlacz daje przeglądarkom i aplikacjom ekran tam, gdzie go nie ma, na przykład na runnerach CI i w kontenerach. Zachowaj go, gdy:

- Testujesz aplikacje desktopowe, które wymagają prawdziwego okna.
- Twoje testy wymagają przeglądarki z interfejsem, na przykład aby zgadzać się z bazowymi zrzutami ekranu wykonanymi przy widocznej przeglądarce.
- Chrome nie uruchamia się z błędem `DevToolsActivePort file doesn't exist` lub `user data directory is already in use`, jak opisano w sekcji [Rozwiązywanie problemów](#troubleshooting).

W przypadku testów przeglądarkowych, które nie wymagają widocznego okna, natywny tryb headless, taki jak `--headless=new` w Chrome, ma mniejszy narzut. Ustaw wtedy również `displayServerEnabled: false`, w przeciwnym razie testrunner i tak uruchomi serwer wyświetlania. Zrób to samo, gdy wszystkie przeglądarki działają w usłudze chmurowej lub na zdalnym gridzie, ponieważ nic lokalnego nie potrzebuje wyświetlacza.

## Jak to działa {#how-it-works}

Testrunner uruchamia jeden serwer wyświetlania przed hookiem `onPrepare` którejkolwiek usługi i ustawia jego środowisko w `process.env`:

| Zmienna | Weston | Xvfb |
|----------|--------|------|
| `WAYLAND_DISPLAY` | `wayland-0` | nieustawiona |
| `DISPLAY` | nieustawiona | pierwszy wolny wyświetlacz, np. `:0` |
| `XDG_RUNTIME_DIR` | prywatny katalog w `/tmp` na czas przebiegu | bez zmian |
| `XDG_SESSION_TYPE`, `GDK_BACKEND`, `ELECTRON_OZONE_PLATFORM_HINT` | `wayland` | `x11` |

Workery dziedziczą te zmienne, podobnie jak sterowniki i aplikacje uruchamiane przez usługi w `onPrepare`. Przeglądarki i zestawy narzędzi GUI wybierają na ich podstawie Wayland lub X11. W przypadku Westona prywatny `XDG_RUNTIME_DIR` zastępuje na czas przebiegu każdą wcześniejszą wartość.

Serwer wyświetlania działa do zakończenia hooków `onComplete`, więc usługi mogą z niego korzystać podczas sprzątania. Następnie testrunner go zatrzymuje i przywraca poprzednie wartości. Jeśli proces zakończy się wcześniej, także przez Ctrl+C, serwer wyświetlania zostaje zabity razem z nim.

Testrunner uruchamia serwer wyświetlania tylko wtedy, gdy spełnione są wszystkie poniższe warunki:

- Działa w systemie Linux.
- Ani `DISPLAY`, ani `WAYLAND_DISPLAY` nie jest ustawione.
- `displayServerEnabled` nie ma wartości `false`.

Jeśli wyświetlacz już istnieje, testrunner z niego korzysta i niczego nie uruchamia. Gdy ustawione jest tylko `WAYLAND_DISPLAY`, na przykład przez Westona uruchomionego przez CI, testrunner i tak ustawia na czas przebiegu `XDG_SESSION_TYPE`, `GDK_BACKEND` i `ELECTRON_OZONE_PLATFORM_HINT` na `wayland`. Dzięki temu przeglądarki używają właściwego wyświetlacza, ponieważ nadpisywane są odziedziczone wartości, takie jak `XDG_SESSION_TYPE=tty` z logowania przez SSH, które kierowałyby je do X11, gdzie nie ma serwera. Dzieje się tak nawet przy `displayServerEnabled: false`, które decyduje jedynie o tym, czy serwer wyświetlania zostanie uruchomiony.

### Który serwer wyświetlania jest używany {#which-display-server-is-used}

Przy domyślnym `displayServer: 'auto'` testrunner najpierw próbuje Westona, a potem Xvfb. Zainstalowane serwery są sprawdzane przed jakąkolwiek instalacją, więc istniejący Xvfb zostanie użyty zamiast instalowania Westona. Jeśli Weston nie uruchomi się, testrunner przechodzi na Xvfb. Jeśli żaden serwer wyświetlania się nie uruchomi, testrunner zapisuje ostrzeżenie w logu, a przebieg jest kontynuowany bez niego. Przy `displayServer: 'wayland'` lub `displayServer: 'xvfb'` testrunner próbuje tylko tego serwera.

Obsługiwany jest Weston w wersji 10 i nowszej. Ubuntu 22.04 i Debian 11 dostarczają Westona 9, a Enterprise Linux 9 z włączonym EPEL otrzymuje Westona 8, więc tam ustaw `displayServer: 'xvfb'`. Weston uruchamia się bez Xwayland, więc nie udostępnia `DISPLAY`. Jeśli Twoje testy lub narzędzia wymagają X11, na przykład `xdotool`, `xclip` lub aplikacja Java, ustaw `displayServer: 'xvfb'`.

### Fokus okna {#window-focus}

Wszystkie workery korzystają z tego samego wyświetlacza. W WebdriverIO v9 każdy worker był opakowany w `xvfb-run` i otrzymywał własny wyświetlacz, więc jego przeglądarka zawsze miała fokus. Przeglądarki oparte na Chromium, takie jak Chrome i Edge, mogą teraz nie mieć fokusu: w Westonie żadne okno nie otrzymuje fokusu, a w Xvfb ma go tylko ostatnio otwarte okno. Dane wejściowe WebDriver nadal docierają do strony, ale `document.hasFocus()` zwraca `false`, zdarzenia `focus` nie są wywoływane, a style `:focus` nie są stosowane. Jeśli Twoje testy zależą od fokusu, włącz emulację fokusu — eksperymentalne polecenie Chrome DevTools Protocol (CDP), które utrzymuje się między przeładowaniami strony:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    before: async () => {
        if (browser.isChromium) {
            await browser.sendCommandAndGetResult('Emulation.setFocusEmulationEnabled', { enabled: true })
        }
    }
}
```

Firefox nie jest tym objęty, ponieważ w trybie WebDriver traktuje swoje strony jako mające fokus.

### Samodzielne skrypty {#standalone-scripts}

Testrunner sam uruchamia serwer wyświetlania. Samodzielny skrypt wywołujący `remote()` może go uruchomić za pomocą `startDisplayDaemonFromConfig` z `@wdio/display-server`. Funkcja przyjmuje te same opcje `displayServer*`, ustawia zmienne wyświetlacza w `process.env`, aby przeglądarka je odziedziczyła, i przywraca je przy `stop()`:

```ts title="standalone.ts"
import { remote } from 'webdriverio'
import { startDisplayDaemonFromConfig } from '@wdio/display-server'

// null poza Linuksem, gdy wyświetlacz X11 już istnieje lub gdy żaden się nie uruchomi. Przy istniejącym
// wyświetlaczu Wayland zwraca uchwyt, którego stop() przywraca ustawione przez niego zmienne sesji.
const display = await startDisplayDaemonFromConfig({ displayServerAutoInstall: true })
try {
    const browser = await remote({ capabilities: { browserName: 'chrome' } })
    // ...
    await browser.deleteSession()
} finally {
    await display?.stop()
}
```

Możesz też uruchomić skrypt przez `xvfb-run`, jak w sekcji [Używanie istniejącego wyświetlacza](#using-an-existing-display).

## Konfiguracja przeglądarek {#browser-setup}

### Przeglądarki uruchamiane przez WebdriverIO {#browsers-webdriverio-launches}

Te przeglądarki nie wymagają konfiguracji:

- Chrome i Edge 140 i nowsze oraz Chrome for Testing 135 i nowsze stosują się do `XDG_SESSION_TYPE=wayland` ustawianego przez serwer wyświetlania.
- Starsze Chrome i Edge ignorują `XDG_SESSION_TYPE`. Dla nich WebdriverIO dodaje `--ozone-platform=wayland` do argumentów każdego uruchamianego Chrome i Edge, gdy działa Wayland bez serwera X, chyba że argumenty już ustawiają `--ozone-platform` lub `--headless`.
- Aplikacje Electron: Electron 38 i nowsze stosują się do `XDG_SESSION_TYPE`, a Electron od 28 do 37 do `ELECTRON_OZONE_PLATFORM_HINT`, które serwer wyświetlania również ustawia. Electron 27 i starsze polegają na fladze `--ozone-platform=wayland`, którą WebdriverIO dodaje, gdy uruchamia aplikację przez Chromedriver.
- Firefox i aplikacje GTK, takie jak aplikacje Tauri, wybierają Wayland na podstawie `WAYLAND_DISPLAY` i `GDK_BACKEND`. Firefox w wersjach poniżej 120 nie był testowany.

### Przeglądarki, których WebdriverIO nie uruchamia {#browsers-webdriverio-doesnt-launch}

Przeglądarki na gridzie lub w usłudze chmurowej nie wymagają konfiguracji, ponieważ działają na wyświetlaczu zdalnego hosta.

Lokalne przeglądarki uruchamiane przez coś innego, na przykład przez sterownik uruchomiony przez Ciebie, serwer Appium lub własny launcher usługi, nie otrzymują flagi `--ozone-platform=wayland` od WebdriverIO. Chrome i Edge 140 i nowsze oraz Electron 28 i nowszy jej nie potrzebują, ponieważ stosują się do zmiennych sesji, ale starsze Chrome i Edge tak. Co zrobić, zależy od momentu uruchomienia przeglądarki:

- **W trakcie przebiegu**, na przykład z `onPrepare` usługi, nowsze przeglądarki nie potrzebują niczego, ponieważ dziedziczą wyświetlacz i zmienne sesji. W przypadku starszych Chrome i Edge:
  - ustaw `displayServer: 'xvfb'`, aby używać Xvfb, lub
  - ustaw `displayServer: 'wayland'` i dodaj `--ozone-platform=wayland` do ich argumentów, aby używać Westona.
- **Przed WebdriverIO**, na przykład we wcześniejszym kroku CI lub w innej powłoce, nie mogą korzystać z serwera wyświetlania uruchomionego przez WebdriverIO, ponieważ nie dziedziczą jego zmiennych. Uruchom wyświetlacz samodzielnie, jak w sekcji [Używanie istniejącego wyświetlacza](#using-an-existing-display), i:
  - użyj Xvfb, który nie wymaga niczego więcej, lub
  - użyj Westona, a następnie wyeksportuj `XDG_SESSION_TYPE=wayland` (Chrome i Edge 140 i nowsze, Electron 38 i nowszy) lub `ELECTRON_OZONE_PLATFORM_HINT=wayland` (Electron od 28 do 37) i dodaj `--ozone-platform=wayland` do argumentów starszych Chrome i Edge.

## Konfiguracja {#configuration}

Wszystkie opcje są wymienione w [dokumentacji konfiguracji](/docs/configuration#displayserverenabled). Na przykład:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // Zainstaluj serwer wyświetlania, jeśli żaden nie jest zainstalowany
    displayServerAutoInstall: true
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    // Zawsze używaj Xvfb w mniejszym rozmiarze, instalowanego niestandardowym poleceniem zakładającym kontener z uprawnieniami roota
    displayServer: 'xvfb',
    displayServerAutoInstall: true,
    displayServerAutoInstallCommand: 'apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb',
    displayServerWidth: 1280,
    displayServerHeight: 720
}
```

Niestandardowe polecenie jest wspólne dla obu serwerów. Przy `displayServer: 'auto'` jest uruchamiane najpierw dla Westona, a ponownie dla Xvfb tylko wtedy, gdy Weston nadal nie jest dostępny lub nie uruchamia się, a Xvfb wciąż brakuje. Ustaw `displayServer` na serwer instalowany przez Twoje polecenie, tak jak w tym przykładzie.

Opcje z v9 `autoXvfb` i `xvfb*` są przestarzałe i zostaną usunięte w v11. Ich zamienniki znajdziesz w [przewodniku migracji do v10](/docs/v10-migration#virtual-displays-on-linux).

## CI i Docker {#ci-and-docker}

Zainstaluj serwer wyświetlania w obrazie z wyprzedzeniem lub ustaw `displayServerAutoInstall: true`, aby zainstalować go przy starcie przebiegu.

### Wstępna instalacja serwera wyświetlania {#preinstalling-a-display-server}

#### Weston {#weston}

W Ubuntu 24.04 lub Debianie 12 i nowszych:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y weston
```

W RHEL 10 i Oracle Linux 10 włącz samodzielnie EPEL i CodeReady Builder zgodnie z [dokumentacją EPEL](https://docs.fedoraproject.org/en-US/epel/getting-started/), a następnie zainstaluj `weston`.

Aby opakować testrunner we własnego Westona, jak w sekcji [Używanie istniejącego wyświetlacza](#using-an-existing-display), zainstaluj również `xwayland-run`. Jest on dostępny w pakietach dla Debiana 13, Ubuntu 24.04, Fedory i openSUSE Tumbleweed. Bez niego musisz uruchomić Westona w tle z własnymi `XDG_RUNTIME_DIR` i `WAYLAND_DISPLAY` oraz poczekać na jego gniazdo przed uruchomieniem WebdriverIO. Alternatywnie użyj Xvfb.

#### Xvfb {#xvfb}

W Ubuntu lub Debianie:

```Dockerfile
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y xvfb
```

Ubuntu 22.04 i Debian 11 dostarczają zbyt starego Westona, więc tam używaj Xvfb. Gdy zainstalowany jest tylko Xvfb, testrunner używa go bez dodatkowej konfiguracji.

W przypadku innych dystrybucji użyj nazw pakietów z sekcji [Obsługa automatycznej instalacji](#automatic-installation-support).

### Używanie istniejącego wyświetlacza {#using-an-existing-display}

Jeśli Twoje CI już zapewnia wyświetlacz, testrunner z niego korzysta i niczego nie uruchamia.

Aby użyć Westona, opakuj testrunner poleceniem `wlheadless-run` z pakietu `xwayland-run`. Zapewnia ono Westonowi prywatny katalog runtime i czeka na jego gniazdo, a flagi odpowiadają Westonowi uruchamianemu przez testrunner:

```sh
wlheadless-run -c weston --renderer=pixman --idle-time=0 -- npx wdio run wdio.conf.ts
```

Aby użyć Xvfb, opakuj testrunner poleceniem `xvfb-run`:

```sh
xvfb-run -a npx wdio run wdio.conf.ts
```

## Obsługa automatycznej instalacji {#automatic-installation-support}

`displayServerAutoInstall` działa z poniższymi menedżerami pakietów. Instalacje są nieinteraktywne, a ich limit czasu wynosi 240 sekund. W przypadku innych menedżerów pakietów zainstaluj serwer wyświetlania samodzielnie.

| Menedżer pakietów | Dystrybucje | Weston | Xvfb |
|-----------------|---------------|--------|------|
| `apt-get` | Ubuntu, Debian | `weston` | `xvfb` |
| `dnf` | Fedora, CentOS Stream, RHEL, Rocky Linux, AlmaLinux | `weston` | `xorg-x11-server-Xvfb` |
| `zypper` | openSUSE, SUSE Linux Enterprise | `weston` | `xvfb-run` |
| `pacman` | Arch Linux, Manjaro | `weston` | `xorg-server-xvfb` |
| `apk` | Alpine Linux | `weston` `weston-backend-headless` `weston-shell-desktop` | `xvfb-run` |
| `xbps-install` | Void Linux | `weston` | `xvfb-run` |

- W Arch Linux instalacja uruchamia `pacman -Syu`, czyli pełną aktualizację systemu, ponieważ Arch nie obsługuje częściowych aktualizacji. Na nieaktualnym obrazie może to przekroczyć limit 240 sekund, więc tam zainstaluj serwer wyświetlania z wyprzedzeniem.
- Enterprise Linux 10 nie ma Xvfb, a Westona dostarcza tylko w EPEL, który wymaga CRB. W CentOS Stream, AlmaLinux i Rocky Linux instalacja włącza oba repozytoria i pozostawia je włączone. W RHEL i Oracle Linux skonfiguruj je samodzielnie, jak w sekcji [Wstępna instalacja serwera wyświetlania](#preinstalling-a-display-server).

## Logi {#logs}

Serwer wyświetlania działa w procesie launchera, więc jego komunikaty trafiają do logu launchera: `wdio.log` w Twoim `outputDir` lub do terminala, jeśli `outputDir` nie jest ustawiony. Log pokazuje, który serwer wyświetlania został uruchomiony i jakie zmienne ustawił. Aby uzyskać więcej szczegółów, podnieś jego poziom logowania:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    outputDir: './logs',
    logLevels: { '@wdio/display-server': 'debug' }
}
```

## Rozwiązywanie problemów {#troubleshooting}

### Chrome kończy się błędem `DevToolsActivePort file doesn't exist` {#chrome-fails-with-devtoolsactiveport-file-doesnt-exist}

Pełny komunikat to `Chrome failed to start: exited abnormally. (DevToolsActivePort file doesn't exist)`. Częstą przyczyną jest Chrome z interfejsem bez wyświetlacza, na którym mógłby otworzyć okno. Sprawdź w [logu launchera](#logs), który serwer wyświetlania został uruchomiony. Jeśli żaden, zobacz [Log launchera pokazuje `No display server could be started`](#the-launcher-log-shows-no-display-server-could-be-started). Jeśli Twoje testy nie wymagają widocznego okna, użyj zamiast tego natywnego trybu headless, jak w sekcji [Kiedy używać wirtualnego wyświetlacza, a kiedy natywnego trybu headless](#when-to-use-a-virtual-display-vs-native-headless).

### Chrome kończy się błędem `user data directory is already in use` {#chrome-fails-with-user-data-directory-is-already-in-use}

Pełny komunikat zaczyna się od `session not created: probably user data directory is already in use`. Często jest on mylący: zwykle oznacza, że przeglądarka uległa awarii i uruchomiła się ponownie z katalogiem profilu poprzedniej instancji. Stabilny wyświetlacz często rozwiązuje problem. Jeśli nie, przekaż unikalny `--user-data-dir` dla każdej sesji. Bez `--user-data-dir` ChromeDriver używa nowego tymczasowego profilu dla każdej sesji. WebdriverIO nigdy nie zmienia ani nie usuwa ustawionego przez Ciebie `--user-data-dir`, więc ustaw go, aby zachować profil.

### Log launchera pokazuje `No display server could be started` {#the-launcher-log-shows-no-display-server-could-be-started}

Pełny komunikat to `No display server could be started; continuing without a virtual display`. Żaden serwer wyświetlania nie jest zainstalowany lub żaden się nie uruchomił. Poprzedzające go komunikaty wyjaśniają dlaczego:

- `wayland not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.` lub `xvfb not found. To enable auto-install, set 'displayServerAutoInstall: true' in your WDIO config.`: nic nie jest zainstalowane, a automatyczna instalacja jest wyłączona.
- `wayland failed to start: ...` lub `xvfb failed to start: ...`: dalej następuje wyjście błędów serwera.
- `Failed to install Weston` lub `Failed to install Xvfb`: instalacja nie powiodła się.
- `wayland still not found after installing` lub `xvfb still not found after installing`: instalacja się powiodła, ale nie dostarczyła tego serwera, na przykład dlatego, że niestandardowe `displayServerAutoInstallCommand` instaluje tylko ten drugi. Ustaw `displayServer` na serwer instalowany przez Twoje polecenie.

Zainstaluj Westona lub Xvfb w obrazie albo ustaw `displayServerAutoInstall: true`.

### Xvfb kończy działanie z błędem `Failed to find a socket to listen on` {#xvfb-exits-with-failed-to-find-a-socket-to-listen-on}

Xvfb tworzy swoje gniazdo w `/tmp/.X11-unix`. Jeśli ten katalog istnieje, musi być zapisywalny dla użytkownika testów, co zapewnia tryb `1777`.

### Chrome lub Electron kończy się w Westonie błędem `Missing X server or $DISPLAY` {#chrome-or-electron-fails-under-weston-with-missing-x-server-or-display}

Przeglądarka próbowała użyć X11 zamiast Waylanda. Jeśli nie uruchomiło jej WebdriverIO, zobacz [Przeglądarki, których WebdriverIO nie uruchamia](#browsers-webdriverio-doesnt-launch). W przeciwnym razie usuń `--ozone-platform=x11` z jej argumentów.

### Testy zależne od fokusu kończą się niepowodzeniem w Chrome lub Edge {#focus-dependent-tests-fail-in-chrome-or-edge}

`document.hasFocus()` zwraca `false`, ponieważ strony na współdzielonym wyświetlaczu mogą nie mieć fokusu. Włącz emulację fokusu, jak w sekcji [Fokus okna](#window-focus).

### Narzędzie lub aplikacja X11 kończy się w Westonie błędem `cannot open display` lub `Can't open display` {#an-x11-tool-or-app-fails-under-weston-with-cannot-open-display-or-cant-open-display}

Weston nie udostępnia `DISPLAY`. Ustaw `displayServer: 'xvfb'`, aby testrunner uruchomił zamiast niego Xvfb. Jeśli Westona uruchomiłeś samodzielnie, opakuj przebieg poleceniem `xvfb-run`, ponieważ testrunner korzysta z istniejącego wyświetlacza zamiast uruchamiać nowy.

## Następne kroki {#next-steps}

- Dokumentacja [konfiguracji](/docs/configuration#displayserverenabled) dla każdej opcji `displayServer*`.
- [Przewodnik migracji do v10](/docs/v10-migration#virtual-displays-on-linux) z zamiennikami opcji `autoXvfb` i `xvfb*` z v9.
- [Docker](/docs/docker) i [GitHub Actions](/docs/githubactions), aby uruchamiać zestaw testów w CI.
- [Aplikacje desktopowe](/docs/platforms/desktop#linux) dla Electron, Tauri i Dioxus w systemie Linux.