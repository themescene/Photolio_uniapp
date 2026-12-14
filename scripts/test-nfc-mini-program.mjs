// Run after the Weixin development build so the assertions cover emitted events.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { computed, ref, unref } from 'vue';

const root = new URL('../dist/dev/mp-weixin/', import.meta.url);
const uid = '04A1B2C3D4E5F6';
const noOp = () => {};
let modal;
const platform = {
  showModal(options) { modal = options; },
  showToast: noOp, vibrateShort: noOp, vibrateLong: noOp,
  getSystemInfoSync: () => ({ platform: 'android' }),
};
const auth = { token: 'test-token', isLoggedIn: true };

function load(path, dependencies, wxApi = {}) {
  let component;
  const vendor = {
    computed, ref, unref,
    defineComponent: value => value, _export_sfc: value => value,
    e: (...parts) => Object.assign({}, ...parts), f: (items, render) => items.map(render),
    o: fn => fn, p: value => value, t: value => value,
    watch: noOp, onShow: noOp, onMounted: fn => fn(), onUnmounted: noOp,
    storeToRefs: () => ({ user: ref({ entitlements: ['preset_links'] }), isLoggedIn: ref(true) }),
    index: platform, wx$1: wxApi,
  };
  runInNewContext(readFileSync(new URL(path + '.js', root), 'utf8'), {
    require(file) {
      if (file.endsWith('/vendor.js')) return vendor;
      if (file.endsWith('/i18n/index.js')) return { t: text => text };
      if (file.endsWith('/logger.js')) return { logger: { info: noOp, warn: noOp } };
      return dependencies[file];
    },
    wx: { createComponent: value => { component = value; }, createPage: value => { component = value; } },
  });
  return { component, wxml: readFileSync(new URL(path + '.wxml', root), 'utf8') };
}

const requests = [], emitted = [];
const album = { id: 'album', sourceId: 'saved-album', kind: 'share', title: '相册', share_type: 'album', created_at: '' };
const file = { id: 'file', sourceId: 'saved-file', kind: 'file', title: '资料', created_at: '' };
const entries = ref([album, file]);
const library = load('components/NfcContentLibrary', {
  '../composables/useNfcLibrary.js': {
    nfcError: (_error, fallback) => fallback,
    useNfcLibrary: () => ({ auth, entries, loading: ref(false), error: ref(''), filter: ref('all'),
      query: ref(''), limit: ref(30), filtered: entries, visible: entries, load: noOp,
      readMedia: async () => ({ type: 'file', url: '/uploads/file.pdf' }) }),
  },
  '../api/nfc.js': { bindPresetToShare: (...args) => requests.push(args), bindPresetToNfcUrl: (...args) => requests.push(args) },
  '../config/env.js': { STATIC_BASE: 'https://example.test', STORAGE_KEYS: {} },
  '../features/nfc/content.js': { KIND_LABELS: { share: '画匣子', file: '文件' } },
  '../utils/media.js': { readPending: noOp },
});
const props = { presetId: uid, disabled: false };
const renderLibrary = library.component.setup(props, { emit: (...args) => emitted.push(args) });
const { wxml } = library;
const overlay = wxml.match(/<view [^>]*class="library-overlay [^>]*>/)[0];
const selectionKey = overlay.match(/wx:if="\{\{(\w+)\}\}"/)[1];
assert.doesNotMatch(overlay, /(?:bind|catch):?tap=/, 'The preview parent must not close on a child tap');
const backdrop = wxml.match(/<view [^>]*class="library-backdrop [^>]*bindtap="\{\{(\w+)\}\}"/)[1];
const pick = wxml.match(/<masonry-feed [^>]*bind:?pick="\{\{(\w+)\}\}"/)[1];
const bind = wxml.match(/<view [^>]*class="\{\{\['library-btn'[^>]*bindtap="\{\{(\w+)\}\}"/)[1];
await renderLibrary(props)[pick](album);
let pending = renderLibrary(props)[bind]();
modal.success({ confirm: false });
await pending;
assert.equal(requests.length, 0);
assert.ok(renderLibrary(props)[selectionKey]);
pending = renderLibrary(props)[bind]();
await renderLibrary(props)[bind]();
modal.success({ confirm: true });
await pending;
assert.deepEqual(requests, [[uid, album.sourceId]]);
assert.deepEqual(emitted, [['bound', uid]]);
await renderLibrary(props)[pick](file);
pending = renderLibrary(props)[bind]();
modal.success({ confirm: true });
await pending;
assert.deepEqual(requests[1], [uid, 'https://example.test/uploads/file.pdf', 'file']);
await renderLibrary(props)[pick](album);
renderLibrary(props)[backdrop]();
assert.equal(renderLibrary(props)[selectionKey], null);

let onDiscovered, writeCount = 0, cardStatus = 'filled';
const resets = [];
const writer = load('pages/dev/nfc-write', {
  '../../stores/auth.js': { useAuthStore: () => auth },
  '../../api/nfc.js': {
    resolveNfcUid: async () => ({ status: cardStatus }),
    fetchNfcScheme: async () => ({ uid, scheme: 'weixin://test-scheme' }),
    resetNfcCard: async id => { resets.push(id); cardStatus = 'empty'; },
  },
}, { getNFCAdapter: () => ({
  startDiscovery: ({ success }) => success(),
  onDiscovered: callback => { onDiscovered = callback; },
  getNdef: () => ({ connect: ({ success }) => success(), close: ({ success }) => success(),
    writeNdefMessage: ({ success }) => { ++writeCount; success(); } }),
}) });
const renderWriter = writer.component.setup();
const start = writer.wxml.match(/<view [^>]*'btn-primary'[^>]*bindtap="\{\{(\w+)\}\}"/)[1];
const rows = writer.wxml.match(/wx:for="\{\{(\w+)\}\}" wx:for-item="r"[^>]*class="row row-ok/)[1];
const reset = writer.wxml.match(/class="row-action [^>]*bindtap="\{\{r\.(\w+)\}\}"/)[1];
const tag = id => ({ id: Uint8Array.from(Buffer.from(id, 'hex')).buffer });
await renderWriter()[start]();
await onDiscovered(tag(uid));
assert.equal(writeCount, 1);
assert.deepEqual(resets, []);
pending = renderWriter()[rows][0][reset]();
modal.success({ confirm: false });
await pending;
assert.deepEqual(resets, []);
pending = renderWriter()[rows][0][reset]();
auth.token = 'another-account';
modal.success({ confirm: true });
await pending;
assert.deepEqual(resets, []);
auth.token = 'test-token';
pending = renderWriter()[rows][0][reset]();
await renderWriter()[rows][0][reset]();
modal.success({ confirm: true });
await pending;
assert.deepEqual(resets, [uid]);
assert.equal(renderWriter()[rows][0][reset], undefined);
await onDiscovered(tag('04A1B2C3D4E5F7'));
assert.equal(writeCount, 2);
assert.equal(renderWriter()[rows][0][reset], undefined);
assert.deepEqual(resets, [uid]);
console.log('PASS: Weixin preview tap isolation, album/file binding, cancel, duplicate taps, and confirmed old-card reset under the same account');
