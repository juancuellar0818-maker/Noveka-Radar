// Datos de ejemplo. Nombres, placas y personas son ficticios.
// Las calles y rutas son reales de Cali (OpenStreetMap / OSRM), precalculadas para no depender de servicios en la demo.
window.DATA = {
  center: [-76.5440, 3.4250],
  incident: {
    code: 'VL-2481', lngLat: [-76.54696, 3.42446],
    addr: 'Carrera 39 con Calle 5', barrio: 'Nueva Granada · Comuna 19',
    type: 'Choque simple', injuries: 'Sin heridos', vehicles: '2 vehículos',
    plate: 'DTK 482', spell: ['D de dado', 'T de tetera', 'K de kilo', '4', '8', '2'],
    vehicle: 'Mazda 2 · gris', insured: 'María Fernanda Ríos', policy: 'Todo riesgo · N.º 88-104233',
    ref: 'Frente a la estación de servicio, carril hacia el sur', reportedBy: 'Operador central',
  },
  lawyers: [
    { id: 'laura',  name: 'Laura Gómez',    ini: 'LG', lngLat: [-76.54581, 3.43616], st: 'off', me: true },
    { id: 'andres', name: 'Andrés Molina',  ini: 'AM', lngLat: [-76.54170, 3.42949], st: 'on' },
    { id: 'camila', name: 'Camila Rojas',   ini: 'CR', lngLat: [-76.55105, 3.40449], st: 'on' },
    { id: 'julian', name: 'Julián Ortiz',   ini: 'JO', lngLat: [-76.52815, 3.47654], st: 'on' },
    { id: 'diana',  name: 'Diana Castaño',  ini: 'DC', lngLat: [-76.53944, 3.37718], st: 'busy' },
    { id: 'felipe', name: 'Felipe Arango',  ini: 'FA', lngLat: [-76.53617, 3.36632], st: 'off' },
    { id: 'sara',   name: 'Sara Muñoz',     ini: 'SM', lngLat: [-76.50794, 3.45568], st: 'off' },
  ],
  // Ruta real Parque del Perro → Cra. 39 con Calle 5 (1,9 km)
  routeMe: {
    distance: 1882, duration: 420,
    steps: [
      { type: 'depart', mod: 'right', name: 'Calle 3 Oeste', d: 127 },
      { type: 'turn', mod: 'sharp right', name: 'Carrera 27', d: 517 },
      { type: 'turn', mod: 'right', name: 'Avenida Calle 5', d: 1214 },
      { type: 'turn', mod: 'right', name: 'Carrera 39', d: 24 },
    ],
    coords: [[-76.54581,3.43616],[-76.5456,3.43647],[-76.54537,3.43683],[-76.54522,3.43709],[-76.54519,3.43713],[-76.54481,3.43652],[-76.54473,3.43642],[-76.54469,3.43638],[-76.54462,3.43632],[-76.54444,3.43619],[-76.54375,3.43566],[-76.54321,3.43525],[-76.54269,3.43485],[-76.54178,3.43417],[-76.5417,3.4341],[-76.54175,3.43402],[-76.54198,3.43371],[-76.5426,3.43289],[-76.54263,3.43285],[-76.54267,3.4328],[-76.54272,3.43274],[-76.54278,3.43267],[-76.54297,3.43239],[-76.54334,3.43175],[-76.54362,3.43126],[-76.54364,3.43123],[-76.54369,3.43114],[-76.54373,3.43107],[-76.54377,3.43099],[-76.54387,3.43079],[-76.54402,3.43052],[-76.54429,3.42998],[-76.54437,3.42983],[-76.54476,3.42907],[-76.54515,3.42831],[-76.54526,3.42811],[-76.54538,3.42787],[-76.54542,3.42778],[-76.54545,3.42771],[-76.54557,3.42747],[-76.54575,3.42708],[-76.54591,3.42668],[-76.54601,3.42642],[-76.54604,3.42634],[-76.54607,3.42627],[-76.5461,3.42619],[-76.54622,3.42586],[-76.54627,3.42573],[-76.54647,3.42517],[-76.54663,3.42478],[-76.54667,3.42466],[-76.54669,3.42461],[-76.5467,3.42458],[-76.54672,3.42451],[-76.54675,3.42442],[-76.54686,3.42444],[-76.54696,3.42446]],
  },
  // Ruta real del colega más cercano (vista coordinador)
  routeAndres: {
    distance: 1116, duration: 300,
    coords: [[-76.5417,3.42949],[-76.54146,3.42917],[-76.54096,3.42851],[-76.54089,3.4284],[-76.54093,3.42837],[-76.54163,3.42785],[-76.54235,3.42727],[-76.5428,3.42694],[-76.54303,3.42679],[-76.54376,3.42621],[-76.54354,3.42576],[-76.54436,3.42522],[-76.54447,3.42545],[-76.5445,3.42541],[-76.54469,3.42506],[-76.54471,3.42502],[-76.54482,3.42478],[-76.54489,3.42463],[-76.54499,3.42446],[-76.54505,3.42441],[-76.54551,3.42403],[-76.54556,3.42399],[-76.54571,3.42407],[-76.54611,3.42427],[-76.54614,3.42428],[-76.5464,3.42441],[-76.54647,3.4244],[-76.54653,3.42439],[-76.54659,3.4244],[-76.54667,3.42441],[-76.54675,3.42442],[-76.54686,3.42444],[-76.54696,3.42446]],
  },
  history: [
    { addr: 'Av. 6N con Calle 25N', meta: 'Hoy · 11:42 a. m. · Choque simple', st: 'Finalizado', dur: '48 min' },
    { addr: 'Calle 70 con Carrera 1', meta: 'Hoy · 8:15 a. m. · Atropello leve', st: 'Finalizado', dur: '1 h 10 min' },
    { addr: 'Autopista Sur con Carrera 44', meta: 'Ayer · 7:03 p. m. · Choque múltiple', st: 'Finalizado', dur: '2 h 05 min' },
    { addr: 'Calle 13 con Carrera 66', meta: '9 dic · 10:30 p. m. · Choque simple', st: 'Finalizado', dur: '55 min' },
    { addr: 'Av. Roosevelt con Carrera 34', meta: '8 dic · 2:10 p. m. · Daños materiales', st: 'Tomado por otro', dur: '' },
  ],
  call: [
    { who: 'op', t: 'Buenas tardes, le habla el operador. Tengo un accidente de tránsito, ¿tienen abogado disponible?' },
    { who: 'ia', t: 'Buenas tardes. Claro que sí, ¿en qué dirección ocurrió?' },
    { who: 'op', t: 'Carrera 39 con Calle 5, frente a la estación de servicio.' },
    { who: 'ia', t: 'Perfecto, tenemos abogado a 4 minutos. ¿Me regala la placa y el nombre del asegurado?' },
    { who: 'op', t: 'Placa D de dado, T de tetera, K de kilo, cuatro, ocho, dos. Asegurada María Fernanda Ríos.' },
    { who: 'ia', t: 'Confirmo: D, T, K, 4, 8, 2, a nombre de María Fernanda Ríos. Ya va el abogado en camino. Gracias.' },
  ],
};
