'use strict';
/*
 * ஆரா கணக்கு / Aara Kanakku: private ledger with bill/receipt photo attachments.
 * Ledger records stay in localStorage; compressed bill images are stored in IndexedDB.
 */
(() => {
  const KEY = 'aara-kanakku-v1';
  const BILL_DB = 'aara-kanakku-bills-v1';
  const BILL_STORE = 'bills';
  const COUNTRY_CODE = '91';
  const MAX_FILE_BYTES = 50 * 1024 * 1024;

  /* ---------------------------------------------------------------- strings */
  const STR = {
    en: {
      appName: 'Aara Kanakku',
      willGet: "You'll get", willGive: "You'll give", settled: 'Settled',
      gave: '↑ You gave', got: '↓ You got', gaveWord: 'You gave', gotWord: 'You got',
      addParty: 'Add person', editParty: 'Edit person', search: 'Search by name or number',
      tabAll: 'All', tabCustomers: 'Customers', tabSuppliers: 'Suppliers', filterLabel: 'Show',
      kindLabel: 'Type', kindCustomer: 'Customer', kindSupplier: 'Supplier',
      name: 'Name', phone: 'Phone number (optional)', amount: 'Amount (₹)', date: 'Date', note: 'Note (optional)',
      billWord: 'Bill', billLabel: 'Bill / receipt photo (optional)',
      addBill: 'Add bill photo', changeBill: 'Change bill', removeBill: 'Remove bill',
      viewBill: 'View bill', downloadBill: 'Download',
      processingBill: 'Preparing image…',
      billError: 'Could not read that image. Try another photo.',
      billMissing: 'Bill image was not found in this browser.',
      save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', undo: 'Undo', close: 'Close', back: 'Back',
      emptyHomeTitle: 'No one added yet',
      emptyHomeBody: 'Add a customer or a supplier, then record what you gave and what you got.',
      emptyListTitle: 'No match', emptyListBody: 'Try a different name or another group.',
      emptyTxnTitle: 'No entries yet', emptyTxnBody: 'Tap "You gave" or "You got" to add the first one.',
      nameError: 'Enter a name.', amountError: 'Enter an amount above zero.', dateError: 'Enter a valid date.',
      phoneError: 'Check the phone number.',
      remind: 'Send a reminder', whatsapp: 'WhatsApp', sms: 'SMS',
      remindHint: 'Add a phone number to send a reminder.',
      remindText: 'Hello {name}, a gentle reminder: {amount} is due. Thank you.',
      statement: 'Print statement', statementTitle: 'Statement', settings: 'Settings', language: 'Language',
      backup: 'Download backup', restore: 'Restore from backup',
      backupHint: 'Your records and bills live only in this browser. Download a backup often. Clearing browser data erases them.',
      restoreDone: 'Backup restored.',
      restoreBad: 'That file is not a valid backup. Nothing was changed.',
      restoreConfirm: 'Restoring replaces every record in this browser with the backup. Continue?',
      saved: 'Saved', deleted: 'Entry deleted', confirmTitle: 'Are you sure?',
      confirmDeleteParty: 'Delete {name} and all of their entries?',
      saveFailed: 'Could not save. Browser storage may be full or blocked.',
      corrupt: 'Saved data could not be read, so the app started empty. The unreadable copy was kept in this browser.',
      persistOk: 'This browser has protected the data from automatic clearing.',
      persistNo: 'The browser may clear this data if space runs low. Keep backups.',
      entryA11y: '{type}, {amount} rupees, {date}, balance {bal}',
    },
    ta: {
      appName: 'ஆரா கணக்கு',
      willGet: 'வர வேண்டியது', willGive: 'தர வேண்டியது', settled: 'கணக்கு தீர்ந்தது',
      gave: '↑ கொடுத்தேன்', got: '↓ பெற்றேன்', gaveWord: 'கொடுத்தேன்', gotWord: 'பெற்றேன்',
      addParty: 'புதிய நபரைச் சேர்', editParty: 'நபரைத் திருத்து', search: 'பெயர் அல்லது எண்ணால் தேடு',
      tabAll: 'அனைவரும்', tabCustomers: 'வாடிக்கையாளர்கள்', tabSuppliers: 'சப்ளையர்கள்', filterLabel: 'காட்டு',
      kindLabel: 'வகை', kindCustomer: 'வாடிக்கையாளர்', kindSupplier: 'சப்ளையர்',
      name: 'பெயர்', phone: 'தொலைபேசி எண் (விருப்பம்)', amount: 'தொகை (₹)', date: 'தேதி', note: 'குறிப்பு (விருப்பம்)',
      billWord: 'பில்', billLabel: 'பில் / ரசீது படம் (விருப்பம்)',
      addBill: 'பில் படம் சேர்', changeBill: 'பில்லை மாற்று', removeBill: 'பில்லை நீக்கு',
      viewBill: 'பில்லைப் பார்', downloadBill: 'பதிவிறக்கு',
      processingBill: 'படம் தயாராகிறது…',
      billError: 'இந்தப் படத்தைப் படிக்க முடியவில்லை. வேறு படத்தைத் தேர்ந்தெடுக்கவும்.',
      billMissing: 'பில் படம் இந்த உலாவியில் இல்லை.',
      save: 'சேமி', cancel: 'ரத்து செய்', delete: 'நீக்கு', edit: 'திருத்து', undo: 'மீளமை', close: 'மூடு', back: 'பின்செல்',
      emptyHomeTitle: 'இன்னும் யாரும் சேர்க்கப்படவில்லை',
      emptyHomeBody: 'ஒரு வாடிக்கையாளரையோ சப்ளையரையோ சேர்த்து, கொடுத்ததையும் பெற்றதையும் பதிவு செய்யுங்கள்.',
      emptyListTitle: 'பொருத்தம் இல்லை', emptyListBody: 'வேறு பெயரையோ வேறு பிரிவையோ முயலுங்கள்.',
      emptyTxnTitle: 'இன்னும் பதிவுகள் இல்லை',
      emptyTxnBody: '"கொடுத்தேன்" அல்லது "பெற்றேன்" என்பதை அழுத்தி முதல் பதிவைச் சேர்க்கவும்.',
      nameError: 'பெயரை உள்ளிடுங்கள்.', amountError: 'பூஜ்ஜியத்துக்கு மேல் தொகையை உள்ளிடுங்கள்.',
      dateError: 'சரியான தேதியை உள்ளிடுங்கள்.', phoneError: 'தொலைபேசி எண்ணைச் சரிபாருங்கள்.',
      remind: 'நினைவூட்டு', whatsapp: 'WhatsApp', sms: 'SMS',
      remindHint: 'நினைவூட்ட, தொலைபேசி எண்ணைச் சேர்க்கவும்.',
      remindText: 'வணக்கம் {name}, அன்பான நினைவூட்டல்: {amount} செலுத்த வேண்டியுள்ளது. நன்றி.',
      statement: 'அறிக்கையை அச்சிடு', statementTitle: 'அறிக்கை', settings: 'அமைப்புகள்', language: 'மொழி',
      backup: 'காப்புப்பிரதியைப் பதிவிறக்கு', restore: 'காப்புப்பிரதியிலிருந்து மீட்டெடு',
      backupHint: 'உங்கள் பதிவுகளும் பில்களும் இந்த உலாவியில் மட்டுமே உள்ளன. அடிக்கடி காப்புப்பிரதி எடுங்கள்.',
      restoreDone: 'காப்புப்பிரதி மீட்டெடுக்கப்பட்டது.',
      restoreBad: 'அந்தக் கோப்பு சரியான காப்புப்பிரதி அல்ல. எதுவும் மாற்றப்படவில்லை.',
      restoreConfirm: 'மீட்டெடுத்தால், இந்த உலாவியில் உள்ள எல்லாப் பதிவுகளும் காப்புப்பிரதியால் மாற்றப்படும். தொடரலாமா?',
      saved: 'சேமிக்கப்பட்டது', deleted: 'பதிவு நீக்கப்பட்டது', confirmTitle: 'உறுதியா?',
      confirmDeleteParty: '{name}-ஐயும் அவரது எல்லாப் பதிவுகளையும் நீக்கலாமா?',
      saveFailed: 'சேமிக்க முடியவில்லை. உலாவியின் சேமிப்பிடம் நிரம்பியிருக்கலாம் அல்லது தடுக்கப்பட்டிருக்கலாம்.',
      corrupt: 'சேமித்த தரவைப் படிக்க முடியவில்லை, அதனால் ஆப் காலியாகத் தொடங்கியது. படிக்க முடியாத நகல் இந்த உலாவியிலேயே வைக்கப்பட்டுள்ளது.',
      persistOk: 'இந்த உலாவி தரவைத் தானாக அழிக்கப்படாமல் பாதுகாத்துள்ளது.',
      persistNo: 'இடம் குறைந்தால் உலாவி இந்தத் தரவை அழிக்கக்கூடும். காப்புப்பிரதி வைத்திருங்கள்.',
      entryA11y: '{type}, {amount} ரூபாய், {date}, இருப்பு {bal}',
    },
  };

  /* ------------------------------------------------------ bill IndexedDB */
  let dbPromise = null;
  function openBillDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('no_idb'));
      const req = indexedDB.open(BILL_DB, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(BILL_STORE)) db.createObjectStore(BILL_STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  async function saveBill(id, dataUrl) {
    const db = await openBillDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(BILL_STORE, 'readwrite');
      tx.objectStore(BILL_STORE).put({ id, dataUrl });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getBill(id) {
    if (!id) return null;
    try {
      const db = await openBillDb();
      return await new Promise((resolve) => {
        const req = db.transaction(BILL_STORE, 'readonly').objectStore(BILL_STORE).get(id);
        req.onsuccess = () => resolve(req.result ? req.result.dataUrl : null);
        req.onerror = () => resolve(null);
      });
    } catch { return null; }
  }

  async function getAllBills() {
    try {
      const db = await openBillDb();
      return await new Promise((resolve) => {
        const req = db.transaction(BILL_STORE, 'readonly').objectStore(BILL_STORE).getAll();
        req.onsuccess = () => {
          const out = {};
          for (const item of req.result || []) {
            if (item && item.id && typeof item.dataUrl === 'string') out[item.id] = item.dataUrl;
          }
          resolve(out);
        };
        req.onerror = () => resolve({});
      });
    } catch { return {}; }
  }

  async function deleteBill(id) {
    if (!id) return;
    try {
      const db = await openBillDb();
      await new Promise((resolve) => {
        const tx = db.transaction(BILL_STORE, 'readwrite');
        tx.objectStore(BILL_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch { /* ignore */ }
  }

  async function replaceAllBills(billMap) {
    const db = await openBillDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(BILL_STORE, 'readwrite');
      const store = tx.objectStore(BILL_STORE);
      store.clear();
      for (const [id, dataUrl] of Object.entries(billMap || {})) {
        store.put({ id, dataUrl });
      }
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function cleanupOrphanBills() {
    if (loadProblem) return;
    try {
      const db = await openBillDb();
      const used = new Set(state.txns.map((x) => x.billId).filter(Boolean));
      const keys = await new Promise((resolve) => {
        const req = db.transaction(BILL_STORE, 'readonly').objectStore(BILL_STORE).getAllKeys();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
      for (const k of keys) {
        if (!used.has(k)) await deleteBill(k);
      }
    } catch { /* ignore */ }
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) return reject(new Error('not_image'));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read_err'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('img_err'));
        img.onload = () => {
          const maxDim = 1200;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
            else { w = Math.round((w * maxDim) / h); h = maxDim; }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ------------------------------------------------------------------ state */
  let counter = 0;
  let loadProblem = false;
  let state = load();
  const ui = { filter: 'all', q: '' };

  const t = (key, vars = {}) =>
    String(STR[state.lang][key] ?? STR.en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

  function freshState() {
    return { v: 1, lang: 'ta', parties: [], txns: [] };
  }

  function sanitize(d) {
    if (!d || typeof d !== 'object' || d.v !== 1) return null;
    const str = (s, n) => (typeof s === 'string' ? s.slice(0, n) : '');
    const parties = [];
    const ids = new Set();
    for (const p of Array.isArray(d.parties) ? d.parties : []) {
      if (!p || typeof p.id !== 'string' || !p.id || p.id.length > 64 || ids.has(p.id)) continue;
      const name = str(p.name, 80).trim();
      if (!name) continue;
      ids.add(p.id);
      parties.push({
        id: p.id,
        name,
        phone: str(p.phone, 20),
        kind: p.kind === 'supplier' ? 'supplier' : 'customer',
        createdAt: Number.isFinite(p.createdAt) ? p.createdAt : 0,
      });
    }
    const txns = [];
    const txIds = new Set();
    for (const x of Array.isArray(d.txns) ? d.txns : []) {
      if (!x || typeof x.id !== 'string' || !x.id || x.id.length > 64 || txIds.has(x.id)) continue;
      if (!ids.has(x.partyId)) continue;
      if (x.type !== 'gave' && x.type !== 'got') continue;
      if (!Number.isSafeInteger(x.paise) || x.paise <= 0 || x.paise > 999_999_999_999) continue;
      if (typeof x.date !== 'string' || !validDate(x.date)) continue;
      txIds.add(x.id);
      txns.push({
        id: x.id, partyId: x.partyId, type: x.type, paise: x.paise,
        date: x.date, note: str(x.note, 200),
        billId: typeof x.billId === 'string' && x.billId.length <= 64 ? x.billId : '',
        createdAt: Number.isFinite(x.createdAt) ? x.createdAt : 0,
      });
    }
    return { v: 1, lang: d.lang === 'en' ? 'en' : 'ta', parties, txns };
  }

  function sanitizeBills(d, txns) {
    const out = {};
    if (!d || !d.bills || typeof d.bills !== 'object') return out;
    const validIds = new Set(txns.map((x) => x.billId).filter(Boolean));
    for (const [k, v] of Object.entries(d.bills)) {
      if (validIds.has(k) && typeof v === 'string' && v.startsWith('data:image/') && v.length <= 3_000_000) {
        out[k] = v;
      }
    }
    return out;
  }

  function load() {
    let raw = null;
    try {
      raw = localStorage.getItem(KEY);
      if (raw === null) return freshState();
      const clean = sanitize(JSON.parse(raw));
      if (clean) return clean;
      throw new Error('unrecognised data');
    } catch (e) {
      loadProblem = raw !== null;
      try { if (raw !== null) localStorage.setItem(KEY + '-unreadable', raw); } catch { /* storage unavailable */ }
      return freshState();
    }
  }

  let askedPersist = false;
  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      return false;
    }
    if (!askedPersist) {
      askedPersist = true;
      try { navigator.storage?.persist?.().catch(() => {}); } catch { /* not supported */ }
    }
    return true;
  }

  function commit(change) {
    const before = JSON.stringify(state);
    change();
    if (persist()) return true;
    state = JSON.parse(before);
    toast(t('saveFailed'));
    render();
    return false;
  }

  /* ------------------------------------------------------------ small tools */
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : String(v));
    }
    for (const kid of kids.flat()) {
      if (kid === null || kid === undefined || kid === false) continue;
      el.append(typeof kid === 'object' ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }

  function uid() {
    try { if (crypto.randomUUID) return crypto.randomUUID(); } catch { /* insecure context */ }
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  const nf0 = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
  const nf2 = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmt = (p) => { const a = Math.abs(p); return (a % 100 === 0 ? nf0 : nf2).format(a / 100); };
  const rupees = (p) => (p < 0 ? '−₹' : '₹') + fmt(p);

  function parsePaise(input) {
    const s = String(input).trim().replace(/,/g, '');
    if (!/^(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(s)) return null;
    const [r, c = ''] = s.split('.');
    const whole = Number(r || '0');
    if (!Number.isSafeInteger(whole) || whole > 9_999_999_999) return null;
    const total = whole * 100 + Number(c.padEnd(2, '0'));
    return total > 0 ? total : null;
  }
  function toInput(p) {
    const r = Math.floor(p / 100), c = p % 100;
    return c ? `${r}.${String(c).padStart(2, '0')}` : String(r);
  }

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function validDate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const [y, m, d] = s.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d && y >= 1990 && y <= 2100;
  }
  function fmtDate(s) {
    const [y, m, d] = s.split('-').map(Number);
    return new Intl.DateTimeFormat(state.lang === 'ta' ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      .format(new Date(y, m - 1, d));
  }

  function normalizePhone(p) {
    const digits = String(p).replace(/\D/g, '');
    if (digits.length === 10) return COUNTRY_CODE + digits;
    if (digits.length === 11 && digits.startsWith('0')) return COUNTRY_CODE + digits.slice(1);
    if (digits.length >= 7 && digits.length <= 15) return digits;
    return null;
  }

  function balances() {
    const m = new Map(state.parties.map((p) => [p.id, 0]));
    for (const x of state.txns) m.set(x.partyId, (m.get(x.partyId) || 0) + (x.type === 'gave' ? x.paise : -x.paise));
    return m;
  }
  function ledger(partyId) {
    const rows = state.txns
      .filter((x) => x.partyId === partyId)
      .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
    let run = 0;
    return rows.map((x) => { run += x.type === 'gave' ? x.paise : -x.paise; return { x, bal: run }; }).reverse();
  }
  const balLabel = (b) => (b > 0 ? t('willGet') : b < 0 ? t('willGive') : t('settled'));
  const balText = (b) => (b === 0 ? t('settled') : `${balLabel(b)} ${rupees(Math.abs(b))}`);

  let toastTimer = 0;
  function toast(message, actionLabel, onAction) {
    const box = document.getElementById('toast');
    clearTimeout(toastTimer);
    box.replaceChildren(
      h('span', { text: message }),
      actionLabel ? h('button', { type: 'button', class: 'btn ghost', onclick: () => { hideToast(); onAction(); } }, actionLabel) : null,
    );
    toastTimer = setTimeout(hideToast, actionLabel ? 7000 : 4500);
  }
  function hideToast() {
    clearTimeout(toastTimer);
    document.getElementById('toast').replaceChildren();
  }

  /* ---------------------------------------------------------------- dialogs */
  function openDialog(title, build, extraClass = '') {
    const titleId = 'dt' + ++counter;
    const d = h('dialog', { class: ('dlg ' + extraClass).trim(), 'aria-labelledby': titleId });
    d.append(h('h2', { id: titleId, text: title }), build(() => d.close()));
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    d.showModal();
    return d;
  }

  function confirmDialog(message, label, onYes) {
    openDialog(t('confirmTitle'), (close) =>
      h('div', {},
        h('p', { text: message }),
        h('div', { class: 'actions' },
          h('button', { type: 'button', class: 'btn secondary', autofocus: true, onclick: close }, t('cancel')),
          h('button', { type: 'button', class: 'btn danger', onclick: () => { close(); onYes(); } }, label))));
  }

  function billViewDialog(billId, titleText, directDataUrl = null) {
    openDialog(titleText || t('billWord'), (close) => {
      const box = h('div', { class: 'form' }, h('p', { class: 'muted', text: t('processingBill') }));
      const showImg = (url) => {
        if (!url) {
          box.replaceChildren(
            h('p', { class: 'muted', text: t('billMissing') }),
            h('button', { type: 'button', class: 'btn secondary', onclick: close }, t('close')),
          );
          return;
        }
        box.replaceChildren(
          h('img', { class: 'bill-full', src: url, alt: t('billWord') }),
          h('div', { class: 'actions' },
            h('a', { class: 'btn secondary', href: url, download: `bill-${todayStr()}.jpg` }, '⬇ ' + t('downloadBill')),
            h('button', { type: 'button', class: 'btn primary', onclick: close }, t('close')),
          ),
        );
      };
      if (directDataUrl) showImg(directDataUrl);
      else getBill(billId).then(showImg);
      return box;
    }, 'bill-dlg');
  }

  function field(labelText, input) {
    const id = 'f' + ++counter;
    input.id = id;
    const err = h('p', { class: 'err', id: id + '-err', role: 'alert' });
    return { node: h('div', {}, h('label', { for: id }, labelText), input, err), input, err };
  }
  function showError(f, message) {
    f.err.textContent = '⚠ ' + message;
    f.input.setAttribute('aria-invalid', 'true');
    f.input.setAttribute('aria-describedby', f.err.id);
    f.input.focus();
  }
  function clearErrors(...fs) {
    for (const f of fs) { f.err.textContent = ''; f.input.removeAttribute('aria-invalid'); f.input.removeAttribute('aria-describedby'); }
  }
  function choices(name, legend, options, selected) {
    return h('fieldset', {},
      h('legend', {}, legend),
      h('div', { class: 'choices' },
        options.map(([value, label]) =>
          h('label', { class: 'choice' },
            h('input', { type: 'radio', name, value, checked: value === selected }),
            h('span', {}, label)))));
  }

  function partyDialog(existing) {
    openDialog(existing ? t('editParty') : t('addParty'), (close) => {
      const name = field(t('name'), h('input', { class: 'field', type: 'text', maxlength: '80', autocomplete: 'off', value: existing ? existing.name : '' }));
      const phone = field(t('phone'), h('input', { class: 'field', type: 'tel', inputmode: 'tel', maxlength: '20', autocomplete: 'off', value: existing ? existing.phone : '' }));
      const kind = choices('kind', t('kindLabel'), [['customer', t('kindCustomer')], ['supplier', t('kindSupplier')]], existing ? existing.kind : 'customer');
      const form = h('form', { class: 'form', novalidate: true },
        name.node, phone.node, kind,
        h('div', { class: 'actions' },
          h('button', { type: 'button', class: 'btn secondary', onclick: close }, t('cancel')),
          h('button', { type: 'submit', class: 'btn primary' }, t('save'))),
        existing ? h('button', {
          type: 'button', class: 'btn danger',
          onclick: () => confirmDialog(t('confirmDeleteParty', { name: existing.name }), t('delete'), () => {
            const deletedBillIds = state.txns.filter((x) => x.partyId === existing.id && x.billId).map((x) => x.billId);
            const ok = commit(() => {
              state.parties = state.parties.filter((p) => p.id !== existing.id);
              state.txns = state.txns.filter((x) => x.partyId !== existing.id);
            });
            close();
            if (ok) {
              deletedBillIds.forEach((bid) => deleteBill(bid));
              location.hash = '#/';
              render();
            }
          }),
        }, t('delete')) : null);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors(name, phone);
        const nm = name.input.value.trim();
        const ph = phone.input.value.trim();
        if (!nm) return showError(name, t('nameError'));
        if (ph && !normalizePhone(ph)) return showError(phone, t('phoneError'));
        const kd = form.querySelector('input[name="kind"]:checked').value;
        if (existing) {
          if (commit(() => Object.assign(state.parties.find((p) => p.id === existing.id), { name: nm, phone: ph, kind: kd }))) { close(); render(); }
        } else {
          const np = { id: uid(), name: nm, phone: ph, kind: kd, createdAt: Date.now() };
          if (commit(() => state.parties.push(np))) { close(); location.hash = '#/p/' + np.id; render(); }
        }
      });
      return form;
    });
  }

  function txnDialog(partyId, type, existing) {
    openDialog(existing ? t('edit') : t(type === 'gave' ? 'gaveWord' : 'gotWord'), (close) => {
      const amount = field(t('amount'), h('input', { class: 'field', type: 'text', inputmode: 'decimal', autocomplete: 'off', maxlength: '16', value: existing ? toInput(existing.paise) : '' }));
      const date = field(t('date'), h('input', { class: 'field', type: 'date', min: '1990-01-01', max: '2100-12-31', value: existing ? existing.date : todayStr() }));
      const note = field(t('note'), h('textarea', { class: 'field', maxlength: '200', rows: '2' }));
      note.input.value = existing ? existing.note : '';
      const kind = choices('type', '', [['gave', t('gaveWord')], ['got', t('gotWord')]], existing ? existing.type : type);

      // Bill upload state inside dialog
      let newBillData = null;
      let existingBillData = null;
      let removeBill = false;
      const billStatus = h('p', { class: 'err', role: 'alert' });
      const billBox = h('div', { class: 'bill-box' });
      const fileInput = h('input', { type: 'file', accept: 'image/*', hidden: true });
      const pickBtn = h('button', { type: 'button', class: 'btn secondary', onclick: () => fileInput.click() }, '📷 ' + t('addBill'));

      function renderBillBox() {
        const activeUrl = newBillData || (!removeBill ? existingBillData : null);
        pickBtn.textContent = '📷 ' + (activeUrl ? t('changeBill') : t('addBill'));
        if (!activeUrl) {
          billBox.replaceChildren(pickBtn);
          return;
        }
        billBox.replaceChildren(
          h('div', { class: 'bill-preview' },
            h('button', {
              type: 'button', class: 'bill-thumb-btn', 'aria-label': t('viewBill'),
              onclick: () => billViewDialog(null, t('billWord'), activeUrl),
            }, h('img', { class: 'bill-thumb', src: activeUrl, alt: t('billWord') })),
            h('div', { class: 'bill-preview-actions' },
              h('button', { type: 'button', class: 'btn secondary', onclick: () => billViewDialog(null, t('billWord'), activeUrl) }, '👁 ' + t('viewBill')),
              pickBtn,
              h('button', { type: 'button', class: 'btn ghost', onclick: () => { newBillData = null; removeBill = true; renderBillBox(); } }, '✕ ' + t('removeBill')),
            ),
          ),
        );
      }

      if (existing && existing.billId) {
        billBox.replaceChildren(h('p', { class: 'muted', text: t('processingBill') }));
        getBill(existing.billId).then((url) => { existingBillData = url; renderBillBox(); });
      } else {
        renderBillBox();
      }

      fileInput.addEventListener('change', async () => {
        const file = fileInput.files[0];
        fileInput.value = '';
        if (!file) return;
        billStatus.textContent = '';
        pickBtn.disabled = true;
        pickBtn.textContent = t('processingBill');
        try {
          newBillData = await compressImage(file);
          removeBill = false;
        } catch {
          billStatus.textContent = '⚠ ' + t('billError');
        }
        pickBtn.disabled = false;
        renderBillBox();
      });

      const saveBtn = h('button', { type: 'submit', class: 'btn primary' }, t('save'));
      const form = h('form', { class: 'form', novalidate: true },
        kind, amount.node, date.node, note.node,
        h('div', {}, h('label', { text: t('billLabel') }), billBox, fileInput, billStatus),
        h('div', { class: 'actions' },
          h('button', { type: 'button', class: 'btn secondary', onclick: close }, t('cancel')),
          saveBtn),
        existing ? h('button', {
          type: 'button', class: 'btn danger',
          onclick: () => {
            const removed = existing;
            if (commit(() => { state.txns = state.txns.filter((x) => x.id !== removed.id); })) {
              close();
              render();
              toast(t('deleted'), t('undo'), () => { commit(() => state.txns.push(removed)); render(); });
            }
          },
        }, t('delete')) : null);

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearErrors(amount, date);
        const paise = parsePaise(amount.input.value);
        if (paise === null) return showError(amount, t('amountError'));
        if (!validDate(date.input.value)) return showError(date, t('dateError'));
        const tp = form.querySelector('input[name="type"]:checked').value;
        const n = note.input.value.trim().slice(0, 200);

        saveBtn.disabled = true;
        let finalBillId = existing ? (existing.billId || '') : '';
        try {
          if (newBillData) {
            const oldId = finalBillId;
            finalBillId = uid();
            await saveBill(finalBillId, newBillData);
            if (oldId) deleteBill(oldId);
          } else if (removeBill) {
            if (finalBillId) deleteBill(finalBillId);
            finalBillId = '';
          }
        } catch {
          saveBtn.disabled = false;
          toast(t('saveFailed'));
          return;
        }
        saveBtn.disabled = false;

        const ok = existing
          ? commit(() => Object.assign(state.txns.find((x) => x.id === existing.id), { type: tp, paise, date: date.input.value, note: n, billId: finalBillId }))
          : commit(() => state.txns.push({ id: uid(), partyId, type: tp, paise, date: date.input.value, note: n, billId: finalBillId, createdAt: Date.now() }));
        if (ok) { close(); render(); }
      });
      return form;
    });
  }

  function settingsDialog() {
    openDialog(t('settings'), (close) => {
      const status = h('p', { class: 'muted' });
      Promise.resolve(navigator.storage?.persisted?.()).then((p) => { status.textContent = p ? t('persistOk') : t('persistNo'); }).catch(() => {});
      const fileInput = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files[0];
        fileInput.value = '';
        if (!file) return;
        let clean = null;
        let cleanBills = {};
        try {
          if (file.size <= MAX_FILE_BYTES) {
            const raw = JSON.parse(await file.text());
            clean = sanitize(raw);
            if (clean) cleanBills = sanitizeBills(raw, clean.txns);
          }
        } catch { clean = null; }
        if (!clean) { toast(t('restoreBad')); return; }
        confirmDialog(t('restoreConfirm'), t('restore'), async () => {
          try { await replaceAllBills(cleanBills); } catch { /* ignore if idb unavailable */ }
          if (commit(() => { clean.lang = state.lang; state = clean; })) { close(); render(); toast(t('restoreDone')); }
        });
      });
      const langBtn = (code, label) => h('button', {
        type: 'button', class: 'tab', 'aria-pressed': String(state.lang === code),
        onclick: () => { if (commit(() => { state.lang = code; })) { close(); render(); } },
      }, label);
      return h('div', { class: 'form' },
        h('div', {}, h('p', { class: 'muted', text: t('language') }), h('div', { class: 'tabs' }, langBtn('ta', 'தமிழ்'), langBtn('en', 'English'))),
        h('p', { class: 'muted', text: t('backupHint') }), status,
        h('button', { type: 'button', class: 'btn primary', onclick: downloadBackup }, t('backup')),
        h('button', { type: 'button', class: 'btn secondary', onclick: () => fileInput.click() }, t('restore')),
        fileInput,
        h('button', { type: 'button', class: 'btn ghost', onclick: close }, t('close')));
    });
  }

  async function downloadBackup() {
    const bills = await getAllBills();
    const payload = { ...state, bills };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: `aara-kanakku-backup-${todayStr()}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /* ----------------------------------------------------------------- screens */
  function emptyState(title, body) {
    return h('div', { class: 'empty' }, h('h2', { text: title }), h('p', { text: body }));
  }

  function fillList(box) {
    const bal = balances();
    const last = new Map();
    for (const x of state.txns) last.set(x.partyId, Math.max(last.get(x.partyId) || 0, x.createdAt));
    const q = ui.q.trim().toLowerCase();
    const qd = q.replace(/\D/g, '');
    const rows = state.parties
      .filter((p) => (ui.filter === 'all' || p.kind === ui.filter)
        && (!q || p.name.toLowerCase().includes(q) || (qd && p.phone.replace(/\D/g, '').includes(qd))))
      .sort((a, b) => (last.get(b.id) || b.createdAt) - (last.get(a.id) || a.createdAt));
    if (state.parties.length === 0) { box.replaceChildren(emptyState(t('emptyHomeTitle'), t('emptyHomeBody'))); return; }
    if (rows.length === 0) { box.replaceChildren(emptyState(t('emptyListTitle'), t('emptyListBody'))); return; }
    box.replaceChildren(h('ul', { class: 'list' }, rows.map((p) => {
      const b = bal.get(p.id) || 0;
      return h('li', {}, h('a', { class: 'item', href: '#/p/' + p.id },
        h('span', {}, h('span', { class: 'name', text: p.name }), p.phone ? h('div', { class: 'muted', text: p.phone }) : null),
        h('span', { class: 'right' },
          b === 0 ? h('div', { class: 'muted', text: t('settled') })
            : [h('div', { class: 'amt', text: rupees(Math.abs(b)) }), h('div', { class: 'muted', text: balLabel(b) })])));
    })));
  }

  function renderHome() {
    const bal = balances();
    let get = 0, give = 0;
    for (const v of bal.values()) { if (v > 0) get += v; else if (v < 0) give -= v; }
    const listBox = h('div', { id: 'list' });
    const search = h('input', {
      class: 'field', type: 'search', 'aria-label': t('search'), placeholder: t('search'), autocomplete: 'off', value: ui.q,
      oninput: (e) => { ui.q = e.target.value; fillList(listBox); },
    });
    const tabs = h('div', { class: 'tabs', role: 'group', 'aria-label': t('filterLabel') },
      [['all', 'tabAll'], ['customer', 'tabCustomers'], ['supplier', 'tabSuppliers']].map(([k, label]) =>
        h('button', { type: 'button', class: 'tab', 'aria-pressed': String(ui.filter === k), onclick: () => { ui.filter = k; render(); } }, t(label))));
    fillList(listBox);
    return h('div', { class: 'wrap' },
      loadProblem ? h('p', { class: 'card', role: 'alert', text: '⚠ ' + t('corrupt') }) : null,
      h('header', { class: 'top' },
        h('span'), h('h1', { tabindex: '-1', text: t('appName') }),
        h('button', { type: 'button', class: 'btn ghost', 'aria-label': t('settings'), onclick: settingsDialog }, '⚙')),
      h('div', { class: 'stack' },
        h('div', { class: 'cards' },
          h('div', { class: 'card' }, h('div', { class: 'label', text: t('willGet') }), h('div', { class: 'big', text: rupees(get) })),
          h('div', { class: 'card' }, h('div', { class: 'label', text: t('willGive') }), h('div', { class: 'big', text: rupees(give) }))),
        search, tabs, listBox),
      h('div', { class: 'bar' }, h('div', { class: 'in' },
        h('button', { type: 'button', class: 'btn primary lg', onclick: () => partyDialog(null) }, '＋ ' + t('addParty')))));
  }

  function renderParty(id) {
    const p = state.parties.find((x) => x.id === id);
    if (!p) { history.replaceState(null, '', '#/'); return renderHome(); }
    const b = balances().get(id) || 0;
    const rows = ledger(id);
    const digits = p.phone ? normalizePhone(p.phone) : null;

    let remind = null;
    if (b > 0) {
      const msg = encodeURIComponent(t('remindText', { name: p.name, amount: rupees(b) }));
      remind = digits
        ? h('div', { class: 'card no-print' }, h('p', { class: 'muted', text: t('remind') }), h('div', { class: 'remind' },
          h('a', { class: 'btn secondary', href: `https://wa.me/${digits}?text=${msg}`, target: '_blank', rel: 'noopener noreferrer' }, t('whatsapp')),
          h('a', { class: 'btn secondary', href: `sms:+${digits}?body=${msg}` }, t('sms'))))
        : h('p', { class: 'muted no-print', text: t('remindHint') });
    }

    const list = rows.length === 0
      ? emptyState(t('emptyTxnTitle'), t('emptyTxnBody'))
      : h('ul', { class: 'entries' }, rows.map(({ x, bal }) => {
        const word = t(x.type === 'gave' ? 'gaveWord' : 'gotWord');
        const spoken = t('entryA11y', { type: word, amount: fmt(x.paise), date: fmtDate(x.date), bal: balText(bal) });
        const meta = fmtDate(x.date)
          + (x.billId ? ' · 🧾 ' + t('billWord') : '')
          + (x.note ? ' · ' + x.note : '');
        return h('li', { class: 'entry-item' },
          h('button', { type: 'button', class: 'row', 'aria-label': `${spoken}. ${t('edit')}`, onclick: () => txnDialog(id, x.type, x) },
            h('span', { class: 'l' },
              h('div', { text: `${x.type === 'gave' ? '↑' : '↓'} ${word}` }),
              h('div', { class: 'muted', text: meta })),
            h('span', { class: 'r' },
              h('div', { class: 'amt', text: `${x.type === 'gave' ? '+' : '−'} ${rupees(x.paise)}` }),
              h('div', { class: 'muted', text: balText(bal) }))),
          x.billId ? h('button', {
            type: 'button', class: 'btn ghost bill-btn no-print',
            'aria-label': `${t('viewBill')} (${fmtDate(x.date)})`,
            onclick: () => billViewDialog(x.billId, `${word} · ${fmtDate(x.date)}`),
          }, '🧾') : null);
      }));

    return h('div', { class: 'wrap' },
      h('header', { class: 'top no-print' },
        h('a', { class: 'btn ghost', href: '#/', 'aria-label': t('back') }, '←'),
        h('h1', { tabindex: '-1', text: p.name }),
        h('button', { type: 'button', class: 'btn ghost', 'aria-label': t('editParty'), onclick: () => partyDialog(p) }, '✎')),
      h('section', { class: 'print-only' },
        h('h2', { text: `${t('appName')} · ${t('statementTitle')}` }),
        h('p', { text: `${p.name}${p.phone ? ' · ' + p.phone : ''}` }),
        h('p', { text: `${fmtDate(todayStr())} · ${balText(b)}` })),
      h('div', { class: 'stack' },
        h('div', { class: 'card hero' }, h('div', { class: 'label', text: balLabel(b) }), h('div', { class: 'big', text: rupees(Math.abs(b)) })),
        remind,
        h('div', { class: 'no-print' }, h('button', { type: 'button', class: 'btn secondary', onclick: () => window.print() }, t('statement'))),
        list),
      h('div', { class: 'bar' }, h('div', { class: 'in' },
        h('button', { type: 'button', class: 'btn primary lg', onclick: () => txnDialog(id, 'gave', null) }, t('gave')),
        h('button', { type: 'button', class: 'btn secondary lg', onclick: () => txnDialog(id, 'got', null) }, t('got')))));
  }

  function render() {
    document.documentElement.lang = state.lang;
    document.title = t('appName');
    const m = location.hash.match(/^#\/p\/([\w-]+)$/);
    document.getElementById('app').replaceChildren(m ? renderParty(m[1]) : renderHome());
    document.querySelector('#app h1')?.focus({ preventScroll: true });
  }

  /* -------------------------------------------------------------------- boot */
  window.addEventListener('hashchange', render);
  window.addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); render(); } });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  render();
  setTimeout(cleanupOrphanBills, 2000);
})();
