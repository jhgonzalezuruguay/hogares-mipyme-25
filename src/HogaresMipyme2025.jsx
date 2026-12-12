import React, { useEffect, useMemo, useState } from "react";

const DATASETS_BY_YEAR = {
  2023: {
    year: 2023,
    source: "ECH 2023",
    hmdProportion: 0.7700194,
    nonHmdProportion: 1 - 0.7700194,
    natCiLow: 0.7632368,
    natCiHigh: 0.7766646,
    universe: "Hogares con al menos un integrante ocupado",
    design: "ESTRED13 (estratos) + W_ANO (factores de expansión), svyciprop(..., method = 'logit', level = 0.95)",
    departments: [
      { department: "Artigas", proportion: 0.8848684, se: 0.020288388, ciLow: 0.8451032, ciHigh: 0.9246337, regime: "Agro-comercial y turismo", profile: "ECH 2023 · Frontera norte" },
      { department: "Maldonado", proportion: 0.8732004, se: 0.010749144, ciLow: 0.8521321, ciHigh: 0.8942687, regime: "Agro-comercial y turismo", profile: "ECH 2023 · Turismo y servicios" },
      { department: "Soriano", proportion: 0.8561253, se: 0.017987207, ciLow: 0.8208704, ciHigh: 0.8913802, regime: "Agro-comercial y turismo", profile: "ECH 2023 · Litoral / agro" },
      { department: "Cerro Largo", proportion: 0.8409796, se: 0.017832340, ciLow: 0.8060282, ciHigh: 0.8759310, regime: "Interior / litoral alta densidad", profile: "ECH 2023 · Interior norte/este" },
      { department: "Paysandú", proportion: 0.8398729, se: 0.017034421, ciLow: 0.8064854, ciHigh: 0.8732604, regime: "Interior / litoral alta densidad", profile: "ECH 2023 · Litoral" },
      { department: "Rivera", proportion: 0.8337155, se: 0.018408298, ciLow: 0.7976353, ciHigh: 0.8697958, regime: "Interior / litoral alta densidad", profile: "ECH 2023 · Frontera norte" },
      { department: "Florida", proportion: 0.8186478, se: 0.020820272, ciLow: 0.7778400, ciHigh: 0.8594555, regime: "Interior / litoral alta densidad", profile: "ECH 2023 · Centro-sur" },
      { department: "Salto", proportion: 0.8126134, se: 0.017957536, ciLow: 0.7774166, ciHigh: 0.8478101, regime: "Interior / litoral alta densidad", profile: "ECH 2023 · Litoral norte" },
      { department: "Durazno", proportion: 0.8012628, se: 0.023080538, ciLow: 0.7560250, ciHigh: 0.8465007, regime: "Matriz mixta intermedia", profile: "ECH 2023 · Centro" },
      { department: "Colonia", proportion: 0.7973572, se: 0.017263866, ciLow: 0.7635200, ciHigh: 0.8311944, regime: "Matriz mixta intermedia", profile: "ECH 2023 · Litoral / productivo" },
      { department: "Rocha", proportion: 0.7965674, se: 0.020321160, ciLow: 0.7567380, ciHigh: 0.8363969, regime: "Matriz mixta intermedia", profile: "ECH 2023 · Costa / este" },
      { department: "Flores", proportion: 0.7954860, se: 0.031533646, ciLow: 0.7336801, ciHigh: 0.8572920, regime: "Matriz mixta intermedia", profile: "ECH 2023 · Centro" },
      { department: "Tacuarembó", proportion: 0.7927970, se: 0.021454817, ciLow: 0.7507455, ciHigh: 0.8348484, regime: "Matriz mixta intermedia", profile: "ECH 2023 · Centro-norte" },
      { department: "Río Negro", proportion: 0.7901187, se: 0.021740981, ciLow: 0.7475063, ciHigh: 0.8327310, regime: "Matriz mixta intermedia", profile: "ECH 2023 · Litoral" },
      { department: "Treinta y Tres", proportion: 0.7811004, se: 0.025809782, ciLow: 0.7305132, ciHigh: 0.8316876, regime: "Matriz mixta intermedia", profile: "ECH 2023 · Este" },
      { department: "San José", proportion: 0.7749969, se: 0.021043232, ciLow: 0.7337522, ciHigh: 0.8162417, regime: "Matriz mixta intermedia", profile: "ECH 2023 · Cercanía metropolitana" },
      { department: "Canelones", proportion: 0.7717080, se: 0.009009647, ciLow: 0.7540491, ciHigh: 0.7893669, regime: "Administrativo metropolitano", profile: "ECH 2023 · Área metropolitana" },
      { department: "Lavalleja", proportion: 0.7562519, se: 0.026732113, ciLow: 0.7038569, ciHigh: 0.8086468, regime: "Outlier / alta especialización", profile: "ECH 2023 · Este / interior" },
      { department: "Montevideo", proportion: 0.7159630, se: 0.005692875, ciLow: 0.7048049, ciHigh: 0.7271210, regime: "Administrativo metropolitano", profile: "ECH 2023 · Patrón metropolitano" },
    ],
  },
  2024: {
    year: 2024,
    source: "ECH 2024",
    hmdProportion: 0.770,
    nonHmdProportion: 0.230,
    natCiLow: null,
    natCiHigh: null,
    universe: "Hogares con al menos un integrante ocupado",
    design: "ESTRED13 (estratos) + W_ANO (factores de expansión), svyciprop(..., method = 'logit', level = 0.95)",
    departments: [
      { department: "Cerro Largo", proportion: 0.8905802, se: 0.014858778, ciLow: 0.8614570, ciHigh: 0.9197034, regime: "Interior / litoral alta densidad", profile: "ECH 2024 · Interior norte/este" },
      { department: "Artigas", proportion: 0.8488961, se: 0.024210475, ciLow: 0.8014436, ciHigh: 0.8963487, regime: "Interior / litoral alta densidad", profile: "ECH 2024 · Frontera norte" },
      { department: "Soriano", proportion: 0.8408335, se: 0.019522726, ciLow: 0.8025690, ciHigh: 0.8790981, regime: "Agro-comercial y turismo", profile: "ECH 2024 · Litoral / agro" },
      { department: "Maldonado", proportion: 0.8402880, se: 0.011169526, ciLow: 0.8183958, ciHigh: 0.8621803, regime: "Agro-comercial y turismo", profile: "ECH 2024 · Turismo y servicios" },
      { department: "Salto", proportion: 0.8333529, se: 0.016651816, ciLow: 0.8007153, ciHigh: 0.8659904, regime: "Interior / litoral alta densidad", profile: "ECH 2024 · Litoral norte" },
      { department: "Colonia", proportion: 0.8258637, se: 0.016657877, ciLow: 0.7932143, ciHigh: 0.8585131, regime: "Interior / litoral alta densidad", profile: "ECH 2024 · Litoral / productivo" },
      { department: "Rivera", proportion: 0.8230210, se: 0.019348358, ciLow: 0.7850982, ciHigh: 0.8609438, regime: "Interior / litoral alta densidad", profile: "ECH 2024 · Frontera norte" },
      { department: "Treinta y Tres", proportion: 0.8209547, se: 0.025178203, ciLow: 0.7716054, ciHigh: 0.8703040, regime: "Interior / litoral alta densidad", profile: "ECH 2024 · Este" },
      { department: "Río Negro", proportion: 0.8030858, se: 0.021045579, ciLow: 0.7618364, ciHigh: 0.8443351, regime: "Matriz mixta intermedia", profile: "ECH 2024 · Litoral" },
      { department: "Tacuarembó", proportion: 0.7944444, se: 0.019763128, ciLow: 0.7557087, ciHigh: 0.8331802, regime: "Matriz mixta intermedia", profile: "ECH 2024 · Centro-norte" },
      { department: "Flores", proportion: 0.7858447, se: 0.034441129, ciLow: 0.7183401, ciHigh: 0.8533493, regime: "Matriz mixta intermedia", profile: "ECH 2024 · Centro" },
      { department: "Paysandú", proportion: 0.7815428, se: 0.018723086, ciLow: 0.7448456, ciHigh: 0.8182401, regime: "Matriz mixta intermedia", profile: "ECH 2024 · Litoral" },
      { department: "San José", proportion: 0.7741456, se: 0.020269372, ciLow: 0.7344176, ciHigh: 0.8138736, regime: "Matriz mixta intermedia", profile: "ECH 2024 · Cercanía metropolitana" },
      { department: "Durazno", proportion: 0.7667646, se: 0.024053397, ciLow: 0.7196199, ciHigh: 0.8139093, regime: "Matriz mixta intermedia", profile: "ECH 2024 · Centro" },
      { department: "Canelones", proportion: 0.7651445, se: 0.009289216, ciLow: 0.7469376, ciHigh: 0.7833514, regime: "Administrativo metropolitano", profile: "ECH 2024 · Área metropolitana" },
      { department: "Florida", proportion: 0.7587692, se: 0.025009647, ciLow: 0.7097503, ciHigh: 0.8077881, regime: "Matriz mixta intermedia", profile: "ECH 2024 · Centro-sur" },
      { department: "Rocha", proportion: 0.7461012, se: 0.022078528, ciLow: 0.7028272, ciHigh: 0.7893751, regime: "Administrativo metropolitano", profile: "ECH 2024 · Costa / este" },
      { department: "Montevideo", proportion: 0.7293548, se: 0.005642933, ciLow: 0.7182946, ciHigh: 0.7404149, regime: "Administrativo metropolitano", profile: "ECH 2024 · Patrón metropolitano" },
      { department: "Lavalleja", proportion: 0.7263259, se: 0.027489335, ciLow: 0.6724468, ciHigh: 0.7802050, regime: "Outlier / alta especialización", profile: "ECH 2024 · Este / interior" },
    ],
  },
  2025: {
    year: 2025,
    source: "ECH 2025",
    hmdProportion: 0.776,
    nonHmdProportion: 0.224,
    natCiLow: null,
    natCiHigh: null,
    universe: "Hogares con al menos un integrante ocupado",
    design: "ESTRED13 (estratos) + W_ANO (factores de expansión), svyciprop(..., method = 'logit', level = 0.95)",
    departments: [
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
    ],
  },
};

