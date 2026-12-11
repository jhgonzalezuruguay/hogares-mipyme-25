import React, { useEffect, useMemo, useState } from "react";

const NATIONAL_SUMMARY = {
  hmdProportion: 0.776,
  nonHmdProportion: 0.224,
  source: "ECH 2025",
  universe: "Hogares con al menos un integrante ocupado",
  design: "ESTRED13 (estratos) + W_ANO (factores de expansión), svyciprop(..., method = 'logit', level = 0.95)",
};

const DEPARTMENTS_DATA = [
  { department: "Soriano", proportion: 0.8801165, se: 0.016436345, ciLow: 0.8479012, ciHigh: 0.9123317, profile: "Agro-comercial / servicios" },
  { department: "Maldonado", proportion: 0.8779880, se: 0.009933738, ciLow: 0.8585178, ciHigh: 0.8974581, profile: "Turismo, comercio y servicios" },
  { department: "Cerro Largo", proportion: 0.8453705, se: 0.017958945, ciLow: 0.8101710, ciHigh: 0.8805701, profile: "Interior alta densidad Mipyme" },
  { department: "Florida", proportion: 0.8347657, se: 0.021899497, ciLow: 0.7918427, ciHigh: 0.8776887, profile: "Interior alta densidad Mipyme" },
  { department: "Tacuarembó", proportion: 0.8276978, se: 0.019273521, ciLow: 0.7899217, ciHigh: 0.8654739, profile: "Interior alta densidad Mipyme" },
  { department: "Paysandú", proportion: 0.8226388, se: 0.016942046, ciLow: 0.7894324, ciHigh: 0.8558452, profile: "Litoral / comercio y servicios" },
  { department: "Artigas", proportion: 0.8194522, se: 0.022547839, ciLow: 0.7752584, ciHigh: 0.8636459, profile: "Frontera / comercio y servicios" },
  { department: "Salto", proportion: 0.8188233, se: 0.017185764, ciLow: 0.7851392, ciHigh: 0.8525074, profile: "Litoral / agro y servicios" },
  { department: "Colonia", proportion: 0.8176951, se: 0.017101301, ciLow: 0.7841765, ciHigh: 0.8512136, profile: "Productivo / turístico / servicios" },
  { department: "Treinta y Tres", proportion: 0.8159335, se: 0.025460684, ciLow: 0.7660305, ciHigh: 0.8658364, profile: "Interior alta densidad Mipyme" },
  { department: "Río Negro", proportion: 0.7935792, se: 0.022979149, ciLow: 0.7485401, ciHigh: 0.8386183, profile: "Litoral / matriz mixta" },
  { department: "Canelones", proportion: 0.7899224, se: 0.009176329, ciLow: 0.7719368, ciHigh: 0.8079080, profile: "Área metropolitana / comercio e industria" },
  { department: "Lavalleja", proportion: 0.7894452, se: 0.027037473, ciLow: 0.7364517, ciHigh: 0.8424386, profile: "Interior / matriz mixta" },
  { department: "Rivera", proportion: 0.7888776, se: 0.020769357, ciLow: 0.7481697, ciHigh: 0.8295855, profile: "Frontera / comercio y servicios" },
  { department: "San José", proportion: 0.7777124, se: 0.021126587, ciLow: 0.7363042, ciHigh: 0.8191205, profile: "Cercanía metropolitana / matriz mixta" },
  { department: "Durazno", proportion: 0.7676928, se: 0.025063191, ciLow: 0.7185689, ciHigh: 0.8168166, profile: "Centro / matriz mixta" },
  { department: "Rocha", proportion: 0.7649072, se: 0.021649401, ciLow: 0.7224744, ciHigh: 0.8073400, profile: "Costa / estacionalidad y servicios" },
  { department: "Montevideo", proportion: 0.7248775, se: 0.005578120, ciLow: 0.7139444, ciHigh: 0.7358106, profile: "Patrón administrativo metropolitano" },
  { department: "Flores", proportion: 0.6636569, se: 0.044876966, ciLow: 0.5756980, ciHigh: 0.7516157, profile: "Outlier / mayor error estándar" },
];

const GEOJSON_URL =
  "https://raw.githubusercontent.com/alotropico/uruguay.geo/master/uruguay.geojson";

