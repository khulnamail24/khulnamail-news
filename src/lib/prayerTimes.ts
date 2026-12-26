export interface PrayerCity {
  id: string;
  nameBn: string;
  lat: number;
  lng: number;
}

export const BD_PRAYER_CITIES: PrayerCity[] = [
  { id: "khulna", nameBn: "খুলনা", lat: 22.8456, lng: 89.5403 },
  { id: "dhaka", nameBn: "ঢাকা", lat: 23.8103, lng: 90.4125 },
  { id: "chattogram", nameBn: "চট্টগ্রাম", lat: 22.3569, lng: 91.7832 },
  { id: "rajshahi", nameBn: "রাজশাহী", lat: 24.3745, lng: 88.6042 },
  { id: "sylhet", nameBn: "সিলেট", lat: 24.8949, lng: 91.8687 },
  { id: "barishal", nameBn: "বরিশাল", lat: 22.701, lng: 90.3535 },
  { id: "rangpur", nameBn: "রংপুর", lat: 25.7439, lng: 89.2752 },
  { id: "mymensingh", nameBn: "ময়মনসিংহ", lat: 24.7471, lng: 90.4203 },
];

export const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export const BN_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

export const BN_WEEKDAYS_FULL = [
  "রবিবার",
  "সোমবার",
  "মঙ্গলবার",
  "বুধবার",
  "বৃহস্পতিবার",
  "শুক্রবার",
  "শনিবার",
];

export function toBanglaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)] ?? digit);
}

export interface FormattedPrayerTime {
  timeBn: string;
  periodBn: string;
  minutesFromMidnight: number;
}

export interface BangladeshPrayerSchedule {
  fajr: FormattedPrayerTime;
  sunrise: FormattedPrayerTime;
  dhuhr: FormattedPrayerTime;
  asr: FormattedPrayerTime;
  maghrib: FormattedPrayerTime;
  isha: FormattedPrayerTime;
}

export interface DhakaDateParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  minutesNow: number;
  isoDate: string; // YYYY-MM-DD
  weekdayBn: string;
  formattedDateBn: string;
}

export function getDhakaDateParts(now: Date = new Date()): DhakaDateParts {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(now);
  const getNum = (type: Intl.DateTimeFormatPartTypes, fallback: number) => {
    const raw = parts.find((p) => p.type === type)?.value;
    const parsed = raw ? Number.parseInt(raw, 10) : Number.NaN;
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  const year = getNum("year", 2026);
  const month = getNum("month", 1);
  const day = getNum("day", 1);
  const hour = getNum("hour", 0) % 24;
  const minute = getNum("minute", 0);
  const minutesNow = hour * 60 + minute;

  const isoDate = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const weekdayIndex = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const weekdayBn = BN_WEEKDAYS_FULL[weekdayIndex] ?? "";
  const monthBn = BN_MONTHS[month - 1] ?? "";
  const formattedDateBn = `${weekdayBn}, ${toBanglaDigits(day)} ${monthBn} ${toBanglaDigits(year)}`;

  return {
    year,
    month,
    day,
    minutesNow,
    isoDate,
    weekdayBn,
    formattedDateBn,
  };
}

export function formatIsoDateBangla(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return "";
  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) return "";
  const weekdayIndex = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const weekdayBn = BN_WEEKDAYS_FULL[weekdayIndex] ?? "";
  const monthBn = BN_MONTHS[month - 1] ?? "";
  return `${weekdayBn}, ${toBanglaDigits(day)} ${monthBn} ${toBanglaDigits(year)}`;
}

function getPeriodBn(minutesFromMidnight: number): string {
  const normalized = ((Math.round(minutesFromMidnight) % 1440) + 1440) % 1440;
  const hour = Math.floor(normalized / 60);
  if (hour >= 4 && hour < 6) return "ভোর";
  if (hour >= 6 && hour < 12) return "সকাল";
  if (hour >= 12 && hour < 15) return "দুপুর";
  if (hour >= 15 && hour < 17) return "বিকেল";
  if (hour >= 17 && hour < 19) return "সন্ধ্যা";
  return "রাত";
}

