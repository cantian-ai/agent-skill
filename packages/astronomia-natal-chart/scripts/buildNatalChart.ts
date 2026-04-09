#!/usr/bin/env node

import coord from "astronomia/coord";
import data from "astronomia/data";
import elliptic from "astronomia/elliptic";
import julian from "astronomia/julian";
import moonposition from "astronomia/moonposition";
import nutation from "astronomia/nutation";
import planetposition from "astronomia/planetposition";
import sidereal from "astronomia/sidereal";
import solar from "astronomia/solar";

type OutputFormat = "markdown" | "json";

type CliOptions = {
  datetime: string;
  latitude: number;
  longitude: number;
  orb: number;
  format: OutputFormat;
};

type BodyPosition = {
  name: string;
  longitudeDeg: number;
  sign: string;
  signDegree: number;
  house: number;
};

type Aspect = {
  left: string;
  right: string;
  type: string;
  orb: number;
};

const SIGNS = ["白羊", "金牛", "双子", "巨蟹", "狮子", "处女", "天秤", "天蝎", "射手", "摩羯", "水瓶", "双鱼"];

const ASPECTS = [
  { name: "合相", angle: 0 },
  { name: "六合", angle: 60 },
  { name: "刑相", angle: 90 },
  { name: "拱相", angle: 120 },
  { name: "冲相", angle: 180 },
];

const DEG = Math.PI / 180;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function printUsage(): void {
  console.log(`Build a natal chart with astronomia.

Usage:
  node scripts/buildNatalChart.ts --datetime <ISO8601-with-timezone> --lat <latitude> --lon <longitude> [--orb <deg>] [--format <markdown|json>]

Options:
  --datetime  Required. ISO 8601 datetime with timezone, e.g. 1990-05-15T14:30:00+08:00.
  --lat       Required. Latitude in degrees. Range: -90..90.
  --lon       Required. Longitude in degrees (East positive, West negative). Range: -180..180.
  --orb       Optional. Aspect orb in degrees. Range: 0..12. Default: 6.
  --format    Optional. markdown | json. Default: markdown.
  --help      Print this help message.
`);
}

function parseArgs(argv: string[]): CliOptions {
  const args = argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    printUsage();
    process.exit(0);
  }

  const raw: Record<string, string> = {};
  for (let i = 0; i < args.length; i += 1) {
    const key = args[i];
    if (!key.startsWith("--")) {
      fail(`Invalid argument: ${key}`);
    }

    const name = key.slice(2);
    if (!["datetime", "lat", "lon", "orb", "format"].includes(name)) {
      fail(`Unknown option: --${name}`);
    }

    const value = args[i + 1];
    if (!value || value.startsWith("--")) {
      fail(`Option --${name} requires a value.`);
    }

    raw[name] = value.trim();
    i += 1;
  }

  const datetime = raw.datetime;
  if (!datetime) {
    fail("--datetime is required.");
  }

  // Require explicit timezone to avoid accidental local-time ambiguity.
  if (!/[zZ]|[+\-]\d{2}:\d{2}$/.test(datetime)) {
    fail("--datetime must include timezone offset or Z, e.g. 1990-05-15T14:30:00+08:00.");
  }

  const latitude = Number.parseFloat(raw.lat ?? "");
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    fail(`Invalid --lat: ${raw.lat}. Allowed range: -90..90.`);
  }

  const longitude = Number.parseFloat(raw.lon ?? "");
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    fail(`Invalid --lon: ${raw.lon}. Allowed range: -180..180.`);
  }

  const orbRaw = raw.orb ?? "6";
  const orb = Number.parseFloat(orbRaw);
  if (!Number.isFinite(orb) || orb < 0 || orb > 12) {
    fail(`Invalid --orb: ${orbRaw}. Allowed range: 0..12.`);
  }

  const formatRaw = raw.format ?? "markdown";
  if (formatRaw !== "markdown" && formatRaw !== "json") {
    fail(`Invalid --format: ${formatRaw}. Allowed values: markdown|json.`);
  }

  return {
    datetime,
    latitude,
    longitude,
    orb,
    format: formatRaw,
  };
}

function normalizeDegrees(value: number): number {
  const mod = value % 360;
  return mod < 0 ? mod + 360 : mod;
}

