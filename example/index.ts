import { LmsPlayerMonitor, Server } from '../dist/index.js';

function clean(obj: any) {
  return JSON.parse(JSON.stringify(obj));
}

console.log(`Usage: npm run example [-- options]

  -h    --host        Server address. Default: 127.0.0.1
  -p    --port        Server's CLI port. Default: 9000
  -u    --username    Username for login
  -pw   --password    Password for login

For example, given the following configuration:

- LMS server IP: 192.168.1.5 
- Username: 'abc'
- Password 'xyz'

You would run:

npm run example -- -h 192.168.1.5 -u abc -pw xyz

-----------------
Here we go...
  `);

const server: Server = {
  /*
  Host: ... ,        // Address of the server to connect to. Default: 127.0.0.1
  port: ... ,        // Server's CLI port. Default: 9000
  username: ... ,    // Username for login, if applicable
  password: ...      // Password for login, if applicable
  */
};

function setServerProp(prop: keyof Server, value?: string) {
  if (value && server) {
    server[prop] = value;
  }
}

process.argv.forEach((arg, index) => {
  if (arg === '--host' || arg === '-h') {
    setServerProp('host', process.argv[index + 1]);
  } else if (arg === '--port' || arg === '-p') {
    setServerProp('port', process.argv[index + 1]);
  } else if (arg === '--username' || arg === '-u') {
    setServerProp('username', process.argv[index + 1]);
  } else if (arg === '--password' || arg === '-pw') {
    setServerProp('password', process.argv[index + 1]);
  }
});

console.log(
  'Server:',
  clean({
    ...server,
    password: server.password ? '******' : undefined
  })
);

// Create LmsPlayerMonitor instance
const monitor = new LmsPlayerMonitor({
  server
});

// Attach event listeneres
monitor.on('serverConnect', () => {
  console.log('Connected to server');
});
monitor.on('serverDisconnect', () => {
  console.log('Disconnected from server');
});
monitor.on('playerConnect', (players) => {
  console.log(`Connected:`, clean(players));
});
monitor.on('playerDisconnect', (players) => {
  console.log(`Disconnected:`, clean(players));
});
monitor.on('playerStatus', (status) => {
  console.log('Status update:', clean(status));
});
monitor.on('playerSync', (groups) => {
  if (groups.length === 0) {
    console.log('Players unsynced');
    return;
  }
  console.log('Players synced:', clean(groups));
});

// Print current players and start the monitor
void (async () => {
  // Get the current list of connected players.
  // Note getPlayers() can return players that have been
  // disconnected but still retained by the server in case
  // they reconnect. To get the real connected players,
  // we need to filter them by `isConnected`.
  const players = (await monitor.getPlayers()).filter(
    (player) => player.isConnected
  );
  console.log('Connected players:', clean(players));
  // Start monitoring...
  await monitor.start();
})();

process.on('SIGINT', () => {
  monitor
    .stop()
    .then(() => {
      console.log('Monitor stopped.');
    })
    .finally(() => {
      process.exit(0);
    });
});
