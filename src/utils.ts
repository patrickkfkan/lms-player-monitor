import { type LmsPlayerMonitorConfig, type Logger, type Server } from './types';

const DEFAULT_SERVER_HOST = '127.0.0.1';
const DEFAULT_SERVER_PORT = '9000';

const DEFAULT_LOGGER: Logger = {
  debug: (msg) => console.debug(`[debug] ${msg}`),
  info: (msg) => console.info(`[info] ${msg}`),
  warn: (msg) => console.warn(`[warn] ${msg}`),
  error: (msg) => console.error(`[error] ${msg}`)
};

const NULL_LOGGER: Logger = {
  debug: (_) => undefined,
  info: (_) => undefined,
  warn: (_) => undefined,
  error: (_) => undefined
};

export function getAuthHeader(server: Server) {
  const { username, password } = server;
  if (username && password) {
    const authHeader =
      'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');
    return {
      Authorization: authHeader
    };
  }
  return undefined;
}

export function getServerUrl(server: Server) {
  const { port = DEFAULT_SERVER_PORT, host = DEFAULT_SERVER_HOST } = server;
  const protocol =
    !host.startsWith('http://') && !host.startsWith('https://') ?
      'http://'
    : '';
  return `${protocol}${host}:${port}`;
}

export function getLogger(config: LmsPlayerMonitorConfig) {
  return config.logger === null ? NULL_LOGGER : config.logger || DEFAULT_LOGGER;
}

export function getErrorMessage(error: unknown) {
  let msg =
    error instanceof Error ? `(${error.name}) ${error.message}` : String(error);
  if (error instanceof Error && error.cause) {
    msg += `: ${getErrorMessage(error.cause)}`;
  }
  if (error instanceof Error && error.stack) {
    msg += `\nStack trace:\n${error.stack}`;
  }
  return msg;
}
