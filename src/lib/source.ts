import type { Catalog, Category, Product } from './types';

export const SOURCE_ID = '1KXDCrMErS1ZjjJhxjTYqNax1bjWWl4peXv0eaLMlxVc';
export const SOURCE_URL = `https://docs.google.com/spreadsheets/d/${SOURCE_ID}/edit`;
export const CATEGORY_LABELS: Record<Category, string> = {
  iem: 'IEM', tws: 'TWS', 'half-in-ear': 'TWS tanpa karet', ows: 'Open-ear / OWS',
  'wireless-headphone': 'Headphone wireless', headphone: 'Headphone kabel',
  'wired-earphone': 'Earphone kabel', gaming: 'Headset gaming', 'dongle-dac': 'Dongle DAC',
  cable: 'Kabel', eartips: 'Eartips', 'desktop-dac': 'Desktop DAC', microphone: 'Mikrofon',
  'headphone-amp': 'Headphone amp', speaker: 'Speaker stereo', 'bluetooth-speaker': 'Speaker Bluetooth',
  soundbar: 'Soundbar', dap: 'DAP', soundcard: 'Soundcard', 'wireless-mic': 'Mic wireless',
};

type Field = 'value' | 'quality' | 'sound' | 'mic' | 'tuning' | 'driver' | 'battery' | 'codec' | 'anc' | 'multipoint' | 'group';
interface SheetSpec {
  sheet: string; gid: string; category: Category; expected: string;
  fields: Field[]; connections?: RegExp[]; scores?: string[]; secondaryPrice?: RegExp;
}
const tonal = ['Bass', 'Low mid', 'High mid', 'Treble', 'Vokal'];
const technical = ['Dinamika', 'Punch', 'Detail', 'Soundstage', 'Separasi'];
const headphoneScores = [...tonal, 'Teknis', 'Driver'];
const fieldHeaders: Record<Field, RegExp> = {
  value: /^value/, quality: /^(?:tier|rank|sound|sound4theprice)$/,
  sound: /^(?:totalsound|overallsound|overall|soundratesubjective)$/,
  mic: /^(?:mic(?:mictest|test(?:link(?:rank)?)?|input)?|microphone(?:linktest)?)$/,
  tuning: /^(?:soundtuning|tuningdefault|tuning)$/,
  driver: /^(?:dacchip|chip|driver|drivertype|typecapsule)$/,
  battery: /^battery(?:withoutanc)?$/, codec: /^(?:bluetoothcodec|codec|bluetooth)$/,
  anc: /^anc(?:anddb)?$/, multipoint: /^multipoint$/, group: /^type$/,
};
const scoreHeaders: Record<string, RegExp> = {
  Bass: /^bass$/, 'Low mid': /^lo(?:w)?mid$/, 'High mid': /^hi(?:gh)?mid$/, Treble: /^treble$/, Vokal: /^voc(?:al)?$/,
  Soundstage: /^(?:soundstage|stereoimagesoundstage)$/, Imaging: /^imaging$/,
  Separasi: /^(?:instrumentseparation|separationofinstruments|separation)$/, Timbre: /^timbre$/, Punch: /^punch$/,
  Detail: /^(?:detail|clarityresolution|claritydetail)$/, Teknis: /^technicality$/, Driver: /^driverquality$/, Dinamika: /^dynamics$/,
};
const normalizeHeader = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');
const priceHeader = /^(?:price.*|harga.*|link(?:and)?price|link(?:toped|tokped)harga)$/;