function normalizeRadians(value: number): number {
  return normalizeDegrees(value / DEG) * DEG;
}

function shortestSignedRadians(diff: number): number {
  const twoPi = 2 * Math.PI;
  let d = diff % twoPi;
  if (d > Math.PI) d -= twoPi;
  if (d < -Math.PI) d += twoPi;
  return d;
}

function longitudeToSign(longitudeDeg: number): { sign: string; signDegree: number; signIndex: number } {
  const normalized = normalizeDegrees(longitudeDeg);
  const signIndex = Math.floor(normalized / 30) % 12;
  const signDegree = normalized - signIndex * 30;
  return {
    sign: SIGNS[signIndex],
    signDegree,
    signIndex,
  };
}

function fmtDeg(value: number, digits = 2): string {
  return `${value.toFixed(digits)}°`;
}

function buildEarthPlanet(): InstanceType<typeof planetposition.Planet> {
  return new planetposition.Planet(data.vsop87Bearth);
}

function buildPlanetModels() {
  return {
    水星: new planetposition.Planet(data.vsop87Bmercury),
    金星: new planetposition.Planet(data.vsop87Bvenus),
    火星: new planetposition.Planet(data.vsop87Bmars),
    木星: new planetposition.Planet(data.vsop87Bjupiter),
    土星: new planetposition.Planet(data.vsop87Bsaturn),
    天王星: new planetposition.Planet(data.vsop87Buranus),
    海王星: new planetposition.Planet(data.vsop87Bneptune),
  };
}

function toJulianEphemerisDay(date: Date): number {
  const cal = new julian.Calendar(date);
  return cal.toJDE();
}

function localSiderealRadians(jdUt: number, longitudeDeg: number): number {
  const gstSeconds = sidereal.apparent(jdUt);
  const gstRadians = (gstSeconds / 86400) * 2 * Math.PI;
  return normalizeRadians(gstRadians + longitudeDeg * DEG);
}

function eclipticLongitudeToAltitude(
  lambdaRad: number,
  epsilonRad: number,
  latitudeRad: number,
  lstRad: number,
): { altitude: number; hourAngle: number } {
  const eq = new coord.Ecliptic(lambdaRad, 0).toEquatorial(epsilonRad);
  const hourAngle = shortestSignedRadians(lstRad - eq.ra);
  const sinAlt =
    Math.sin(latitudeRad) * Math.sin(eq.dec) +
    Math.cos(latitudeRad) * Math.cos(eq.dec) * Math.cos(hourAngle);
  const altitude = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  return { altitude, hourAngle };
}

function findAscendant(epsilonRad: number, latitudeDeg: number, lstRad: number): number {
  const latitudeRad = latitudeDeg * DEG;
  const steps = 1440;
  let bestLambda = 0;

  for (let i = 0; i < steps; i += 1) {
    const left = (i / steps) * 2 * Math.PI;
    const right = ((i + 1) / steps) * 2 * Math.PI;
    const l = eclipticLongitudeToAltitude(left, epsilonRad, latitudeRad, lstRad);
    const r = eclipticLongitudeToAltitude(right, epsilonRad, latitudeRad, lstRad);

    if (l.hourAngle >= 0 || r.hourAngle >= 0) {
      continue;
    }

    if (l.altitude === 0) {
      return normalizeRadians(left);
    }

    if (l.altitude * r.altitude > 0) {
      continue;
    }

    let lo = left;
    let hi = right;
    for (let j = 0; j < 40; j += 1) {
      const mid = (lo + hi) / 2;
      const m = eclipticLongitudeToAltitude(mid, epsilonRad, latitudeRad, lstRad);
      const loAlt = eclipticLongitudeToAltitude(lo, epsilonRad, latitudeRad, lstRad).altitude;
      if (loAlt * m.altitude <= 0) {
        hi = mid;
      } else {
        lo = mid;
      }
      bestLambda = mid;
    }
    return normalizeRadians(bestLambda);
  }

  fail("Failed to compute ascendant for the given datetime/location.");
}