const REGIME_META = {
  "Agro-comercial y turismo": {
    color: "#440154",
    badge: "bg-purple-100 text-purple-900 border-purple-200",
    description: "Servicios agrícolas descentralizados, logística familiar, turismo y actividad inmobiliaria.",
  },
  "Interior / litoral alta densidad": {
    color: "#3b528b",
    badge: "bg-indigo-100 text-indigo-900 border-indigo-200",
    description: "Alta proporción de hogares ocupados dependientes de unidades Mipyme.",
  },
  "Matriz mixta intermedia": {
    color: "#21918c",
    badge: "bg-teal-100 text-teal-900 border-teal-200",
    description: "Departamentos en torno al promedio nacional con combinación comercial, industrial y pública.",
  },
  "Administrativo metropolitano": {
    color: "#5ec962",
    badge: "bg-emerald-100 text-emerald-900 border-emerald-200",
    description: "Mayor peso relativo del sector público y grandes empresas que reduce la proporción Mipyme.",
  },
  "Outlier / alta especialización": {
    color: "#eab308",
    badge: "bg-amber-100 text-amber-900 border-amber-200",
    description: "Casos extremos o de mayor error estándar por tamaño muestral y estructura local.",
  },
};

// Rangos geográficos válidos aproximados [minLon, maxLon, minLat, maxLat] para filtrar polígonos/anillos mal etiquetados del GeoJSON
const DEPT_GEO_BOUNDS = {
  Rivera: [-56.4, -54.4, -32.1, -30.7],
  CerroLargo: [-55.6, -53.1, -33.2, -31.5],
  Rocha: [-54.8, -53.1, -34.8, -33.1],
  TreintayTres: [-55.3, -53.3, -33.6, -32.5],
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
  const maxP = 0.891;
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
  if (geometry.type === "MultiPolygon") {
    return geometry.coordinates.flat();
  }
  return [];
}