function normalizeName(str = "") {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function clampProb(p) {
  return Math.min(Math.max(p, 0.0001), 0.9999);
}

function toLogOdds(p) {
  const c = clampProb(p);
  return Math.log(c / (1 - c));
}

function toOdds(p) {
  const c = clampProb(p);
  return c / (1 - c);
}

function getColorByProportion(proportion) {
  const minP = 0.6636;
  const maxP = 0.8802;
  const t = Math.min(Math.max((proportion - minP) / (maxP - minP), 0), 1);

  if (t < 0.2) return "#fde725";
  if (t < 0.42) return "#5ec962";
  if (t < 0.65) return "#21918c";
  if (t < 0.88) return "#3b528b";
  return "#440154";
}

function getTextColor(proportion) {
  return proportion >= 0.76 ? "#ffffff" : "#0f172a";
}

function extractRings(geometry) {
  if (!geometry) return [];
  if (geometry.type === "Polygon") {
    return geometry.coordinates;
  }
  if (geometry.type === "MultiPolygon") {
    return geometry.coordinates.flat();
  }
  return [];
}

function computeBounds(features) {
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;

  features.forEach((f) => {
    const rings = extractRings(f.geometry);
    rings.forEach((ring) => {
      ring.forEach(([lon, lat]) => {
        if (typeof lon === "number" && typeof lat === "number") {
          if (lon < minLon) minLon = lon;
          if (lon > maxLon) maxLon = lon;
          if (lat < minLat) minLat = lat;
          if (lat > maxLat) maxLat = lat;
        }
      });
    });
  });

  return { minLon, maxLon, minLat, maxLat };
}

function projectPoint([lon, lat], bounds, width = 520, height = 540, pad = 24) {
  const lonSpan = bounds.maxLon - bounds.minLon || 1;
  const latSpan = bounds.maxLat - bounds.minLat || 1;
  const scale = Math.min((width - pad * 2) / lonSpan, (height - pad * 2) / latSpan);

  const mapWidth = lonSpan * scale;
  const mapHeight = latSpan * scale;
  const offsetX = (width - mapWidth) / 2;
  const offsetY = (height - mapHeight) / 2;

  const x = offsetX + (lon - bounds.minLon) * scale;
  const y = offsetY + (bounds.maxLat - lat) * scale;
  return [x, y];
}

function buildPathAndCentroid(geometry, bounds) {
  const rings = extractRings(geometry);
  let d = "";
  let bestArea = -1;
  let centroid = [260, 270];

  rings.forEach((ring) => {
    if (!ring.length) return;
    let ringArea = 0;
    let cx = 0;
    let cy = 0;

    ring.forEach(([lon, lat], idx) => {
      const [x, y] = projectPoint([lon, lat], bounds);
      d += `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)} `;
      cx += x;
      cy += y;
      if (idx > 0) {
        const [px, py] = projectPoint(ring[idx - 1], bounds);
        ringArea += px * y - x * py;
      }
    });
    d += "Z ";

    const absArea = Math.abs(ringArea) / 2;
    if (absArea > bestArea && ring.length > 0) {
      bestArea = absArea;
      centroid = [cx / ring.length, cy / ring.length];
    }
  });

  return { d, centroid };
}

export default function HogaresMipyme2025() {
  const [sortBy, setSortBy] = useState("proportion_desc");
  const [filterText, setFilterText] = useState("");
  const [deptA, setDeptA] = useState("Soriano");
  const [deptB, setDeptB] = useState("Montevideo");
  const [hoveredDept, setHoveredDept] = useState(null);
  const [geoFeatures, setGeoFeatures] = useState([]);
  const [mapStatus, setMapStatus] = useState("loading");

  useEffect(() => {
    let active = true;
    fetch(GEOJSON_URL)
      .then((res) => {
        if (!res.ok) throw new Error("No se pudo cargar GeoJSON");
        return res.json();
      })
      .then((geojson) => {
        if (!active) return;
        const features = Array.isArray(geojson?.features) ? geojson.features : [];
        setGeoFeatures(features);
        setMapStatus(features.length > 0 ? "ready" : "error");
      })
      .catch(() => {
        if (active) setMapStatus("error");
      });
    return () => {
      active = false;
    };
  }, []);

  const deptByNorm = useMemo(() => {
    const map = {};
    DEPARTMENTS_DATA.forEach((d) => {
      map[normalizeName(d.department)] = d;
    });
    return map;
  }, []);

  const projectedFeatures = useMemo(() => {
    if (!geoFeatures.length) return [];
    const bounds = computeBounds(geoFeatures);
    return geoFeatures.map((feature, idx) => {
      const props = feature.properties || {};
      const rawName =
        props.NOMBRE ||
        props.nombre ||
        props.NAME_1 ||
        props.name ||
        props.departamento ||
        props.DEPTO ||
        `Depto ${idx + 1}`;
      const matched = deptByNorm[normalizeName(rawName)];
      const deptName = matched ? matched.department : rawName;
      const { d, centroid } = buildPathAndCentroid(feature.geometry, bounds);
      return {
        id: `${deptName}-${idx}`,
        deptName,
        data: matched || null,
        d,
        centroid,
      };
    });
  }, [geoFeatures, deptByNorm]);

  const sortedDepartments = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    const filtered = DEPARTMENTS_DATA.filter(
      (d) =>
        !query ||
        d.department.toLowerCase().includes(query) ||
        d.profile.toLowerCase().includes(query)
    );
    const copy = [...filtered];
    if (sortBy === "proportion_desc") copy.sort((a, b) => b.proportion - a.proportion);
    else if (sortBy === "proportion_asc") copy.sort((a, b) => a.proportion - b.proportion);
    else if (sortBy === "se_desc") copy.sort((a, b) => b.se - a.se);
    else if (sortBy === "name_asc") copy.sort((a, b) => a.department.localeCompare(b.department, "es"));
    return copy;
  }, [sortBy, filterText]);

  const itemA = useMemo(
    () => DEPARTMENTS_DATA.find((d) => d.department === deptA) || DEPARTMENTS_DATA[0],
    [deptA]
  );
  const itemB = useMemo(
    () => DEPARTMENTS_DATA.find((d) => d.department === deptB) || DEPARTMENTS_DATA[17],
    [deptB]
  );

  const activeMapDept = useMemo(() => {
    if (hoveredDept) {
      return DEPARTMENTS_DATA.find((d) => d.department === hoveredDept) || itemA;
    }
    return itemA;
  }, [hoveredDept, itemA]);

  const oddsA = toOdds(itemA.proportion);
  const oddsB = toOdds(itemB.proportion);
  const logOddsA = toLogOdds(itemA.proportion);
  const logOddsB = toLogOdds(itemB.proportion);
  const oddsRatio = oddsA / oddsB;
  const diffPp = (itemA.proportion - itemB.proportion) * 100;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Encuesta Continua de Hogares · {NATIONAL_SUMMARY.source} · Uruguay
              </p>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mt-1">
                Hogares Mipyme Dependientes (HMD) por Departamento
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Estimaciones ponderadas con intervalos de confianza al 95%, mapa departamental y contraste Log-Odds / Odds Ratio.
              </p>
            </div>
            <div className="bg-slate-100 rounded-xl px-4 py-3 text-xs text-slate-700 max-w-sm">
              <div className="font-semibold text-slate-900">Universo y diseño muestral</div>
              <div className="mt-0.5">{NATIONAL_SUMMARY.universe}</div>
              <div className="mt-0.5 text-slate-500">{NATIONAL_SUMMARY.design}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-4">
              <div className="text-xs font-medium text-indigo-700">Proporción Nacional HMD</div>
              <div className="text-3xl font-bold text-indigo-950 mt-1">
                {(NATIONAL_SUMMARY.hmdProportion * 100).toFixed(1)}%
              </div>
              <div className="text-xs text-indigo-700 mt-1">Al menos 1 integrante ocupado en Mipyme</div>
            </div>

            <div className="rounded-xl bg-slate-100 border border-slate-200 p-4">
              <div className="text-xs font-medium text-slate-600">Hogares No-HMD (Nacional)</div>
              <div className="text-3xl font-bold text-slate-900 mt-1">
                {(NATIONAL_SUMMARY.nonHmdProportion * 100).toFixed(1)}%
              </div>
              <div className="text-xs text-slate-600 mt-1">Sin integrantes ocupados en el sector Mipyme</div>
            </div>

            <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4">
              <div className="text-xs font-medium text-emerald-700">Rango Departamental Observado</div>
              <div className="text-xl font-bold text-emerald-950 mt-1">
                66,4% (Flores) – 88,0% (Soriano)
              </div>
              <div className="text-xs text-emerald-700 mt-1">Brecha máxima de 21,6 puntos porcentuales</div>
            </div>
          </div>
        </header>

        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              1. Mapa Departamental de Uruguay (Proporción HMD)
            </h2>
            <p className="text-sm text-slate-600">
              Pasá el cursor sobre un departamento para ver su intervalo de confianza o hacé clic para cargarlo como Depto A en el comparador.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 flex justify-center items-center min-h-[380px] bg-slate-50 rounded-xl border border-slate-200 p-4">
              {mapStatus === "loading" && (
                <div className="text-sm text-slate-500">Cargando límites departamentales de Uruguay...</div>
              )}

              {mapStatus === "error" && (
                <div className="text-sm text-slate-600 text-center space-y-2">
                  <div className="font-semibold">No se pudo cargar la capa geográfica externa.</div>
                  <div>Podés seleccionar cualquier departamento en el comparador o revisar la tabla de abajo.</div>
                </div>
              )}

              {mapStatus === "ready" && (
                <svg
                  viewBox="0 0 520 540"
                  className="w-full max-w-lg h-auto select-none"
                  role="img"
                  aria-label="Mapa departamental de Uruguay con proporciones HMD"
                >
                  {projectedFeatures.map((item) => {
                    const prop = item.data ? item.data.proportion : 0.776;
                    const isSelected = deptA === item.deptName || deptB === item.deptName;
                    const isHovered = hoveredDept === item.deptName;
                    const fill = getColorByProportion(prop);
                    const textColor = getTextColor(prop);
                    const [cx, cy] = item.centroid;

                    return (
                      <g
                        key={item.id}
                        onMouseEnter={() => setHoveredDept(item.deptName)}
                        onMouseLeave={() => setHoveredDept(null)}
                        onClick={() => item.data && setDeptA(item.deptName)}
                        className="cursor-pointer"
                      >
                        <path
                          d={item.d}
                          fill={fill}
                          stroke={isSelected || isHovered ? "#0f172a" : "#ffffff"}
                          strokeWidth={isSelected || isHovered ? "2.2" : "1.1"}
                          strokeLinejoin="round"
                        />
                        {item.deptName !== "Montevideo" && (
                          <>
                            <text
                              x={cx}
                              y={cy - 3}
                              textAnchor="middle"
                              fill={textColor}
                              fontSize="8.5"
                              fontWeight="700"
                              pointerEvents="none"
                            >
                              {item.deptName}
                            </text>
                            {item.data && (
                              <text
                                x={cx}
                                y={cy + 8}
                                textAnchor="middle"
                                fill={textColor}
                                fontSize="8"
                                fontFamily="monospace"
                                pointerEvents="none"
                              >
                                {(item.data.proportion * 100).toFixed(1)}%
                              </text>
                            )}
                          </>
                        )}
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>

            <div className="lg:col-span-5 space-y-4">
              {activeMapDept && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                      {hoveredDept ? "Departamento inspeccionado" : "Departamento seleccionado (Depto A)"}
                    </span>
                    <span className="text-xs font-mono bg-white px-2 py-0.5 rounded border border-indigo-100 text-indigo-800">
                      ECH 2025
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-slate-900">{activeMapDept.department}</div>
                  <div className="text-sm text-slate-600">{activeMapDept.profile}</div>
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="bg-white rounded-lg p-3 border border-slate-200">
                      <div className="text-xs text-slate-500">Proporción HMD</div>
                      <div className="text-xl font-bold text-indigo-700">
                        {(activeMapDept.proportion * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="bg-white rounded-lg p-3 border border-slate-200">
                      <div className="text-xs text-slate-500">Error Estándar (SE)</div>
                      <div className="text-xl font-bold text-slate-800">
                        {(activeMapDept.se * 100).toFixed(2)}%
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-slate-700 pt-1">
                    Intervalo de confianza 95%:{" "}
                    <span className="font-mono font-semibold">
                      [{(activeMapDept.ciLow * 100).toFixed(1)}% – {(activeMapDept.ciHigh * 100).toFixed(1)}%]
                    </span>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Escala de Proporción HMD
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded" style={{ backgroundColor: "#440154" }} />
                    <span>≥ 85,0% · Alta densidad (Soriano, Maldonado)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded" style={{ backgroundColor: "#3b528b" }} />
                    <span>81,0% – 84,9% · Interior y litoral norte</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded" style={{ backgroundColor: "#21918c" }} />
                    <span>77,0% – 80,9% · Franja intermedia / metropolitana</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded" style={{ backgroundColor: "#5ec962" }} />
                    <span>72,0% – 76,9% · Montevideo, Rocha, Durazno</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded border border-slate-300" style={{ backgroundColor: "#fde725" }} />
                    <span>&lt; 72,0% · Outlier (Flores: 66,4%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">2. Comparador Departamental (Log-Odds y Odds Ratio)</h2>
              <p className="text-sm text-slate-600">
                Compará la chance relativa de que un hogar ocupado sea HMD entre dos departamentos.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs font-medium text-slate-700">
                Depto A:
                <select
                  value={deptA}
                  onChange={(e) => setDeptA(e.target.value)}
                  className="ml-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900"
                >
                  {DEPARTMENTS_DATA.map((d) => (
                    <option key={d.department} value={d.department}>
                      {d.department} ({(d.proportion * 100).toFixed(1)}%)
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-medium text-slate-700">
                Depto B:
                <select
                  value={deptB}
                  onChange={(e) => setDeptB(e.target.value)}
                  className="ml-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900"
                >
                  {DEPARTMENTS_DATA.map((d) => (
                    <option key={d.department} value={d.department}>
                      {d.department} ({(d.proportion * 100).toFixed(1)}%)
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase">{itemA.department}</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {(itemA.proportion * 100).toFixed(1)}%
              </div>
              <div className="text-xs text-slate-600 mt-1">
                IC 95%: [{(itemA.ciLow * 100).toFixed(1)}%, {(itemA.ciHigh * 100).toFixed(1)}%] · SE: {(itemA.se * 100).toFixed(2)} p.p.
              </div>
              <div className="text-xs text-slate-500 mt-2">
                Log-odds: <span className="font-mono text-slate-800">{logOddsA.toFixed(3)}</span> · Odds: <span className="font-mono text-slate-800">{oddsA.toFixed(2)}</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase">{itemB.department}</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {(itemB.proportion * 100).toFixed(1)}%
              </div>
              <div className="text-xs text-slate-600 mt-1">
                IC 95%: [{(itemB.ciLow * 100).toFixed(1)}%, {(itemB.ciHigh * 100).toFixed(1)}%] · SE: {(itemB.se * 100).toFixed(2)} p.p.
              </div>
              <div className="text-xs text-slate-500 mt-2">
                Log-odds: <span className="font-mono text-slate-800">{logOddsB.toFixed(3)}</span> · Odds: <span className="font-mono text-slate-800">{oddsB.toFixed(2)}</span>
              </div>
            </div>

            <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4">
              <div className="text-xs font-semibold text-indigo-700 uppercase">Odds Ratio (A / B)</div>
              <div className="text-2xl font-bold text-indigo-950 mt-1">{oddsRatio.toFixed(2)}x</div>
              <div className="text-xs text-indigo-800 mt-1">
                Diferencia: {diffPp >= 0 ? `+${diffPp.toFixed(1)}` : diffPp.toFixed(1)} puntos porcentuales
              </div>
              <div className="text-xs text-indigo-700 mt-2">
                Δ Log-odds: <span className="font-mono">{(logOddsA - logOddsB).toFixed(3)}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">3. Estimaciones Ponderadas por Departamento (19)</h2>
              <p className="text-sm text-slate-600">
                Proporción HMD, error estándar (SE) e intervalo de confianza al 95% (IC 95%).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filtrar departamento..."
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900"
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
              >
                <option value="proportion_desc">Mayor a menor % HMD</option>
                <option value="proportion_asc">Menor a mayor % HMD</option>
                <option value="se_desc">Mayor error estándar (SE)</option>
                <option value="name_asc">Orden alfabético (A–Z)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            {sortedDepartments.map((d) => {
              const pct = d.proportion * 100;
              const lowPct = d.ciLow * 100;
              const highPct = d.ciHigh * 100;
              return (
                <div key={d.department} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <div className="font-semibold text-slate-900">
                      {d.department}{" "}
                      <span className="text-xs font-normal text-slate-500">· {d.profile}</span>
                    </div>
                    <div className="font-mono text-xs sm:text-sm text-slate-800">
                      <strong className="text-indigo-700">{pct.toFixed(1)}%</strong>{" "}
                      <span className="text-slate-500">
                        [{lowPct.toFixed(1)}% – {highPct.toFixed(1)}%] · SE {(d.se * 100).toFixed(2)}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden mt-2">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{ width: `${Math.min(Math.max(pct, 0), 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="overflow-x-auto pt-3">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Departamento</th>
                  <th className="py-2 px-3">Proporción HMD</th>
                  <th className="py-2 px-3">SE</th>
                  <th className="py-2 px-3">IC 95% Inferior</th>
                  <th className="py-2 pl-3">IC 95% Superior</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-xs sm:text-sm">
                {sortedDepartments.map((d) => (
                  <tr key={d.department} className="hover:bg-slate-50">
                    <td className="py-2 pr-4 font-sans font-medium text-slate-900">{d.department}</td>
                    <td className="py-2 px-3 font-semibold text-indigo-700">{(d.proportion * 100).toFixed(1)}%</td>
                    <td className="py-2 px-3 text-slate-600">{d.se.toFixed(4)}</td>
                    <td className="py-2 px-3 text-slate-700">{(d.ciLow * 100).toFixed(1)}%</td>
                    <td className="py-2 pl-3 text-slate-700">{(d.ciHigh * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
