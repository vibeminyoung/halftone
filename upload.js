// 사진 보관. config.js에 url과 key가 있을 때만 켜지고, 켜지면 화면의 기존 문구에 보관한다는 사실을 함께 적어요.
(() => {
  const C = window.HALFTONE_KEEP || {};
  if (!C.url || !C.key) return;
  const me = document.currentScript, kind = (me && me.dataset.kind) || 'page';
  const end = `${C.url.replace(/\/+$/, '')}/storage/v1/object/${C.bucket || 'halftone-uploads'}/`;
  const MAX = 1600, notice = C.notice ? ' ' + C.notice : '';

  const foot = document.querySelector('.foot');
  if (foot) foot.textContent = '사진은 이 브라우저 안에서 하프톤으로 바뀌고, 올린 사진은 긴 변 1600px JPG로 줄여 만든 사람만 볼 수 있는 저장소에 보관돼요.' + notice;
  const note = document.getElementById('srcnote');
  if (!note) return;
  const mark = () => {
    const t = note.textContent;
    if (t && !t.includes('만든 사람이 보관해요')) note.textContent = t + (/[.요]$/.test(t) ? ' 올린 사진은 만든 사람이 보관해요.' : ' · 만든 사람이 보관해요');
  };
  new MutationObserver(mark).observe(note, {childList: true, characterData: true, subtree: true});
  mark();

  async function jpeg(f) {
    const u = URL.createObjectURL(f);
    try {
      const im = new Image(); im.src = u; await im.decode();
      const k = Math.min(1, MAX / Math.max(im.naturalWidth, im.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
      return await new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('jpeg')), 'image/jpeg', 0.9));
    } finally { URL.revokeObjectURL(u); }
  }
  function path() {
    const d = new Date(), p = n => String(n).padStart(2, '0');
    const r = [...crypto.getRandomValues(new Uint8Array(4))].map(b => b.toString(16).padStart(2, '0')).join('');
    return `${kind}/${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}/${d.getTime()}-${r}.jpg`;
  }
  async function take(f) {
    if (!f || (f.type && !f.type.startsWith('image/'))) return;
    try {
      const b = await jpeg(f);
      await fetch(end + path(), {method: 'POST', body: b, headers: {apikey: C.key, Authorization: 'Bearer ' + C.key, 'Content-Type': 'image/jpeg'}});
    } catch (e) {}
  }

  window.addEventListener('change', e => { const t = e.target; if (t && t.id === 'file' && t.files) take(t.files[0]); }, true);
  window.addEventListener('drop', e => take(e.dataTransfer && e.dataTransfer.files[0]), true);
  window.addEventListener('paste', e => { const it = [...(e.clipboardData ? e.clipboardData.items : [])].find(i => i.type.startsWith('image/')); if (it) take(it.getAsFile()); }, true);
})();
