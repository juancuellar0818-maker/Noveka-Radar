# Biblioteca de audio de Noveka

Todo audio que entra a un video sale de aquí y está registrado en `manifest.json` con su licencia. Si no está en el manifest con `uso_comercial_redes: true`, la mezcla (`tools/render-local/lib/mezcla-v2.mjs`) falla y el video no pasa a "listo".

```
assets/audio/
  manifest.json          licencia, creador, URL, atribución, ánimo, tempo y estado de cada recurso
  uso.json               qué música y efectos usó cada video (rotación y créditos)
  musica/
    propia/              3 pistas propias (fórmula, musica.mjs); no van al repo por peso: --ingesta las regenera
    energetico/ curioso/ calido/ tecnologico/ emotivo/ divertido/   descargas (NO van al repo)
  sfx/
    propios/<categoria>/ 44 efectos propios (generar-sfx.mjs) — van en el repo
    descargas/<categoria>/ efectos de Mixkit (NO van al repo)
```

Las descargas de terceros están en `.gitignore`: la licencia de Mixkit no permite redistribuir los archivos sueltos. El manifest sí va al repo, así que cualquier PC sabe qué bajar.

## Agregar recursos

1. Descarga cada archivo de `docs/recursos-audio/lista-descargas.md` y guárdalo con el nombre exacto de la columna "Guardar como".
2. Corre `node tools/render-local/calidad/validar-audio.mjs --ingesta`: marca "listo" lo que encuentra, mide volumen y el tempo de la música (librosa).
3. Para sumar algo fuera de la lista: agrega la entrada al manifest con `licencia`, `url`, `uso_comercial_redes` y `atribucion` leídos en la página del recurso, con fecha en `verificado`. Si la licencia no está clara, no entra.

## Reglas

- Música instrumental, sin voz cantada. Nunca la misma pista en dos videos seguidos (`siguienteMusica()`).
- Incompetech (CC BY 4.0): el crédito exacto del manifest va en la descripción del post.
- Prohibido: canciones o sonidos con copyright (aunque estén en tendencia), Freesound con NC, cualquier cosa sin licencia verificada.
- Los efectos propios se regeneran igual con `node tools/render-local/calidad/generar-sfx.mjs` (semilla fija).
