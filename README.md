# elo-socials

Medien für die Social-Media-Beiträge von [badminton-elo.de](https://www.badminton-elo.de?utm_source=github&utm_medium=social&utm_campaign=elo-socials).

Metricool braucht öffentliche URLs, um Videos und Bilder einzuplanen. Deshalb liegen hier die fertigen Dateien:

```
<slug>/reel.mp4          Reel (Instagram, Facebook, YouTube Shorts)
<slug>/carousel/1.png …  Karussell (Instagram, Facebook)
```

Eingeplant wird mit dem Claude-Skill `elo-schedule-insta`. Metricool kopiert die Dateien beim Einplanen zu sich; danach werden sie hier nicht mehr gebraucht.

## Kit

`kit/` enthält die Werkzeugkiste, mit der die Beiträge entstehen (Templates, Render- und Ton-Skripte, Specs, Fixtures, Screens). Anleitung: `kit/CLAUDE.md`, genutzt vom Claude-Skill `elo-create-insta`. Fixtures sind anonymisiert. Tonrohdaten (`kit/_kit/arbeit/`) und Ausgaben (`kit/output/`) werden nicht eingecheckt.
