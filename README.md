# Nave 3D — battlemap navale per D&D

Visualizzatore web con **un modello 3D realistico e strutturalmente più grande**, al posto del precedente piccolo galeone. L'interfaccia resta volutamente minimale, con camera orbitale/zoom, doppio tap/clic per studiare un dettaglio, panoramica, reset, righello 3D e pedine.

**[Apri la battlemap](https://maryvellous.github.io/nave-3d/)**

Strumento preparato per lo scontro navale conclusivo di *La vendetta di Audrakin*: il master può predisporre l'equipaggio, posizionare e muovere i personaggi e misurare distanze senza gestire un VTT completo. L'interfaccia è pensata anche per tablet.

### Documentazione

- [Changelog](CHANGELOG.md): cronologia delle funzionalità e delle correzioni.
- [Architettura e scelte tecniche](docs/ARCHITECTURE.md): scala, coordinate, input, movimento, quota, persistenza.
- [Collaudo e rilascio](docs/VERIFICATION.md): evidenze CI, regressioni, checklist manuale e limiti.

## Il modello

**Ship Pinnace (Poly Haven)**, un'imbarcazione storica di circa **39,789 m di lunghezza e 9,527 m di larghezza (32,575 m di altezza, ingombro complessivo del GLB verificato)**, con tre alberi, coperta lunga e dettagli modellati a scala realistica. La differenza è strutturale: non si aumenta semplicemente lo zoom e non si deforma l'asset precedente. La geometria, i ponti, il sartiame e i materiali appartengono tutti al nuovo modello.

Fonte: https://polyhaven.com/a/ship_pinnace

Autori: **James Ray Cock, Nicolò Zubbini, Rico Cilliers, Yann Kervran**.

Licenza: **CC0 1.0** — https://creativecommons.org/publicdomain/zero/1.0/

Versione web GLB con texture PBR (circa 20 MB), ottenuta da https://www.innerscene.com/tools/library/3d-parts/sailing-pinnace-ship-1aa984c2 , che dichiara di ridistribuire il modello Poly Haven in pubblico dominio.

**Nota storica:** è una *pinnace* coloniale, non la riproduzione di un galeone seicentesco specifico. È stata scelta per la sua coperta più generosa e il maggior dettaglio, mantenendo l'estetica delle navi d'epoca. Non si promettono interni navigabili quando non presenti nel file 3D.

## Modello ospitato localmente

Il modello è caricato prioritariamente da `models/pinnace.glb`, sullo stesso dominio GitHub Pages; l'originale sul sito Innerscene è un fallback nel caso il file locale non sia ancora presente e il server permetta l'accesso CORS.

L'importazione automatizzata è implementata in `.github/workflows/import-pinnace.yml` e si può avviare da **Actions → Import high-detail ship model → Run workflow**. Il workflow verifica che il file sia davvero un GLB, prima di committarlo su `main`. Per completare il deploy occorre che il workflow abbia **permessi di scrittura sui contents** e che il download termini correttamente.

Il modello precedente non viene più utilizzato. Se l'importazione fallisce, il viewer presenta un messaggio d'errore, senza fingere di mostrare il nuovo modello.

## Comandi

- Trascina per ruotare la telecamera.
- Rotellina o pinch per ingrandire/ridurre.
- Tasto destro o due dita per spostare la vista.
- Doppio clic/doppio tap su un dettaglio per avvicinarti.
- Piccolo pulsante ↶ oppure **R** per tornare alla vista iniziale.

## Misurare distanze per D&D

Premi il pulsante righello (o **M**) e seleziona due punti sul ponte oppure due pedine (si misura dalla loro base). Il segmento mostra la distanza 3D in linea retta, in metri e quadretti da 1,5 m, con due decimali. Il righello e lo spostamento usano la stessa distanza euclidea in coordinate mondiali. Il GLB è verificato sia in CI sia al caricamento; se le dimensioni effettive non rispettano la scala nota entro 5 cm per asse, gli strumenti tattici sono disattivati. Non è un percorso lungo il ponte. Il terzo clic inizia una nuova misura; premi nuovamente il righello o **Esc** per uscire. Rotazione, zoom e pan rimangono disponibili anche durante la misurazione.

## Pedine 3D

Apri il pulsante con l'omino (o **P**). Imposta nome (facoltativo) e colore, premi **+ Aggiungi** e tocca un punto della nave. Seleziona un omino per rinominarlo, cambiarne il colore, trascinarlo o eliminarlo. La telecamera si muove normalmente trascinando uno spazio libero. Le pedine restano nella scena e si possono trascinare direttamente anche con il pannello chiuso e dopo il ricaricamento. Il pulsante ×, il pulsante dell'omino o **Esc** chiudono il pannello; anche il posizionamento di una nuova pedina lo richiude. Durante il trascinamento un segmento e un indicatore mostrano la distanza 3D in linea retta dal punto di partenza, in metri e quadretti da 1,5 m. L'indicatore mostra separatamente distanza totale 3D, componente orizzontale e dislivello con segno; anche i comandi di quota e l'atterraggio mostrano la distanza effettiva dell'ultimo movimento. Durante il drag l'indicatore resta visibile fino al rilascio; per salita, discesa e atterraggio resta visibile per circa 3,2 secondi. Non è un contatore cumulativo del turno. Il movimento si aggancia a multipli di 1,5 m in qualsiasi direzione, sia sul ponte sia in aria; sul ponte il punto viene riproiettato sulla superficie e accettato solo entro 3 mm dalla distanza richiesta. Vicino ai bordi si prova un passo più corto o si resta al punto iniziale. Il righello, il posizionamento iniziale e l'inserimento manuale della quota restano liberi. Il righello, quando attivo, ha priorità sul trascinamento delle pedine. Per eliminare una pedina toccala e premi Elimina (anche a pannello chiuso), oppure premi Canc sulla tastiera fuori dai campi di testo. L'eliminazione viene salvata subito e la pedina non ricompare al ricaricamento. Righello e modifica delle pedine sono modalità separate.

Le pedine sono alte circa 1,26 m in scala (rappresentazione stilizzata, ridotta del 25%) e la base misura 0,675 m di diametro. Le posizioni sono coordinate 3D delle superfici rivolte verso l'alto, con esclusione di vele e sartiame identificabili dai nomi delle mesh/materiali. È un filtro geometrico, non una mappa delle aree calpestabili: possono restare selezionabili superfici orizzontali non percorribili. Durante il trascinamento viene mantenuto l'offset del punto di presa rispetto alla base, evitando salti all'avvio. Le coordinate salvate precedentemente non sono alterate. Le pedine vengono salvate in localStorage sul browser/dispositivo corrente, senza sincronizzazione o account.

### Pedine in volo (tablet e desktop)

Tocca una pedina: compare il controllo contestuale **Quota**, con pulsanti touch da 44 px. Usa ↑/↓ per variare di 1,5 m, inserisci un valore in metri (0–300, al centesimo) e premi OK per impostarlo, oppure premi **A terra** per atterrare sulla prima superficie idonea sottostante. Se non c'è una superficie della nave sotto la pedina, l'atterraggio non avviene.

La quota è relativa al piano orizzontale di partenza, non alla superficie variabile sotto la pedina. La linea tratteggiata indica quel piano; la pedina in volo si trascina su un piano orizzontale alla sua altezza, anche oltre il bordo della nave. Il righello misura dalla base sospesa e include la componente verticale. Quota e coordinate sono salvate localmente; i salvataggi precedenti senza quota vengono interpretati come pedine a terra. Non sono simulate collisioni, gravità o limiti del movimento D&D.

## Avvio e pubblicazione

```bash
python3 -m http.server 8000
```

Apri `http://localhost:8000/`. Il sito è statico e GitHub Pages può pubblicarlo direttamente da `main` / `root`.

URL: https://maryvellous.github.io/nave-3d/

## Verifiche

- `node --test tests/source.test.mjs`: codice, strutture essenziali, sintassi JavaScript.
- `.github/workflows/verify.yml`: smoke test con Chromium, cattura screenshot desktop, mobile e tablet in volo e fallisce se il modello non viene caricato.
- I test automatici non garantiscono da soli la qualità visiva: controllare anche nel browser reale, soprattutto su telefono.