function isRingValidForDept(ring, deptKey) {
  if (!ring || ring.length < 3) return false;
  const bounds = DEPT_GEO_BOUNDS[deptKey];
  if (!bounds) return true;
  const [minLon, maxLon, minLat, maxLat] = bounds;
  let sumLon = 0;
  let sumLat = 0;
  let count = 0;
  ring.forEach(([lon, lat]) => {
    if (typeof lon === "number" && typeof lat === "number") {
      sumLon += lon;
      sumLat += lat;
      count += 1;
    }
  });
  if (!count) return false;
  const cLon = sumLon / count;
  const cLat = sumLat / count;
  return cLon >= minLon && cLon <= maxLon && cLat >= minLat && cLat <= maxLat;
}

function computeBounds(features) {
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;

  features.forEach((f) => {
    const props = f.properties || {};
    const rawName =
      props.NOMBRE ||
      props.nombre ||
      props.NAME_1 ||
      props.name ||
      props.departamento ||
      props.DEPTO ||
      "";
    const key = normalizeName(rawName);
    const rings = extractRings(f.geometry).filter((r) => isRingValidForDept(r, key));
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

function ringStats(ring, bounds) {
  if (!ring || ring.length < 3) return { area: 0, centroid: [260, 270] };
  const pts = ring.map(([lon, lat]) => projectPoint([lon, lat], bounds));
  let twiceArea = 0;
  let cx = 0;
  let cy = 0;

  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    const cross = x0 * y1 - x1 * y0;
    twiceArea += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  }

  const area = Math.abs(twiceArea) / 2;
  if (Math.abs(twiceArea) < 1e-6) {
    const avgX = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const avgY = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    return { area, centroid: [avgX, avgY] };
  }

  return {
    area,
    centroid: [cx / (3 * twiceArea), cy / (3 * twiceArea)],
  };
}

function buildCombinedDepartmentGeometry(features, bounds, deptKey) {
  let d = "";
  let maxArea = -1;
  let mainCentroid = null;

  features.forEach((feature) => {
    const rings = extractRings(feature.geometry).filter((r) =>
      isRingValidForDept(r, deptKey)
    );
    rings.forEach((ring) => {
      const stats = ringStats(ring, bounds);
      if (stats.area > maxArea) {
        maxArea = stats.area;
        mainCentroid = stats.centroid;
      }
      const cmds = ring.map(([lon, lat], idx) => {
        const [x, y] = projectPoint([lon, lat], bounds);
        return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      });
      d += `${cmds.join(" ")} Z `;
    });
  });

  return { d, centroid: mainCentroid };
}

export default function HogaresMipyme2025() {
  const [activeTab, setActiveTab] = useState("2023");
  const [sortBy, setSortBy] = useState("proportion_desc");
  const [filterText, setFilterText] = useState("");
  const [selectedRegime, setSelectedRegime] = useState("Todos");
  const [deptA, setDeptA] = useState("Artigas");
  const [deptB, setDeptB] = useState("Montevideo");
  const [hoveredDept, setHoveredDept] = useState(null);
  const [hoveredScatter, setHoveredScatter] = useState(null);
  const [geoFeatures, setGeoFeatures] = useState([]);
  const [mapStatus, setMapStatus] = useState("loading");

  const currentYear = activeTab === "2024" ? 2024 : activeTab === "2025" ? 2025 : 2023;
  const currentDataset = DATASETS_BY_YEAR[currentYear];
  const departmentsData = currentDataset.departments;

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
    departmentsData.forEach((d) => {
      map[normalizeName(d.department)] = d;
    });
    return map;
  }, [departmentsData]);

  const projectedFeatures = useMemo(() => {
    if (!geoFeatures.length) return [];
    const bounds = computeBounds(geoFeatures);
    const grouped = new Map();

    geoFeatures.forEach((feature, idx) => {
      const props = feature.properties || {};
      const rawName =
        props.NOMBRE ||
        props.nombre ||
        props.NAME_1 ||
        props.name ||
        props.departamento ||
        props.DEPTO ||
        `Depto ${idx + 1}`;
      const norm = normalizeName(rawName);
      const matched = deptByNorm[norm];
      const deptName = matched ? matched.department : rawName;
      const key = matched ? normalizeName(matched.department) : norm;

      if (!grouped.has(key)) {
        grouped.set(key, {
          key,
          deptName,
          data: matched || null,
          features: [],
        });
      }
      grouped.get(key).features.push(feature);
    });

    return Array.from(grouped.values())
      .map((entry) => {
        const { d, centroid } = buildCombinedDepartmentGeometry(
          entry.features,
          bounds,
          entry.key
        );
        return {
          id: entry.key,
          deptName: entry.deptName,
          data: entry.data,
          d,
          centroid,
        };
      })
      .filter((item) => Boolean(item.d) && Boolean(item.centroid));
  }, [geoFeatures, deptByNorm]);

  const comparisonRows = useMemo(() => {
    const map2023 = {};
    const map2024 = {};
    DATASETS_BY_YEAR[2023].departments.forEach((d) => {
      map2023[d.department] = d;
    });
    DATASETS_BY_YEAR[2024].departments.forEach((d) => {
      map2024[d.department] = d;
    });

    return DATASETS_BY_YEAR[2025].departments.map((d25) => {
      const d23 = map2023[d25.department];
      const d24 = map2024[d25.department];
      const p23 = d23 ? d23.proportion : d25.proportion;
      const p24 = d24 ? d24.proportion : d25.proportion;
      const p25 = d25.proportion;
      const delta24vs23 = (p24 - p23) * 100;
      const delta25vs24 = (p25 - p24) * 100;
      const delta25vs23 = (p25 - p23) * 100;
      return {
        department: d25.department,
        p23,
        p24,
        p25,
        delta24vs23,
        delta25vs24,
        delta25vs23,
      };
    });
  }, []);

  const regimeSummaries = useMemo(() => {
    const order = Object.keys(REGIME_META);
    return order.map((regime) => {
      const members = departmentsData.filter((d) => d.regime === regime);
      const count = members.length;
      const meanProp = members.reduce((acc, d) => acc + d.proportion, 0) / (count || 1);
      const weightSum = members.reduce((acc, d) => acc + 1 / (d.se * d.se), 0);
      const ivwProp =
        members.reduce((acc, d) => acc + d.proportion / (d.se * d.se), 0) / (weightSum || 1);
      const minProp = count ? Math.min(...members.map((d) => d.proportion)) : 0;
      const maxProp = count ? Math.max(...members.map((d) => d.proportion)) : 0;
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
  }, [departmentsData]);

  const sortedDepartments = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    const filtered = departmentsData.filter((d) => {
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
  }, [departmentsData, sortBy, filterText, selectedRegime]);

  const sortedByGap = useMemo(() => {
    return [...departmentsData]
      .map((d) => ({
        ...d,
        gapPp: (d.proportion - currentDataset.hmdProportion) * 100,
      }))
      .sort((a, b) => b.gapPp - a.gapPp);
  }, [departmentsData, currentDataset.hmdProportion]);

  const minMaxDept = useMemo(() => {
    const sorted = [...departmentsData].sort((a, b) => a.proportion - b.proportion);
    const lowest = sorted[0];
    const highest = sorted[sorted.length - 1];
    const spreadPp = ((highest.proportion - lowest.proportion) * 100).toFixed(1);
    return { lowest, highest, spreadPp };
  }, [departmentsData]);

  const itemA = useMemo(
    () => departmentsData.find((d) => d.department === deptA) || departmentsData[0],
    [departmentsData, deptA]
  );
  const itemB = useMemo(
    () => departmentsData.find((d) => d.department === deptB) || departmentsData[17],
    [departmentsData, deptB]
  );

  const activeMapDept = useMemo(() => {
    if (hoveredDept) {
      return departmentsData.find((d) => d.department === hoveredDept) || itemA;
    }
    return itemA;
  }, [hoveredDept, departmentsData, itemA]);

  const oddsA = toOdds(itemA.proportion);
  const oddsB = toOdds(itemB.proportion);
  const logOddsA = toLogOdds(itemA.proportion);
  const logOddsB = toLogOdds(itemB.proportion);
  const oddsRatio = oddsA / oddsB;
  const diffPp = (itemA.proportion - itemB.proportion) * 100;

  const forestMin = 0.55;
  const forestMax = 0.95;
  const toForestPct = (val) =>
    Math.min(Math.max(((val - forestMin) / (forestMax - forestMin)) * 100, 0), 100);
  const natForestX = toForestPct(currentDataset.hmdProportion);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Encuesta Continua de Hogares · {activeTab === "compare" ? "ECH 2023, 2024 y 2025" : currentDataset.source} · Uruguay
              </p>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mt-1">
                Hogares Mipyme Dependientes (HMD) por Departamento
              </h1>
              <p className="text-sm text-slate-700 mt-2 bg-indigo-50/70 border border-indigo-100 rounded-lg px-3 py-2">
                <strong>¿Qué es un Hogar Mipyme Dependiente (HMD)?</strong> Es todo hogar con al menos un integrante ocupado que trabaja en el sector de las micro, pequeñas y medianas empresas (Mipymes), sobre el universo de hogares con al menos un miembro ocupado en Uruguay.
              </p>
            </div>

            <div className="bg-slate-100 rounded-xl px-4 py-3 text-xs text-slate-700 max-w-sm">
              <div className="font-semibold text-slate-900">Universo y diseño muestral</div>
              <div className="mt-0.5">{currentDataset.universe}</div>
              <div className="mt-0.5 text-slate-500">{currentDataset.design}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setActiveTab("2023")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                activeTab === "2023"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              ECH 2023 (77,0%)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("2024")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                activeTab === "2024"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              ECH 2024 (77,0%)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("2025")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                activeTab === "2025"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              ECH 2025 (77,6%)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("compare")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                activeTab === "compare"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Comparativa 2023 – 2025
            </button>
          </div>

          {activeTab === "compare" ? (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-5">
              <div className="rounded-xl bg-slate-100 border border-slate-200 p-4">
                <div className="text-xs font-medium text-slate-600">Nacional ECH 2023</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">
                  {(DATASETS_BY_YEAR[2023].hmdProportion * 100).toFixed(1)}%
                </div>
                <div className="text-xs text-slate-500 mt-1">IC 95%: [76,3% – 77,7%]</div>
              </div>

              <div className="rounded-xl bg-slate-100 border border-slate-200 p-4">
                <div className="text-xs font-medium text-slate-600">Nacional ECH 2024</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">
                  {(DATASETS_BY_YEAR[2024].hmdProportion * 100).toFixed(1)}%
                </div>
                <div className="text-xs text-slate-500 mt-1">No-HMD: 23,0%</div>
              </div>

              <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-4">
                <div className="text-xs font-medium text-indigo-700">Nacional ECH 2025</div>
                <div className="text-2xl font-bold text-indigo-950 mt-1">
                  {(DATASETS_BY_YEAR[2025].hmdProportion * 100).toFixed(1)}%
                </div>
                <div className="text-xs text-indigo-700 mt-1">No-HMD: 22,4%</div>
              </div>

              <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4">
                <div className="text-xs font-medium text-emerald-700">Variación 2025 vs. 2023</div>
                <div className="text-2xl font-bold text-emerald-950 mt-1">
                  +{((DATASETS_BY_YEAR[2025].hmdProportion - DATASETS_BY_YEAR[2023].hmdProportion) * 100).toFixed(1)} p.p.
                </div>
                <div className="text-xs text-emerald-700 mt-1">
                  OR 25/23: {(toOdds(DATASETS_BY_YEAR[2025].hmdProportion) / toOdds(DATASETS_BY_YEAR[2023].hmdProportion)).toFixed(2)}x
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
              <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-4">
                <div className="text-xs font-medium text-indigo-700">
                  Proporción Nacional HMD ({currentDataset.source})
                </div>
                <div className="text-3xl font-bold text-indigo-950 mt-1">
                  {(currentDataset.hmdProportion * 100).toFixed(1)}%
                </div>
                <div className="text-xs text-indigo-700 mt-1">
                  {currentDataset.natCiLow && currentDataset.natCiHigh
                    ? `IC 95%: [${(currentDataset.natCiLow * 100).toFixed(1)}% – ${(currentDataset.natCiHigh * 100).toFixed(1)}%]`
                    : "Al menos 1 integrante ocupado en Mipyme"}
                </div>
              </div>

              <div className="rounded-xl bg-slate-100 border border-slate-200 p-4">
                <div className="text-xs font-medium text-slate-600">Hogares No-HMD (Nacional)</div>
                <div className="text-3xl font-bold text-slate-900 mt-1">
                  {(currentDataset.nonHmdProportion * 100).toFixed(1)}%
                </div>
                <div className="text-xs text-slate-600 mt-1">Sin integrantes ocupados en el sector Mipyme</div>
              </div>

              <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4">
                <div className="text-xs font-medium text-emerald-700">Rango Departamental Observado</div>
                <div className="text-xl font-bold text-emerald-950 mt-1">
                  {(minMaxDept.lowest.proportion * 100).toFixed(1)}% ({minMaxDept.lowest.department}) –{" "}
                  {(minMaxDept.highest.proportion * 100).toFixed(1)}% ({minMaxDept.highest.department})
                </div>
                <div className="text-xs text-emerald-700 mt-1">
                  Brecha máxima de {minMaxDept.spreadPp} puntos porcentuales
                </div>
              </div>
            </div>
          )}
        </header>

        {activeTab === "compare" ? (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Comparativa Departamental: ECH 2023 vs. ECH 2024 vs. ECH 2025
              </h2>
              <p className="text-sm text-slate-600">
                Evolución de la proporción HMD y variaciones en puntos porcentuales (p.p.) en los 19 departamentos.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2 pr-4">Departamento</th>
                    <th className="py-2 px-3">ECH 2023</th>
                    <th className="py-2 px-3">ECH 2024</th>
                    <th className="py-2 px-3">ECH 2025</th>
                    <th className="py-2 px-3">Δ 24–23</th>
                    <th className="py-2 px-3">Δ 25–24</th>
                    <th className="py-2 pl-3">Δ 25–23</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-xs sm:text-sm">
                  {comparisonRows.map((row) => (
                    <tr key={row.department} className="hover:bg-slate-50">
                      <td className="py-2 pr-4 font-sans font-medium text-slate-900">{row.department}</td>
                      <td className="py-2 px-3 text-slate-700">{(row.p23 * 100).toFixed(1)}%</td>
                      <td className="py-2 px-3 text-slate-700">{(row.p24 * 100).toFixed(1)}%</td>
                      <td className="py-2 px-3 font-semibold text-indigo-700">{(row.p25 * 100).toFixed(1)}%</td>
                      <td className={`py-2 px-3 ${row.delta24vs23 >= 0 ? "text-emerald-700" : "text-amber-700"}`}>
                        {row.delta24vs23 >= 0 ? `+${row.delta24vs23.toFixed(1)}` : row.delta24vs23.toFixed(1)}
                      </td>
                      <td className={`py-2 px-3 ${row.delta25vs24 >= 0 ? "text-emerald-700" : "text-amber-700"}`}>
                        {row.delta25vs24 >= 0 ? `+${row.delta25vs24.toFixed(1)}` : row.delta25vs24.toFixed(1)}
                      </td>
                      <td className={`py-2 pl-3 font-semibold ${row.delta25vs23 >= 0 ? "text-emerald-700" : "text-amber-700"}`}>
                        {row.delta25vs23 >= 0 ? `+${row.delta25vs23.toFixed(1)}` : row.delta25vs23.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <>
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  1. Mapa Departamental de Uruguay · {currentDataset.source}
                </h2>
                <p className="text-sm text-slate-600">
                  Pasá el cursor sobre un departamento para ver su intervalo de confianza o hacé clic para cargarlo como Depto A.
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
                      aria-label={`Mapa departamental de Uruguay con proporciones HMD ${currentDataset.source}`}
                    >
                      {projectedFeatures.map((item) => {
                        const prop = item.data ? item.data.proportion : currentDataset.hmdProportion;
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
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                          {hoveredDept ? "Departamento inspeccionado" : "Departamento seleccionado (Depto A)"}
                        </span>
                        <span className="text-xs font-mono bg-white px-2 py-0.5 rounded border border-indigo-100 text-indigo-800">
                          {currentDataset.source}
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
                        <span>≥ 85,0% · Alta dependencia Mipyme</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded" style={{ backgroundColor: "#3b528b" }} />
                        <span>81,0% – 84,9% · Alta densidad interior/litoral</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded" style={{ backgroundColor: "#21918c" }} />
                        <span>77,0% – 80,9% · Franja intermedia</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded" style={{ backgroundColor: "#5ec962" }} />
                        <span>72,0% – 76,9% · Metropolitano / costa</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded border border-slate-300" style={{ backgroundColor: "#fde725" }} />
                        <span>&lt; 72,0% · Valores mínimos observados</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    2. Forest Plot: IC 95% vs. Promedio Nacional ({currentDataset.source})
                  </h2>
                  <p className="text-sm text-slate-600">
                    Estimación puntual y rango al 95% (escala 55% – 95%). Línea roja:{" "}
                    <strong className="text-rose-600">
                      {(currentDataset.hmdProportion * 100).toFixed(1)}% nacional
                    </strong>.
                  </p>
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

                {departmentsData.map((d) => {
                  const leftPct = toForestPct(d.ciLow);
                  const rightPct = toForestPct(d.ciHigh);
                  const pointPct = toForestPct(d.proportion);
                  const aboveNat = d.ciLow > currentDataset.hmdProportion;
                  const belowNat = d.ciHigh < currentDataset.hmdProportion;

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
                        <div className="absolute inset-0 flex justify-between pointer-events-none">
                          <span className="border-l border-slate-100 h-full" />
                          <span className="border-l border-slate-100 h-full" />
                          <span className="border-l border-slate-100 h-full" />
                          <span className="border-l border-slate-100 h-full" />
                          <span className="border-l border-slate-100 h-full" />
                        </div>
                        <div
                          className="absolute top-0 bottom-0 border-l-2 border-dashed border-rose-500 z-10 pointer-events-none"
                          style={{ left: `${natForestX}%` }}
                        />
                        <div
                          className="absolute h-0.5 bg-slate-500"
                          style={{
                            left: `${leftPct}%`,
                            width: `${Math.max(rightPct - leftPct, 0.5)}%`,
                          }}
                        />
                        <div
                          className="absolute w-0.5 h-2.5 bg-slate-600"
                          style={{ left: `${leftPct}%` }}
                        />
                        <div
                          className="absolute w-0.5 h-2.5 bg-slate-600"
                          style={{ left: `${rightPct}%` }}
                        />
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    3. Precisión Muestral (SE) vs. Proporción HMD
                  </h2>
                  <p className="text-sm text-slate-600">
                    Relación entre proporción HMD (eje X) y error estándar (eje Y) en {currentDataset.source}.
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl border border-slate-200 p-3">
                  <svg
                    viewBox="0 0 460 320"
                    className="w-full h-auto select-none"
                    role="img"
                    aria-label="Gráfico de dispersión entre proporción HMD y error estándar"
                  >
                    <line x1="52" y1="276" x2="440" y2="276" stroke="#94a3b8" strokeWidth="1" />
                    <line x1="52" y1="20" x2="52" y2="276" stroke="#94a3b8" strokeWidth="1" />

                    {[0, 0.01, 0.02, 0.03, 0.04, 0.05].map((seVal) => {
                      const y = 276 - (seVal / 0.05) * 256;
                      return (
                        <g key={seVal}>
                          <line x1="52" y1={y} x2="440" y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                          <text x="46" y={y + 3} textAnchor="end" fontSize="9" fill="#64748b" fontFamily="monospace">
                            {(seVal * 100).toFixed(0)}%
                          </text>
                        </g>
                      );
                    })}

                    {[0.65, 0.7, 0.75, 0.8, 0.85, 0.9].map((pVal) => {
                      const x = 52 + ((pVal - 0.64) / (0.91 - 0.64)) * 388;
                      return (
                        <g key={pVal}>
                          <line x1={x} y1="20" x2={x} y2="276" stroke="#e2e8f0" strokeDasharray="3 3" />
                          <text x={x} y="291" textAnchor="middle" fontSize="9" fill="#64748b" fontFamily="monospace">
                            {(pVal * 100).toFixed(0)}%
                          </text>
                        </g>
                      );
                    })}

                    {(() => {
                      const natX = 52 + ((currentDataset.hmdProportion - 0.64) / (0.91 - 0.64)) * 388;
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

                    {departmentsData.map((d) => {
                      const cx = 52 + ((d.proportion - 0.64) / (0.91 - 0.64)) * 388;
                      const cy = 276 - (d.se / 0.05) * 256;
                      const isFocus =
                        hoveredScatter === d.department ||
                        d.department === "Montevideo" ||
                        d.department === "Flores" ||
                        d.department === minMaxDept.highest.department;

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
                            <text x={cx} y={cy - 8} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0f172a">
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
                      const d = departmentsData.find((x) => x.department === hoveredScatter);
                      return d ? (
                        <span>
                          <strong>{d.department}:</strong> {(d.proportion * 100).toFixed(1)}% HMD · SE{" "}
                          {(d.se * 100).toFixed(2)}%
                        </span>
                      ) : null;
                    })()
                  ) : (
                    <span>
                      Pasá el cursor sobre un punto para inspeccionar proporción y error estándar en {currentDataset.source}.
                    </span>
                  )}
                </div>
              </section>

              <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    4. Brecha frente al Promedio Nacional ({(currentDataset.hmdProportion * 100).toFixed(1)}%)
                  </h2>
                  <p className="text-sm text-slate-600">
                    Diferencia en puntos porcentuales (p.p.) respecto al valor nacional de {currentDataset.source}.
                  </p>
                </div>

                <div className="space-y-1.5 max-h-[370px] overflow-y-auto pr-1">
                  {sortedByGap.map((d) => {
                    const isPos = d.gapPp >= 0;
                    const barWidthPct = Math.min((Math.abs(d.gapPp) / 13) * 50, 50);

                    return (
                      <div
                        key={d.department}
                        onClick={() => setDeptA(d.department)}
                        className="grid grid-cols-12 items-center text-xs py-1 px-1.5 rounded hover:bg-slate-50 cursor-pointer"
                      >
                        <div className="col-span-4 font-medium text-slate-800 truncate">{d.department}</div>
                        <div className="col-span-6 relative h-4 flex items-center">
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

            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    5. Agrupación por Perfil Territorial / Régimen ({currentDataset.source})
                  </h2>
                  <p className="text-sm text-slate-600">
                    Hacé clic en un grupo para filtrar la tabla inferior.
                  </p>
                </div>
                {selectedRegime !== "Todos" && (
                  <button
                    type="button"
                    onClick={() => setSelectedRegime("Todos")}
                    className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-1.5 hover:bg-indigo-100 self-start"
                  >
                    Mostrar todos ({selectedRegime} ×)
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {regimeSummaries.map((group) => {
                  const isSelected = selectedRegime === group.regime;
                  return (
                    <div
                      key={group.regime}
                      onClick={() => setSelectedRegime(isSelected ? "Todos" : group.regime)}
                      className={`rounded-xl border p-4 cursor-pointer transition-all ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${group.meta.badge}`}>
                          {group.count} {group.count === 1 ? "depto" : "deptos"}
                        </span>
                        {group.count > 0 && (
                          <span className="text-xs font-mono text-slate-500">
                            {(group.minProp * 100).toFixed(1)}% – {(group.maxProp * 100).toFixed(1)}%
                          </span>
                        )}
                      </div>

                      <h3 className="font-bold text-slate-900 mt-2">{group.regime}</h3>
                      <p className="text-xs text-slate-600 mt-1">{group.meta.description}</p>

                      {group.count > 0 ? (
                        <>
                          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 text-xs">
                            <div>
                              <div className="text-slate-500">Promedio simple</div>
                              <div className="text-base font-bold text-slate-900">
                                {(group.meanProp * 100).toFixed(1)}%
                              </div>
                            </div>
                            <div>
                              <div className="text-slate-500">Pond. precisión (1/SE²)</div>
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
                        </>
                      ) : (
                        <div className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100">
                          Sin departamentos asignados a este régimen en {currentDataset.source}.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    6. Comparador Departamental ({currentDataset.source} · Log-Odds y Odds Ratio)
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
                      {departmentsData.map((d) => (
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
                      {departmentsData.map((d) => (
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
                  <h2 className="text-lg font-bold text-slate-900">
                    7. Tabla Completa Reproducible ({currentDataset.source})
                  </h2>
                  <p className="text-sm text-slate-600">
                    Proporción HMD, error estándar (SE) e IC 95% ({sortedDepartments.length} de 19 departamentos).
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
          </>
        )}
      </div>
    </div>
  );
}
