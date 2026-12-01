import { parseOptions } from './options';
import { commandText, tokens } from './text';

/** "unknown" is never a disaster: the game just did not understand. */
export type CommandResult = 'right' | 'wrong' | 'unknown';
export type CommandCheck = (raw: string) => CommandResult;

type Words = readonly string[];
interface Command {
  readonly name: string;
  readonly rest: Words;
}

function commandOf(all: Words): Command {
  const words = all.filter((w) => w !== '2>/dev/null');
  const [first = '', ...rest] = words[0]?.toLowerCase() === 'sudo' ? words.slice(1) : words;
  return { name: first.toLowerCase(), rest };
}

/** The commands of a pipeline, or nothing if it cannot be read. */
const pipeline = (raw: string): readonly Command[] => (tokens(commandText(raw)) ?? []).map(commandOf);

/** A lone command. Anything piped elsewhere is not understood. */
function lone(raw: string): Command | undefined {
  const stages = pipeline(raw);
  return stages.length === 1 ? stages[0] : undefined;
}

// L2 · Ghost Log

function keepsDeleted({ name, rest }: Command): boolean {
  if (name !== 'grep') return false;
  const parsed = parseOptions(rest, { flags: 'iwEF' });
  const [pattern = '', ...more] = parsed?.args ?? [];
  if (!parsed || more.length > 0) return false;
  return ['deleted', '(deleted)'].includes(parsed.options.has('i') ? pattern.toLowerCase() : pattern);
}

/** Every open file of every process, unless asked for fewer. */
function listsOpenFiles({ name, rest }: Command): boolean {
  if (name === 'lsof') return parseOptions(rest, { flags: 'nPl' })?.args.length === 0;
  if (name !== 'ls') return false;
  const parsed = parseOptions(rest, { flags: 'lahA' });
  return parsed?.options.has('l') === true && parsed.args.length === 1 && /^\/proc\/\*\/fd(\/\*?)?$/.test(parsed.args[0] ?? '');
}

function listsUnlinked({ name, rest }: Command): boolean {
  if (name !== 'lsof' || !rest.includes('+L1')) return false;
  return parseOptions(rest.filter((w) => w !== '+L1'), { flags: 'nPl' })?.args.length === 0;
}

export const ghostLog: CommandCheck = (raw) => {
  const [first, second, ...more] = pipeline(raw);
  if (!first || more.length > 0) return 'unknown';
  if (second) return (listsOpenFiles(first) || listsUnlinked(first)) && keepsDeleted(second) ? 'right' : 'unknown';
  if (listsUnlinked(first)) return 'right';
  return ['df', 'du', 'rm'].includes(first.name) ? 'wrong' : 'unknown';
};

// N4 · Knock on 5432

const HOST = 'db.goat';
const PORT = '5432';

interface Target {
  readonly host?: string;
  readonly port?: string;
  readonly udp?: boolean;
}

function ncTarget(rest: Words): Target | undefined {
  const parsed = parseOptions(rest, { flags: 'zvn46u', valued: 'w' });
  const [host, port, ...more] = parsed?.args ?? [];
  if (!parsed || more.length > 0) return undefined;
  return { host, port, udp: parsed.options.has('u') };
}

function readyTarget(rest: Words): Target | undefined {
  const parsed = parseOptions(rest, { flags: 'q', valued: 'hpUdt', longValued: ['host', 'port', 'username', 'dbname', 'timeout'] });
  if (!parsed || parsed.args.length > 0) return undefined;
  const { options } = parsed;
  return { host: options.get('h') ?? options.get('host'), port: options.get('p') ?? options.get('port') ?? PORT };
}

function nmapTarget(rest: Words): Target | undefined {
  const usual = rest.filter((w) => !['-Pn', '-sT', '-sV'].includes(w));
  const parsed = parseOptions(usual, { flags: 'vn', valued: 'p' });
  if (!parsed || parsed.args.length !== 1) return undefined;
  return { host: parsed.args[0], port: parsed.options.get('p') };
}

function curlTarget(rest: Words): Target | undefined {
  const parsed = parseOptions(rest, { flags: 'vsS', longFlags: ['verbose'], valued: 'm', longValued: ['connect-timeout', 'max-time'] });
  const found = /^telnet:\/\/([^:/]+):(\d+)\/?$/i.exec(parsed?.args[0] ?? '');
  return found && parsed?.args.length === 1 ? { host: found[1], port: found[2] } : undefined;
}

function psqlTarget(rest: Words): Target | undefined {
  const parsed = parseOptions(rest, {
    flags: 'wW',
    valued: 'hpUdc',
    longValued: ['host', 'port', 'username', 'dbname', 'command'],
  });
  if (!parsed || parsed.args.length > 2) return undefined;
  const { options } = parsed;
  return { host: options.get('h') ?? options.get('host'), port: options.get('p') ?? options.get('port') ?? PORT };
}

function telnetTarget(rest: Words): Target | undefined {
  const [host, port, ...more] = rest;
  return more.length > 0 ? undefined : { host, port };
}

const KNOCKERS: ReadonlyMap<string, (rest: Words) => Target | undefined> = new Map([
  ['nc', ncTarget],
  ['ncat', ncTarget],
  ['netcat', ncTarget],
  ['psql', psqlTarget],
  ['telnet', telnetTarget],
  ['pg_isready', readyTarget],
  ['nmap', nmapTarget],
  ['curl', curlTarget],
]);

