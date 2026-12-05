# Changelog — Nave 3D

## 2026-12-05 — Strumenti tattici temporanei e cronologia

- Righello live a trascinamento, misura a uso singolo con pulizia automatica.
- Area sferica 3D con raggio live e indicazione delle pedine incluse per base.
- Undo/redo di sessione per modifiche delle pedine, persistenti al ripristino.
- Test di regressione per interazione, scala e cronologia.

Le date sono espresse nel fuso Europe/Rome. I riferimenti sono commit effettivi del repository; non è stata inventata una numerazione di release o creato un tag.

## 5 dicembre 2026 — Battlemap tattica e dislivelli

### Misure 3D e movimento verticale
- `fd8f1c0`: indicatore con distanza euclidea totale, componente orizzontale e dislivello con segno. Anche i pulsanti di quota, l'inserimento numerico e l'atterraggio aggiornano il movimento. Il righello e lo spostamento condividono il calcolo metrico.
- `727692c`: snap radiale a passi di 1,5 m sul ponte e in volo, non una griglia cartesiana. Il punto sul ponte viene riproiettato e accettato entro 3 mm dalla distanza richiesta. Corretto il timeout di navigazione dei test.
- `678bbb0`: controllo di quota contestuale con pulsanti touch da 44 px, salita/discesa da 1,5 m, valore manuale 0–300 m, atterraggio, guida verticale tratteggiata, movimento orizzontale in aria e salvataggio della quota.
- `373fa1a`, `dabc88e`, `512f33a`: test e documentazione del volo, delle interazioni touchscreen, della persistenza e dell'atterraggio.

### Correzioni dopo il collaudo
- F01, pannello che rimane aperto: pulsante ×, stato centralizzato, chiusura automatica dopo il posizionamento; `6f996b1`.
- F02, pedine sovradimensionate: corpo ridotto del 25%, base ed etichetta compatte, volume di selezione separato; `6f996b1`.
- F03, sospetta scala errata: audit del GLB (`117b340`), verifica a runtime (`68eb28e`), selezione preferenziale del ponte ed esclusione delle vele/sartiame identificabili. Nessun fattore arbitrario applicato: il GLB è già metrico.
- F04, movimento e righello: selezione dalla base, offset di presa conservato durante il drag, distanza 3D uniforme e due decimali; `6f996b1`, `3a594ba`, `db1539f`, `70c979d`, `4e97afb`, `d9e767d`.
- Eliminazione rapida: pulsante contestuale anche a pannello chiuso, scorciatoia Canc, persistenza della cancellazione; `48b2db6`, `702c208`, `280339a`.
- Pedine ripristinate ma non trascinabili: trascinamento indipendente dal pannello, selezione del corpo/etichetta e indicatore durante il drag; `503781e`, `6960be4`, `097e568`, `abe22c3`.
- Prima implementazione delle pedine: stickman 3D, colore e nome facoltativo, modifica, spostamento, eliminazione, localStorage; `3b1ec21`, `37154e2`, `9f33e54`, `0aec769`, `3006b07`.

## 4 dicembre 2026 — Righello e ripristino CI

- `d95b1c8`: strumento a due punti con segmento e misura in metri e quadretti, gestione del tap e separazione dalle gesture della camera; correzione dell'asserzione sul nome del modello.
- `208ce08`, `a894ff1`, `5c3c3a2`: test statici/browser e istruzioni del righello.
- `33ffef5`: runner Ubuntu 24.04 per compatibilità con Playwright 1.55.1, dopo l'errore di installazione delle dipendenze su Ubuntu 26.04.

## 18 ottobre 2026 — Visualizzatore della nave

- Prototipi precedenti: nave stilizzata, visualizzazione orbitale, successiva sostituzione del modello e miglioramento della camera e dei dettagli.
- `abf3f18`, `da2dfe3`, `604f6e4`: conservazione della scala, camera stabile, miglioramenti della selezione e test.
- `c268d67`, `7d5aa29`, `da1ddd9`: importazione del modello storico Ship Pinnace di Poly Haven, GLB CC0, geometria e materiali PBR originali.
- `0fb5f9c`, `082dcc4`, `f8c5a83`: adeguamento documentazione e test al nuovo asset; la CI dell'epoca rimaneva fallita fino alla correzione del 4 dicembre.

## Confini del progetto

Non sono stati aggiunti duplicazione delle pedine, categorie alleato/nemico, schede personaggio, iniziativa, account, sincronizzazione, inventario o gestione delle regole. La scelta è intenzionale: nome e colore bastano per distinguere i personaggi, mentre le regole del combattimento restano al master.

Per i risultati verificati, consultare [Collaudo e rilascio](docs/VERIFICATION.md).
