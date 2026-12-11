// Estilo de mapa oscuro "Noveka" sobre teselas vectoriales gratis de OpenFreeMap (esquema OpenMapTiles).
(function () {
  const C = {
    land: '#0D121B', resid: '#10161F', park: '#0E1D1A', wood: '#0F1F1B', water: '#0A1A2C',
    bldg: '#151C27', bldgLine: '#1B2431',
    minor: '#1A2230', sec: '#222C3D', pri: '#2A374C', trunk: '#33435C', moto: '#3B4D6B', casing: '#0A0E15',
    label: '#8A97AD', labelMajor: '#B4BFD0', halo: '#0D121B', place: '#C3CCDA', suburb: '#64728A', waterLbl: '#3E6A99',
  };
  const F = ['Noto Sans Regular'], FB = ['Noto Sans Bold'];
  const w = (z1, v1, z2, v2) => ['interpolate', ['exponential', 1.5], ['zoom'], z1, v1, z2, v2];
  const cls = (...c) => ['match', ['get', 'class'], c, true, false];
  window.NOVEKA_MAP_STYLE = {
    version: 8,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: { omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': C.land } },
      { id: 'resid', type: 'fill', source: 'omt', 'source-layer': 'landuse', filter: cls('residential', 'suburb', 'neighbourhood'), paint: { 'fill-color': C.resid } },
      { id: 'park', type: 'fill', source: 'omt', 'source-layer': 'park', paint: { 'fill-color': C.park } },
      { id: 'green', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: cls('wood', 'grass', 'farmland'), paint: { 'fill-color': C.wood, 'fill-opacity': 0.8 } },
      { id: 'landuse-x', type: 'fill', source: 'omt', 'source-layer': 'landuse', filter: cls('stadium', 'pitch', 'cemetery', 'school', 'university', 'hospital'), paint: { 'fill-color': '#121A24' } },
      { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': C.water } },
      { id: 'waterway', type: 'line', source: 'omt', 'source-layer': 'waterway', paint: { 'line-color': C.water, 'line-width': w(10, 1, 18, 8) } },
      { id: 'bldg', type: 'fill', source: 'omt', 'source-layer': 'building', minzoom: 14, paint: { 'fill-color': C.bldg, 'fill-outline-color': C.bldgLine, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0, 15.5, 1] } },
      // vías: borde + relleno
      { id: 'r-minor-c', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 13, filter: cls('minor', 'service'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.casing, 'line-width': w(13, 1.5, 18, 16) } },
      { id: 'r-minor', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 13, filter: cls('minor', 'service'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.minor, 'line-width': w(13, 0.8, 18, 13) } },
      { id: 'r-sec-c', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: cls('secondary', 'tertiary'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.casing, 'line-width': w(11, 1.5, 18, 22) } },
      { id: 'r-sec', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: cls('secondary', 'tertiary'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.sec, 'line-width': w(11, 1, 18, 18) } },
      { id: 'r-pri-c', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: cls('primary', 'trunk'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.casing, 'line-width': w(9, 1.5, 18, 26) } },
      { id: 'r-pri', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: cls('primary'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.pri, 'line-width': w(9, 1, 18, 22) } },
      { id: 'r-trunk', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: cls('trunk'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.trunk, 'line-width': w(9, 1.2, 18, 24) } },
      { id: 'r-moto-c', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: cls('motorway'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.casing, 'line-width': w(7, 1.5, 18, 28) } },
      { id: 'r-moto', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: cls('motorway'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.moto, 'line-width': w(7, 1.2, 18, 24) } },
      // etiquetas
      { id: 'water-name', type: 'symbol', source: 'omt', 'source-layer': 'water_name', layout: { 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Italic'], 'text-size': 12 }, paint: { 'text-color': C.waterLbl, 'text-halo-color': C.halo, 'text-halo-width': 1.2 } },
      { id: 'road-name', type: 'symbol', source: 'omt', 'source-layer': 'transportation_name', minzoom: 14,
        layout: { 'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-font': F, 'text-size': w(14, 10, 18, 14), 'text-max-angle': 30, 'symbol-spacing': 320 },
        paint: { 'text-color': C.label, 'text-halo-color': C.halo, 'text-halo-width': 1.5 } },
      { id: 'road-name-major', type: 'symbol', source: 'omt', 'source-layer': 'transportation_name', minzoom: 12, filter: cls('primary', 'trunk', 'motorway'),
        layout: { 'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-font': F, 'text-size': w(12, 11, 18, 15), 'symbol-spacing': 400 },
        paint: { 'text-color': C.labelMajor, 'text-halo-color': C.halo, 'text-halo-width': 1.6 } },
      { id: 'suburb', type: 'symbol', source: 'omt', 'source-layer': 'place', minzoom: 12, maxzoom: 16, filter: ['match', ['get', 'class'], ['suburb', 'neighbourhood', 'quarter'], true, false],
        layout: { 'text-field': ['upcase', ['get', 'name']], 'text-font': FB, 'text-size': 10.5, 'text-letter-spacing': 0.14, 'text-max-width': 8 },
        paint: { 'text-color': C.suburb, 'text-halo-color': C.halo, 'text-halo-width': 1.2 } },
      { id: 'city', type: 'symbol', source: 'omt', 'source-layer': 'place', maxzoom: 13, filter: ['match', ['get', 'class'], ['city', 'town'], true, false],
        layout: { 'text-field': ['get', 'name'], 'text-font': FB, 'text-size': 15 }, paint: { 'text-color': C.place, 'text-halo-color': C.halo, 'text-halo-width': 1.5 } },
    ],
  };
})();
