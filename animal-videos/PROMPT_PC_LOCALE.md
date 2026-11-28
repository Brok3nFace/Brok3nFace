# Prompt per Claude Code sul tuo PC

Copia tutto il testo nel riquadro qui sotto e incollalo in Claude Code sul tuo PC (app desktop o terminale), dentro una cartella vuota.

```
Voglio renderizzare sul MIO PC, usando la scheda grafica, i video 3D del mio canale YouTube Shorts "Pawblem Fixer". I sorgenti sono nel repository GitHub Brok3nFace/Brok3nFace, branch claude/3d-animal-animations-video-yqbuky, cartella animal-videos/.

Come funziona il progetto:
- Ogni video è una scena three.js 0.170. Uno script Python (mk5.py, mk_seal.py, mk_duck.py...) prende l'intestazione da cat5.html (tutto ciò che sta prima di "// ---------- CAT ----------", oppure prima di "// ---------- ROOM ----------" per gli anatroccoli), ci aggiunge il file *_body.js e genera un file .html.
- render.js apre l'html con Playwright Chromium attraverso un piccolo server HTTP locale. Per ogni fotogramma chiama window.renderAt(t) e salva f0000.png, f0001.png... a 30 fps, in risoluzione 1080x1920 (viewport 720x1280 con DPR=1.5).
- Variabili d'ambiente di render.js: SCENE, OUT, DUR, DPR, PORT, START, END. Se gli passi tempi separati da virgola come argomento, renderizza solo quei fotogrammi di prova.
- L'audio viene da script Python: vo_*.py (voce con kokoro-onnx, voce af_heart), sfx_*.py (effetti e musica sintetizzati con numpy e scipy) e mix_*.py (mix finale in .wav).
- Codifica finale: ffmpeg -framerate 30 -i f%04d.png -i mix.wav -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5 -movflags +faststart

Cosa devi fare:
1. Clona il repository su quel branch. Controlla che ci siano Node.js 18 o più recente, Python 3.10 o più recente e ffmpeg; se mancano, dimmi come installarli sul mio sistema operativo.
2. In una cartella di lavoro: npm i three@0.170.0 playwright, poi npx playwright install chromium. Poi pip install numpy soundfile scipy kokoro-onnx pillow. Scarica kokoro-v1.0.onnx e voices-v1.0.bin dalla release "model-files-v1.0" di github.com/thewh1teagle/kokoro-onnx.
3. Copia nella cartella di lavoro cat5.html (da animal-videos/cat-perfect-corner-v4-hd/) e i file del video che voglio renderizzare.
4. IMPORTANTE, usa la GPU: l'attuale render.js forza la grafica software (--use-angle=swiftshader). Sostituisci quei flag con quelli giusti per la GPU del mio sistema: Windows --use-angle=d3d11, macOS --use-angle=metal, Linux --use-gl=egl, più --enable-gpu e --ignore-gpu-blocklist. Se in modalità headless la GPU non funziona, usa headless:false. Prima di renderizzare, verifica con WEBGL_debug_renderer_info che il renderer WebGL sia la mia scheda grafica e NON "SwiftShader".
5. Fai un render di prova di 3-4 fotogrammi, mostrami quanto tempo impiega ogni fotogramma, poi renderizza il video completo, genera l'audio, codifica l'mp4 e dimmi dove l'hai salvato.
6. Non modificare né pushare nulla sul repository senza chiedermelo.
```

**Nota:** prima di incollarlo, sostituisci "il video che voglio renderizzare" con il nome del video, per esempio `pet-seal-pool-hd` (foca) oppure `ducklings-pond-hd` (anatroccoli).
