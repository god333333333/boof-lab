# BOOF LAB

Pixel-art browser game. Play it here: https://god333333333.github.io/boof-lab/

## Multiplayer

Up to 4 players. The host opens MULTIPLAYER, makes a lobby and sends the 5-letter code. Friends join with it and wait in the lobby. The host presses START and picks a world save, then everyone makes their character and wakes up in their room. Friends' progress saves in a free world slot if they have one.
Players connect to each other directly in the browser (WebRTC through the free PeerJS service), so there is no game server.
The player who made the lobby is the host and must stay in the game.

Some networks (strict work or school firewalls, some mobile carriers) block direct connections; on those, joining can fail.

## Files

- `index.html` - the game
- `webnet.js` - browser multiplayer
- `build.py` - rebuilds `index.html` from the desktop game file