export function formatBanglaTime12h(minutesFromMidnight: number): FormattedPrayerTime {
  const normalized = ((Math.round(minutesFromMidnight) % 1440) + 1440) % 1440;
  const hour24 = Math.floor(normalized / 60);
  const minute = normalized % 60;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const timeBn = `${toBanglaDigits(hour12)}:${toBanglaDigits(String(minute).padStart(2, "0"))}`;
  return {
    timeBn,
    periodBn: getPeriodBn(normalized),
    minutesFromMidnight: normalized,
  };
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

function fixAngle(angle: number): number {
  return angle - 360 * Math.floor(angle / 360);
}

function fixHour(hour: number): number {
  return hour - 24 * Math.floor(hour / 24);
}

function toJulianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    B -
    1524.5
  );
}

function sunPosition(jd: number): { declination: number; equationOfTime: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(
    q + 1.915 * Math.sin(g * DEG_TO_RAD) + 0.02 * Math.sin(2 * g * DEG_TO_RAD)
  );
  const e = 23.439 - 0.00000036 * D;
  const RA =
    Math.atan2(
      Math.cos(e * DEG_TO_RAD) * Math.sin(L * DEG_TO_RAD),
      Math.cos(L * DEG_TO_RAD)
    ) *
    RAD_TO_DEG /
    15;
  const equationOfTime = q / 15 - fixHour(RA);
  const declination =
    Math.asin(Math.sin(e * DEG_TO_RAD) * Math.sin(L * DEG_TO_RAD)) * RAD_TO_DEG;
  return { declination, equationOfTime };
}

function sunAngleTime(
  jd: number,
  lat: number,
  angle: number,
  isMorning: boolean
): number {
  const { declination } = sunPosition(jd);
  const latRad = lat * DEG_TO_RAD;
  const declRad = declination * DEG_TO_RAD;
  const cosVal =
    (-Math.sin(angle * DEG_TO_RAD) - Math.sin(latRad) * Math.sin(declRad)) /
    (Math.cos(latRad) * Math.cos(declRad));
  const clamped = Math.max(-1, Math.min(1, cosVal));
  const t = (Math.acos(clamped) * RAD_TO_DEG) / 15;
  return isMorning ? -t : t;
}

function asrTimeOffset(jd: number, lat: number, shadowFactor: number): number {
  const { declination } = sunPosition(jd);
  const angle =
    -Math.atan(
      1 / (shadowFactor + Math.tan(Math.abs(lat - declination) * DEG_TO_RAD))
    ) * RAD_TO_DEG;
  return sunAngleTime(jd, lat, angle, false);
}

/**
 * Calculates daily prayer times for Bangladesh (UTC+6) using the
 * Islamic Foundation Bangladesh / Karachi convention:
 * Fajr 18°, Isha 18°, Hanafi Asr (shadow factor 2),
 * Sunrise 0.833°, Dhuhr +1 min, Maghrib +2 min.
 */
export function calculateBangladeshPrayerTimes(
  year: number,
  month: number,
  day: number,
  lat: number,
  lng: number
): BangladeshPrayerSchedule {
  const tzOffset = 6; // Bangladesh Standard Time (UTC+6)
  const baseJd = toJulianDate(year, month, day) - lng / (15 * 24);
  const { equationOfTime } = sunPosition(baseJd + 0.5);
  const midDayUtc = fixHour(12 - equationOfTime);
  const midDayLocal = midDayUtc + tzOffset - lng / 15;

  const fajrHours = midDayLocal + sunAngleTime(baseJd + 0.25, lat, 18, true);
  const sunriseHours = midDayLocal + sunAngleTime(baseJd + 0.25, lat, 0.833, true);
  const dhuhrHours = midDayLocal + 1 / 60;
  const asrHours = midDayLocal + asrTimeOffset(baseJd + 0.65, lat, 2);
  const sunsetHours = midDayLocal + sunAngleTime(baseJd + 0.75, lat, 0.833, false);
  const maghribHours = sunsetHours + 2 / 60;
  const ishaHours = midDayLocal + sunAngleTime(baseJd + 0.85, lat, 18, false);

  return {
    fajr: formatBanglaTime12h(fajrHours * 60),
    sunrise: formatBanglaTime12h(sunriseHours * 60),
    dhuhr: formatBanglaTime12h(dhuhrHours * 60),
    asr: formatBanglaTime12h(asrHours * 60),
    maghrib: formatBanglaTime12h(maghribHours * 60),
    isha: formatBanglaTime12h(ishaHours * 60),
  };
}
