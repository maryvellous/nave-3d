# Architettura e scelte tecniche

## Obiettivo e struttura

Battlemap navale statica, minimale e utilizzabile dal master su PC o tablet, senza backend. La nave può restare una scenografia oppure ospitare pedine persistenti per incontri complessi.

| Percorso | Responsabilità |
| --- | --- |
| `index.html` | HTML, CSS, ES module, scena, controlli, raycasting, interfaccia e persistenza |
| `models/pinnace.glb` | Modello locale della nave, materiali e texture |
| `tests/source.test.mjs` | Test sorgente, sintassi, audit GLB e casi numerici |
| `tests/smoke.mjs` | Test Chromium, interazioni mouse e touchscreen, screenshot |
| `.github/workflows/verify.yml` | CI di verifica |
| `.github/workflows/import-pinnace.yml` | Importazione e verifica asset |
| `README.md` | Guida d'uso e avvio |
| `CHANGELOG.md` | Storico interventi |

Three.js 0.180.0, OrbitControls e GLTFLoader sono importati da jsDelivr tramite import map. Il GLB viene caricato localmente con fallback Innerscene. Non è un'app offline garantita: le dipendenze CDN richiedono connettività se non in cache.

## Sistema di coordinate e scala

Three.js: X e Z orizzontali, Y verticale. Una unità di mondo corrisponde a un metro per questo specifico asset. Il GLB contiene 7 nodi radice senza trasformazioni locali nella versione auditata; la CI legge min/max degli accessor POSITION e controlla che queste precondizioni restino vere.

| Asse | Dimensione auditata in m |
| --- | ---: |
| X — larghezza complessiva | 9,526570797 |
| Y — altezza complessiva | 32,575070381 |
| Z — lunghezza complessiva | 39,788970947 |

Sono ingombri complessivi, non misure della sola superficie calpestabile. Al caricamento vengono verificati i bounding box precisi in coordinate mondiali, dopo la rimozione di eventuali elementi di presentazione identificati dal nome e il centraggio. La verifica runtime ammette 5 cm per asse; se fallisce gli strumenti tattici sono disattivati e viene mostrato un avviso. Il test statico ammette 2 cm per asse. Non si scala la nave per adattarla allo schermo: la camera viene posizionata rispetto ai limiti del modello, e il resize conserva una vista già modificata dall'utente.

## Misure e selezione delle superfici

`movementComponents(a,b)` calcola:

- orizzontale = hypot(ΔX, ΔZ)
- dislivello = ΔY (con segno)
- totale = hypot(orizzontale, dislivello)

`distanceMetres` usa il totale. Righello e movimento condividono questa funzione. Esempio: 6 m orizzontali e 4,5 m verticali danno 7,5 m, non 6 m né 10,5 m. Le cifre mostrate sono arrotondate a due decimali; non si arrotondano preventivamente le coordinate.

`deckHit` esegue un raycast dal puntatore e sceglie la prima intersezione idonea secondo `isDeckSurface`: normale trasformata in world space con componente Y almeno 0,65, esclusione dei nomi riconoscibili di vele e sartiame. Questo filtro non è una navmesh: può includere superfici non calpestabili e può escludere superfici ripide.

`tokenHit` individua il volume di picking o lo sprite dell'etichetta e considera l'occlusione del ponte. Il righello misura dalla base della pedina, anche se il clic è sull'etichetta. Il terzo punto ricomincia la misura; non calcola un percorso sulla superficie.

## Pedine e interazioni

Ogni pedina è un gruppo 3D con testa, arti, base, materiale colorato, volume di picking, etichetta sprite facoltativa e guida di quota. Le geometrie del corpo sono condivise; le texture delle etichette vengono rigenerate e smaltite quando cambiano. L'altezza del corpo è circa 1,26 m; il diametro della base è 0,675 m. La riduzione del corpo è del 25%, mantenendo un volume di selezione più ampio della base.

Stati: `tokenMode` indica il pannello, `placingToken` l'attesa del posizionamento, `selectedToken` la selezione, `dragToken` il gesto attivo, `measuring` il righello. Il pannello non è necessario per muovere una pedina ripristinata. Creazione e chiusura sono esplicite; dopo il posizionamento il pannello si chiude automaticamente.

