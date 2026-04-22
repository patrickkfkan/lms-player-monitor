<a href='https://ko-fi.com/C0C5RGOOP' target='_blank'><img height='36' style='border:0px;height:36px;' src='https://storage.ko-fi.com/cdn/kofi2.png?v=3' border='0' alt='Buy Me a Coffee at ko-fi.com' /></a>

# lms-player-monitor

Monitor players connected to [Lyrion Music Server](https://lyrion.org/) (LMS). Tested with LMS v9.x.

## Installation

```
npm i lms-player-monitor
```

In `package.json` of your project, you must add the following section:

```
"overrides": {
  "cometd-nodejs-client": {
    "http-proxy-agent": "^7.0.2",
    "https-proxy-agent": "^7.0.6"
  }
}
```
This is because `lms-player-monitor` is a **CommonJS** module, whereas `http-proxy-agent` and `https-proxy-agent` (v8 and above) are **ESM-only**.

## Usage

1. Create a `LmsPlayerMonitor` instance:

```
import { LmsPlayerMonitor, Server } from 'lms-player-monitor';

const server: Server = {
    host: '192.168.1.30',
    // port: ... (defaults to 9000)
    // username: ... (for protected LMS)
    // password: ...
}

const monitor = new LmsPlayerMonitor({
  server
});
```

2. Attach event listeners

```typescript
// Server connected
monitor.on('serverConnect', () => { ... });

// Server disconnected
monitor.on('serverDisconnect', () => { ... });

// Player connected to server
monitor.on('playerConnect', (players) => { ... });

// Player disconnected from server
monitor.on('playerDisconnect', (players) => { ... });

// Player status updated
monitor.on('playerStatus', (status) => { ... });

// Player sync state changed
monitor.on('playerSync', (groups) => { ... });
```

3. Start the monitor

```
await monitor.start();
```

4. Stop the monitor

```
await monitor.stop()'
```

### Additonal methods

<details>
  <summary><code>getPlayers()</code></summary>

  #### Description
  Retrieves the list of players currently associated with the server. Note this can include players that are disconnected but retained by the server in case they reconnect. To check whether a player is connected, observe its `isConnected` property.

  #### Returns
  `Promise<Player[]>`: A promise that resolves to an array of [Player](./docs/api/type-aliases/Player.md) objects.

  #### Example
  ```typescript
  const players = (await monitor.getPlayers()).filter(
    (player) => player.isConnected
  );
  console.log('Connected players:', players);
  ```
</details>


<details>
  <summary><code>getPlayerStatus(playerId)</code></summary>

  #### Description
  Retrieves the status of the player identified by `playerId`.

  #### Parameters
  - **playerId**: The player ID (`string`).

  #### Returns
  `Promise<PlayerStatus>`: A promise that resolves to a [PlayerStatus](./docs/api/type-aliases/PlayerStatus.md) object.

  #### Example
  ```typescript
  const status = await monitor.getPlayerStatus('d8:3a:dd:58:58:72');
  ```
</details>

## Running the example

Clone this repo, then:

```
$ npm i
$ npm run build
$ npm run example -- -h <server address> 
```

## Changelog

1.0.0
- Initial release

## License

MIT. See [LICENSE](./LICENSE).