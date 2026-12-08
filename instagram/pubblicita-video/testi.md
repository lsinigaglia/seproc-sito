# Video pubblicità – Leonardo al lavoro

| File | Durata | Contenuto |
|---|---|---|
| pubblicita-1.mp4 | 26 s | Scaldabagno a gas Hermann da esterno appena installato a Marconi, spiegato; poi giro della stanza |
| pubblicita-2.mp4 | 38 s | Sostituzione del vaso d'espansione della caldaia |
| pubblicita-3.mp4 | 39 s | Cambio caldaia: lavaggio dell'impianto termico prima di montare la nuova a condensazione, poi il protettivo |

- Formato **1080×1920 (9:16)**, H.264, audio originale. Vanno su Reel e Storie di Instagram e Facebook.
- La scritta (logo, servizi, numero), senza cornice, sta tra y 250 e 470: sotto l'interfaccia dei Reel e dentro il ritaglio 4:5 che Meta fa nel feed.
- **Sottotitoli (8/12/2026):** i video 2 e 3 esistono in due versioni, senza e con sottotitoli (`pubblicita-N-sottotitoli.mp4`); il video 1 (scaldabagno) si usa **solo senza sottotitoli**, per scelta. Stile chiaro: riquadro scuro, parole chiave in giallo, frasi corte e **parola per parola** come le dice Leonardo. Testi e tempi in `_sottotitoli/sottotitoli.json` (`*parola*` = giallo, `|` = a capo), immagini da `_strumenti/sottotitoli.html`, anteprime in `_sottotitoli/anteprima-video-N.jpg`.
- Gli MP4 non sono su GitHub (troppo grandi): restano in questa cartella. Gli originali sono in `originali/`.
- Per rifarli: `swift _strumenti/sovrapponi.swift originali/video-1.mp4 fascia-1080x1920.png pubblicita-1.mp4` (così, **senza sottotitoli**: aggiungere `_sottotitoli/sottotitoli.json video-1 _sottotitoli/png` solo se si rivogliono). La fascia si rigenera da `_strumenti/index.html` (`python3 _strumenti/server.py 4382`).

## Testi per le inserzioni (pulsante "Chiama ora")

**Video 1 – scaldabagno**
> Scaldabagno a gas Hermann da esterno, installato a Marconi con i suoi rubinetti. Prima di consegnare facciamo il collaudo e proviamo che tutto funzioni. A Roma ti diciamo il costo prima di iniziare.
> 📞 333 759 9212 (anche WhatsApp)

Titolo: *Scaldabagno nuovo a Roma? Chiamaci*

**Video 2 – vaso d'espansione**
> La pressione della caldaia sale troppo quando accendi il riscaldamento? Spesso è il vaso d'espansione. Leonardo lo controlla e, se serve, lo sostituisce.
> 📞 333 759 9212 – Roma

Titolo: *Pressione che sale? Chiamaci*

**Video 3 – lavaggio impianto (cambio caldaia)**
> Cambi la caldaia? Prima di montare quella nuova laviamo tutto l'impianto: termosifoni e tubature. Poi lasciamo dentro un protettivo, così la caldaia nuova dura di più.
> 📞 333 759 9212 – Roma

Titolo: *Caldaia nuova? Prima l'impianto pulito*
