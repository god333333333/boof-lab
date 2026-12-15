# BOOF LAB

Pixel-art browser game. Play it here: https://youdkillyourself-cmd.github.io/boof-lab/

## Multiplayer

Up to 4 players. One player opens MULTIPLAYER and makes a lobby, then sends the 5-letter code to the others, who join with it.
Players connect to each other directly in the browser (WebRTC through the free PeerJS service), so there is no game server.
The player who made the lobby is the host and must stay in the game.

Some networks (strict work or school firewalls, some mobile carriers) block direct connections; on those, joining can fail.

## Files

- `index.html` - the game
- `webnet.js` - browser multiplayer
- `build.py` - rebuilds `index.html` from the desktop game file
