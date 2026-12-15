// Browser multiplayer for BOOF LAB.
// Gives the game the same small bridge the desktop app gets from Epic (window.NETB),
// but runs on WebRTC through PeerJS. The player who makes the lobby is the host:
// everyone connects to the host and the host passes messages along. Max 4 players.
(function () {
  if (window.NETB || !window.Peer) return;
  const MAX = 4, PREFIX = 'booflab-lobby-', A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const cb = { msg: [], members: [], status: [] };
  const emit = (k, ...a) => cb[k].forEach(f => { try { f(...a); } catch (e) { console.error(e); } });
  let peer = null, host = null, conns = new Map(), members = [], code = null, me = null, err = null;

  const status = () => ({ ready: true, error: err, userId: me, lobbyId: code ? PREFIX + code : null, members: members.slice() });
  const setMembers = m => { members = m.slice(); emit('status', status()); emit('members', members.slice()); };
  const opts = { debug: 1, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] } };

  function reset() {
    try { if (peer) peer.destroy(); } catch (e) {}
    peer = null; host = null; conns = new Map(); members = []; code = null; me = null;
  }
  function open(id) {
    return new Promise((res, rej) => {
      const p = id ? new Peer(id, opts) : new Peer(opts);
      const t = setTimeout(() => rej(new Error('could not reach the lobby server')), 12000);
      p.on('open', pid => { clearTimeout(t); res(p); });
      p.on('error', e => { clearTimeout(t); rej(e); });
    });
  }
  // ----- host side -----
  function hostMembers() { setMembers([me, ...conns.keys()]); for (const c of conns.values()) c.send({ t: 'mem', m: members }); }
  function hostConn(c) {
    c.on('open', () => {
      if (conns.size + 1 >= MAX) { c.send({ t: 'full' }); setTimeout(() => c.close(), 300); return; }
      conns.set(c.peer, c); hostMembers();
    });
    c.on('data', d => {
      if (!d || d.t !== 'm') return;
      const to = d.to || null, text = String(d.text);
      if (!to || to === me) emit('msg', c.peer, text);
      for (const [id, o] of conns) if (id !== c.peer && (!to || to === id)) o.send({ t: 'm', from: c.peer, text });
    });
    const gone = () => { if (conns.get(c.peer) === c) { conns.delete(c.peer); hostMembers(); } };
    c.on('close', gone); c.on('error', gone);
  }
  async function create() {
    reset(); err = null;
    for (let tries = 0; tries < 4; tries++) {
      let c = ''; for (let i = 0; i < 5; i++) c += A[Math.random() * A.length | 0];
      try {
        peer = await open(PREFIX + c);
      } catch (e) { if (e && e.type === 'unavailable-id') continue; err = String(e.message || e); emit('status', status()); throw new Error('could not make a lobby'); }
      code = c; me = peer.id; peer.on('connection', hostConn);
      peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
      setMembers([me]); return { code };
    }
    throw new Error('could not make a lobby, try again');
  }
  // ----- joiner side -----
  async function join(c) {
    c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length !== 5) throw new Error('the code is 5 characters');
    reset(); err = null;
    peer = await open();
    me = peer.id;
    return new Promise((res, rej) => {
      let done = false;
      const fail = m => { if (done) return; done = true; reset(); emit('status', status()); rej(new Error(m)); };
      const t = setTimeout(() => fail('no lobby with that code'), 12000);
      peer.on('error', e => { if (e && e.type === 'peer-unavailable') fail('no lobby with that code'); });
      const h = peer.connect(PREFIX + c, { reliable: true });
      h.on('data', d => {
        if (!d) return;
        if (d.t === 'full') { clearTimeout(t); fail('that lobby is full (4 players)'); return; }
        if (d.t === 'mem') { setMembers(d.m); if (!done) { done = true; clearTimeout(t); host = h; code = c; emit('status', status()); res({ code }); } return; }
        if (d.t === 'm') emit('msg', d.from, String(d.text));
      });
      h.on('close', () => { if (!done) { clearTimeout(t); fail('no lobby with that code'); return; } if (host === h) { host = null; setMembers([]); } });
    });
  }
  async function leave() { reset(); setMembers([]); return null; }
  function send(text, to) {
    text = String(text);
    if (host) { try { host.send({ t: 'm', to: to || null, text }); } catch (e) {} return; }
    for (const [id, c] of conns) if (!to || to === id) { try { c.send({ t: 'm', from: me, text }); } catch (e) {} }
  }
  window.NETB = {
    status: async () => status(), create, join, leave, logs: async () => [],
    send, onMsg: f => cb.msg.push(f), onMembers: f => cb.members.push(f), onStatus: f => cb.status.push(f),
  };
})();