export const SHEETS: SheetSpec[] = [
  { sheet: 'IEM', gid: '0', category: 'iem', expected: 'iem', fields: ['value', 'quality', 'sound', 'driver'], connections: [/^kabel$/], scores: [...tonal, 'Soundstage', 'Imaging', 'Separasi', 'Timbre', 'Punch', 'Detail'] },
  { sheet: 'TWS', gid: '1388033389', category: 'tws', expected: 'tws', fields: ['value', 'quality', 'sound', 'mic', 'codec', 'battery', 'anc', 'tuning', 'multipoint'], scores: [...tonal, 'Soundstage', 'Separasi', 'Imaging', 'Timbre', 'Punch', 'Detail'] },
  { sheet: 'TWS NO KARET', gid: '217110824', category: 'half-in-ear', expected: 'tws', fields: ['value', 'quality', 'sound', 'mic', 'codec', 'battery', 'anc', 'multipoint'], scores: headphoneScores },
  { sheet: 'OWS', gid: '1716824495', category: 'ows', expected: 'tws', fields: ['value', 'sound', 'battery'], scores: [...tonal, 'Soundstage', 'Timbre', 'Driver'] },
  { sheet: 'W. Headphone', gid: '841974920', category: 'wireless-headphone', expected: 'headphone', fields: ['value', 'quality', 'sound', 'mic', 'tuning', 'codec', 'battery', 'anc', 'multipoint', 'driver'], secondaryPrice: /^shopee$/, connections: [/^cablemode$/], scores: headphoneScores },
  { sheet: 'Headset Normies', gid: '2029980589', category: 'wired-earphone', expected: 'headphone', fields: ['value', 'quality', 'mic'], connections: [/^ujungcable$/], scores: headphoneScores },
  { sheet: 'Headphone', gid: '1785257921', category: 'headphone', expected: 'headphone', fields: ['quality', 'group', 'tuning', 'driver'], scores: headphoneScores },
  { sheet: 'Gaming', gid: '627172913', category: 'gaming', expected: 'headphone', fields: ['quality', 'mic', 'tuning'], connections: [/^wirelesscapability$/], scores: headphoneScores },
  { sheet: 'Dongle DAC', gid: '1954358084', category: 'dongle-dac', expected: 'dac', fields: ['value', 'quality', 'sound', 'mic', 'driver'], connections: [/^tipecolokanpossibilities$/, /^output$/], scores: technical },
  { sheet: 'Kabel', gid: '323699644', category: 'cable', expected: 'kabel', fields: ['quality', 'mic'], connections: [/^konektordevice$/] },
  { sheet: 'Eartips', gid: '1788892420', category: 'eartips', expected: 'eartips', fields: ['quality'] },
  { sheet: 'Desktop DAC', gid: '942479355', category: 'desktop-dac', expected: 'dac', fields: ['value', 'sound', 'driver'], connections: [/^inputdigital$/, /^output$/], scores: technical },
  { sheet: 'Mic', gid: '683184001', category: 'microphone', expected: 'microphone', fields: ['quality', 'driver'], connections: [/^connection$/] },
  { sheet: 'Headphone Amp', gid: '1714045938', category: 'headphone-amp', expected: 'headphone amp', fields: ['quality'], connections: [/^input$/, /^output$/] },
  { sheet: 'Speaker 2 unit', gid: '587532115', category: 'speaker', expected: 'speaker', fields: ['value'], connections: [/^connection$/] },
  { sheet: 'Blutut Speaker', gid: '471843513', category: 'bluetooth-speaker', expected: 'speaker', fields: ['value', 'quality', 'battery', 'codec'], connections: [/^connection$/] },
  { sheet: 'Soundbar', gid: '601572817', category: 'soundbar', expected: 'speaker', fields: ['quality'], connections: [/^wiredconnect$/, /^wirelessconnect$/] },
  { sheet: 'DAP', gid: '2013799945', category: 'dap', expected: 'dap', fields: ['driver', 'battery'], connections: [/^output$/] },
  { sheet: 'Soundcard', gid: '1010205628', category: 'soundcard', expected: 'soundcard', fields: ['quality'], connections: [/^inputoutput$/] },
  { sheet: 'Clip On Wireless', gid: '233981403', category: 'wireless-mic', expected: 'microphone', fields: ['quality'], connections: [/^connection$/] },
];

interface ResolvedSpec extends SheetSpec, Partial<Record<Field, number>> {
  header: number; name: number; price: number[]; connection: number[];
  scoreColumns: Record<string, number>;
}

function resolveSheet(spec: SheetSpec, rows: string[][]): ResolvedSpec {
  const namePattern = spec.expected === 'headphone' ? /^(?:headphone|headphonevideoreview)$/ : new RegExp(`^${normalizeHeader(spec.expected)}$`);
  const header = rows.slice(0, 25).findIndex(row => row.some(cell => namePattern.test(normalizeHeader(cell))) && row.some(cell => priceHeader.test(normalizeHeader(cell))));
  if (header < 0) throw new Error(`Struktur ${spec.sheet} berubah: header nama/harga tidak ditemukan.`);
  const mainHeaders = rows[header].map(normalizeHeader);
  const lookup = (headers: string[], pattern: RegExp, label: string, required = false): number | undefined => {
    const columns = headers.flatMap((cell, index) => pattern.test(cell) ? [index] : []);
    if (columns.length > 1) throw new Error(`Struktur ${spec.sheet} ambigu: lebih dari satu kolom ${label}.`);
    if (!columns.length && required) throw new Error(`Struktur ${spec.sheet} berubah: kolom ${label} hilang.`);
    return columns[0];
  };
  const name = lookup(mainHeaders, namePattern, 'nama', true)!;
  const next = rows[header + 1] ?? [];
  const hasSubheaders = !clean(next[name]) && next.filter(cell => Object.values(scoreHeaders).some(pattern => pattern.test(normalizeHeader(cell)))).length >= 3;
  const headers = mainHeaders.map((cell, index) => hasSubheaders && clean(next[index]) ? normalizeHeader(next[index]) : cell);
  const resolved: ResolvedSpec = { ...spec, header, name, price: [lookup(mainHeaders, priceHeader, 'harga', true)!], connection: [], scoreColumns: {} };
  if (spec.secondaryPrice) { const column = lookup(mainHeaders, spec.secondaryPrice, 'harga alternatif'); if (column !== undefined) resolved.price.push(column); }
  for (const field of spec.fields) resolved[field] = lookup(mainHeaders, fieldHeaders[field], field);
  for (const pattern of spec.connections ?? []) { const column = lookup(mainHeaders, pattern, 'koneksi'); if (column !== undefined) resolved.connection.push(column); }
  for (const label of spec.scores ?? []) {
    const pattern = label === 'Driver' && spec.category === 'half-in-ear' ? /^driver$/ : scoreHeaders[label];
    const column = lookup(headers, pattern, label);
    if (column !== undefined) resolved.scoreColumns[label] = column;
  }
  return resolved;
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', quoted = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') { cell += '"'; i++; }
      else if (quoted || cell.length === 0) quoted = !quoted;
      else cell += char;
    } else if (char === ',' && !quoted) { row.push(cell); cell = ''; }
    else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += char;
  }
  if (quoted) throw new Error('CSV tidak lengkap: tanda kutip belum ditutup.');
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

