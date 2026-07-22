/**
 * Tiny pino-style logger built on console. Avoids an extra dependency
 * while keeping a single log surface so we can swap in winston/pino later.
 */
const COLORS = { info: '\x1b[36m', warn: '\x1b[33m', error: '\x1b[31m', debug: '\x1b[35m' };
const RESET = '\x1b[0m';

function fmt(level, msg) {
  const ts = new Date().toISOString();
  const c = COLORS[level] || '';
  return `${c}[${ts}] [${level.toUpperCase()}]${RESET} ${msg}`;
}

module.exports = {
  info: (m) => console.log(fmt('info', m)),
  warn: (m) => console.warn(fmt('warn', m)),
  error: (m) => console.error(fmt('error', m)),
  debug: (m) => process.env.NODE_ENV !== 'production' && console.log(fmt('debug', m)),
};