Durante un drag della pedina si disabilita OrbitControls e si cattura il puntatore. Il punto di presa conserva l'offset in pixel rispetto alla proiezione della base; il movimento parte dopo una soglia di 5 px. Il rilascio, l'annullamento del puntatore o la perdita del focus ripristinano i controlli. Le gesture della camera restano disponibili nelle aree libere; il righello attivo ha priorità.

L'eliminazione può avvenire dal pannello, dal pulsante contestuale o tramite Canc fuori dai campi di testo. Nome e colore sono modificabili; non esiste distinzione alleati/nemici né duplicazione.

## Snap radiale a 1,5 metri

Il riferimento è l'origine del singolo drag, non una griglia assoluta.

- In aria, `snapFlight` arrotonda la lunghezza orizzontale al multiplo di 1,5 più vicino, preservando la direzione e la Y.
- Sul ponte, `snapDeck` parte dalla distanza 3D desiderata; trova un punto riproiettato verticalmente vicino alla superficie bersaglio con `surfaceAt`, poi corregge il raggio orizzontale in funzione del dislivello effettivo.
- Sono consentite fino a 8 iterazioni per candidato e al massimo tre lunghezze candidate (quella arrotondata e fino a due passi più corti). La tolleranza sulla distanza reale è 0,003 m.
- Se non trova una posizione idonea resta all'origine; il filtro non garantisce continuità del percorso o assenza di ostacoli.

Lo snap non modifica il posizionamento iniziale, il righello o il valore manuale della quota. Il conteggio dei quadretti è intero quando la distanza è praticamente un multiplo di 1,5 m; altrimenti mostra i decimali.

## Volo e atterraggio

La quota è relativa al piano orizzontale di riferimento (Y corrente meno quota), non alla superficie variabile sotto la pedina. I pulsanti ± modificano la quota di 1,5 m, entro 0–300 m; il campo numerico consente centesimi. La base della figura resta in coordinate mondiali e l'etichetta visualizza la quota positiva; una linea tratteggiata mostra il piano di riferimento.

Il drag a quota positiva interseca un piano orizzontale alla Y di partenza, quindi conserva l'altezza assoluta e permette di uscire dai limiti dello scafo. Un controllo evita intersezioni instabili quando la camera è quasi parallela al piano e scarta destinazioni oltre 300 m dall'origine del drag. A terra, o raggiungendo quota zero, viene cercata la prima superficie idonea sotto la pedina; se non esiste, la pedina resta in volo con messaggio esplicito.

La misura del movimento verticale usa la differenza tra le posizioni reali prima e dopo l'operazione, compreso l'atterraggio su un piano diverso. Durante il drag compare il segmento e l'indicatore; durante i comandi di quota compare per 3,2 secondi. Non si sommano automaticamente più azioni o il percorso effettivamente seguito durante un turno.

## Persistenza e compatibilità

Chiave: `nave-3d:ship-pinnace:tokens:v1`.

```json
[
  {
    "name": "Esempio",
    "color": "#60a5fa",
    "position": [1.5, 0.25, -4.5],
    "altitude": 0
  }
]
```

Le coordinate rappresentano la base nello spazio 3D centrato, non pixel. Il salvataggio è un array JSON locale; avviene a creazione, modifica, fine drag, variazione quota e cancellazione. I salvataggi precedenti privi di altitude vengono letti a quota zero; nessuna migrazione distruttiva. Vengono validate coordinate finite, colore esadecimale e quota nel range; il nome viene limitato a 24 caratteri. Errori di accesso/lettura del localStorage sono registrati in console, senza sincronizzazione o recupero remoto.

## Limiti intenzionali e tecnici

- Nessuna simulazione di collisioni, gravità, percorso, costo di movimento, iniziativa, attacchi, regole D&D o ostacoli.
- La distanza è euclidea, non una regola di diagonali 5e o un percorso lungo scale e ponti.
- Non si garantiscono interni navigabili né un filtro perfetto delle aree calpestabili.
- Lo snap vincola il singolo drag; non tutti i comandi di quota o l'atterraggio devono essere multipli di 1,5 m.
- I dati sono locali allo specifico browser/origine. Nessuna sincronizzazione tra tablet e PC, account o backup integrato.
- Qualità visiva, leggibilità con molte pedine, picking e fluidità su hardware reale richiedono collaudo manuale.