export const clean = (value: string | undefined): string | null => {
  const text = value?.trim();
  return !text || /^[-?]+$/.test(text) || /^(n\/a|null)$/i.test(text) ? null : text;
};

export function parsePrice(value: string | undefined): number | null {
  if (!value) return null;
  const first = value.trim().split('\n')[0].replace(/^rp\.?\s*/i, '').trim();
  if (/\d\s*[-–]\s*\d/.test(first)) return null;
  const match = first.match(/\d[\d.,]*/);
  if (!match) return null;
  const raw = match[0];
  const number = /^\d+\.\d{1,2}$/.test(raw) ? Number(raw) : Number(raw.replace(/[.,]/g, ''));
  return Number.isFinite(number) && number >= 1000 && number <= 1_000_000_000 ? Math.round(number) : null;
}

export function numeric(value: string | undefined): number | null {
  if (!value?.trim() || !/^\d+(?:[.,]\d+)?$/.test(value.trim())) return null;
  const score = Number(value.replace(',', '.'));
  return Number.isFinite(score) && score >= 0 && score <= 10 ? score : null;
}

export function gradeScore(value: string | null): number | null {
  if (!value) return null;
  const number = numeric(value);
  if (number !== null) return number;
  const grade = value.split('\n')[0].trim().toUpperCase();
  if (/^(NO|TIDAK|GAK ADA|NONE)$/.test(grade)) return 0;
  const match = grade.match(/^(S{1,5}|[A-E])([+-]*)$/);
  if (!match) return null;
  const base = match[1].startsWith('S') ? 9.2 + Math.min(match[1].length - 1, 3) * 0.2 : ({ A: 8, B: 6.5, C: 5, D: 3.5, E: 2 }[match[1]] ?? 0);
  return Math.min(10, base + [...match[2]].reduce((sum, char) => sum + (char === '+' ? 0.2 : -0.2), 0));
}

