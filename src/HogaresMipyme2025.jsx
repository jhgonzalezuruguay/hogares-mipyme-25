import React, { useEffect, useMemo, useState } from "react";

const NATIONAL_SUMMARY = {
  hmdProportion: 0.776,
  nonHmdProportion: 0.224,
  source: "ECH 2025",
  universe: "Hogares con al menos un integrante ocupado",
  design: "ESTRED13 (estratos) + W_ANO (factores de expansión), svyciprop(..., method = 'logit', level = 0.95)",
};

const DEPARTMENTS_DATA = [
  { department: "Soriano", proportion: 0.8801165, se: 0.016436345, ciLow: 0.8479012, ciHigh: 0.9123317, regime: "Agro-comercial y turismo", profile: "Agro-comercial / servicios" },
  { department: "Maldonado", proportion: 0.8779880, se: 0.009933738, ciLow: 0.8585178, ciHigh: 0.8974581, regime: "Agro-comercial y turismo", profile: "Turismo, comercio y servicios" },
  { department: "Cerro Largo", proportion: 0.8453705, se: 0.017958945, ciLow: 0.8101710, ciHigh: 0.8805701, regime: "Interior / litoral alta densidad", profile: "Interior alta densidad Mipyme" },
  { department: "Florida", proportion: 0.8347657, se: 0.021899497, ciLow: 0.7918427, ciHigh: 0.8776887, regime: "Interior / litoral alta densidad", profile: "Interior alta densidad Mipyme" },
  { department: "Tacuarembó", proportion: 0.8276978, se: 0.019273521, ciLow: 0.7899217, ciHigh: 0.8654739, regime: "Interior / litoral alta densidad", profile: "Interior alta densidad Mipyme" },
  { department: "Paysandú", proportion: 0.8226388, se: 0.016942046, ciLow: 0.7894324, ciHigh: 0.8558452, regime: "Interior / litoral alta densidad", profile: "Litoral / comercio y servicios" },
  { department: "Artigas", proportion: 0.8194522, se: 0.022547839, ciLow: 0.7752584, ciHigh: 0.8636459, regime: "Interior / litoral alta densidad", profile: "Frontera / comercio y servicios" },
  { department: "Salto", proportion: 0.8188233, se: 0.017185764, ciLow: 0.7851392, ciHigh: 0.8525074, regime: "Interior / litoral alta densidad", profile: "Litoral / agro y servicios" },
  { department: "Colonia", proportion: 0.8176951, se: 0.017101301, ciLow: 0.7841765, ciHigh: 0.8512136, regime: "Interior / litoral alta densidad", profile: "Productivo / turístico / servicios" },
  { department: "Treinta y Tres", proportion: 0.8159335, se: 0.025460684, ciLow: 0.7660305, ciHigh: 0.8658364, regime: "Interior / litoral alta densidad", profile: "Interior alta densidad Mipyme" },
  { department: "Río Negro", proportion: 0.7935792, se: 0.022979149, ciLow: 0.7485401, ciHigh: 0.8386183, regime: "Matriz mixta intermedia", profile: "Litoral / matriz mixta" },
  { department: "Canelones", proportion: 0.7899224, se: 0.009176329, ciLow: 0.7719368, ciHigh: 0.8079080, regime: "Matriz mixta intermedia", profile: "Área metropolitana / comercio e industria" },
  { department: "Lavalleja", proportion: 0.7894452, se: 0.027037473, ciLow: 0.7364517, ciHigh: 0.8424386, regime: "Matriz mixta intermedia", profile: "Interior / matriz mixta" },
  { department: "Rivera", proportion: 0.7888776, se: 0.020769357, ciLow: 0.7481697, ciHigh: 0.8295855, regime: "Matriz mixta intermedia", profile: "Frontera / comercio y servicios" },
  { department: "San José", proportion: 0.7777124, se: 0.021126587, ciLow: 0.7363042, ciHigh: 0.8191205, regime: "Matriz mixta intermedia", profile: "Cercanía metropolitana / matriz mixta" },
  { department: "Durazno", proportion: 0.7676928, se: 0.025063191, ciLow: 0.7185689, ciHigh: 0.8168166, regime: "Matriz mixta intermedia", profile: "Centro / matriz mixta" },
  { department: "Rocha", proportion: 0.7649072, se: 0.021649401, ciLow: 0.7224744, ciHigh: 0.8073400, regime: "Matriz mixta intermedia", profile: "Costa / estacionalidad y servicios" },
  { department: "Montevideo", proportion: 0.7248775, se: 0.005578120, ciLow: 0.7139444, ciHigh: 0.7358106, regime: "Administrativo metropolitano", profile: "Patrón administrativo metropolitano" },
  { department: "Flores", proportion: 0.6636569, se: 0.044876966, ciLow: 0.5756980, ciHigh: 0.7516157, regime: "Outlier / alta especialización", profile: "Outlier / mayor error estándar" },
];

