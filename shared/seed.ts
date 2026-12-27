import type { HistoryEntry, Project, Stage, StageStatus } from './workflow.ts'

const h = (action: HistoryEntry['action'], at: string, comment = ''): HistoryEntry => ({
  action, at, comment, role: action === 'submit' ? 'agency' : 'client',
})
const stage = (id: string, name: string, scope: string, status: StageStatus, history: HistoryEntry[] = []): Stage => ({
  id, name, scope, status, history, round: history.filter((x) => x.action === 'submit').length,
})

/** Dane fikcyjne. */
export const createSeed = (): Project[] => [
  {
    id: 'katalog-zbiorow', name: 'Katalog zbiorów online', client: 'Muzeum Przykładowe',
    stages: [
      stage('makiety', 'Makiety', 'Układ wyszukiwarki, listy obiektów i karty eksponatu.', 'approved', [
        h('approve', '2026-12-09T10:20:00Z'), h('submit', '2026-12-08T13:05:00Z', 'Makiety trzech widoków.'),
      ]),
      stage('ui', 'Projekt graficzny', 'Karta eksponatu, filtry i wersja mobilna.', 'in_review', [
        h('submit', '2026-12-18T09:40:00Z', 'Powiększyliśmy zdjęcia i dodaliśmy filtr epoki.'),
        h('request_changes', '2026-12-16T14:15:00Z', 'Zdjęcia na karcie są za małe. Brakuje filtra epoki.'),
        h('submit', '2026-12-15T11:00:00Z', 'Pierwsza wersja projektu.'),
      ]),
      stage('wdrozenie', 'Wdrożenie', 'Komponenty Vue, API katalogu i import danych.', 'locked'),
      stage('publikacja', 'Publikacja', 'Testy odbiorcze i uruchomienie.', 'locked'),
    ],
  },
  {
    id: 'sklep-meble', name: 'Sklep z meblami', client: 'Stolarnia Testowa',
    stages: [
      stage('makiety', 'Makiety', 'Lista produktów, koszyk i zamówienie.', 'changes_requested', [
        h('request_changes', '2026-12-21T08:30:00Z', 'Proszę dodać wybór koloru drewna na karcie produktu.'),
        h('submit', '2026-12-19T12:10:00Z', 'Makiety ścieżki zakupowej.'),
      ]),
      stage('ui', 'Projekt graficzny', 'Wygląd sklepu na telefonie i komputerze.', 'locked'),
      stage('wdrozenie', 'Wdrożenie', 'Sklep, płatności i dostawy.', 'locked'),
    ],
  },
  {
    id: 'strona-kliniki', name: 'Strona kliniki', client: 'Klinika Demo',
    stages: [
      stage('makiety', 'Makiety', 'Strona główna, zespół i kontakt.', 'in_progress'),
      stage('ui', 'Projekt graficzny', 'Kolory, typografia i kluczowe widoki.', 'locked'),
      stage('wdrozenie', 'Wdrożenie', 'Strona z formularzem kontaktowym.', 'locked'),
    ],
  },
]