function findMidheaven(epsilonRad: number, lstRad: number): number {
  let bestLambda = 0;
  let bestAbsHourAngle = Number.POSITIVE_INFINITY;
  const steps = 3600;

  for (let i = 0; i < steps; i += 1) {
    const lambda = (i / steps) * 2 * Math.PI;
    const eq = new coord.Ecliptic(lambda, 0).toEquatorial(epsilonRad);
    const hourAngle = Math.abs(shortestSignedRadians(lstRad - eq.ra));
    if (hourAngle < bestAbsHourAngle) {
      bestAbsHourAngle = hourAngle;
      bestLambda = lambda;
    }
  }

  return normalizeRadians(bestLambda);
}

function computeBodies(
  jde: number,
  ascLongitudeDeg: number,
): { bodies: BodyPosition[]; rawLongitudes: Record<string, number> } {
  const earth = buildEarthPlanet();
  const otherPlanets = buildPlanetModels();
  const [deltaPsi, deltaEpsilon] = nutation.nutation(jde);
  const obliquity = nutation.meanObliquity(jde) + deltaEpsilon;

  const rawLongitudes: Record<string, number> = {};

  const sun = solar.apparentVSOP87(earth, jde);
  rawLongitudes["太阳"] = normalizeDegrees(sun.lon / DEG);

  const moon = moonposition.position(jde);
  rawLongitudes["月亮"] = normalizeDegrees((moon.lon + deltaPsi) / DEG);

  Object.entries(otherPlanets).forEach(([name, model]) => {
    const equ = elliptic.position(model, earth, jde);
    const ecl = new coord.Equatorial(equ.ra, equ.dec).toEcliptic(obliquity);
    rawLongitudes[name] = normalizeDegrees(ecl.lon / DEG);
  });

  const ascSignIndex = Math.floor(normalizeDegrees(ascLongitudeDeg) / 30) % 12;

  const bodies: BodyPosition[] = Object.entries(rawLongitudes)
    .map(([name, longitudeDeg]) => {
      const { sign, signDegree, signIndex } = longitudeToSign(longitudeDeg);
      const house = ((signIndex - ascSignIndex + 12) % 12) + 1;
      return {
        name,
        longitudeDeg,
        sign,
        signDegree,
        house,
      };
    })
    .sort((a, b) => a.longitudeDeg - b.longitudeDeg);

  return { bodies, rawLongitudes };
}

function computeAspects(rawLongitudes: Record<string, number>, orb: number): Aspect[] {
  const names = Object.keys(rawLongitudes);
  const aspects: Aspect[] = [];

  for (let i = 0; i < names.length; i += 1) {
    for (let j = i + 1; j < names.length; j += 1) {
      const left = names[i];
      const right = names[j];
      const a = rawLongitudes[left];
      const b = rawLongitudes[right];
      const diff = Math.abs(a - b);
      const shortest = Math.min(diff, 360 - diff);

      ASPECTS.forEach((aspect) => {
        const delta = Math.abs(shortest - aspect.angle);
        if (delta <= orb) {
          aspects.push({
            left,
            right,
            type: aspect.name,
            orb: delta,
          });
        }
      });
    }
  }

  return aspects.sort((a, b) => a.orb - b.orb);
}

function buildWholeSignHouses(ascLongitudeDeg: number): Array<{ house: number; sign: string; cusp: number }> {
  const ascSignIndex = Math.floor(normalizeDegrees(ascLongitudeDeg) / 30) % 12;
  const houses: Array<{ house: number; sign: string; cusp: number }> = [];
  for (let i = 0; i < 12; i += 1) {
    const signIndex = (ascSignIndex + i) % 12;
    houses.push({
      house: i + 1,
      sign: SIGNS[signIndex],
      cusp: signIndex * 30,
    });
  }
  return houses;
}

