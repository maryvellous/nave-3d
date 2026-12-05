# Collaudo e rilascio

## Baseline verificata — 5 dicembre 2026

Documentazione riferita al codice `fd8f1c02cccb3faba983b92007304f229e8096bb`.

| Evidenza | Esito rilevato al momento della stesura |
| --- | --- |
| [CI scala, pannello e pedine](https://github.com/maryvellous/nave-3d/actions/runs/47467827929) | Successo |
| [CI volo e tablet](https://github.com/maryvellous/nave-3d/actions/runs/47468205309) | Successo |
| [CI successiva, solo documentazione](https://github.com/maryvellous/nave-3d/actions/runs/47468237332) | Fallita per timeout di reload (30 s); timeout esteso nella revisione successiva |
| [CI snap a 1,5 m](https://github.com/maryvellous/nave-3d/actions/runs/47469047386) | Successo: 9 test statici, test browser completato |
| [CI dislivello](https://github.com/maryvellous/nave-3d/actions/runs/47469608814) | Test statici e numerici superati; esito del test browser da confermare |
| [Deploy dislivello](https://github.com/maryvellous/nave-3d/actions/runs/47469607183) | Successo |

I risultati si riferiscono ai singoli commit, non costituiscono garanzia per modifiche successive. Il deploy Pages è indipendente dal workflow Verify: un sito pubblicato non equivale automaticamente a una CI verde.

## Esecuzione locale

Dalla radice del repository (Node.js 22, Python 3 e Chromium con WebGL):

```sh
node --test tests/source.test.mjs
npm install --no-save playwright@1.55.1
npx playwright install chromium
node tests/smoke.mjs
```

Su Ubuntu la CI usa `npx playwright install --with-deps chromium` e runner 24.04. Lo smoke test avvia autonomamente un server Python sulla porta 8877, carica il modello in Chromium headless e lo chiude al termine. I tempi di navigazione sono estesi per limitare timeout transitori. Lo script usa proiezioni di pedine strumentate solo nella risposta HTTP di test, non nel viewer pubblicato.

## Copertura automatica

- Identità del modello, sintassi del modulo JS, presenza degli strumenti e guardie di interazione.
- Audit binario dell'asset GLB, dimensioni e precondizioni delle trasformazioni.
- Verifica a runtime della scala; caricamento reale nel browser.
- Righello, conversione metri/quadretti, selezione dei punti.
- Creazione, nome/colore, chiusura pannello, drag, salvataggio, ripristino e cancellazione.
- Verifica numerica della posizione risultante e dello snap a 1,5 m, non soltanto del testo.
- Test tablet con tap e drag touchscreen: salita, quota manuale, discesa, ricaricamento, movimento orizzontale e atterraggio.
- Casi numerici 3D: 6 m + 4,5 m di dislivello = 7,5 m; salita/discesa, zero, componenti lungo tutti gli assi.
- Indicatori di movimento e dislivello confrontati con le coordinate; aggiornamento da comandi di quota.
- Screenshot desktop/mobile/tablet e verifica assenza di errori JavaScript.

## Checklist manuale prima di una sessione

Da eseguire sul dispositivo che verrà effettivamente usato al tavolo. Non è una dichiarazione di collaudo già completato.

- [ ] Aprire il sito, verificare caricamento nave senza avviso di scala.
- [ ] Ruotare, zoomare e spostare la camera a una e due dita.
- [ ] Creare più pedine con colori e nomi distinti; controllare leggibilità e selezione.
- [ ] Verificare che il pannello si chiuda con × e dopo una creazione.
- [ ] Muovere una pedina con pannello chiuso, in diagonale e sul bordo del ponte.
- [ ] Verificare i passi di 1,5 m e i dislivelli tra superfici differenti.
- [ ] Misurare fra due pedine, poi fra una a terra e una in aria.
- [ ] Salire di 1,5 m, impostare quota manuale, trascinare in volo, scendere e atterrare.
- [ ] Verificare che l'indicatore verticale abbia segno corretto e che un atterraggio senza superficie venga rifiutato.
- [ ] Ricaricare: posizioni, nomi, colori e quota devono rimanere; le pedine devono essere ancora spostabili.
- [ ] Eliminare una pedina, ricaricare e verificare che non ricompaia.
- [ ] Provare con circa 18 membri dell'equipaggio più i personaggi del party, verificando fluidità, sovrapposizioni delle etichette e picking.
- [ ] Lasciare la configurazione pronta sullo stesso browser/tablet della sessione.

## Rilascio e regressioni

Il sito è pubblicato da `main` su GitHub Pages: https://maryvellous.github.io/nave-3d/. Verificare il commit del workflow CI e del deploy, leggere i log in caso di fallimento e controllare il sito effettivo. Gli screenshot CI sono artefatti diagnostici; non sostituiscono il collaudo visivo sul dispositivo.

Per una modifica delle coordinate, scala o asset, rivalutare anche i salvataggi locali prima di pubblicare. Non sostituire l'asset o applicare un moltiplicatore di scala per correggere un singolo errore di picking. Mantenere separati i test matematici, i test di interazione e la verifica manuale.