function slug(value: string): string {
  return value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function normalizeSheet(definition: SheetSpec, rows: string[][]): Product[] {
  const spec = resolveSheet(definition, rows);
  const products: Product[] = [];
  const seen = new Set<string>();
  for (let index = spec.header + 1; index < rows.length; index++) {
    const row = rows[index];
    const rawName = clean(row[spec.name]);
    if (!rawName) continue;
    const name = rawName.split('\n')[0].trim();
    if (name.length < 3 || name.length > 150 || name.toLowerCase() === spec.expected || !/[a-z]/i.test(name)) continue;
    const id = `${spec.category}-${slug(name)}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const get = (col: number | undefined) => col === undefined ? null : clean(row[col]);
    const scores: Record<string, number> = {};
    for (const [label, col] of Object.entries(spec.scoreColumns)) {
      const value = numeric(row[col]);
      if (value !== null) scores[label] = value;
    }
    const explicitSound = spec.sound === undefined ? null : numeric(row[spec.sound]);
    const values = Object.values(scores);
    const derived = explicitSound === null && values.length >= 5 && values.length === (spec.scores?.length ?? 0);
    const sound = explicitSound ?? (derived ? values.reduce((sum, score) => sum + score, 0) / values.length : null);
    const connection = clean(spec.connection?.map(col => row[col]).filter(Boolean).join('\n'));
    const mic = get(spec.mic);
    const conn = connection?.toLowerCase() ?? '';
    // A connector in the dedicated cable/audio column is evidence; a charging port is not.
    const usbLine = conn.split('\n').find(line => /type[ -]?c|usb[ -]?c/.test(line));
    const usbAudio = usbLine ? /(?:no|tidak|tanpa)\s*(?:type[ -]?c|usb[ -]?c)|(?:hanya|only).*(?:charg|cas)|(?:charg|cas).*(?:only|aja|saja)/.test(usbLine) ? false : /charg|ngecas|cas saja/.test(usbLine) ? null : true : null;
    const jack35 = /(?:no|tidak|tanpa)\s*(?:jack\s*)?3[.,]5/.test(conn) ? false : /3[.,]5/.test(conn) ? true : null;
    const isWireless = ['tws', 'half-in-ear', 'ows', 'wireless-headphone', 'bluetooth-speaker', 'wireless-mic'].includes(spec.category);
    const subtype = get(spec.group)?.toLowerCase().replace(/\s+/g, '') ?? '';
    const group = spec.category === 'headphone' ? `${spec.category}:${subtype.includes('open') ? 'open' : subtype.includes('closed') ? 'closed' : 'unknown'}` : spec.category;
    products.push({
      id, name, category: spec.category,
      price: spec.price.map(col => parsePrice(row[col])).find(value => value !== null) ?? null,
      valueRank: get(spec.value), qualityRank: get(spec.quality), sound, soundDerived: derived,
      mic, micScore: gradeScore(mic), connection, usbAudio, jack35,
      bluetooth: isWireless || /bluetooth|blutut/i.test(conn) ? true : null,
      wiredMic: ['wired-earphone', 'cable'].includes(spec.category) && gradeScore(mic) !== null ? (gradeScore(mic) ?? 0) > 0 : null,
      bothModesVerified: usbAudio && jack35 && ['wireless-headphone', 'dongle-dac', 'desktop-dac', 'soundcard', 'dap'].includes(spec.category) ? true : null,
      tuning: get(spec.tuning), driver: get(spec.driver), battery: get(spec.battery), codec: get(spec.codec),
      anc: get(spec.anc), multipoint: get(spec.multipoint), group,
      source: { sheet: spec.sheet, gid: spec.gid, row: index + 1, url: `${SOURCE_URL}?gid=${spec.gid}#gid=${spec.gid}&range=A${index + 1}:AD${index + 1}` },
      scores,
    });
  }
  if (!products.length) throw new Error(`Tab ${spec.sheet} tidak menghasilkan produk. Snapshot lama dipertahankan.`);
  return products;
}

export class SourceFetchError extends Error {
  constructor(message: string, readonly retryable: boolean) { super(message); }
}

async function fetchBounded(url: string, maxBytes = 2_500_000): Promise<string> {
  let response: Response;
  try { response = await fetch(url, { signal: AbortSignal.timeout(25_000), headers: { Accept: 'text/csv,text/html' } }); }
  catch { throw new SourceFetchError('Koneksi sumber terputus atau melewati batas waktu.', true); }
  if (!response.ok) throw new SourceFetchError(`Sumber mengembalikan HTTP ${response.status}.`, response.status === 429 || response.status >= 500);
  if (!response.body) throw new Error('Sumber mengembalikan isi kosong.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let size = 0, text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) { await reader.cancel(); throw new Error('Ukuran sumber melewati batas aman.'); }
      text += decoder.decode(value, { stream: true });
    }
  } finally { reader.releaseLock(); }
  return text + decoder.decode();
}

export async function fetchCatalog(): Promise<Catalog> {
  const products: Product[] = [], sheetCounts: Record<string, number> = {};
  for (let offset = 0; offset < SHEETS.length; offset += 3) {
    const batch = await Promise.all(SHEETS.slice(offset, offset + 3).map(async spec => {
      const csv = await fetchBounded(`https://docs.google.com/spreadsheets/d/${SOURCE_ID}/export?format=csv&gid=${spec.gid}`);
      if (/^\s*</.test(csv)) throw new Error(`Tab ${spec.sheet} tidak mengembalikan CSV publik.`);
      return { spec, entries: normalizeSheet(spec, parseCsv(csv)) };
    }));
    for (const { spec, entries } of batch) { products.push(...entries); sheetCounts[spec.sheet] = entries.length; }
  }
  let sourceTitle: string | null = null;
  try {
    const html = await fetchBounded(`https://docs.google.com/spreadsheets/d/${SOURCE_ID}/htmlview`, 4_000_000);
    sourceTitle = html.match(/<title>([^<]+)<\/title>/i)?.[1].replace(/\s*-\s*Google (?:Sheets|Drive)$/, '').replace(/&amp;/g, '&') ?? null;
  } catch { /* Title is optional; all catalog tabs must still succeed. */ }
  return { version: 1, products, fetchedAt: new Date().toISOString(), sourceTitle, sourceUrl: SOURCE_URL, attribution: 'Kitab Audio oleh Fernanda Gunsan. Penilaian bersifat subjektif.', sheetCounts };
}
