[**lms-player-monitor**](../README.md)

***

[lms-player-monitor](../README.md) / LmsPlayerMonitorConfig

# Interface: LmsPlayerMonitorConfig

Defined in: types.ts:14

## Properties

### logger?

> `optional` **logger?**: [`Logger`](Logger.md) \| `null`

Defined in: types.ts:25

Logger implementation.
Default is to print log messages to console.
Set to `null` to disable logging.

***

### server

> **server**: [`Server`](Server.md)

Defined in: types.ts:19

The server that will be monitored for changes in
its connected players and their statuses.

***

### tags?

> `optional` **tags?**: `string`

Defined in: types.ts:32

Tags to return in player status data.
Supported (also the default): cdegilopqrstuybhz124AABEGIKNPSTV
For tag description, see:
https://lyrion.org/reference/cli/database/#songinfo