const REGIME_META = {
  "Agro-comercial y turismo": {
    color: "#440154",
    badge: "bg-purple-100 text-purple-900 border-purple-200",
    description: "Servicios agrícolas descentralizados, logística familiar, turismo y actividad inmobiliaria.",
  },
  "Interior / litoral alta densidad": {
    color: "#3b528b",
    badge: "bg-indigo-100 text-indigo-900 border-indigo-200",
    description: "Más del 81,5% de los hogares ocupados dependen directamente de unidades Mipyme.",
  },
  "Matriz mixta intermedia": {
    color: "#21918c",
    badge: "bg-teal-100 text-teal-900 border-teal-200",
    description: "Departamentos en torno al promedio nacional (76,5% – 79,4%) con combinación comercial, industrial y pública.",
  },
  "Administrativo metropolitano": {
    color: "#5ec962",
    badge: "bg-emerald-100 text-emerald-900 border-emerald-200",
    description: "Concentración de ministerios, entes autónomos y grandes empresas privadas que reducen el peso relativo Mipyme.",
  },
  "Outlier / alta especialización": {
    color: "#eab308",
    badge: "bg-amber-100 text-amber-900 border-amber-200",
    description: "Menor proporción HMD (66,4%) y mayor error estándar (4,5%) por tamaño muestral y especialización local.",
  },
};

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
  if (geometry.type === "Polygon") return geometry.coordinates;
  if (geometry.type === "MultiPolygon") return geometry.coordinates.flat();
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
  const [selectedRegime, setSelectedRegime] = useState("Todos");
  const [deptA, setDeptA] = useState("Soriano");
  const [deptB, setDeptB] = useState("Montevideo");
  const [hoveredDept, setHoveredDept] = useState(null);
  const [hoveredScatter, setHoveredScatter] = useState(null);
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

  const regimeSummaries = useMemo(() => {
    const order = Object.keys(REGIME_META);
    return order.map((regime) => {
      const members = DEPARTMENTS_DATA.filter((d) => d.regime === regime);
      const count = members.length;
      const meanProp = members.reduce((acc, d) => acc + d.proportion, 0) / (count || 1);
      // Promedio ponderado por precisión inversa (1 / SE^2)
      const weightSum = members.reduce((acc, d) => acc + 1 / (d.se * d.se), 0);
      const ivwProp =
        members.reduce((acc, d) => acc + d.proportion / (d.se * d.se), 0) / (weightSum || 1);
      const minProp = Math.min(...members.map((d) => d.proportion));
      const maxProp = Math.max(...members.map((d) => d.proportion));
      return {
        regime,
        members,
        count,
        meanProp,
        ivwProp,
        minProp,
        maxProp,
        meta: REGIME_META[regime],
      };
    });
  }, []);

  const sortedDepartments = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    const filtered = DEPARTMENTS_DATA.filter((d) => {
      const matchRegime = selectedRegime === "Todos" || d.regime === selectedRegime;
      const matchText =
        !query ||
        d.department.toLowerCase().includes(query) ||
        d.profile.toLowerCase().includes(query) ||
        d.regime.toLowerCase().includes(query);
      return matchRegime && matchText;
    });
    const copy = [...filtered];
    if (sortBy === "proportion_desc") copy.sort((a, b) => b.proportion - a.proportion);
    else if (sortBy === "proportion_asc") copy.sort((a, b) => a.proportion - b.proportion);
    else if (sortBy === "se_desc") copy.sort((a, b) => b.se - a.se);
    else if (sortBy === "name_asc") copy.sort((a, b) => a.department.localeCompare(b.department, "es"));
    return copy;
  }, [sortBy, filterText, selectedRegime]);

  const sortedByGap = useMemo(() => {
    return [...DEPARTMENTS_DATA]
      .map((d) => ({
        ...d,
        gapPp: (d.proportion - NATIONAL_SUMMARY.hmdProportion) * 100,
      }))
      .sort((a, b) => b.gapPp - a.gapPp);
  }, []);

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

  // Escala común para Forest Plot (de 55% a 95%)
  const forestMin = 0.55;
  const forestMax = 0.95;
  const toForestPct = (val) =>
    Math.min(Math.max(((val - forestMin) / (forestMax - forestMin)) * 100, 0), 100);
  const natForestX = toForestPct(NATIONAL_SUMMARY.hmdProportion);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* ENCABEZADO Y KPIs */}
        <header className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Encuesta Continua de Hogares · {NATIONAL_SUMMARY.source} · Uruguay
              </p>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mt-1">
                Hogares Mipyme Dependientes (HMD) por Departamento
              </h1>
              <p className="text-sm text-slate-700 mt-2 bg-indigo-50/70 border border-indigo-100 rounded-lg px-3 py-2">
                <strong>¿Qué es un Hogar Mipyme Dependiente (HMD)?</strong> Es todo hogar con al menos un integrante ocupado que trabaja en el sector de las micro, pequeñas y medianas empresas (Mipymes), sobre el universo de hogares con al menos un miembro ocupado en Uruguay.
              </p>
              <p className="text-sm text-slate-600 mt-1.5">
                Análisis exploratorio ponderado: mapa coroplético, intervalos de confianza (IC 95%), precisión muestral y regímenes territoriales.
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

        {/* SECCIÓN 1: MAPA DEPARTAMENTAL REAL */}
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
                  <div>Podés explorar todas las visualizaciones y el comparador de abajo.</div>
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
                      {activeMapDept.regime}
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

        {/* SECCIÓN 2: FOREST PLOT (INTERVALOS DE CONFIANZA 95% VS PROMEDIO NACIONAL) */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                2. Forest Plot: Intervalos de Confianza (IC 95%) vs. Promedio Nacional
              </h2>
              <p className="text-sm text-slate-600">
                Estimación puntual y rango al 95% (escala 55% – 95%). La línea punteada roja marca el{" "}
                <strong className="text-rose-600">77,6% nacional</strong>.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-indigo-600 inline-block" /> Estimación puntual
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-slate-400 inline-block" /> IC 95%
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-0.5 h-3.5 bg-rose-500 inline-block" /> Nacional (77,6%)
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="grid grid-cols-12 text-[11px] font-mono text-slate-400 pb-1 border-b border-slate-100">
              <div className="col-span-3 sm:col-span-2">Departamento</div>
              <div className="col-span-6 sm:col-span-7 flex justify-between px-1">
                <span>55%</span>
                <span>65%</span>
                <span>75%</span>
                <span>85%</span>
                <span>95%</span>
              </div>
              <div className="col-span-3 text-right">Est. [IC 95%]</div>
            </div>

            {DEPARTMENTS_DATA.map((d) => {
              const leftPct = toForestPct(d.ciLow);
              const rightPct = toForestPct(d.ciHigh);
              const pointPct = toForestPct(d.proportion);
              const aboveNat = d.ciLow > NATIONAL_SUMMARY.hmdProportion;
              const belowNat = d.ciHigh < NATIONAL_SUMMARY.hmdProportion;

              return (
                <div
                  key={d.department}
                  onClick={() => setDeptA(d.department)}
                  className="grid grid-cols-12 items-center py-1 px-1 rounded-lg hover:bg-slate-50 cursor-pointer text-xs"
                >
                  <div className="col-span-3 sm:col-span-2 font-medium text-slate-800 truncate pr-2">
                    {d.department}
                  </div>
                  <div className="col-span-6 sm:col-span-7 relative h-5 flex items-center">
                    {/* Guías verticales de fondo */}
                    <div className="absolute inset-0 flex justify-between pointer-events-none">
                      <span className="border-l border-slate-100 h-full" />
                      <span className="border-l border-slate-100 h-full" />
                      <span className="border-l border-slate-100 h-full" />
                      <span className="border-l border-slate-100 h-full" />
                      <span className="border-l border-slate-100 h-full" />
                    </div>
                    {/* Línea de referencia nacional 77.6% */}
                    <div
                      className="absolute top-0 bottom-0 border-l-2 border-dashed border-rose-500 z-10 pointer-events-none"
                      style={{ left: `${natForestX}%` }}
                    />
                    {/* Bigote del IC 95% */}
                    <div
                      className="absolute h-0.5 bg-slate-500"
                      style={{
                        left: `${leftPct}%`,
                        width: `${Math.max(rightPct - leftPct, 0.5)}%`,
                      }}
                    />
                    {/* Topes extremos del IC */}
                    <div
                      className="absolute w-0.5 h-2.5 bg-slate-600"
                      style={{ left: `${leftPct}%` }}
                    />
                    <div
                      className="absolute w-0.5 h-2.5 bg-slate-600"
                      style={{ left: `${rightPct}%` }}
                    />
                    {/* Punto estimado */}
                    <div
                      className={`absolute w-2.5 h-2.5 rounded-full -translate-x-1/2 z-20 ${
                        aboveNat
                          ? "bg-indigo-700"
                          : belowNat
                          ? "bg-amber-600"
                          : "bg-teal-600"
                      }`}
                      style={{ left: `${pointPct}%` }}
                    />
                  </div>
                  <div className="col-span-3 text-right font-mono text-[11px] text-slate-700">
                    <span className="font-semibold text-slate-900">
                      {(d.proportion * 100).toFixed(1)}%
                    </span>{" "}
                    <span className="text-slate-400 hidden sm:inline">
                      [{(d.ciLow * 100).toFixed(1)}–{(d.ciHigh * 100).toFixed(1)}]
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECCIÓN 3: DISPERSIÓN PRECISIÓN VS PROPORCIÓN & BRECHA NACIONAL */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 3A. Gráfico de dispersión SE vs % HMD */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                3. Precisión Muestral (SE) vs. Proporción HMD
              </h2>
              <p className="text-sm text-slate-600">
                Relación entre el nivel de dependencia Mipyme (eje X) y el error estándar (eje Y).
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl border border-slate-200 p-3">
              <svg
                viewBox="0 0 460 320"
                className="w-full h-auto select-none"
                role="img"
                aria-label="Gráfico de dispersión entre proporción HMD y error estándar"
              >
                {/* Márgenes del gráfico: left 52, right 20, top 20, bottom 44 */}
                {/* Ejes */}
                <line x1="52" y1="276" x2="440" y2="276" stroke="#94a3b8" strokeWidth="1" />
                <line x1="52" y1="20" x2="52" y2="276" stroke="#94a3b8" strokeWidth="1" />

                {/* Grilla horizontal (SE de 0% a 5%) */}
                {[0, 0.01, 0.02, 0.03, 0.04, 0.05].map((seVal) => {
                  const y = 276 - (seVal / 0.05) * 256;
                  return (
                    <g key={seVal}>
                      <line
                        x1="52"
                        y1={y}
                        x2="440"
                        y2={y}
                        stroke="#e2e8f0"
                        strokeDasharray="3 3"
                      />
                      <text
                        x="46"
                        y={y + 3}
                        textAnchor="end"
                        fontSize="9"
                        fill="#64748b"
                        fontFamily="monospace"
                      >
                        {(seVal * 100).toFixed(0)}%
                      </text>
                    </g>
                  );
                })}

                {/* Grilla vertical (% HMD de 64% a 90%) */}
                {[0.65, 0.7, 0.75, 0.8, 0.85, 0.9].map((pVal) => {
                  const x = 52 + ((pVal - 0.64) / (0.9 - 0.64)) * 388;
                  return (
                    <g key={pVal}>
                      <line
                        x1={x}
                        y1="20"
                        x2={x}
                        y2="276"
                        stroke="#e2e8f0"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={x}
                        y="291"
                        textAnchor="middle"
                        fontSize="9"
                        fill="#64748b"
                        fontFamily="monospace"
                      >
                        {(pVal * 100).toFixed(0)}%
                      </text>
                    </g>
                  );
                })}

                {/* Línea vertical nacional 77.6% */}
                {(() => {
                  const natX = 52 + ((NATIONAL_SUMMARY.hmdProportion - 0.64) / (0.9 - 0.64)) * 388;
                  return (
                    <line
                      x1={natX}
                      y1="20"
                      x2={natX}
                      y2="276"
                      stroke="#f43f5e"
                      strokeWidth="1.2"
                      strokeDasharray="4 3"
                    />
                  );
                })()}

                {/* Etiquetas de ejes */}
                <text x="246" y="312" textAnchor="middle" fontSize="10" fill="#334155" fontWeight="600">
                  Proporción HMD (%)
                </text>
                <text
                  x="14"
                  y="148"
                  textAnchor="middle"
                  fontSize="10"
                  fill="#334155"
                  fontWeight="600"
                  transform="rotate(-90 14 148)"
                >
                  Error Estándar (SE %)
                </text>

                {/* Puntos de los 19 departamentos */}
                {DEPARTMENTS_DATA.map((d) => {
                  const cx = 52 + ((d.proportion - 0.64) / (0.9 - 0.64)) * 388;
                  const cy = 276 - (d.se / 0.05) * 256;
                  const isFocus =
                    hoveredScatter === d.department ||
                    d.department === "Montevideo" ||
                    d.department === "Flores" ||
                    d.department === "Soriano" ||
                    d.department === "Maldonado" ||
                    d.department === "Salto";

                  return (
                    <g
                      key={d.department}
                      onMouseEnter={() => setHoveredScatter(d.department)}
                      onMouseLeave={() => setHoveredScatter(null)}
                      onClick={() => setDeptA(d.department)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={hoveredScatter === d.department ? 6.5 : 4.8}
                        fill={REGIME_META[d.regime]?.color || "#4f46e5"}
                        stroke="#ffffff"
                        strokeWidth="1.2"
                      />
                      {isFocus && (
                        <text
                          x={cx}
                          y={cy - 8}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="700"
                          fill="#0f172a"
                        >
                          {d.department}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="text-xs text-slate-600 bg-slate-50 rounded-lg p-3 border border-slate-100">
              {hoveredScatter ? (
                (() => {
                  const d = DEPARTMENTS_DATA.find((x) => x.department === hoveredScatter);
                  return d ? (
                    <span>
                      <strong>{d.department}:</strong> {(d.proportion * 100).toFixed(1)}% HMD · SE{" "}
                      {(d.se * 100).toFixed(2)}% ({d.regime})
                    </span>
                  ) : null;
                })()
              ) : (
                <span>
                  <strong>Montevideo (SE 0,56%)</strong> y <strong>Canelones (SE 0,92%)</strong> exhiben la mayor precisión muestral;{" "}
                  <strong>Flores (SE 4,49%)</strong> presenta la mayor dispersión.
                </span>
              )}
            </div>
          </section>

          {/* 3B. Ranking de brecha frente al promedio nacional (77,6%) */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                4. Brecha frente al Promedio Nacional (77,6%)
              </h2>
              <p className="text-sm text-slate-600">
                Diferencia en puntos porcentuales (p.p.) respecto al valor nacional de referencia.
              </p>
            </div>

            <div className="space-y-1.5 max-h-[370px] overflow-y-auto pr-1">
              {sortedByGap.map((d) => {
                const isPos = d.gapPp >= 0;
                // Escala máxima de 12 p.p. a cada lado
                const barWidthPct = Math.min((Math.abs(d.gapPp) / 12) * 50, 50);

                return (
                  <div
                    key={d.department}
                    onClick={() => setDeptA(d.department)}
                    className="grid grid-cols-12 items-center text-xs py-1 px-1.5 rounded hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="col-span-4 font-medium text-slate-800 truncate">
                      {d.department}
                    </div>
                    <div className="col-span-6 relative h-4 flex items-center">
                      {/* Eje central 0 p.p. */}
                      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-400 z-10" />
                      {isPos ? (
                        <div
                          className="absolute left-1/2 h-3 bg-indigo-600 rounded-r"
                          style={{ width: `${barWidthPct}%` }}
                        />
                      ) : (
                        <div
                          className="absolute h-3 bg-amber-500 rounded-l"
                          style={{
                            left: `${50 - barWidthPct}%`,
                            width: `${barWidthPct}%`,
                          }}
                        />
                      )}
                    </div>
                    <div
                      className={`col-span-2 text-right font-mono font-semibold ${
                        isPos ? "text-indigo-700" : "text-amber-700"
                      }`}
                    >
                      {isPos ? `+${d.gapPp.toFixed(1)}` : d.gapPp.toFixed(1)}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* SECCIÓN 4: AGRUPACIÓN POR PERFIL TERRITORIAL / RÉGIMEN */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                5. Agrupación por Perfil Territorial / Régimen Laboral
              </h2>
              <p className="text-sm text-slate-600">
                Síntesis estructural de los 19 departamentos según especialización productiva y patrón de dependencia Mipyme. Hacé clic en un régimen para filtrar la tabla.
              </p>
            </div>
            {selectedRegime !== "Todos" && (
              <button
                type="button"
                onClick={() => setSelectedRegime("Todos")}
                className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-1.5 hover:bg-indigo-100 self-start"
              >
                Mostrar todos los regímenes ({selectedRegime} ×)
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {regimeSummaries.map((group) => {
              const isSelected = selectedRegime === group.regime;
              return (
                <div
                  key={group.regime}
                  onClick={() =>
                    setSelectedRegime(isSelected ? "Todos" : group.regime)
                  }
                  className={`rounded-xl border p-4 cursor-pointer transition-all ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${group.meta.badge}`}
                    >
                      {group.count} {group.count === 1 ? "depto" : "deptos"}
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      Rango: {(group.minProp * 100).toFixed(1)}% – {(group.maxProp * 100).toFixed(1)}%
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 mt-2">{group.regime}</h3>
                  <p className="text-xs text-slate-600 mt-1">{group.meta.description}</p>

                  <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 text-xs">
                    <div>
                      <div className="text-slate-500">Promedio simple</div>
                      <div className="text-base font-bold text-slate-900">
                        {(group.meanProp * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Pond. por precisión (1/SE²)</div>
                      <div className="text-base font-bold text-indigo-700">
                        {(group.ivwProp * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-3">
                    {group.members.map((m) => (
                      <span
                        key={m.department}
                        className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded"
                      >
                        {m.department} ({(m.proportion * 100).toFixed(1)}%)
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECCIÓN 5: COMPARADOR LOG-ODDS Y ODDS RATIO */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                6. Comparador Departamental (Log-Odds y Odds Ratio)
              </h2>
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

        {/* SECCIÓN 6: TABLA COMPLETA REPRODUCIBLE */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                7. Tabla Completa Reproducible (ECH 2025)
              </h2>
              <p className="text-sm text-slate-600">
                Proporción HMD, error estándar (SE), IC 95% y régimen territorial ({sortedDepartments.length} de 19 departamentos).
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

          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Departamento</th>
                  <th className="py-2 px-3">Régimen Territorial</th>
                  <th className="py-2 px-3">Proporción HMD</th>
                  <th className="py-2 px-3">SE</th>
                  <th className="py-2 px-3">IC 95% Inferior</th>
                  <th className="py-2 pl-3">IC 95% Superior</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-xs sm:text-sm">
                {sortedDepartments.map((d) => (
                  <tr
                    key={d.department}
                    onClick={() => setDeptA(d.department)}
                    className="hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="py-2 pr-4 font-sans font-medium text-slate-900">{d.department}</td>
                    <td className="py-2 px-3 font-sans text-xs text-slate-600">{d.regime}</td>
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