export const knock: CommandCheck = (raw) => {
  const command = lone(raw);
  if (!command) return 'unknown';
  if (command.name === 'ping') return command.rest.includes(HOST) ? 'wrong' : 'unknown';
  const target = KNOCKERS.get(command.name)?.(command.rest);
  if (target?.host !== HOST || !/^\d+$/.test(target.port ?? '')) return 'unknown';
  return target.port === PORT && !target.udp ? 'right' : 'wrong';
};

// G2 · Hungry Goats

const FIND =
  /^[dD]b\.(?:goats|getCollection\((["'])goats\1\))\.(find|findOne)\(\{(["']?)(\w+)\3:(?:\{(["']?)\$(gt|gte|lt|lte|eq)\5:([^{}]+)\}|([^{}]+)),?\}\)(?:\.(?:pretty|toArray)\(\))?$/;

const TEN = /^(?:10(?:\.0*)?|(?:NumberInt|NumberLong|NumberDecimal|Number|Int32|Long|Double)\((["']?)10\1\)),?$/;
const PLAIN_VALUE = /^(?:-?\d+(?:\.\d*)?|"[^"]*"|'[^']*'),?$/;

export const hungryGoats: CommandCheck = (raw) => {
  const found = FIND.exec(commandText(raw).replace(/\s*([{}():,])\s*/g, '$1'));
  if (!found) return 'unknown';
  const [, , method, , field, , operator, compared, equal] = found;
  const value = compared ?? equal ?? '';
  const ten = TEN.test(value);
  if (!ten && !PLAIN_VALUE.test(value)) return 'unknown';
  return method === 'find' && field === 'hay' && operator === 'gt' && ten ? 'right' : 'wrong';
};

// V2 · A Thirty-Minute Memory

const LIFETIMES: Readonly<Record<string, string>> = { EX: '1800', PX: '1800000' };
const CLIENT = { valued: 'hpnau', longFlags: ['tls'] } as const;
const isNumber = (word: string | undefined): word is string => /^\d+$/.test(word ?? '');

/** The options after SET key value. GET changes only the reply, so it is harmless. */
function setResult(words: Words): CommandResult {
  const options = words.map((w) => w.toUpperCase()).filter((w) => w !== 'GET');
  const [unit, time, ...more] = options;
  if (unit === undefined) return 'wrong';
  const right = LIFETIMES[unit];
  if (right === undefined || !isNumber(time) || more.length > 0) return 'unknown';
  return time === right ? 'right' : 'wrong';
}

function timedSetResult(words: Words, right: string): CommandResult {
  const [key, time, value, ...more] = words;
  if (key !== 'session:goat' || !isNumber(time) || value !== 'hay' || more.length > 0) return 'unknown';
  return time === right ? 'right' : 'wrong';
}

export const thirtyMinutes: CommandCheck = (raw) => {
  const command = lone(raw);
  if (!command) return 'unknown';
  const client = ['valkey-cli', 'redis-cli'].includes(command.name);
  const typed = client ? parseOptions(command.rest, CLIENT)?.args : [command.name, ...command.rest];
  const [word = '', ...rest] = typed ?? [];
  const name = word.toUpperCase();
  if (name === 'SETEX') return timedSetResult(rest, '1800');
  if (name === 'PSETEX') return timedSetResult(rest, '1800000');
  const [key, value, ...options] = rest;
  return name === 'SET' && key === 'session:goat' && value === 'hay' ? setResult(options) : 'unknown';
};

// C3 · Last Words

const KUBECTL = {
  flags: 'pf',
  valued: 'nc',
  longFlags: ['previous', 'follow', 'timestamps'],
  longValued: ['namespace', 'container', 'tail', 'since', 'context'],
} as const;

const isPod = (word: string | undefined): boolean => /^((pods?|po)\/)?goat-db-0$/.test(word ?? '');

const PAGERS = ['less', 'more', 'tail', 'head', 'cat'];
// What kubectl itself reads as yes and no.
const YES = ['1', 't', 'T', 'true', 'True', 'TRUE'];
const NO = ['0', 'f', 'F', 'false', 'False', 'FALSE'];

export const lastWords: CommandCheck = (raw) => {
  const [command, pager, ...more] = pipeline(raw);
  if (more.length > 0 || (pager && !PAGERS.includes(pager.name))) return 'unknown';
  if (!command || !['kubectl', 'k'].includes(command.name)) return 'unknown';
  const parsed = parseOptions(command.rest, KUBECTL);
  if (!parsed) return 'unknown';
  const [verb, ...args] = parsed.args;
  if (verb === 'delete') return args.some(isPod) ? 'wrong' : 'unknown';
  // A second name is the container.
  if (verb !== 'logs' || !isPod(args[0]) || args.length > 2 || [...YES, ...NO].includes(args[1] ?? '')) return 'unknown';
  const previous = parsed.options.get('previous') ?? parsed.options.get('p') ?? 'false';
  if (YES.includes(previous)) return 'right';
  return NO.includes(previous) ? 'wrong' : 'unknown';
};
