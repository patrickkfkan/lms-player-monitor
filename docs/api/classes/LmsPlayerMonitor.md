[**lms-player-monitor**](../README.md)

***

[lms-player-monitor](../README.md) / LmsPlayerMonitor

# Class: LmsPlayerMonitor

Defined in: LmSPlayerMonitor.ts:56

The core class for monitoring a Lyrion Music Server for changes
in its connected players and their statuses.

## Extends

- `EventEmitter`

## Constructors

### Constructor

> **new LmsPlayerMonitor**(`config`): `LmsPlayerMonitor`

Defined in: LmSPlayerMonitor.ts:66

#### Parameters

##### config

[`LmsPlayerMonitorConfig`](../interfaces/LmsPlayerMonitorConfig.md)

#### Returns

`LmsPlayerMonitor`

#### Overrides

`EventEmitter.constructor`

## Methods

### emit()

> **emit**\<`E`\>(`eventName`, ...`args`): `boolean`

Defined in: LmSPlayerMonitor.ts:307

Synchronously calls each of the listeners registered for the event named `eventName`, in the order they were registered, passing the supplied arguments
to each.

Returns `true` if the event had listeners, `false` otherwise.

```js
import { EventEmitter } from 'node:events';
const myEmitter = new EventEmitter();

// First listener
myEmitter.on('event', function firstListener() {
  console.log('Helloooo! first listener');
});
// Second listener
myEmitter.on('event', function secondListener(arg1, arg2) {
  console.log(`event with parameters ${arg1}, ${arg2} in second listener`);
});
// Third listener
myEmitter.on('event', function thirdListener(...args) {
  const parameters = args.join(', ');
  console.log(`event with parameters ${parameters} in third listener`);
});

console.log(myEmitter.listeners('event'));

myEmitter.emit('event', 1, 2, 3, 4, 5);

// Prints:
// [
//   [Function: firstListener],
//   [Function: secondListener],
//   [Function: thirdListener]
// ]
// Helloooo! first listener
// event with parameters 1, 2 in second listener
// event with parameters 1, 2, 3, 4, 5 in third listener
```

#### Type Parameters

##### E

`E` *extends* keyof [`LmsPlayerMonitorEvents`](../interfaces/LmsPlayerMonitorEvents.md)

#### Parameters

##### eventName

`E`

##### args

...`Parameters`\<[`LmsPlayerMonitorEvents`](../interfaces/LmsPlayerMonitorEvents.md)\[`E`\]\>

#### Returns

`boolean`

#### Since

v0.1.26

#### Overrides

`EventEmitter.emit`

***

### getPlayers()

> **getPlayers**(): `Promise`\<`object`[]\>

Defined in: LmSPlayerMonitor.ts:303

#### Returns

`Promise`\<`object`[]\>

***

### getPlayerStatus()

> **getPlayerStatus**(`playerId`): `Promise`\<\{ `alarmState`: `string` \| `undefined`; `canSeek`: `boolean`; `currentIndex`: `number` \| `undefined`; `currentTime`: `number` \| `undefined`; `digitalVolumeControl`: `boolean`; `ip`: `string` \| `undefined`; `isBuffering`: `boolean`; `isConnected`: `boolean`; `isPoweredOn`: `boolean`; `isStreaming`: `boolean`; `name`: `string` \| `undefined`; `nextAlarmTimestamp`: `number` \| `undefined`; `playbackRate`: `number` \| `undefined`; `playerId`: `string`; `playlistTimestamp`: `number` \| `undefined`; `repeatMode`: `number` \| `undefined`; `shuffleMode`: `number` \| `undefined`; `signalStrength`: `number` \| `undefined`; `status`: `"pause"` \| `"play"` \| `"stop"` \| `undefined`; `syncMaster`: `string` \| `undefined`; `syncSlaves`: `string`[] \| `undefined`; `title`: `string` \| `null`; `totalDuration`: `number` \| `undefined`; `totalTracks`: `number` \| `undefined`; `track`: \{ `album`: `string` \| `undefined`; `albumArtist`: `string` \| `undefined`; `artist`: `string` \| `undefined`; `artworkUrl`: `string` \| `undefined`; `audioFormat`: `string` \| `undefined`; `bitrate`: `string` \| `undefined`; `composer`: `string` \| `undefined`; `coverId`: `string` \| `undefined`; `discNumber`: `number` \| `undefined`; `duration`: `number` \| `undefined`; `fileUrl`: `string` \| `undefined`; `genre`: `string` \| `undefined`; `id`: `string` \| `number` \| `undefined`; `remoteTitle`: `string` \| `undefined`; `sampleRate`: `number` \| `undefined`; `sampleSize`: `number` \| `undefined`; `title`: `string` \| `undefined`; `trackArtist`: `string` \| `undefined`; `trackNumber`: `number` \| `undefined`; `work`: `string` \| `null` \| `undefined`; `year`: `string` \| `undefined`; \} \| `null`; `useVolumeControl`: `boolean`; `volume`: `number` \| `undefined`; \}\>

Defined in: LmSPlayerMonitor.ts:299

#### Parameters

##### playerId

`string`

#### Returns

