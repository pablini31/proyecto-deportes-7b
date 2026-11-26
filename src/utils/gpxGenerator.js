/**
 * Generador y descargador dinámico de archivos GPX 1.1 estándar
 * Compatible con Garmin, Strava, Komoot y Wikiloc.
 */
export function buildGpxXml(event) {
  const points =
    Array.isArray(event.puntos_ruta) && event.puntos_ruta.length > 0
      ? event.puntos_ruta
      : [
          { lat: 19.427, lon: -99.1677, ele: 2240, name: `Salida - ${event.titulo}` },
          { lat: 19.4235, lon: -99.1742, ele: 2248, name: 'Punto de Control KM 5' },
          { lat: 19.4201, lon: -99.182, ele: 2255, name: 'Retorno Oficial' },
          { lat: 19.427, lon: -99.1677, ele: 2240, name: `Meta - ${event.titulo}` },
        ];

  const timestampBase = new Date(`${event.fecha || '2026-11-15'}T${event.hora || '07:00'}:00Z`);
  const validDate = isNaN(timestampBase.getTime()) ? new Date() : timestampBase;

  const waypointsXml = points
    .map(
      (pt) => `  <wpt lat="${pt.lat}" lon="${pt.lon}">
    <ele>${pt.ele}</ele>
    <name>${escapeXml(pt.name)}</name>
  </wpt>`
    )
    .join('\n');

  const trackpointsXml = points
    .map((pt, idx) => {
      const pointTime = new Date(validDate.getTime() + idx * 15 * 60 * 1000).toISOString();
      return `      <trkpt lat="${pt.lat}" lon="${pt.lon}">
        <ele>${pt.ele}</ele>
        <time>${pointTime}</time>
      </trkpt>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Proyecto Deportes Evento 7B - Plataforma Multideportiva"
  xmlns="http://www.topografix.com/GPX/1/1"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${escapeXml(event.titulo)}</name>
    <desc>${escapeXml(event.descripcion || '')} | Categoría: ${escapeXml(event.categoria)} | Lugar: ${escapeXml(event.lugar)}</desc>
    <author>
      <name>${escapeXml(event.organizador_nombre || 'Proyecto Deportes Evento 7B')}</name>
    </author>
    <time>${validDate.toISOString()}</time>
  </metadata>
${waypointsXml}
  <trk>
    <name>${escapeXml(event.titulo)} - Track Oficial (${event.distancia_km || 10}K)</name>
    <type>${escapeXml(event.categoria)}</type>
    <trkseg>
${trackpointsXml}
    </trkseg>
  </trk>
</gpx>`;
}

function escapeXml(unsafe) {
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function downloadEventGpx(event) {
  const xmlContent = buildGpxXml(event);
  const blob = new Blob([xmlContent], { type: 'application/gpx+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const safeSlug = (event.titulo || 'ruta-evento-7b')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const filename = event.gpx_nombre || `${safeSlug}.gpx`;

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return filename;
}
