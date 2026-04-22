[**lms-player-monitor**](../README.md)

***

[lms-player-monitor](../README.md) / LmsPlayerMonitorEvents

# Interface: LmsPlayerMonitorEvents

Defined in: LmSPlayerMonitor.ts:18

Events emitted by [LmsPlayerMonitor](../classes/LmsPlayerMonitor.md) and their
corresponding listener method signatures.

## Properties

### playerConnect

> **playerConnect**: (`players`) => `void`

Defined in: LmSPlayerMonitor.ts:28

One or more players have connected to the server.

#### Parameters

##### players

`object`[]

The connected player(s).

#### Returns

`void`

***

### playerDisconnect

> **playerDisconnect**: (`players`) => `void`

Defined in: LmSPlayerMonitor.ts:33

One or more players have disconnected from the server.

#### Parameters

##### players

`object`[]

The disconnected player(s).

#### Returns

`void`

***

### playerStatus

> **playerStatus**: (`status`) => `void`

Defined in: LmSPlayerMonitor.ts:23

Player status has changed.

#### Parameters

##### status

The current status.

###### alarmState

`string` \| `undefined` = `res.alarm_state`

###### canSeek

`boolean` = `...`

###### currentIndex

`number` \| `undefined` = `res.playlist_cur_index`

###### currentTime

`number` \| `undefined` = `res.time`

###### digitalVolumeControl

`boolean` = `...`

###### ip

`string` \| `undefined` = `res.player_ip`

###### isBuffering

`boolean` = `...`

###### isConnected

`boolean` = `...`

###### isPoweredOn

`boolean` = `...`

###### isStreaming

`boolean` = `...`

###### name

`string` \| `undefined` = `res.player_name`

###### nextAlarmTimestamp

`number` \| `undefined` = `res.alarm_next`

###### playbackRate

`number` \| `undefined` = `res.rate`

###### playerId

`string` = `val.player_id`

###### playlistTimestamp

`number` \| `undefined` = `res.playlist_timestamp`

###### repeatMode

`number` \| `undefined` = `...`

###### shuffleMode

`number` \| `undefined` = `...`

###### signalStrength

`number` \| `undefined` = `res.signalstrength`

###### status

`"pause"` \| `"play"` \| `"stop"` \| `undefined` = `res.mode`

###### syncMaster

`string` \| `undefined` = `res.sync_master`

###### syncSlaves

`string`[] \| `undefined` = `res.sync_slaves`

###### title

`string` \| `null` = `bestTitle`

###### totalDuration

`number` \| `undefined` = `...`

###### totalTracks

`number` \| `undefined` = `res.playlist_tracks`

###### track

\{ `album`: `string` \| `undefined`; `albumArtist`: `string` \| `undefined`; `artist`: `string` \| `undefined`; `artworkUrl`: `string` \| `undefined`; `audioFormat`: `string` \| `undefined`; `bitrate`: `string` \| `undefined`; `composer`: `string` \| `undefined`; `coverId`: `string` \| `undefined`; `discNumber`: `number` \| `undefined`; `duration`: `number` \| `undefined`; `fileUrl`: `string` \| `undefined`; `genre`: `string` \| `undefined`; `id`: `string` \| `number` \| `undefined`; `remoteTitle`: `string` \| `undefined`; `sampleRate`: `number` \| `undefined`; `sampleSize`: `number` \| `undefined`; `title`: `string` \| `undefined`; `trackArtist`: `string` \| `undefined`; `trackNumber`: `number` \| `undefined`; `work`: `string` \| `null` \| `undefined`; `year`: `string` \| `undefined`; \} \| `null` = `rawTrack`

###### useVolumeControl

`boolean` = `...`

###### volume

`number` \| `undefined` = `...`

#### Returns

`void`

***

### playerSync

> **playerSync**: (`groups`) => `void`

Defined in: LmSPlayerMonitor.ts:38

Player sync state has changed.

#### Parameters

##### groups

`object`[]

The sync groups.

#### Returns

`void`

***

### serverConnect

> **serverConnect**: () => `void`

Defined in: LmSPlayerMonitor.ts:42

`LmsPlayerMonitor` has connected to the server.

#### Returns

`void`

***

### serverDisconnect

> **serverDisconnect**: () => `void`

Defined in: LmSPlayerMonitor.ts:46

`LmsPlayerMonitor` has disconnected from the server.

#### Returns

`void`
