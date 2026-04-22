export interface Server {
  /**
   * Default: 127.0.0.1
   */
  host?: string;
  /**
   * Default: 9000
   */
  port?: string;
  username?: string;
  password?: string;
}

export interface LmsPlayerMonitorConfig {
  /**
   * The server that will be monitored for changes in
   * its connected players and their statuses.
   */
  server: Server;
  /**
   * Logger implementation.
   * Default is to print log messages to console.
   * Set to `null` to disable logging.
   */
  logger?: Logger | null;
  /**
   * Tags to return in player status data.
   * Supported (also the default): cdegilopqrstuybhz124AABEGIKNPSTV
   * For tag description, see:
   * https://lyrion.org/reference/cli/database/#songinfo
   */
  tags?: string;
}

export interface Logger {
  debug: (msg: string) => void;
  info: (msg: string) => void;
  warn: (msg: string) => void;
  error: (msg: string) => void;
}
