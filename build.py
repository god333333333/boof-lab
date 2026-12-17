"""Create the public build from local desktop sources. No source maps or test hooks."""
from pathlib import Path
import os,re,subprocess

here=Path(__file__).resolve().parent
root=here.parent
game=(root/'resources/app/index.html').read_text(encoding='utf8')
bridge=(root/'desktop/browser-multiplayer.js').read_text(encoding='utf8')

def pack(js):
    cmd=[os.environ['TERSER']] if os.environ.get('TERSER') else ['npx.cmd' if os.name=='nt' else 'npx','--yes','terser@5.51.4']
    data=subprocess.run(cmd+['--mangle','--compress','passes=1','--format','comments=false,inline_script=true'],input=js.encode(),stdout=subprocess.PIPE,check=True).stdout.decode()
    assert len(data)>1200 and 'sourceMappingURL' not in data and '__game' not in data and '</script' not in data.lower()
    return data.strip()

head,js=game.split('<script>')
js,tail=js.rsplit('</script>',1)
assert js.count('window.__game={')==1 and js.strip().endswith('})();')
js=js.split('window.__game={',1)[0]+'})();'
head=re.sub(r'<!--.*?-->','',head,flags=re.S)
head=re.sub(r'<style>(.*?)</style>',lambda m:'<style>'+re.sub(r'\s+',' ',re.sub(r'/\*.*?\*/','',m[1],flags=re.S))+'</style>',head,flags=re.S)
head='\n'.join(line.strip() for line in head.splitlines() if line.strip())
tags='<script src="https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js"></script><script src="webnet.js"></script>'
assert head.count('</head>')==1
page=head.replace('</head>',tags+'</head>')+'<script>'+pack(js)+'</script>'+tail.rstrip()+'\n'
net=pack(bridge)+'\n'
(here/'index.html').write_bytes(page.encode())
(here/'webnet.js').write_bytes(net.encode())
print('Breaking Boof',len(page),'bytes plus',len(net),'bytes of multiplayer code')
