# Campagna Meta SEPROC – Strategia

*Prima versione: 6 dicembre 2026*

## In sintesi

- **Obiettivo principale:** telefonate al 333 759 9212. In secondo piano: messaggi WhatsApp e visite al sito.
- **Servizi:** caldaie e riscaldamento (adesso è la stagione), climatizzazione come pompa di calore per scaldare. Da marzo il peso passa al condizionamento.
- **Zona:** tutta Roma.
- **Budget:** circa 750 € al mese (25 € al giorno), modulabile tra 500 e 1000 €. Il primo ciclo dura 6–8 settimane, oltre 1000 € in totale.

## Struttura: tre campagne

| # | Campagna | Obiettivo in Gestione inserzioni | Dove porta | Budget/giorno | Quota |
|---|---|---|---|---|---|
| 1 | **Chiamate – Caldaie** | Interazione → luogo della conversione **Chiamate** | Pulsante "Chiama ora" | 13 € | ~50% |
| 2 | **WhatsApp – Caldaie e clima** | Interazione → **App di messaggistica: WhatsApp** | Chat già aperta con SEPROC | 7 € | ~30% |
| 3 | **Sito e ritorno (retargeting)** | Vendite o Lead, ottimizzata sull'evento **Contact** del pixel | seproctermica.it | 5 € | ~20% |

Perché così:
- **Chiamate** è quello che vuoi di più, quindi prende metà del budget. Gli annunci di chiamata compaiono solo su telefono, che è proprio dove le persone chiamano.
- **WhatsApp** serve per chi non vuole telefonare o scrive la sera. Spesso costa meno per contatto e manda foto del guasto, così Leonardo arriva già preparato.
- **Sito e ritorno** mostra gli annunci a chi ha già visto un reel o è già passato dal sito senza chiamare. È un pubblico piccolo ma è quello che converte meglio. All'inizio, finché il pubblico è piccolo, può partire con 3 €/giorno.

### Gruppi di inserzioni (dentro ogni campagna)

- **Campagna 1 – Chiamate:** un solo gruppo, *Roma – caldaie*. Dentro 3–4 inserzioni diverse e lascio che Meta scelga.
- **Campagna 2 – WhatsApp:** due gruppi, *Caldaie* e *Pompa di calore / clima*, così vediamo separatamente quanto costa un contatto per ciascuno.
- **Campagna 3 – Ritorno:** pubblico personalizzato con chi ha visto almeno il 50% di un reel, chi ha interagito con pagina e Instagram negli ultimi 60 giorni e chi ha visitato il sito negli ultimi 30.

## Pubblico

- **Luogo:** Roma + 10 km, solo "persone che vivono in questo luogo" (non chi è di passaggio).
- **Età:** 28–70 anni. Sotto quell'età di solito si è in affitto e non si decide sulla caldaia.
- **Interessi:** nessuno all'inizio (pubblico Advantage+). Con questo budget e un servizio così locale, Meta trova da solo chi risponde meglio. Restringere troppo fa solo salire i costi.
- **Lingua:** italiano.

## Orari

- Le chiamate funzionano **solo se qualcuno risponde**: una chiamata persa è un contatto pagato e buttato.
- Per la campagna 1 conviene impostare la **programmazione delle inserzioni** (solo con budget totale, non giornaliero) negli orari in cui Leonardo può rispondere, per esempio lun–sab 8–19.
- WhatsApp e sito possono restare accesi sempre: i messaggi si leggono anche dopo.

## Creatività

| Formato | Cosa c'è già | Cosa preparo |
|---|---|---|
| Reel 9:16 | Serie *La stanza dei guasti*: **04 Il salotto (inverno)**, **08 La caldaia – boss finale**, short **01a La caldaia** | Una versione corta di 15–20 s per Chiamate: i primi 3 secondi decidono tutto |
| Carosello 1:1 | 6 guasti di casa (copertina + 6 schede) | Versione solo riscaldamento: caldaia, pressione, termosifoni, pompa di calore |
| Immagine 4:5 / 1:1 | — | 3 grafiche dirette per Chiamate: *"Caldaia in blocco?"*, *"Termosifoni freddi?"*, *"Manutenzione caldaia prima del freddo"* |
| Storie 9:16 | — | Le stesse grafiche adattate, con il numero grande |

**Regole per tutte le creatività:** il numero e la parola *Roma* sempre visibili, il problema nei primi 2 secondi, facce vere di Leonardo e Alessandro appena ci sono foto. Una foto vera di un intervento batte qualsiasi grafica.

I testi delle inserzioni sono in [testi-inserzioni.md](testi-inserzioni.md).

## Misurazione

Il pixel sul sito è **già pronto**, manca solo l'ID. Gli eventi sono già configurati:

| Evento | Quando scatta |
|---|---|
| `PageView` | Ogni visita al sito |
| `Contact` (+ `ClicChiama`) | Clic su un qualsiasi numero di telefono |
| `ViewContent` (+ `ApreModuloWhatsApp`) | Clic sui pulsanti WhatsApp |
| `Lead` (+ `ClicWhatsApp`) | Invio del modulo, che apre WhatsApp con il messaggio pronto |

Il pixel parte solo dopo il consenso ai cookie, come richiesto dalla legge. Quindi Meta vedrà meno conversioni di quelle reali: è normale.

### Numeri da guardare

| Indicatore | Dove si vede | Valore di riferimento indicativo |
|---|---|---|
| Costo per chiamata | Campagna 1 → colonna "Chiamate effettuate" | 8–20 € a Roma per questo settore |
| Costo per conversazione WhatsApp | Campagna 2 → "Conversazioni avviate" | 4–12 € |
| CTR (clic sul link) | Tutte | Sopra l'1% va bene, sotto lo 0,6% l'annuncio va cambiato |
| **Lavori chiusi** | Quaderno di Leonardo | Il numero che conta davvero |

Il dato più importante non lo vede Meta: **quanti contatti diventano lavori**. Basta che Leonardo segni ogni chiamata o messaggio con la domanda *"Come ci ha trovato?"* e se è diventato un lavoro. Preparo un foglio semplice per farlo.

## Calendario

| Periodo | Cosa succede |
|---|---|
| Settimana 1 | Partono le 3 campagne. Non si tocca niente per 5–7 giorni: Meta sta imparando. |
| Settimana 2 | Si spengono le inserzioni peggiori (costo per contatto doppio della media) e si sposta budget sulle migliori. |
| Settimane 3–4 | Nuove creatività al posto di quelle spente; le persone si stancano di vedere lo stesso annuncio. |
| Fine gennaio | Bilancio: costo per contatto e lavori chiusi. Si decide se salire verso 1000 €/mese. |
| Marzo | Il climatizzatore diventa protagonista: sanificazione e controllo prima dell'estate, installazioni. |

## Da preparare prima di partire

- [ ] **ID del Pixel** (Gestione eventi → Origini dati) → lo inserisco io nel sito.
- [ ] **Business Manager** con dentro la pagina Facebook e l'account Instagram di SEPROC, collegati tra loro.
- [ ] **WhatsApp Business** sul 333 759 9212, collegato alla pagina Facebook (serve per la campagna 2).
- [ ] **Account pubblicitario** con metodo di pagamento e fatturazione intestati a SEPROC.
- [ ] **Orari** in cui Leonardo può rispondere al telefono.
- [ ] **Un'offerta o un prezzo** da mettere negli annunci, se c'è (per esempio la manutenzione caldaia a prezzo fisso). Fa una grande differenza sul costo per contatto.
- [ ] **Foto vere**: Leonardo al lavoro, una caldaia montata, il furgone.
