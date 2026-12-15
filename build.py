# Makes the web copy of the game: takes the desktop game file and adds browser multiplayer.
# Run: python build.py   (from this folder)
import os
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, '..', 'resources', 'app', 'index.html')
s = open(src, encoding='utf-8', newline='').read()
tag = ('<script src="https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js"></script>'
       '<script src="webnet.js"></script>')
assert s.count('</head>') == 1
s = s.replace('</head>', tag + '</head>')
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8', newline='').write(s)
print('web/index.html built,', len(s), 'bytes')
