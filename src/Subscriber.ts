import { CometD, type ListenerHandle, type Message } from 'cometd';
import { type LmsPlayerMonitorConfig, type Logger } from './types';
import { getAuthHeader, getLogger, getServerUrl } from './utils';
import { EventEmitter } from 'events';

export interface SubscriberEvents {
  playerConnection: (message: Message) => void;
  playerStatus: (data: { playerId: string; message: Message }) => void;
  playerSync: (message: Message) => void;
  serverConnect: () => void;
  serverDisconnect: () => void;
}

export class Subscriber extends EventEmitter {
  #cometd: CometD;
  #channels: {
    playerStatusBase: `/${string}/slim/playerstatus`;
    playerConnection: `/${string}/slim/player_connections`;
    playerSync: `/${string}/slim/playersync`;
  } | null = null;
  #authHeader: ReturnType<typeof getAuthHeader>;
  #logger: Logger;
  #serverConnectionListenerHandle: ListenerHandle | null = null;

  constructor(config: LmsPlayerMonitorConfig) {
    super();
    this.#authHeader = getAuthHeader(config.server);
    this.#logger = getLogger(config);
    this.#cometd = new CometD();
    this.#cometd.configure({
      url: `${getServerUrl(config.server)}/cometd`,
      logLevel: 'info',
      requestHeaders: this.#authHeader
    });
  }

  async init(timeout = 0) {
    let wasConnected = false;
    if (!this.#serverConnectionListenerHandle) {
      this.#serverConnectionListenerHandle = this.#cometd.addListener(
        '/meta/connect',
        (message) => {
          const isConnected = message.successful === true;
          if (isConnected && !wasConnected) {
            this.emit('serverConnect');
            wasConnected = true;
          } else if (!isConnected && wasConnected) {
            this.emit('serverDisconnect');
            wasConnected = false;
          }
        }
      );
    }
    const clientId = await this.#handshake(timeout);
    this.#channels = {
      playerStatusBase: `/${clientId}/slim/playerstatus`,
      playerConnection: `/${clientId}/slim/player_connections`,
      playerSync: `/${clientId}/slim/playersync`
    };
    const playerStatusChannel = `${this.#channels.playerStatusBase}/`;
    await this.#subscribe(`${this.#channels.playerStatusBase}/*`, (message) => {
      const playerId = message.channel.substring(playerStatusChannel.length);
      if (!playerId) {
        this.#logger.warn(
          `CometD: got player status message but could not derive playerId from channel "${message.channel}"`
        );
        return;
      }
      this.emit('playerStatus', {
        playerId,
        message
      });
    });
    await this.#subscribe(this.#channels.playerConnection, (message) => {
      this.emit('playerConnection', message);
    });
    await this.#subscribe(this.#channels.playerSync, (message) => {
      this.emit('playerSync', message);
    });
  }

  #handshake(timeout = 0) {
    return new Promise<string>((resolve, reject) => {
      const timer =
        timeout > 0 ?
          setTimeout(() => {
            this.#logger.error('CometD: handshake failed: timeout');
            reject(Error('Timeout'));
          }, timeout)
        : null;
      this.#cometd.handshake((reply) => {
        if (reply.successful) {
          if (timer) {
            clearTimeout(timer);
          }
          const clientId = this.#cometd.getClientId();
          if (!clientId) {
            return reject(Error('Client ID is null'));
          }
          this.#logger.info(`CometD: connected successfully`);
          this.#logger.debug(`CometD: client ID is "${clientId}"`);
          resolve(clientId);
        } else {
          const reason = reply.error ?? 'unknown reason';
          this.#logger.error(`CometD: handshake failed: ${reason}`);
        }
      });
    });
  }

  /**
   *
   * @param channel Channel to listen on.
   * @param onMessage
   * @returns
   */
  #subscribe(channel: string, onMessage: (msg: Message) => void) {
    return new Promise<void>((resolve, reject) => {
      this.#cometd.subscribe(channel, onMessage, (subscribeReply) => {
        if (subscribeReply.successful) {
          this.#logger.debug(`CometD: listening on channel "${channel}"`);
          resolve();
        } else {
          const reason = subscribeReply.error || 'unknown reason';
          reject(
            Error(`CometD: failed to listen on channel "${channel}": ${reason}`)
          );
        }
      });
    });
  }

  async subscribePlayerStatus(playerId: string) {
    const statusRequest = this.#getStatusRequest(playerId);
    await this.#publish('/slim/subscribe', {
      request: statusRequest,
      response: this.#getPlayerStatusChannel(playerId)
    });
    this.#logger.debug(
      `CometD: subscribed to status events for player ID "${playerId}"`
    );
  }

  async unsubscribePlayerStatus(playerId: string) {
    const statusRequest = this.#getStatusRequest(playerId, false);
    await this.#publish('/slim/subscribe', {
      request: statusRequest,
      response: this.#getPlayerStatusChannel(playerId)
    });
    this.#logger.debug(
      `CometD: unsubscribed from status events for player ID "${playerId}"`
    );
  }

  async subscribePlayerConnection() {
    if (!this.#channels) {
      throw Error('CometD: not connected');
    }
    await this.#publish('/slim/subscribe', {
      request: ['', ['subscribe', 'client']],
      response: this.#channels.playerConnection
    });
    this.#logger.debug(`CometD: subscribed to player connection events`);
  }

  async subscribePlayerSync() {
    if (!this.#channels) {
      throw Error('CometD: not connected');
    }
    await this.#publish('/slim/subscribe', {
      request: ['', ['subscribe', 'sync']],
      response: this.#channels.playerSync
    });
    this.#logger.debug(`CometD: subscribed to player sync events`);
  }

  #getPlayerStatusChannel(playerId: string) {
    if (!this.#channels) {
      throw Error('CometD: not connected');
    }
    return `${this.#channels.playerStatusBase}/${playerId}`;
  }

  #publish(channel: string, data: any) {
    return new Promise<void>((resolve, reject) => {
      this.#cometd.publish(channel, data, (reply) => {
        if (reply.successful) {
          resolve();
        } else {
          const reason = reply.error || 'unknown reason';
          reject(Error(`CometD: failed to publish to "${channel}": ${reason}`));
        }
      });
    });
  }

  #getStatusRequest(playerId: string, subscribe = true) {
    const params = ['status', '-', '1'];
    if (subscribe) {
      params.push('subscribe:0');
    }
    return [playerId, params];
  }

  disconnect() {
    return new Promise<void>((resolve, reject) => {
      if (!this.#cometd.isDisconnected()) {
        this.#logger.debug('CometD: disconnecting...');
        if (this.#serverConnectionListenerHandle) {
          this.#cometd.removeListener(this.#serverConnectionListenerHandle);
        }
        this.#cometd.disconnect((reply) => {
          if (reply.successful) {
            this.#logger.info('CometD: disconnected');
            return resolve();
          }
          const reason = reply.error ?? 'unknown reason';
          const msg = `CometD: failed to disconnect: ${reason}`;
          this.#logger.error(msg);
          reject(Error(msg));
        });
      } else {
        this.#logger.debug('CometD: unregistering transports...');
        this.#cometd.unregisterTransports();
        resolve();
      }
    });
  }

  emit<E extends keyof SubscriberEvents>(
    eventName: E,
    ...args: Parameters<SubscriberEvents[E]>
  ): boolean {
    return super.emit(eventName, ...args);
  }

  on<E extends keyof SubscriberEvents>(
    eventName: E,
    listener: SubscriberEvents[E]
  ): this {
    return super.on(eventName, listener);
  }

  once<E extends keyof SubscriberEvents>(
    eventName: E,
    listener: SubscriberEvents[E]
  ): this {
    return super.once(eventName, listener);
  }

  off<E extends keyof SubscriberEvents>(
    eventName: E,
    listener: SubscriberEvents[E]
  ): this {
    return super.off(eventName, listener);
  }
}