`Promise`\<\{ `alarmState`: `string` \| `undefined`; `canSeek`: `boolean`; `currentIndex`: `number` \| `undefined`; `currentTime`: `number` \| `undefined`; `digitalVolumeControl`: `boolean`; `ip`: `string` \| `undefined`; `isBuffering`: `boolean`; `isConnected`: `boolean`; `isPoweredOn`: `boolean`; `isStreaming`: `boolean`; `name`: `string` \| `undefined`; `nextAlarmTimestamp`: `number` \| `undefined`; `playbackRate`: `number` \| `undefined`; `playerId`: `string`; `playlistTimestamp`: `number` \| `undefined`; `repeatMode`: `number` \| `undefined`; `shuffleMode`: `number` \| `undefined`; `signalStrength`: `number` \| `undefined`; `status`: `"pause"` \| `"play"` \| `"stop"` \| `undefined`; `syncMaster`: `string` \| `undefined`; `syncSlaves`: `string`[] \| `undefined`; `title`: `string` \| `null`; `totalDuration`: `number` \| `undefined`; `totalTracks`: `number` \| `undefined`; `track`: \{ `album`: `string` \| `undefined`; `albumArtist`: `string` \| `undefined`; `artist`: `string` \| `undefined`; `artworkUrl`: `string` \| `undefined`; `audioFormat`: `string` \| `undefined`; `bitrate`: `string` \| `undefined`; `composer`: `string` \| `undefined`; `coverId`: `string` \| `undefined`; `discNumber`: `number` \| `undefined`; `duration`: `number` \| `undefined`; `fileUrl`: `string` \| `undefined`; `genre`: `string` \| `undefined`; `id`: `string` \| `number` \| `undefined`; `remoteTitle`: `string` \| `undefined`; `sampleRate`: `number` \| `undefined`; `sampleSize`: `number` \| `undefined`; `title`: `string` \| `undefined`; `trackArtist`: `string` \| `undefined`; `trackNumber`: `number` \| `undefined`; `work`: `string` \| `null` \| `undefined`; `year`: `string` \| `undefined`; \} \| `null`; `useVolumeControl`: `boolean`; `volume`: `number` \| `undefined`; \}\>

***

### off()

> **off**\<`E`\>(`eventName`, `listener`): `this`

Defined in: LmSPlayerMonitor.ts:328

Alias for `emitter.removeListener()`.

#### Type Parameters

##### E

`E` *extends* keyof [`LmsPlayerMonitorEvents`](../interfaces/LmsPlayerMonitorEvents.md)

#### Parameters

##### eventName

`E`

##### listener

[`LmsPlayerMonitorEvents`](../interfaces/LmsPlayerMonitorEvents.md)\[`E`\]

#### Returns

`this`

#### Since

v10.0.0

#### Overrides

`EventEmitter.off`

***

### on()

> **on**\<`E`\>(`eventName`, `listener`): `this`

Defined in: LmSPlayerMonitor.ts:314

Adds the `listener` function to the end of the listeners array for the event
named `eventName`. No checks are made to see if the `listener` has already
been added. Multiple calls passing the same combination of `eventName` and
`listener` will result in the `listener` being added, and called, multiple times.

```js
server.on('connection', (stream) => {
  console.log('someone connected!');
});
```

Returns a reference to the `EventEmitter`, so that calls can be chained.

By default, event listeners are invoked in the order they are added. The `emitter.prependListener()` method can be used as an alternative to add the
event listener to the beginning of the listeners array.

```js
import { EventEmitter } from 'node:events';
const myEE = new EventEmitter();
myEE.on('foo', () => console.log('a'));
myEE.prependListener('foo', () => console.log('b'));
myEE.emit('foo');
// Prints:
//   b
//   a
```

#### Type Parameters

##### E

`E` *extends* keyof [`LmsPlayerMonitorEvents`](../interfaces/LmsPlayerMonitorEvents.md)

#### Parameters

##### eventName

`E`

The name of the event.

##### listener

[`LmsPlayerMonitorEvents`](../interfaces/LmsPlayerMonitorEvents.md)\[`E`\]

The callback function

#### Returns

`this`

#### Since

v0.1.101

#### Overrides

`EventEmitter.on`

***

### once()

> **once**\<`E`\>(`eventName`, `listener`): `this`

Defined in: LmSPlayerMonitor.ts:321

Adds a **one-time** `listener` function for the event named `eventName`. The
next time `eventName` is triggered, this listener is removed and then invoked.

```js
server.once('connection', (stream) => {
  console.log('Ah, we have our first user!');
});
```

Returns a reference to the `EventEmitter`, so that calls can be chained.

By default, event listeners are invoked in the order they are added. The `emitter.prependOnceListener()` method can be used as an alternative to add the
event listener to the beginning of the listeners array.

```js
import { EventEmitter } from 'node:events';
const myEE = new EventEmitter();
myEE.once('foo', () => console.log('a'));
myEE.prependOnceListener('foo', () => console.log('b'));
myEE.emit('foo');
// Prints:
//   b
//   a
```

#### Type Parameters

##### E

`E` *extends* keyof [`LmsPlayerMonitorEvents`](../interfaces/LmsPlayerMonitorEvents.md)

#### Parameters

##### eventName

`E`

The name of the event.

##### listener

[`LmsPlayerMonitorEvents`](../interfaces/LmsPlayerMonitorEvents.md)\[`E`\]

The callback function

#### Returns

`this`

#### Since

v0.3.0

#### Overrides

`EventEmitter.once`

***

### start()

> **start**(): `Promise`\<`void`\>

Defined in: LmSPlayerMonitor.ts:74

#### Returns

`Promise`\<`void`\>

***

### stop()

> **stop**(): `Promise`\<`void`\>

Defined in: LmSPlayerMonitor.ts:140

#### Returns

`Promise`\<`void`\>
