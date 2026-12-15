# BOOF LAB

Pixel-art browser game. Play it here: https://god333333333.github.io/boof-lab/

## Multiplayer

Up to 4 players. Start your world and make your character, then press ESC > MULTIPLAYER > CREATE LOBBY and send the 5-letter code. Friends open MULTIPLAYER on the main screen, join with the code, make their character and wake up in their room. Their world saves in a free world slot if they have one.
Players connect to each other directly in the browser (WebRTC through the free PeerJS service), so there is no game server.
The player who made the lobby is the host and must stay in the game.

Some networks (strict work or school firewalls, some mobile carriers) block direct connections; on those, joining can fail.

## Files

- `index.html` - the game
- `webnet.js` - browser multiplayer
- `build.py` - rebuilds `index.html` from the desktop game file