function toMarkdown(input: {
  options: CliOptions;
  utc: string;
  jde: number;
  ascDeg: number;
  mcDeg: number;
  houses: Array<{ house: number; sign: string; cusp: number }>;
  bodies: BodyPosition[];
  aspects: Aspect[];
}): string {
  const ascSign = longitudeToSign(input.ascDeg);
  const mcSign = longitudeToSign(input.mcDeg);

  const lines: string[] = [];
  lines.push("# 本命星盘（astronomia）");
  lines.push("");
  lines.push("## 输入参数");
  lines.push(`- 出生时间（原始）：${input.options.datetime}`);
  lines.push(`- 出生时间（UTC）：${input.utc}`);
  lines.push(`- 纬度：${input.options.latitude}`);
  lines.push(`- 经度：${input.options.longitude}`);
  lines.push(`- 容许度：${input.options.orb}°`);
  lines.push(`- 宫位制：Whole Sign（整宫制）`);
  lines.push(`- JDE：${input.jde.toFixed(6)}`);
  lines.push("");

  lines.push("## 关键角点");
  lines.push(`- ASC：${ascSign.sign} ${fmtDeg(ascSign.signDegree)}（黄经 ${fmtDeg(input.ascDeg)}）`);
  lines.push(`- MC：${mcSign.sign} ${fmtDeg(mcSign.signDegree)}（黄经 ${fmtDeg(input.mcDeg)}）`);
  lines.push("");

  lines.push("## 宫位（Whole Sign）");
  lines.push("| 宫位 | 宫头星座 | 宫头黄经 |\n|---|---|---|");
  input.houses.forEach((h) => {
    lines.push(`| ${h.house}宫 | ${h.sign} | ${fmtDeg(h.cusp, 0)} |`);
  });
  lines.push("");

  lines.push("## 行星位置");
  lines.push("| 天体 | 黄经 | 星座位置 | 宫位 |\n|---|---|---|---|");
  input.bodies.forEach((body) => {
    lines.push(`| ${body.name} | ${fmtDeg(body.longitudeDeg)} | ${body.sign} ${fmtDeg(body.signDegree)} | ${body.house}宫 |`);
  });
  lines.push("");

  lines.push("## 主要相位");
  if (input.aspects.length === 0) {
    lines.push("- 在当前容许度下未检测到主要相位。\n");
  } else {
    lines.push("| 天体A | 相位 | 天体B | 容许度 |\n|---|---|---|---|");
    input.aspects.forEach((a) => {
      lines.push(`| ${a.left} | ${a.type} | ${a.right} | ${fmtDeg(a.orb)} |`);
    });
    lines.push("");
  }

  lines.push("## 注意");
  lines.push("- 本脚本聚焦天文计算与结构化排盘，不直接生成占星解读文本。\n- 角点和宫位默认使用整宫制；若要 Placidus/Koch 等分宫，需额外实现对应算法。\n- 输入时间必须带时区（如 `+08:00` 或 `Z`），避免时区歧义导致盘面偏差。");

  return lines.join("\n");
}

function main(): void {
  const options = parseArgs(process.argv);
  const date = new Date(options.datetime);
  if (Number.isNaN(date.getTime())) {
    fail(`Invalid --datetime: ${options.datetime}`);
  }

  const jde = toJulianEphemerisDay(date);
  const jdUt = new julian.Calendar(date).toJD();
  const lstRad = localSiderealRadians(jdUt, options.longitude);

  const [deltaPsi, deltaEpsilon] = nutation.nutation(jde);
  const epsilon = nutation.meanObliquity(jde) + deltaEpsilon;

  const ascRad = findAscendant(epsilon, options.latitude, lstRad);
  const mcRad = findMidheaven(epsilon, lstRad);

  const ascDeg = normalizeDegrees(ascRad / DEG);
  const mcDeg = normalizeDegrees(mcRad / DEG);

  const houses = buildWholeSignHouses(ascDeg);
  const { bodies, rawLongitudes } = computeBodies(jde, ascDeg);
  const aspects = computeAspects(rawLongitudes, options.orb);

  const payload = {
    metadata: {
      datetimeInput: options.datetime,
      datetimeUTC: date.toISOString(),
      latitude: options.latitude,
      longitude: options.longitude,
      orb: options.orb,
      houseSystem: "whole-sign",
      jde,
      nutationLongitudeRad: deltaPsi,
    },
    angles: {
      ascendant: ascDeg,
      midheaven: mcDeg,
    },
    houses,
    bodies,
    aspects,
  };

  if (options.format === "json") {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const markdown = toMarkdown({
    options,
    utc: date.toISOString(),
    jde,
    ascDeg,
    mcDeg,
    houses,
    bodies,
    aspects,
  });
  console.log(markdown);
}

main();
