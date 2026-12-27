# Panel akceptacji projektów

Demo dla agencji: klient akceptuje kolejne etapy projektu albo prosi o poprawki, a każda decyzja zostaje w historii.

Projekt przygotowany z pomocą narzędzi AI. Dane i firmy są fikcyjne. To nie jest realizacja komercyjna.

## Technologie

Vue 3, TypeScript, Node.js, Fastify, REST, OpenAPI, Vitest.

## Uruchomienie

Zalecany Node.js 22.12 lub nowszy. Projekt sprawdzono na wersji 20.20; część zależności ostrzega tam o starszym Node.

```bash
npm ci
npm test
npm run build
npm start
```

Aplikacja: http://127.0.0.1:3000
Dokumentacja API: http://127.0.0.1:3000/docs

`npm run build:demo` tworzy wersję statyczną w `dist-demo`. Używa tych samych reguł, ale nie łączy się z API.

## Jak to działa

- `shared/workflow.ts`: reguły akceptacji, wspólne dla API i wersji demo
- `server/app.ts`: API, walidacja i OpenAPI
- `web/src`: interfejs Vue
- `test`: testy reguł i API

Najważniejsze reguły: tylko klient akceptuje etap, poprawki wymagają komentarza, a akceptacja odblokowuje następny etap.

## Świadome ograniczenia

- Brak logowania. Rolę wybiera się w interfejsie, więc API nie chroni prawdziwych danych.
- Dane są w pamięci serwera i znikają po restarcie. Wdrożenie wymaga bazy danych.
- Kod nie przeszedł przeglądu doświadczonego programisty ani audytu bezpieczeństwa.
