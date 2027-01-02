window.__ModuleLoader__.load({id:'dsh-bundle-english-studio',factory(require){const React=require('react');const module={exports:{}};var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// turn-timing.cjs
var require_turn_timing = __commonJS({
  "turn-timing.cjs"(exports, module2) {
    "use strict";
    var TURN_SILENCE_MIN_MS2 = 500;
    var TURN_SILENCE_MAX_MS2 = 3e3;
    var TURN_SILENCE_STEP_MS2 = 100;
    var TURN_SILENCE_DEFAULT_MS2 = 1300;
    function isTurnSilenceMs(value) {
      return Number.isInteger(value) && value >= TURN_SILENCE_MIN_MS2 && value <= TURN_SILENCE_MAX_MS2 && (value - TURN_SILENCE_MIN_MS2) % TURN_SILENCE_STEP_MS2 === 0;
    }
    module2.exports = { TURN_SILENCE_MIN_MS: TURN_SILENCE_MIN_MS2, TURN_SILENCE_MAX_MS: TURN_SILENCE_MAX_MS2, TURN_SILENCE_STEP_MS: TURN_SILENCE_STEP_MS2, TURN_SILENCE_DEFAULT_MS: TURN_SILENCE_DEFAULT_MS2, isTurnSilenceMs };
  }
});

// voices-data.cjs
var require_voices_data = __commonJS({
  "voices-data.cjs"(exports, module2) {
    "use strict";
    var VOICE_LIST_URL2 = "https://help.aliyun.com/zh/model-studio/omni-voice-list";
    var isVoiceId = (value) => typeof value === "string" && value.length <= 64 && /^[\p{L}\p{N}_-]+(?: [\p{L}\p{N}_-]+)*$/u.test(value);
    var groups = {
      shared: "Tina:\u751C\u751C|Cindy:\u6797\u6B23\u5B9C|Liora Mira:\u6E05\u6B22|Raymond:\u6797\u5DDD\u91CE|Mia:\u8212\u7136|Theo Calm:\u4E88\u5B89|Serena:\u82CF\u7476|Maia:\u56DB\u6708|Evan:\u6C5F\u6668|Qiao:\u5C0F\u4E54\u59B9|Momo:\u8309\u5154|Wil:\u4F1F\u4F26|Angel:\u53F0\u666E-\u5B89\u742A|Li Cassian:\u4E1C\u5382-\u674E\u516C\u516C|Joyner:\u963F\u9017|Gold:\u91D1\u7237|Aiden:\u827E\u767B|Mione:\u654F\u513F|Joseph Chen:\u963F\u6A38\u4F2F|Sohee:\u7D20\u7199|Eli\u0161ka:\u827E\u8389\u5361|Alek:\u963F\u5217\u514B|Arda:\u963F\u5C14\u8FBE|Dolce:\u591A\u5C14\u5207|Lenn:\u83B1\u6069|Ono Anna:\u5C0F\u91CE\u674F|Sonrisa:\u7D22\u5C3C\u838E|Bodega:\u535A\u5FB7\u52A0|Andre:\u5B89\u5FB7\u96F7|Radio Gol:\u62C9\u8FEA\u5965\xB7\u6208\u5C14|Rizky:\u963F\u529B|Roya:\u841D\u96C5|Hana:\u963F\u5E78|Jakub:\u96C5\u514B|Griet:\u6D77\u5A1C|Marina:\u739B\u4E3D\u5A1C|Siiri:\u897F\u82AE|Ingrid:\u6797\u6069|Sigga:\u6D77\u5A1C|Bea:\u96C5\u5A1C|Chloe:\u601D\u6021|Emilien:\u57C3\u7C73\u5C14\u5B89",
      all: "Katerina:\u5361\u6377\u7433\u5A1C|Ryan:\u751C\u8336|Jennifer:\u8A79\u59AE\u5F17|Sunny:\u56DB\u5DDD-\u6674\u513F|Dylan:\u5317\u4EAC-\u6653\u4E1C|Eric:\u56DB\u5DDD-\u7A0B\u5DDD|Peter:\u5929\u6D25-\u674E\u5F7C\u5F97|Marcus:\u9655\u897F-\u79E6\u5DDD|Li:\u5357\u4EAC-\u8001\u674E|Rocky:\u7CA4\u8BED-\u963F\u5F3A|Kiki:\u7CA4\u8BED-\u963F\u6E05",
      newest: "Zane:\u6CFD\u6069|Cici:\u7EF5\u7EF5|longanlingxin:\u9F99\u5B89\u7075\u5FC3",
      mid: "Sunnybobi:\u77E5\u829D|Harvey:\u539A",
      older: "Ethan:\u6668\u7166",
      legacy: "Cherry:\u828A\u60A6|Nofish:\u4E0D\u5403\u9C7C|Elias:\u58A8\u8BB2\u5E08|Jada:\u4E0A\u6D77-\u963F\u73CD|Roy:\u95FD\u5357-\u963F\u6770"
    };
    var families = { shared: ["3.5", "3.8"], all: ["3", "3.5", "3.8"], newest: ["3.8"], mid: ["3.5"], older: ["3", "3.5"], legacy: ["3"] };
    var BUILTIN = Object.entries(groups).flatMap(([group, rows]) => rows.split("|").map((row) => {
      const [id, name] = row.split(":");
      return { id, name, families: families[group] };
    }));
    function voiceFamily(model, region) {
      if (region !== "cn" && region !== "sg") return null;
      const match = /^qwen(3(?:\.5|\.8)?)-omni-(?:plus|flash)-realtime(?:-[\d-]+)?$/i.exec(model);
      if (!match || match[1] === "3.8" && region !== "cn") return null;
      return match[1];
    }
    function voicesFor2(model, region, rows = BUILTIN) {
      const family = voiceFamily(model, region), preferred = family === "3" ? "Cherry" : "Tina";
      const voices = rows.filter((row) => row.families.includes(family)).map(({ id, name }) => ({ id, name }));
      const index = voices.findIndex((row) => row.id === preferred);
      if (index > 0) voices.unshift(voices.splice(index, 1)[0]);
      return { voices, defaultVoice: voices[0]?.id ?? null };
    }
    function selectedVoice2(form, saved, catalog) {
      const listed = catalog.voices.some((v) => v.id === form.voice);
      const unchanged = form.model.trim().toLowerCase() === saved.model.trim().toLowerCase() && form.region === saved.region;
      if ((listed || unchanged && form.voice === saved.voice) && isVoiceId(form.voice)) return form.voice;
      return catalog.defaultVoice || "";
    }
    module2.exports = { VOICE_LIST_URL: VOICE_LIST_URL2, BUILTIN, isVoiceId, voiceFamily, voicesFor: voicesFor2, selectedVoice: selectedVoice2 };
  }
});

// src/entry.js
var entry_exports = {};
__export(entry_exports, {
  plugin: () => plugin
});
module.exports = __toCommonJS(entry_exports);

// src/studio.css
var studio_default = `.es-root {
  --es-base: var(--dsw-alias-bg-base);
  --es-card: var(--dsw-alias-bg-layer-1);
  --es-fill: var(--dsw-alias-bg-layer-2);
  --es-overlay: var(--dsw-alias-bg-overlay);
  --es-text: var(--dsw-alias-label-primary);
  --es-sub: var(--dsw-alias-label-secondary);
  --es-line: var(--dsw-alias-border-l1);
  --es-line2: var(--dsw-alias-border-l2);
  --es-brand: var(--dsw-alias-brand-primary);
  --es-success: var(--dsw-alias-state-success-primary);
  --es-warn: var(--dsw-alias-state-warn-primary);
  --es-danger: var(--dsw-alias-state-error-primary);
  --es-tint: color-mix(in srgb,var(--es-brand) 9%,var(--es-card));
  --es-accent: color-mix(in srgb,var(--es-brand) 82%,var(--es-text));
  position:relative; width:100%; min-width:0; height:100%; min-height:0; overflow:auto; overscroll-behavior:contain;
  container: english-studio / inline-size; isolation: isolate; color: var(--es-text); background: var(--es-base);
  line-height: 1.55; font-size: 14px; user-select: text; -webkit-user-select: text;
}
.es-root *, .es-root *::after, .es-root *::before {box-sizing:border-box;}
.es-root .es-wrap {max-width:1160px;margin:0 auto;padding:24px clamp(14px,3.2cqw,42px) 40px;}
.es-root h1,.es-root h2,.es-root h3,.es-root p {margin:0;}
.es-root h1,.es-root h2,.es-root h3,.es-root b,.es-root strong {color:var(--es-text);}
.es-root button,.es-root input,.es-root select,.es-root textarea {font:inherit;color:inherit;}
.es-root button {appearance:none;cursor:pointer;touch-action:manipulation;}
.es-root button:disabled,.es-root fieldset:disabled button,.es-root input:disabled,.es-root textarea:disabled,.es-root select:disabled {opacity:.52;cursor:not-allowed;}
.es-root :is(button,input,select,summary,textarea,[role=button]):focus-visible {outline:2px solid var(--es-brand);outline-offset:3px;}
.es-root input:not([type=checkbox],[type=range]),.es-root textarea,.es-root select {display:block;width:100%;min-width:0;background:var(--es-base);color:var(--es-text);border:1px solid var(--es-line2);border-radius:8px;min-height:36px;padding:7px 10px;line-height:1.5;box-shadow:none;}
.es-root input::placeholder,.es-root textarea::placeholder {color:var(--es-sub);opacity:.84;}
.es-root textarea {min-height:64px;resize:vertical;}
.es-root fieldset {margin:0;padding:0;border:0;min-width:0;}
.es-root .es-icon {flex:none;display:inline-block;vertical-align:middle;}
.es-root .es-header,.es-root .es-brand,.es-root .es-header-actions,.es-root .es-actions,.es-root .es-hero-top,.es-root .es-hero-bottom,.es-root .es-entryhead,.es-root .es-sectionhead,.es-root .es-popheader {display:flex;align-items:center;}
.es-root .es-header,.es-root .es-sectionhead,.es-root .es-hero-top,.es-root .es-entryhead,.es-root .es-popheader,.es-root .es-hero-bottom {justify-content:space-between;gap:12px;}
.es-root .es-brand {gap:12px;}
.es-root .es-brandmark {width:44px;height:44px;display:grid;place-items:center;color:var(--es-brand);border:1px solid color-mix(in srgb,var(--es-brand) 30%,var(--es-line));background:var(--es-tint);border-radius:13px;}
.es-root .es-kicker {color:var(--es-sub);font-size:10px;line-height:1.4;letter-spacing:.14em;font-weight:650;display:flex;gap:7px;align-items:center;}
.es-root h1 {font-size:23px;font-weight:670;letter-spacing:-.035em;line-height:1.35;}
.es-root .es-header-actions,.es-root .es-actions {gap:6px;flex-wrap:wrap;}
.es-root .es-btn,.es-root .es-chip,.es-root .es-textbutton {border:0;background:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;border-radius:8px;line-height:1.3;text-decoration:none;}
.es-root .es-btn {min-height:33px;padding:7px 11px;font-size:13px;font-weight:520;border:1px solid var(--es-line2);background:var(--es-card);}
.es-root .es-btn:not(:disabled):hover,.es-root .es-nav button:hover,.es-root .es-chip:not(:disabled):hover,.es-root .es-textbutton:hover {background:var(--es-fill);color:var(--es-text);}
.es-root .es-btn.es-primary {background:var(--es-text);color:var(--es-base);border-color:var(--es-text);}
.es-root .es-btn.es-primary:not(:disabled):hover {background:color-mix(in srgb,var(--es-text) 80%,var(--es-brand));color:var(--es-base);}
.es-root .es-btn.es-soft,.es-root .es-chip.es-chosen {color:var(--es-accent);background:var(--es-tint);border-color:color-mix(in srgb,var(--es-brand) 35%,var(--es-line));}
.es-root .es-btn.es-danger {color:var(--es-danger);border-color:color-mix(in srgb,var(--es-danger) 42%,var(--es-line));}
.es-root .es-flat,.es-root .es-icononly {background:transparent;border-color:transparent;color:var(--es-sub);}
.es-root .es-icononly {width:30px;min-height:30px;padding:5px;flex:none;}
.es-root .es-nav {display:flex;gap:13px;border-bottom:1px solid var(--es-line);margin:20px 0 18px;}
.es-root .es-nav button {position:relative;display:inline-flex;align-items:center;gap:7px;padding:8px 3px 11px;color:var(--es-sub);background:transparent;border:0;font-size:13px;border-radius:5px 5px 0 0;white-space:nowrap;}
.es-root .es-nav button.es-selected {color:var(--es-text);font-weight:650;}
.es-root .es-nav button.es-selected::after {content:"";position:absolute;bottom:-1px;left:2px;right:2px;height:2px;background:var(--es-brand);border-radius:2px;}
.es-root .es-count,.es-root .es-label,.es-root .es-status {width:fit-content;display:inline-flex;align-items:center;gap:6px;font-size:11px;line-height:1.4;color:var(--es-sub);}
.es-root .es-count {padding:1px 6px;background:var(--es-fill);border:1px solid var(--es-line);border-radius:999px;font-variant-numeric:tabular-nums;}
.es-root .es-grid,.es-root .es-settings {display:grid;grid-template-columns:minmax(0,1.75fr) minmax(236px,1fr);align-items:start;gap:15px;}
.es-root .es-settings {grid-template-columns:1.05fr 1fr;}
.es-root .es-settings>section:last-child:nth-child(odd) {grid-column:1/-1;}
.es-root .es-stream,.es-root .es-settings>section {min-width:0;}
.es-root .es-stream {display:flex;flex-direction:column;gap:15px;}
.es-root .es-card {min-width:0;border:1px solid var(--es-line);border-radius:15px;background:var(--es-card);}
.es-root .es-pad {padding:18px 20px;}
.es-root .es-hero {position:relative;overflow:hidden;padding:20px 23px 19px;background:linear-gradient(118deg,var(--es-card),color-mix(in srgb,var(--es-brand) 8%,var(--es-card)));border-color:color-mix(in srgb,var(--es-brand) 19%,var(--es-line));}
.es-root .es-hero::before {content:"";pointer-events:none;position:absolute;width:130px;height:130px;right:-80px;bottom:-78px;border:1px solid color-mix(in srgb,var(--es-brand) 16%,transparent);border-radius:50%;box-shadow:0 0 0 15px color-mix(in srgb,var(--es-brand) 4%,transparent),0 0 0 30px color-mix(in srgb,var(--es-brand) 3%,transparent);}
.es-root .es-hero-top {gap:10px;flex-wrap:wrap;}
.es-root .es-hero-top .es-kicker {color:var(--es-accent);}
.es-root .es-status {border-radius:999px;border:1px solid var(--es-line);background:var(--es-card);padding:3px 8px;font-variant-numeric:tabular-nums;}
.es-root .es-status i {width:6px;height:6px;background:var(--dsw-alias-state-idle-primary);border-radius:100%;}
.es-root .es-status.es-live i {background:var(--es-success);}
.es-root .es-status.es-paused {color:var(--es-warn);border-color:color-mix(in srgb,var(--es-warn) 35%,var(--es-line));}
.es-root .es-status.es-paused i {background:var(--es-warn);}
.es-root .es-hero h2 {font-size:clamp(22px,3.6cqw,33px);line-height:1.32;letter-spacing:-.045em;font-weight:680;margin-top:19px;}
.es-root .es-hero-description {margin:7px 0 18px;max-width:44em;color:var(--es-sub);font-size:13px;}
.es-root .es-hero-bottom {flex-wrap:wrap;position:relative;}
.es-root .es-footnote {display:block;margin-top:9px;color:var(--es-sub);font-size:11.5px;}
.es-root .es-hero meter {width:85px;height:7px;accent-color:var(--es-success);}
.es-root .es-progress {display:block;width:100%;height:3px;margin:8px 0 12px;accent-color:var(--es-brand);}
.es-root .es-sectionhead {margin-bottom:13px;align-items:center;}
.es-root .es-sectionhead h2 {font-size:17px;letter-spacing:-.025em;line-height:1.4;margin-top:2px;font-weight:650;overflow-wrap:anywhere;}
.es-root .es-heading-icon {display:grid;place-items:center;height:30px;width:30px;border-radius:9px;background:var(--es-fill);color:var(--es-sub);}
.es-root .es-label {border:1px solid var(--es-line);border-radius:999px;padding:3px 8px;}
.es-root .es-quote {padding:13px 15px 12px;border-left:2px solid var(--es-brand);border-radius:0 9px 9px 0;background:color-mix(in srgb,var(--es-brand) 4%,var(--es-base));}
.es-root .es-quote>.es-icon {color:var(--es-accent);width:16px;height:16px;}
.es-root .es-quote p {margin:2px 0 6px;}
.es-root .es-example-text {font-family:Georgia,'Times New Roman',serif;font-weight:500;font-size:clamp(23px,3.2cqw,33px);letter-spacing:-.025em;line-height:1.43;}
.es-root .es-sentence {cursor:text;user-select:text;-webkit-user-select:text;white-space:pre-wrap;overflow-wrap:anywhere;}
.es-root .es-word {cursor:pointer;user-select:text;-webkit-user-select:text;border-radius:3px;}
.es-root .es-word.es-ink {text-decoration:underline;text-decoration-style:dotted;text-decoration-color:color-mix(in srgb,var(--es-brand) 55%,transparent);text-underline-offset:.17em;text-decoration-thickness:1px;}
.es-root .es-sentence ::selection {background:color-mix(in srgb,var(--es-brand) 35%,var(--es-card));color:var(--es-text);}
.es-root .es-word:hover,.es-root .es-word:focus-visible {background:var(--es-tint);color:var(--es-accent);}
.es-root .es-textbutton {padding:3px 0;color:var(--es-accent);background:transparent;font-size:12px;font-weight:540;}
.es-root .es-translation,.es-root .es-quote .es-textbutton {font-size:12px;color:var(--es-sub);}
.es-root .es-translation {margin-top:5px;}
.es-root .es-examples,.es-root .es-chips {display:flex;gap:6px;align-items:center;flex-wrap:wrap;}
.es-root .es-examples {margin-top:12px;}
.es-root .es-examples>span {margin-right:2px;font-size:11.5px;color:var(--es-sub);}
.es-root .es-chip {font-size:12px;padding:4px 8px;min-height:25px;background:var(--es-card);border:1px solid var(--es-line);color:var(--es-sub);}
.es-root .es-chips {margin-top:9px;}
.es-root .es-context {margin-top:14px;border-top:1px solid var(--es-line);padding-top:10px;}
.es-root .es-context summary {list-style:none;display:flex;gap:6px;align-items:center;cursor:pointer;color:var(--es-sub);font-size:12px;min-height:26px;}
.es-root .es-context summary::-webkit-details-marker {display:none;}
.es-root .es-context summary .es-icon:last-child {margin-left:auto;}
.es-root .es-context[open] summary .es-icon:last-child {transform:rotate(180deg);}
.es-root .es-help,.es-root .es-muted,.es-root .es-meta {font-size:12px;color:var(--es-sub);line-height:1.6;overflow-wrap:anywhere;}
.es-root .es-context>.es-help {margin:5px 0 9px;}
.es-root .es-inputrow {display:flex;gap:6px;align-items:center;}
.es-root .es-inputrow .es-btn {flex:none;min-height:36px;}
.es-root .es-searchlist {max-height:220px;overflow:auto;}
.es-root .es-searchlist>.es-muted {margin-top:10px;}
.es-root .es-excerpt {display:flex;gap:8px;align-items:flex-start;border-bottom:1px solid var(--es-line);padding:8px 0;font-size:12px;cursor:pointer;}
.es-root input[type=checkbox] {accent-color:var(--es-brand);}
.es-root .es-excerpt input {width:15px;height:15px;flex:none;margin:2px 0 0;}
.es-root .es-excerpt b,.es-root .es-excerpt small {display:block;overflow-wrap:anywhere;}
.es-root .es-excerpt small {font-size:11.5px;line-height:1.55;color:var(--es-sub);}
.es-root .es-picked {margin-top:9px;font-size:12px;color:var(--es-sub);}
.es-root .es-picked>div {display:flex;align-items:center;justify-content:space-between;gap:8px;}
.es-root .es-picked>div>span {overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.es-root .es-notebook .es-textbutton {margin-top:10px;}
.es-root .es-miniwords button {display:flex;align-items:baseline;gap:10px;padding:6px 0;width:100%;text-align:start;background:none;border:0;border-bottom:1px solid var(--es-line);}
.es-root .es-miniwords button strong {max-width:54%;word-break:break-word;font-weight:580;}
.es-root .es-miniwords button span {min-width:0;color:var(--es-sub);font-size:12px;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;}
.es-root .es-notice {display:flex;align-items:center;gap:8px;border:1px solid var(--es-line);background:var(--es-fill);color:var(--es-text);padding:7px 9px 7px 12px;border-radius:9px;margin:0 0 12px;font-size:13px;overflow-wrap:anywhere;}
.es-root .es-notice>span {flex:1;min-width:0;}
.es-root .es-notice.es-error {border-color:color-mix(in srgb,var(--es-danger) 40%,var(--es-line));background:color-mix(in srgb,var(--es-danger) 5%,var(--es-card));}
.es-root .es-captions {max-height:min(48vh,460px);overflow-y:auto;overscroll-behavior:contain;min-height:56px;padding:4px 2px 8px;display:flex;flex-direction:column;gap:15px;scrollbar-width:thin;}
.es-root .es-history-chat {display:flex;flex-direction:column;gap:15px;margin-top:14px;}
.es-root .es-captions+.es-inputrow {border-top:1px solid var(--es-line);margin-top:10px;padding-top:11px;}
.es-root .es-bubble-empty {margin:8px 0;font-size:13px;color:var(--es-sub);}
.es-root .es-bubble-row {display:flex;align-items:flex-start;gap:9px;width:100%;}
.es-root .es-bubble-row.es-me {justify-content:flex-end;}
.es-root .es-avatar {width:30px;height:30px;border-radius:50%;flex:none;display:grid;place-items:center;font-size:12px;font-weight:650;user-select:none;margin-top:18px;}
.es-root .es-avatar-ai {color:var(--es-accent);background:var(--es-tint);border:1px solid color-mix(in srgb,var(--es-brand) 22%,var(--es-line));}
.es-root .es-avatar-me {color:var(--es-sub);background:var(--es-fill);border:1px solid var(--es-line);}
.es-root .es-bubble-stack {display:flex;flex-direction:column;align-items:flex-start;max-width:min(78%,640px);min-width:0;}
.es-root .es-me .es-bubble-stack {align-items:flex-end;}
.es-root .es-bubble-name {font-size:11px;line-height:1.3;color:var(--es-sub);padding:0 3px;margin-bottom:4px;user-select:none;}
.es-root .es-bubble-live {font-style:normal;color:var(--es-accent);}
.es-root .es-bubble-body {font-size:14.5px;line-height:1.65;padding:10px 14px;border-radius:16px 16px 16px 4px;background:var(--es-base);color:var(--es-text);border:1px solid var(--es-line);overflow-wrap:anywhere;word-break:break-word;user-select:text;-webkit-user-select:text;}
.es-root .es-me .es-bubble-body {border-radius:16px 16px 4px 16px;background:color-mix(in srgb,var(--es-brand) 11%,var(--es-card));border-color:color-mix(in srgb,var(--es-brand) 24%,var(--es-line));color:var(--es-text);}
.es-root .es-me .es-bubble-body .es-word:hover,.es-root .es-me .es-bubble-body .es-word:focus-visible {background:color-mix(in srgb,var(--es-brand) 24%,var(--es-card));color:var(--es-text);}
.es-root .es-bubble-read {display:inline-flex;align-items:center;gap:4px;border:0;background:none;color:var(--es-sub);font-size:11px;padding:3px 5px 0;border-radius:5px;opacity:0;transition:opacity .15s ease;cursor:pointer;}
.es-root .es-bubble-row:hover .es-bubble-read,.es-root .es-bubble-read:focus-visible,.es-root .es-bubble-stack:focus-within .es-bubble-read {opacity:1;}
.es-root .es-bubble-read:hover {color:var(--es-accent);background:var(--es-tint);}
.es-root .es-search-badge {display:inline-flex;align-items:center;gap:4px;color:var(--es-accent);font-size:11px;}
.es-root .es-footnote .es-search-badge {display:flex;margin-top:4px;}
.es-root .es-search-evidence {font-size:12px;padding:4px 4px 0;min-width:0;max-width:100%;overflow-wrap:anywhere;}
.es-root .es-search-evidence ul {margin:3px 0;padding-inline-start:16px;}
.es-root .es-search-evidence a {color:var(--es-accent);text-decoration:underline;}
.es-root .es-blank {max-width:460px;margin:0 auto;text-align:center;padding:30px 12px 34px;}
.es-root .es-empty-icon,.es-root .es-historyglyph {display:inline-grid;place-items:center;color:var(--es-accent);background:var(--es-tint);border-radius:12px;width:46px;height:46px;}
.es-root .es-blank h3 {margin-top:12px;font-size:17px;}
.es-root .es-blank p {color:var(--es-sub);font-size:13px;margin:6px 0 13px;}
.es-root .es-filter {max-width:390px;position:relative;}
.es-root .es-filter>.es-icon {position:absolute;left:10px;top:10px;color:var(--es-sub);}
.es-root .es-filter input {padding-inline-start:34px;}
.es-root .es-entry {padding:13px 0;border-bottom:1px solid var(--es-line);overflow-wrap:anywhere;}
.es-root .es-entry:last-child,.es-root .es-historyrow:last-child {border-bottom:0;}
.es-root .es-entryhead>div:first-child {min-width:0;}
.es-root .es-entryhead .es-actions {justify-content:flex-end;flex-shrink:0;}
.es-root .es-wordtitle {background:none;border:none;padding:0;color:var(--es-accent);font-size:19px;font-weight:640;overflow-wrap:anywhere;text-align:start;}
.es-root .es-entry p {font-size:13px;white-space:pre-line;}
.es-root .es-original {margin-top:6px;padding:4px 0 4px 10px;border-left:2px solid var(--es-line2);font-size:12px;color:var(--es-sub);}
.es-root .es-historyrow {display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--es-line);gap:6px;}
.es-root .es-historylink {min-width:0;flex:1;display:flex;align-items:center;gap:10px;background:transparent;border:0;padding:11px 0;text-align:start;}
.es-root .es-historyglyph {width:34px;height:34px;border-radius:9px;flex:none;}
.es-root .es-historylink>span:nth-child(2) {min-width:0;flex:1;}
.es-root .es-historylink b {font-size:14px;overflow-wrap:anywhere;}
.es-root .es-historylink small {display:block;color:var(--es-sub);font-size:11.5px;}
.es-root .es-historylink>.es-icon {color:var(--es-sub);}
.es-root .es-keyhint {display:flex;align-items:flex-start;gap:8px;border:1px solid var(--es-line);border-radius:9px;background:var(--es-fill);padding:10px 11px;margin:0 0 14px;}
.es-root .es-keyhint>.es-icon {color:var(--es-warn);margin-top:1px;}
.es-root .es-keyhint.es-keyok>.es-icon {color:var(--es-success);}
.es-root .es-keyhint b,.es-root .es-switchrow b {font-size:13px;font-weight:600;}
.es-root .es-keyhint small,.es-root .es-switchrow small {display:block;color:var(--es-sub);font-size:12px;margin-top:2px;line-height:1.6;}
.es-root .es-field {display:flex;flex-direction:column;gap:4px;margin:0 0 12px;font-size:12px;font-weight:540;}
.es-root .es-field input,.es-root .es-field textarea,.es-root .es-field select {font-weight:400;font-size:13px;}
.es-root .es-ai-help {margin:-3px 0 12px;}
.es-root .es-ai-error {color:var(--es-danger);}
.es-root .es-field .es-voice-doc {color:var(--es-accent);text-decoration:underline;}
.es-root .es-twocol {display:grid;grid-template-columns:1fr 1fr;gap:10px;}
.es-root .es-switchrow {display:flex;align-items:center;justify-content:space-between;gap:16px;border-top:1px solid var(--es-line);padding:12px 0 6px;margin:15px 0 0;cursor:pointer;}
.es-root .es-chat-hint {font-size:12px;color:var(--es-text);border-left:2px solid var(--es-line2);padding-inline-start:9px;margin:10px 0 0;}
.es-root .es-switchrow input {appearance:none;cursor:pointer;flex:none;width:33px;height:19px;padding:2px;border:1px solid var(--es-line2);border-radius:99px;background:var(--es-fill);}
.es-root .es-switchrow input::before {content:"";display:block;width:13px;height:13px;border-radius:50%;background:var(--es-sub);}
.es-root .es-switchrow input:checked {background:var(--es-brand);border-color:var(--es-brand);}
.es-root .es-switchrow input:checked::before {transform:translateX(14px);background:var(--es-base);}
.es-root .es-web-search-setting {border:0;margin:0 0 12px;padding:0 0 4px;}
.es-root .es-vad {margin:0 0 16px;}
.es-root .es-vad-head,.es-root .es-vad-scale {display:flex;align-items:center;justify-content:space-between;gap:8px;}
.es-root .es-vad-head {font-size:12px;font-weight:540;}
.es-root .es-vad-value,.es-root .es-vad-scale {font-variant-numeric:tabular-nums;}
.es-root .es-vad-value {color:var(--es-accent);}
.es-root .es-vad input[type=range] {display:block;width:100%;height:28px;margin:3px 0 0;accent-color:var(--es-brand);}
.es-root .es-vad-scale {margin-bottom:4px;color:var(--es-sub);font-size:11px;}
.es-root .es-pop {position:absolute;z-index:30;width:350px;max-width:calc(100vw - 16px);overflow:auto;overscroll-behavior:contain;box-shadow:0 9px 28px color-mix(in srgb,var(--es-text) 14%,transparent),0 1px 5px color-mix(in srgb,var(--es-text) 8%,transparent);background:var(--es-overlay);border:1px solid var(--es-line2);border-radius:12px;padding:13px 15px;overflow-wrap:anywhere;}
.es-root .es-popheader {align-items:flex-start;gap:6px;}
.es-root .es-popheader .es-actions {flex-wrap:nowrap;}
.es-root .es-popheader .es-kicker {font-size:9px;color:var(--es-accent);}
.es-root .es-popheader h3 {font-size:22px;line-height:1.3;letter-spacing:-.02em;font-weight:650;}
.es-root .es-definition p {font-size:13px;white-space:pre-line;margin:7px 0;}
.es-root .es-example {border-left:2px solid var(--es-line2);padding-left:9px;margin:7px 0;font-size:13px;}
.es-root .es-example small,.es-root .es-source,.es-root .es-disclosure {color:var(--es-sub);font-size:10.5px;line-height:1.5;}
.es-root .es-example small {display:block;}
.es-root .es-popactions {display:flex;align-items:center;gap:3px;flex-wrap:wrap;border-top:1px solid var(--es-line);margin-top:8px;padding-top:8px;}
.es-root .es-popactions .es-btn {font-size:12px;padding:5px 7px;min-height:28px;}
.es-root .es-poperror {font-size:12px;color:var(--es-danger);margin:8px 0;}
.es-root .es-disclosure {display:block;margin-top:7px;}
.es-root .es-phrase-expand {display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:8px 0 4px;}
.es-root .es-phrase-expand .es-chip {min-height:30px;padding:4px 9px;font-size:12px;color:var(--es-accent);background:var(--es-tint);border-color:color-mix(in srgb,var(--es-brand) 30%,var(--es-line));}
.es-root .es-sheet-backdrop {position:fixed;inset:0;z-index:29;background:rgba(15,23,42,.38);backdrop-filter:blur(1px);}
.es-root .es-pop.es-pop-sheet {position:fixed;left:0;right:0;bottom:0;top:auto;width:100%;max-width:min(100vw,560px);margin-inline:auto;max-height:min(76dvh,calc(var(--es-vvh,100dvh) - 48px));border-radius:18px 18px 0 0;border-bottom:0;padding:10px 16px calc(16px + max(env(safe-area-inset-bottom,0px),var(--dsh-app-inset-bottom,0px)));box-shadow:0 -10px 32px color-mix(in srgb,var(--es-text) 20%,transparent);z-index:30;}
.es-root .es-sheet-handle {width:36px;height:4px;border-radius:999px;background:var(--es-line2);margin:0 auto 10px;}
.es-root .es-pop.es-pop-sheet .es-popactions {gap:8px;padding-top:10px;margin-top:10px;}
.es-root .es-pop.es-pop-sheet .es-popactions .es-btn {min-height:42px;padding:8px 12px;font-size:13px;flex:1 1 auto;}
.es-root .es-pop.es-pop-sheet .es-phrase-expand .es-chip {min-height:36px;padding:6px 11px;font-size:13px;}
.es-root.es-root-oncall {overflow:hidden;height:var(--es-vvh,100%);display:flex;flex-direction:column;}
.es-root .es-mobile-call {display:flex;flex-direction:column;height:100%;min-height:0;width:100%;background:var(--es-base);}
.es-root .es-mcall-top {flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px 9px;border-bottom:1px solid var(--es-line);background:var(--es-card);}
.es-root .es-mcall-meta {display:flex;align-items:center;gap:8px;min-width:0;flex:1;flex-wrap:wrap;}
.es-root .es-mcall-meter {width:56px;height:6px;accent-color:var(--es-success);}
.es-root .es-mcall-progress {margin:0;border-radius:0;}
.es-root .es-mcall-notice {margin:8px 12px 0;}
.es-root .es-mcall-captions {flex:1;min-height:0;max-height:none;padding:12px 12px 14px;}
.es-root .es-mcall-dock {flex:none;display:flex;flex-direction:column;gap:8px;padding:8px 12px calc(10px + max(env(safe-area-inset-bottom,0px),var(--dsh-app-inset-bottom,0px)));border-top:1px solid var(--es-line);background:var(--es-card);}
.es-root .es-mcall-hint {font-size:11.5px;color:var(--es-sub);line-height:1.45;text-align:center;}
.es-root .es-mcall-controls {display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;}
.es-root .es-mcall-controls .es-btn {width:100%;min-width:0;min-height:46px;padding:8px 6px;font-size:12.5px;border-radius:11px;}
:root[data-dsh-app-layout="drawer"] .es-root .es-wrap {padding-top:max(14px,var(--dsh-app-lead-h,0px));}
:root[data-dsh-app-layout="drawer"] .es-root.es-root-oncall .es-mcall-top {padding-top:max(10px,var(--dsh-app-lead-h,0px));}
@container english-studio (max-width: 730px) {
  .es-root .es-grid,.es-root .es-settings {grid-template-columns:minmax(0,1fr);}
  .es-root .es-grid>aside {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;}
  .es-root .es-wrap {padding-top:16px;}
  .es-root .es-nav {margin-top:13px;}
}
@container english-studio (max-width: 560px) {
  .es-root .es-twocol {grid-template-columns:minmax(0,1fr);gap:0;}
}
@container english-studio (max-width: 510px) {
  .es-root .es-grid>aside {display:flex;}
  .es-root .es-wrap {padding:13px 11px calc(28px + max(env(safe-area-inset-bottom,0px),var(--dsh-app-inset-bottom,0px)));}
  .es-root .es-brand {gap:8px;}
  .es-root .es-brandmark {width:36px;height:36px;border-radius:10px;}
  .es-root h1 {font-size:19px;}
  .es-root .es-nav {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:12px 0;}
  .es-root .es-nav button {justify-content:center;font-size:13px;gap:5px;min-height:42px;padding:8px 4px 10px;}
  .es-root .es-btn {font-size:13px;min-height:40px;}
  .es-root .es-hero-bottom .es-actions {width:100%;}
  .es-root .es-hero-bottom .es-actions .es-btn {flex:1 1 auto;min-height:44px;}
  .es-root .es-settings form .es-btn.es-primary {width:100%;min-height:44px;}
  .es-root .es-pad,.es-root .es-hero {padding:14px;}
  .es-root .es-hero h2 {margin-top:12px;}
  .es-root .es-grid,.es-root .es-settings,.es-root .es-stream {gap:10px;}
  .es-root .es-label {font-size:10px;}
  .es-root .es-bubble-stack {max-width:calc(100% - 34px);}
  .es-root .es-avatar {width:26px;height:26px;font-size:11px;margin-top:18px;}
  .es-root .es-bubble-body {padding:9px 12px;font-size:15px;line-height:1.72;}
  .es-root .es-bubble-read {opacity:1;min-height:32px;padding:4px 8px;}
  .es-root .es-sectionhead {gap:6px;flex-wrap:wrap;}
  .es-root .es-entryhead {flex-wrap:wrap;}
}
@container english-studio (max-width: 330px) {
  .es-root .es-header {align-items:flex-start;flex-wrap:wrap;}
  .es-root .es-nav {gap:6px;overflow:auto;}
  .es-root .es-mcall-controls {grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr));}
}
@media (pointer: coarse), (hover: none) {
  .es-root .es-bubble-read {opacity:1;}
  .es-root .es-btn,.es-root .es-nav button,.es-root .es-historylink,.es-root .es-context summary {min-height:44px;}
  .es-root .es-icononly {width:40px;min-height:40px;}
  .es-root .es-chip {min-height:34px;padding:6px 10px;}
  .es-root input:not([type=checkbox],[type=range]),.es-root textarea,.es-root select {min-height:44px;font-size:16px;}
  .es-root .es-vad input[type=range] {height:36px;}
  .es-root .es-switchrow input {width:42px;height:24px;}
  .es-root .es-switchrow input::before {width:18px;height:18px;}
  .es-root .es-switchrow input:checked::before {transform:translateX(18px);}
}
`;

// src/transport.js
var NAME = "englishStudioBridge";
var MAX_FRAME = 116 * 1024;
var MAX_IN_FLIGHT = 64;
var MAX_IN_FLIGHT_BYTES = 160 * 1024;
var encoder = new TextEncoder();
var record = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
function parseCall(frame) {
  if (!record(frame) || !Number.isSafeInteger(frame.id) || frame.id < 1 || typeof frame.action !== "string" || !/^[a-z][a-zA-Z0-9_.-]{0,63}$/.test(frame.action) || !record(frame.payload) || Object.keys(frame).some((k) => !["id", "action", "payload"].includes(k))) {
    throw Error("\u5DE5\u4F5C\u53F0\u8BF7\u6C42\u683C\u5F0F\u4E0D\u6B63\u786E\u3002");
  }
  if (encoder.encode(JSON.stringify(frame)).length > MAX_FRAME) throw Error("\u5DE5\u4F5C\u53F0\u8BF7\u6C42\u8FC7\u5927\u3002");
  return frame;
}
var callCodec = { mode: "strict", typeSymbol: "StudioCall", create: () => ({ parse: parseCall }) };
var bridgeDescriptor = Object.freeze({
  id: `${NAME}/channel`,
  service: NAME,
  namespace: NAME,
  method: "channel",
  invocation: { kind: "direct" },
  mode: "stream",
  parameters: [],
  uplink: { codec: callCodec },
  result: { mode: "src-json" }
});
var contribution = { package: "dsh-bundle-english-studio", descriptors: [bridgeDescriptor] };
var mounting = /* @__PURE__ */ new WeakMap();
async function getChannel(ctx) {
  let promise = mounting.get(ctx);
  if (!promise) {
    promise = ctx.remote.$mount(contribution);
    mounting.set(ctx, promise);
    promise.catch(() => {
      if (mounting.get(ctx) === promise) mounting.delete(ctx);
    });
  }
  await promise;
  const service = ctx.get(`remote:${NAME}`) || ctx.get(`remote.${NAME}`);
  if (!service) throw Error("DSH \u672A\u80FD\u6302\u8F7D\u82F1\u8BED\u5DE5\u4F5C\u53F0\u901A\u4FE1\u670D\u52A1\u3002");
  return service.channel();
}
async function connect(ctx, onEvent, onClose) {
  const stream = await getChannel(ctx);
  const pending = /* @__PURE__ */ new Map();
  let sequence = 0, pendingBytes = 0, closed = false, ready = false;
  let resolveReady, rejectReady;
  const handshake = new Promise((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });
  const readyTimer = setTimeout(() => finish(Error("\u5DE5\u4F5C\u53F0\u8FDE\u63A5\u8D85\u65F6\uFF0C\u8BF7\u68C0\u67E5 DSH \u4E3B\u673A\u3002")), 15e3);
  const page = typeof window !== "undefined" ? window : null;
  const leave = () => finish();
  page?.addEventListener("pagehide", leave);
  function finish(reason) {
    if (closed) return;
    closed = true;
    const error = reason instanceof Error ? reason : Error("\u5DE5\u4F5C\u53F0\u8FDE\u63A5\u5DF2\u5173\u95ED\u3002");
    clearTimeout(readyTimer);
    page?.removeEventListener("pagehide", leave);
    stream.dispose();
    if (!ready) rejectReady(error);
    for (const row of pending.values()) {
      clearTimeout(row.timer);
      row.reject?.(error);
    }
    pending.clear();
    pendingBytes = 0;
    if (ready) {
      try {
        onClose?.(reason);
      } catch {
      }
    }
  }
  function transmit(action, payload, resolve, reject) {
    if (!ready || closed) throw Error("\u5DE5\u4F5C\u53F0\u8FDE\u63A5\u5DF2\u5173\u95ED\u3002");
    if (sequence >= Number.MAX_SAFE_INTEGER) throw Error("\u8BF7\u91CD\u65B0\u6253\u5F00\u5DE5\u4F5C\u53F0\u3002");
    const id = ++sequence;
    const text = JSON.stringify({ id, action, payload });
    const size = encoder.encode(text).length + 128;
    if (size > MAX_FRAME + 128) throw Error("\u5DE5\u4F5C\u53F0\u8BF7\u6C42\u8FC7\u5927\u3002");
    if (pending.size >= MAX_IN_FLIGHT || size + pendingBytes > MAX_IN_FLIGHT_BYTES) {
      throw Error("\u5DE5\u4F5C\u53F0\u8FDE\u63A5\u79EF\u538B\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
    }
    const frame = parseCall(JSON.parse(text));
    const timer = setTimeout(() => finish(Error("\u5DE5\u4F5C\u53F0\u672A\u6536\u5230\u4E3B\u673A\u786E\u8BA4\uFF0C\u5DF2\u65AD\u5F00\u8FDE\u63A5\u3002")), 9e4);
    pending.set(id, { size, timer, resolve, reject });
    pendingBytes += size;
    try {
      stream.send(frame);
    } catch (error) {
      clearTimeout(timer);
      pending.delete(id);
      pendingBytes -= size;
      throw error;
    }
  }
  void (async () => {
    try {
      for await (const frame of stream) {
        if (closed) break;
        if (!ready) {
          if (frame?.type !== "ready" || frame.version !== 1) throw Error("\u5DE5\u4F5C\u53F0\u4E3B\u673A\u534F\u8BAE\u4E0D\u5339\u914D\u3002");
          clearTimeout(readyTimer);
          ready = true;
          resolveReady();
          continue;
        }
        if (frame?.type === "event") {
          onEvent?.(frame.value);
          continue;
        }
        if (frame?.type !== "reply" || typeof frame.ok !== "boolean" || !pending.has(frame.id)) {
          throw Error("\u5DE5\u4F5C\u53F0\u6536\u5230\u65E0\u6CD5\u8BC6\u522B\u7684\u4E3B\u673A\u6D88\u606F\u3002");
        }
        const row = pending.get(frame.id);
        pending.delete(frame.id);
        pendingBytes -= row.size;
        clearTimeout(row.timer);
        if (frame.ok) row.resolve?.(frame.value);
        else if (row.reject) row.reject(Error(frame.error || "\u5DE5\u4F5C\u53F0\u64CD\u4F5C\u5931\u8D25\u3002"));
        else onEvent?.({ type: "error", text: frame.error || "\u5DE5\u4F5C\u53F0\u64CD\u4F5C\u5931\u8D25\u3002" });
      }
      finish(Error("\u5DE5\u4F5C\u53F0\u4E0E\u4E3B\u673A\u7684\u8FDE\u63A5\u5DF2\u65AD\u5F00\u3002"));
    } catch (error) {
      finish(error instanceof Error ? error : Error("\u5DE5\u4F5C\u53F0\u4E0E\u4E3B\u673A\u7684\u8FDE\u63A5\u5DF2\u65AD\u5F00\u3002"));
    }
  })();
  await handshake;
  return {
    request(action, payload = {}) {
      return new Promise((resolve, reject) => transmit(action, payload, resolve, reject));
    },
    send(action, payload = {}) {
      transmit(action, payload);
    },
    close: leave
  };
}

// src/audio.js
function capturePCM(inputRate, emit, level) {
  if (!Number.isFinite(inputRate) || inputRate < 16e3) throw Error("\u5F53\u524D\u9EA6\u514B\u98CE\u91C7\u6837\u7387\u4E0D\u652F\u6301\u5B9E\u65F6\u8BED\u97F3\u3002");
  const ratio = inputRate / 16e3, packet = new Uint8Array(1280);
  let fill = 0, weight = 0, accumulator = 0;
  return {
    reset() {
      fill = 0;
      weight = 0;
      accumulator = 0;
    },
    push(floats) {
      if (!floats?.length) return;
      let sq = 0;
      for (let i = 0; i < floats.length; i++) {
        const x = Math.max(-1, Math.min(1, Number(floats[i]) || 0));
        sq += x * x;
        let width = 1;
        while (width > 1e-9) {
          const part = Math.min(width, ratio - weight);
          accumulator += x * part;
          weight += part;
          width -= part;
          if (weight >= ratio - 1e-9) {
            const avg = accumulator / ratio;
            const v = Math.max(-32768, Math.min(32767, Math.round(avg * (avg < 0 ? 32768 : 32767))));
            packet[fill++] = v & 255;
            packet[fill++] = v >> 8 & 255;
            weight = 0;
            accumulator = 0;
            if (fill === packet.length) {
              fill = 0;
              emit(btoa(String.fromCharCode(...packet)));
            }
          }
        }
      }
      level?.(Math.min(1, Math.sqrt(sq / floats.length) * 3));
    }
  };
}
function pcmBytes(base64) {
  if (typeof base64 !== "string" || base64.length > 4 * 1024 * 1024) throw Error("\u8BED\u97F3\u5206\u5757\u683C\u5F0F\u65E0\u6548\u3002");
  const bytes = atob(base64);
  if (bytes.length % 2) throw Error("\u6536\u5230\u4E0D\u5B8C\u6574\u7684\u8BED\u97F3\u6837\u672C\u3002");
  return bytes;
}
function pcm16(bytes, i) {
  const v = bytes.charCodeAt(i) | bytes.charCodeAt(i + 1) << 8;
  return v << 16 >> 16;
}
var PLAYBACK_INPUT_RATE = 24e3;
var PLAYBACK_BLOCK_SECONDS = 0.25;
var PLAYBACK_AHEAD = 0.75;
var PLAYBACK_START = 0.075;
var PLAYBACK_BYTES = 32 * 1024 * 1024;
function createPlaybackQueue(ctx, { onNotice, setTimer = setTimeout, clearTimer = clearTimeout, maxBufferBytes = PLAYBACK_BYTES } = {}) {
  const outputRate = Number.isFinite(ctx.sampleRate) && ctx.sampleRate > 0 ? ctx.sampleRate : 48e3;
  const ratio = outputRate / PLAYBACK_INPUT_RATE;
  const blockSamples = Math.max(1, Math.round(outputRate * PLAYBACK_BLOCK_SECONDS));
  let pending = [];
  const playing = /* @__PURE__ */ new Set();
  let next = 0, head = 0, queued = 0, timer = null, skip = false, chunkWarned = false, disposed = false;
  let input = [];
  let base = 0;
  let outIndex = 0;
  let fadeInPending = true;
  function resetResampler() {
    input = [];
    base = 0;
    outIndex = 0;
  }
  function pushOutput(value) {
    let page = pending.at(-1);
    if (!page || page.used === blockSamples) {
      page = { samples: new Float32Array(blockSamples), used: 0, read: 0 };
      pending.push(page);
    }
    page.samples[page.used++] = value;
    queued++;
  }
  function flushInput() {
    if (!input.length) return;
    const lastIndex = base + input.length - 1;
    while (true) {
      const pos = outIndex / ratio;
      if (pos > lastIndex + 1e-9) break;
      const i = Math.floor(pos), frac = pos - i;
      const a = input[i - base];
      const b = i + 1 <= lastIndex ? input[i + 1 - base] : a;
      pushOutput(a + (b - a) * frac);
      outIndex++;
    }
    const keep = Math.floor(outIndex / ratio) - base;
    if (keep > 0) {
      input = input.slice(keep);
      base += keep;
    }
  }
  function clear() {
    if (timer !== null) clearTimer(timer);
    timer = null;
    pending = [];
    head = 0;
    queued = 0;
    next = 0;
    resetResampler();
    fadeInPending = true;
    for (const src of playing) {
      src.onended = null;
      try {
        src.stop();
      } catch {
      }
      try {
        src.disconnect();
      } catch {
      }
    }
    playing.clear();
  }
  function finishTurn() {
    skip = false;
    chunkWarned = false;
    resetResampler();
  }
  function stop() {
    clear();
    finishTurn();
  }
  function pump() {
    if (timer !== null) clearTimer(timer);
    timer = null;
    if (disposed || ctx.state === "suspended" || ctx.state === "interrupted" || ctx.state === "closed") return;
    try {
      const now = ctx.currentTime;
      if (next <= now) {
        next = now + PLAYBACK_START;
        fadeInPending = true;
      }
      while (queued && next < now + PLAYBACK_AHEAD && playing.size < 32) {
        const length = Math.min(blockSamples, queued);
        const b = ctx.createBuffer(1, length, outputRate);
        const buffer = new Float32Array(length);
        for (let written = 0; written < length; ) {
          const page = pending[head];
          const part = Math.min(length - written, page.used - page.read);
          for (let i = 0; i < part; i++) buffer[written + i] = page.samples[page.read + i];
          written += part;
          page.read += part;
          queued -= part;
          if (page.read === page.used) {
            pending[head++] = null;
          }
        }
        if (!queued) {
          pending = [];
          head = 0;
        } else if (head >= 256 && head * 2 >= pending.length) {
          pending = pending.slice(head);
          head = 0;
        }
        if (fadeInPending) {
          const ramp = Math.min(length, Math.max(1, Math.round(outputRate * 4e-3)));
          for (let i = 0; i < ramp; i++) buffer[i] *= i / ramp;
          fadeInPending = false;
        }
        b.copyToChannel(buffer, 0);
        const src = ctx.createBufferSource();
        src.buffer = b;
        src.connect(ctx.destination);
        playing.add(src);
        src.onended = () => {
          playing.delete(src);
          try {
            src.disconnect();
          } catch {
          }
        };
        src.start(next);
        next += b.duration;
      }
      if (queued) timer = setTimer(pump, 100);
    } catch {
      clear();
      if (!skip) onNotice?.("device");
      skip = true;
    }
  }
  ctx.addEventListener?.("statechange", pump);
  return {
    enqueue(base64) {
      if (disposed || skip) return;
      let bytes;
      try {
        bytes = pcmBytes(base64);
      } catch {
        if (!chunkWarned) {
          chunkWarned = true;
          onNotice?.("chunk");
        }
        return;
      }
      if (!bytes.length) return;
      if (queued * (2 / ratio) + input.length * 2 + bytes.length > maxBufferBytes) {
        skip = true;
        onNotice?.("backlog");
        return;
      }
      for (let i = 0; i < bytes.length; i += 2) input.push(pcm16(bytes, i) / 32768);
      flushInput();
      if (timer === null) pump();
    },
    // A completed model response may still have plenty of playable audio.
    finishTurn,
    stop,
    dispose() {
      disposed = true;
      ctx.removeEventListener?.("statechange", pump);
      stop();
    }
  };
}
var recorderCode = `class EnglishStudioTap extends AudioWorkletProcessor {
  constructor(){super();this.buf=new Float32Array(2048);this.pos=0;}
  process(inputs){const f=inputs[0]?.[0];if(f){let i=0;while(i<f.length){const n=Math.min(this.buf.length-this.pos,f.length-i);this.buf.set(f.subarray(i,i+n),this.pos);i+=n;this.pos+=n;if(this.pos===this.buf.length){const b=this.buf;this.buf=new Float32Array(2048);this.pos=0;this.port.postMessage(b,[b.buffer]);}}}return true;}}
registerProcessor('english-studio-tap',EnglishStudioTap);`;
async function openAudio({ onChunk, onLevel, onError, onPlaybackNotice, playbackOnly = false }) {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) throw Error("\u5F53\u524D\u9875\u9762\u65E0\u6CD5\u64AD\u653E\u5B9E\u65F6\u8BED\u97F3\uFF0C\u8BF7\u4F7F\u7528\u672C\u673A DSH \u5DE5\u4F5C\u53F0\u6216 Chrome \u6D4F\u89C8\u5668\u3002");
  if (!playbackOnly && !globalThis.navigator?.mediaDevices?.getUserMedia) throw Error("\u5F53\u524D\u9875\u9762\u65E0\u6CD5\u6253\u5F00\u9EA6\u514B\u98CE\uFF0C\u8BF7\u4F7F\u7528\u672C\u673A DSH \u5DE5\u4F5C\u53F0\u3002");
  const ctx = new AC({ latencyHint: "interactive" });
  let media, input, tap, gain, ended = false, muted = false;
  const playback = createPlaybackQueue(ctx, { onNotice: onPlaybackNotice });
  const doc = globalThis.document;
  const ensureRunning = () => {
    if (!ended && (ctx.state === "suspended" || ctx.state === "interrupted")) ctx.resume?.().catch(() => {
    });
  };
  const handleVisibility = () => {
    if (doc?.visibilityState === "visible") ensureRunning();
  };
  doc?.addEventListener?.("visibilitychange", handleVisibility);
  const play = (base64) => {
    ensureRunning();
    playback.enqueue(base64);
  };
  async function close() {
    if (ended) return;
    ended = true;
    playback.dispose();
    doc?.removeEventListener?.("visibilitychange", handleVisibility);
    for (const track of media?.getTracks() || []) {
      track.onended = null;
      track.stop();
    }
    if (tap?.port) {
      tap.port.onmessage = null;
      tap.port.close();
    }
    if (tap && "onaudioprocess" in tap) tap.onaudioprocess = null;
    for (const n of [input, tap, gain]) try {
      n?.disconnect();
    } catch {
    }
    if (ctx.state !== "closed") await ctx.close().catch(() => {
    });
  }
  function fault(err) {
    if (ended) return;
    void close();
    onError?.(err instanceof Error ? err : new Error("\u97F3\u9891\u8BBE\u5907\u51FA\u73B0\u5F02\u5E38\u3002"));
  }
  try {
    let receive = function(x) {
      if (!ended && !muted) try {
        packed.push(x);
      } catch (e) {
        fault(e);
      }
    };
    const active = ctx.resume();
    active.catch(() => {
    });
    if (playbackOnly) {
      await active;
      return { close, stopPlayback: playback.stop, finishPlaybackTurn: playback.finishTurn, play, mute() {
      }, playbackOnly: true };
    }
    media = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
    await active;
    const packed = capturePCM(ctx.sampleRate, onChunk, onLevel);
    input = ctx.createMediaStreamSource(media);
    gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    if (ctx.audioWorklet && globalThis.AudioWorkletNode) {
      const url = URL.createObjectURL(new Blob([recorderCode], { type: "text/javascript" }));
      try {
        await ctx.audioWorklet.addModule(url);
        tap = new AudioWorkletNode(ctx, "english-studio-tap", { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
        tap.port.onmessage = (e) => receive(e.data);
        tap.onprocessorerror = () => fault(Error("\u9EA6\u514B\u98CE\u97F3\u9891\u5904\u7406\u5DF2\u4E2D\u65AD\uFF0C\u8BF7\u91CD\u65B0\u8FDE\u63A5\u3002"));
      } catch {
      } finally {
        URL.revokeObjectURL(url);
      }
    }
    if (!tap) {
      tap = ctx.createScriptProcessor(2048, 1, 1);
      tap.onaudioprocess = (e) => receive(e.inputBuffer.getChannelData(0));
    }
    for (const track of media.getAudioTracks()) track.onended = () => fault(Error("\u9EA6\u514B\u98CE\u5DF2\u65AD\u5F00\uFF0C\u8BF7\u68C0\u67E5\u8F93\u5165\u8BBE\u5907\u540E\u91CD\u8FDE\u3002"));
    input.connect(tap);
    tap.connect(gain);
    return {
      close,
      stopPlayback: playback.stop,
      finishPlaybackTurn: playback.finishTurn,
      play,
      playbackOnly: false,
      mute(value) {
        if (ended) return;
        muted = !!value;
        packed.reset();
        for (const tr of media.getAudioTracks()) tr.enabled = !muted;
        if (muted) onLevel?.(0);
      }
    };
  } catch (e) {
    await close();
    if (e?.name === "NotAllowedError" || e?.name === "PermissionDeniedError") {
      throw Error("\u9EA6\u514B\u98CE\u6743\u9650\u672A\u5F00\u542F\u3002\u82E5\u5728 Android DSH Go \u5185\u7F6E\u7F51\u9875\u4E2D\uFF0C\u5185\u7F6E\u7F51\u9875\u6682\u4E0D\u652F\u6301\u76F4\u63A5\u5F00\u9EA6\uFF1A\u53EF\u6539\u7528\u300C\u65E0\u9EA6\u6587\u5B57\u7EC3\u4E60\u300D\uFF08\u6253\u5B57\u6216\u952E\u76D8\u8BED\u97F3\u8F93\u5165 + \u542C\u5916\u6559\u8BED\u97F3\uFF09\uFF0C\u6216\u5728\u624B\u673A Chrome \u6253\u5F00\u672C\u673A\u7F51\u9875\u5730\u5740\u8FDB\u884C\u5168\u53CC\u5DE5\u8BED\u97F3\u901A\u8BDD\u3002");
    }
    if (e?.name === "NotFoundError" || e?.name === "DevicesNotFoundError") {
      throw Error("\u672A\u68C0\u6D4B\u5230\u53EF\u7528\u9EA6\u514B\u98CE\u3002\u8BF7\u68C0\u67E5\u8F93\u5165\u8BBE\u5907\uFF0C\u6216\u4F7F\u7528\u300C\u65E0\u9EA6\u6587\u5B57\u7EC3\u4E60\u300D\u3002");
    }
    throw e;
  }
}

// src/call.js
var showFloatingCall = (insideStudio, state) => !insideStudio && (state.phase !== "idle" || Boolean(state.callError) || state.saveFailed);
function createCall(ctx, { t, defaults, empty, dial = connect, capture = openAudio, now = () => performance.now(), page = globalThis.window } = {}) {
  let state = { link: "pending", settings: defaults, memory: empty, phase: "idle", inputMode: "voice", messages: [], responding: false, elapsed: 0, level: 0, muted: false, notice: null, saveFailed: false, callError: null, callVersion: 0, cost: 0 };
  let channel, device, speech, connection, generation = 0, serial = 0, disposed = false;
  let timer, guard, noticeTimer, since = null, total = 0, lastLevel = -Infinity, mutedBeforePause = false;
  const subscribers = /* @__PURE__ */ new Set();
  const getSnapshot = () => state;
  const subscribe = (fn) => {
    subscribers.add(fn);
    return () => subscribers.delete(fn);
  };
  function patch(delta) {
    if (disposed || !Object.keys(delta).some((key) => !Object.is(state[key], delta[key]))) return;
    state = { ...state, ...delta };
    for (const fn of subscribers) fn();
  }
  const describe2 = (error) => String(error?.message || error || "").slice(0, 900);
  const unavailable = () => Error(t("\u672C\u673A\u670D\u52A1\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u8FDE\u3002"));
  function notify(text, err = false) {
    clearTimeout(noticeTimer);
    patch({ notice: text ? { text, err } : null });
    if (text && !err) noticeTimer = setTimeout(() => patch({ notice: null }), 4500);
  }
  function reportCallError(error) {
    const text = describe2(error) || t("\u8BED\u97F3\u8FDE\u63A5\u5DF2\u5173\u95ED\u3002");
    patch({ callError: text });
    notify(text, true);
  }
  function req(action, payload = {}) {
    return channel ? channel.request(action, payload) : Promise.reject(unavailable());
  }
  async function refresh(source = channel) {
    if (!source) return;
    const saved = await source.request("init");
    if (source === channel) patch({ memory: saved.memory, settings: saved.settings });
  }
  function tick() {
    patch({ elapsed: Math.floor((total + (since === null ? 0 : Math.max(0, now() - since))) / 1e3) });
  }
  function stopClock() {
    if (since !== null) {
      total += Math.max(0, now() - since);
      since = null;
    }
    clearInterval(timer);
    timer = void 0;
    tick();
  }
  function startClock() {
    if (since !== null) return;
    since = now();
    timer = setInterval(tick, 250);
    tick();
  }
  function release() {
    clearTimeout(guard);
    const previous = device;
    device = null;
    if (previous) {
      try {
        previous.stopPlayback();
      } catch {
      }
      try {
        Promise.resolve(previous.close()).catch(() => {
        });
      } catch {
      }
    }
  }
  function stopSpeech() {
    if (speech) {
      speech = null;
      globalThis.speechSynthesis?.cancel();
    }
  }
  function finishLocal() {
    ++serial;
    release();
    stopClock();
    stopSpeech();
    patch({ phase: "idle", inputMode: "voice", responding: false, level: 0, muted: false });
  }
  function event(ev) {
    switch (ev?.type) {
      case "ready":
        if (state.phase === "connecting") {
          clearTimeout(guard);
          startClock();
          patch({ phase: "live", saveFailed: false });
        }
        break;
      case "speech":
        if (state.phase === "live") {
          device?.stopPlayback();
          patch({ responding: false });
        }
        break;
      case "audio":
        if (state.phase === "live" && ev.data) {
          device?.play(ev.data);
          if (state.phase === "live") patch({ responding: true });
        }
        break;
      case "message": {
        if (!["connecting", "live", "paused", "stopping"].includes(state.phase) || !ev.id || !["user", "assistant"].includes(ev.role)) break;
        const old = state.messages, i = old.findIndex((m) => m.id === ev.id);
        const next = { ...old[i], id: ev.id, role: ev.role, text: String(ev.text || ""), final: !!ev.final };
        patch({ messages: i < 0 ? [...old, next].slice(-300) : old.map((m, n) => i === n ? next : m) });
        break;
      }
      case "web-search":
        if (ev.id && ev.webSearch?.count > 0) patch({ messages: state.messages.map((m) => m.id === ev.id && m.role === "assistant" ? { ...m, webSearch: ev.webSearch } : m) });
        break;
      case "done":
        device?.finishPlaybackTurn?.();
        patch({ responding: false });
        break;
      case "usage": {
        const sessionCost = Number(ev.sessionCost), one = Number(ev.cost);
        const nextCost = Number.isFinite(sessionCost) && sessionCost >= 0 ? sessionCost : (state.cost || 0) + (Number.isFinite(one) ? one : 0);
        patch({ cost: Math.round(nextCost * 1e5) / 1e5 });
        break;
      }
      case "notice":
        notify(describe2(ev.text));
        break;
      case "error":
        reportCallError(ev.text);
        device?.stopPlayback();
        break;
      case "closed":
        finishLocal();
        if (!state.callError) reportCallError(ev.text);
        refresh().catch((e) => notify(describe2(e), true));
        break;
    }
  }
  function ensureConnected() {
    if (disposed) return;
    if (channel && state.link === "ok") return Promise.resolve();
    if (connection) return connection;
    const ticket = ++generation;
    patch({ link: "pending" });
    const current = () => !disposed && ticket === generation;
    connection = Promise.resolve().then(async () => {
      let candidate;
      try {
        if (!current()) return;
        candidate = await dial(ctx, (ev) => {
          if (current()) event(ev);
        }, (error) => {
          if (!current()) return;
          ++generation;
          channel = null;
          connection = null;
          const incoming = state.phase !== "idle", pendingSave = state.saveFailed;
          finishLocal();
          patch({ link: "down", saveFailed: false });
          if (incoming || pendingSave) reportCallError(pendingSave ? t("\u8FDE\u63A5\u5DF2\u4E2D\u65AD\uFF0C\u6700\u540E\u4E00\u6BB5\u5B57\u5E55\u53EF\u80FD\u672A\u4FDD\u5B58\u3002\u8BF7\u8FD4\u56DE\u5DE5\u4F5C\u53F0\u67E5\u770B\u7EC3\u4E60\u5386\u53F2\u3002") : error || unavailable());
          else notify(describe2(error || unavailable()), true);
        });
        if (!current()) {
          candidate.close();
          return;
        }
        channel = candidate;
        await refresh(candidate);
        if (current()) {
          patch({ link: "ok" });
          if (!state.callError) notify(null);
        }
      } catch (error) {
        if (!current()) return;
        ++generation;
        channel = null;
        connection = null;
        candidate?.close();
        patch({ link: "down" });
        notify(describe2(error), true);
      } finally {
        if (current()) connection = null;
      }
    });
    return connection;
  }
  async function start({ topic, context = "", playbackOnly = false } = {}) {
    if (disposed || state.phase !== "idle" || state.link !== "ok" || !state.settings.hasKey) return;
    const ticket = ++serial;
    const current = () => !disposed && ticket === serial;
    total = 0;
    lastLevel = -Infinity;
    mutedBeforePause = false;
    stopSpeech();
    notify(null);
    patch({ phase: playbackOnly ? "connecting" : "permission", inputMode: playbackOnly ? "text" : "voice", messages: [], responding: false, elapsed: 0, muted: false, level: 0, callError: null, callVersion: state.callVersion + 1, cost: 0 });
    const fault = (error) => {
      if (!current()) return;
      finishLocal();
      reportCallError(error || t("\u672A\u80FD\u542F\u52A8\u9EA6\u514B\u98CE\u3002\u8BF7\u68C0\u67E5\u6D4F\u89C8\u5668\u6743\u9650\u548C\u8F93\u5165\u8BBE\u5907\u3002"));
      req("stop").catch(() => {
      });
    };
    try {
      const candidate = await capture({ onChunk: (data) => {
        if (!current() || state.phase !== "live" || state.muted || speech) return;
        try {
          channel?.send("audio", { data });
        } catch (error) {
          fault(error);
        }
      }, onLevel: (level) => {
        const at = now();
        if (current() && state.phase === "live" && !state.muted && at - lastLevel >= 100) {
          lastLevel = at;
          patch({ level: Math.min(1, Math.max(0, Number(level) || 0)) });
        }
      }, onError: fault, onPlaybackNotice: (reason) => {
        if (!current() || state.phase !== "live") return;
        const text = { backlog: "\u8FD9\u6761\u56DE\u590D\u7684\u97F3\u9891\u8FC7\u957F\uFF0C\u8D85\u51FA\u7F13\u51B2\u7684\u90E8\u5206\u8BF7\u770B\u5B57\u5E55\u3002\u901A\u8BDD\u53EF\u7EE7\u7EED\u3002", device: "\u6682\u65F6\u65E0\u6CD5\u64AD\u653E\u8FD9\u6761\u56DE\u590D\uFF0C\u8BF7\u770B\u5B57\u5E55\u3002\u901A\u8BDD\u53EF\u7EE7\u7EED\u3002", chunk: "\u6709\u4E00\u5C0F\u6BB5\u97F3\u9891\u672A\u80FD\u64AD\u653E\uFF0C\u8BF7\u770B\u5B57\u5E55\u3002\u901A\u8BDD\u53EF\u7EE7\u7EED\u3002" }[reason];
        if (text) notify(t(text));
      }, playbackOnly: Boolean(playbackOnly) });
      if (!current()) {
        await candidate.close();
        return;
      }
      device = candidate;
      patch({ phase: "connecting" });
      guard = setTimeout(() => fault(Error(t("\u8BED\u97F3\u8FDE\u63A5\u8D85\u65F6\uFF0C\u8BF7\u68C0\u67E5\u5730\u57DF\u3001\u6A21\u578B\u548C\u7F51\u7EDC\u540E\u91CD\u8BD5\u3002"))), 35e3);
      await req("start", { topic, context });
    } catch (error) {
      fault(error);
    }
  }
  async function end() {
    if (disposed || state.phase === "idle" || state.phase === "stopping") return;
    const ticket = ++serial;
    release();
    stopClock();
    stopSpeech();
    patch({ phase: "stopping", level: 0 });
    let saved = false;
    try {
      await req("stop");
      saved = true;
      if (ticket === serial) {
        patch({ saveFailed: false, callError: null });
        notify(t("\u7EC3\u4E60\u5DF2\u7ED3\u675F\u3002"));
        await refresh();
      }
    } catch (error) {
      if (ticket === serial) {
        patch({ saveFailed: !saved && !!channel });
        reportCallError(error);
      }
    } finally {
      if (ticket === serial) finishLocal();
    }
  }
  async function retrySave() {
    if (!state.saveFailed || state.phase !== "idle" || !channel) return;
    patch({ phase: "stopping" });
    try {
      await req("stop");
      patch({ saveFailed: false, callError: null });
      notify(t("\u7EC3\u4E60\u5DF2\u7ED3\u675F\u3002"));
      await refresh();
    } catch (error) {
      reportCallError(error);
    } finally {
      if (state.phase === "stopping") finishLocal();
    }
  }
  function mute() {
    if (state.phase !== "live" || !device || state.inputMode === "text") return;
    const muted = !state.muted;
    try {
      device.mute(muted);
      patch({ muted, level: 0 });
    } catch (error) {
      reportCallError(error);
    }
  }
  function interrupt() {
    device?.stopPlayback();
    patch({ responding: false });
    req("interrupt").catch((error) => notify(describe2(error), true));
  }
  function pause() {
    if (state.phase !== "live" || !device) return;
    mutedBeforePause = state.muted;
    stopClock();
    patch({ phase: "paused", muted: true, level: 0, responding: false });
    device.stopPlayback();
    try {
      device.mute(true);
    } catch (error) {
      reportCallError(error);
    }
    stopSpeech();
    req("interrupt").catch(() => {
    });
  }
  function resume() {
    if (state.phase !== "paused") return;
    if (!channel || !device) {
      reportCallError(unavailable());
      return;
    }
    try {
      device.mute(mutedBeforePause);
    } catch (error) {
      reportCallError(error);
      return;
    }
    startClock();
    patch({ phase: "live", muted: mutedBeforePause });
  }
  async function sendText(text) {
    if (state.phase !== "live") return;
    device?.stopPlayback();
    patch({ responding: false });
    await req("text", { text });
  }
  function speak(text) {
    const synth = globalThis.speechSynthesis;
    if (!synth || typeof synth.speak !== "function" || !globalThis.SpeechSynthesisUtterance) {
      notify(t("\u7CFB\u7EDF\u6717\u8BFB\u4E0D\u53EF\u7528\u3002"), true);
      return;
    }
    stopSpeech();
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      speech = utterance;
      utterance.onend = () => {
        if (speech === utterance) speech = null;
      };
      utterance.onerror = () => {
        if (speech === utterance) {
          speech = null;
          notify(t("\u7CFB\u7EDF\u65E0\u6CD5\u6717\u8BFB\u6B64\u6761\u76EE\uFF0C\u8BF7\u68C0\u67E5\u8BBE\u5907\u8BED\u97F3\u8BBE\u7F6E\u3002"), true);
        }
      };
      synth.speak(utterance);
    } catch {
      speech = null;
      notify(t("\u7CFB\u7EDF\u6717\u8BFB\u4E0D\u53EF\u7528\u3002"), true);
    }
  }
  function dismissNotice() {
    notify(null);
    if (state.phase === "idle" && !state.saveFailed) patch({ callError: null });
  }
  const handlePageHide = () => {
    ++generation;
    const previous = channel;
    channel = null;
    connection = null;
    finishLocal();
    patch({ link: "down", callError: null, saveFailed: false });
    previous?.close();
  };
  const handlePageShow = (event2) => {
    if (event2.persisted && state.link === "down") ensureConnected();
  };
  page?.addEventListener("pagehide", handlePageHide);
  page?.addEventListener("pageshow", handlePageShow);
  function dispose() {
    if (disposed) return;
    disposed = true;
    ++serial;
    ++generation;
    page?.removeEventListener("pagehide", handlePageHide);
    page?.removeEventListener("pageshow", handlePageShow);
    release();
    stopClock();
    stopSpeech();
    clearTimeout(noticeTimer);
    const previous = channel;
    channel = null;
    connection = null;
    previous?.close();
    subscribers.clear();
  }
  return { getSnapshot, subscribe, ensureConnected, req, refresh, patch, notify, dismissNotice, start, end, retrySave, mute, interrupt, pause, resume, sendText, speak, stopSpeech, dispose };
}

// src/floating.css
var floating_default = ".es-float {\n  --es-float-panel: var(--dsw-alias-bg-overlay);\n  --es-float-fill: var(--dsw-alias-bg-layer-2);\n  --es-float-text: var(--dsw-alias-label-primary);\n  --es-float-sub: var(--dsw-alias-label-secondary);\n  --es-float-border: var(--dsw-alias-border-l1);\n  --es-float-brand: var(--dsw-alias-brand-primary);\n  --es-float-tint: color-mix(in srgb,var(--es-float-brand) 12%,var(--es-float-panel));\n  --es-float-danger: var(--dsw-alias-state-error-primary);\n  --es-float-gap: 16px;\n  position:fixed;\n  inset-inline-end:max(var(--es-float-gap),env(safe-area-inset-right));\n  inset-block-end:calc(max(var(--es-float-gap),env(safe-area-inset-bottom)) + var(--dsh-go-island-bottom,0px));\n  width:var(--es-float-width,380px);\n  height:var(--es-float-height,320px);\n  max-width:min(900px,calc(100vw - max(var(--es-float-gap),env(safe-area-inset-right)) - max(var(--es-float-gap),env(safe-area-inset-left))));\n  max-height:min(900px,calc(100dvh - max(36px,env(safe-area-inset-top),var(--dsh-frame-top-clearance,0px)) - var(--dsh-go-island-top,0px) - max(var(--es-float-gap),env(safe-area-inset-bottom)) - var(--dsh-go-island-bottom,0px)));\n  z-index:5;\n  pointer-events:auto;\n  display:flex;\n  flex-direction:column;\n  border:1px solid var(--es-float-border);\n  border-radius:16px;\n  background:var(--es-float-panel);\n  box-shadow:0 10px 32px color-mix(in srgb,var(--es-float-text) 15%,transparent);\n  color:var(--es-float-text);\n  font-size:13px;\n  line-height:1.45;\n  overflow:auto;\n  overscroll-behavior:contain;\n  container:es-floating / inline-size;\n}\n.es-float,.es-float * {box-sizing:border-box;}\n.es-float h2,.es-float p {margin:0;}\n.es-float .es-float-header {display:flex;flex:none;align-items:center;gap:5px;padding:12px 10px 9px 26px;}\n.es-float .es-float-mark {display:grid;place-items:center;width:34px;height:34px;flex:none;border-radius:11px;background:var(--es-float-tint);color:var(--es-float-text);}\n.es-float .es-float-title {min-width:0;flex:1;}\n.es-float .es-float-title h2 {font-size:13px;line-height:1.4;font-weight:640;overflow-wrap:anywhere;}\n.es-float .es-float-state {display:flex;align-items:center;flex-wrap:wrap;gap:5px;font-size:11px;color:var(--es-float-sub);}\n.es-float .es-float-state-dot {width:6px;height:6px;border-radius:50%;flex:none;background:var(--dsw-alias-state-idle-primary);}\n.es-float .es-float-state-dot.es-float-mic-on {background:var(--dsw-alias-state-success-primary);}\n.es-float .es-float-state-dot.es-float-paused {background:var(--dsw-alias-state-warn-primary);}\n.es-float .es-float-time {font-variant-numeric:tabular-nums;}\n.es-float .es-float-captions {flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;border-block:1px solid var(--es-float-border);padding:8px 11px;scrollbar-width:thin;}\n.es-float .es-float-captions[hidden] {display:none;}\n.es-float .es-float-captions:focus-visible {outline:2px solid var(--es-float-brand);outline-offset:-2px;}\n.es-float .es-float-empty {color:var(--es-float-sub);font-size:12px;}\n.es-float .es-float-caption {display:flex;align-items:flex-start;flex-direction:column;gap:2px;}\n.es-float .es-float-caption + .es-float-caption {margin-top:7px;}\n.es-float .es-float-caption-self {align-items:flex-end;}\n.es-float .es-float-speaker {color:var(--es-float-sub);font-size:11px;}\n.es-float .es-float-caption p {max-width:94%;padding:5px 8px;border-radius:9px 9px 9px 3px;background:var(--es-float-fill);white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text;}\n.es-float .es-float-caption-self p {border-radius:9px 9px 3px 9px;background:var(--es-float-tint);}\n.es-float .es-float-speaking {flex:none;padding:5px 12px 0;color:var(--es-float-sub);font-size:11px;}\n.es-float .es-float-error {flex:none;margin:0 12px 10px;padding:6px 8px;border:1px solid color-mix(in srgb,var(--es-float-danger) 30%,var(--es-float-border));border-radius:8px;overflow-wrap:anywhere;}\n.es-float .es-float-actions {flex:none;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px;padding:8px 10px 10px;}\n.es-float .es-float-actions:empty {display:none;}\n.es-float .es-float-actions button {width:100%;min-width:0;min-height:34px;overflow-wrap:anywhere;}\n.es-float button {font:inherit;font-size:11px;line-height:1.2;color:inherit;display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:5px 7px;min-height:30px;background:none;border:1px solid var(--es-float-border);border-radius:7px;cursor:pointer;touch-action:manipulation;}\n.es-float button:hover:not(:disabled) {background:var(--es-float-fill);}\n.es-float button:focus-visible {outline:2px solid var(--es-float-brand);outline-offset:2px;}\n.es-float button:disabled {opacity:.58;cursor:default;}\n.es-float button svg {flex:none;}\n.es-float button.es-float-icon {min-width:30px;flex:none;border-color:transparent;}\n.es-float button.es-float-end {border-color:color-mix(in srgb,var(--es-float-danger) 40%,var(--es-float-border));}\n.es-float button.es-float-return {background:var(--es-float-tint);}\n.es-float button.es-float-resize {position:absolute;top:2px;left:2px;width:24px;height:24px;min-height:0;padding:0;border:0;color:var(--es-float-sub);cursor:nwse-resize;touch-action:none;}\n.es-float.es-float-resizing,.es-float.es-float-resizing * {cursor:nwse-resize;user-select:none;-webkit-user-select:none;}\n.es-float .es-float-sr {position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;}\n.es-float.es-float-compact {width:320px;height:auto;border-radius:14px;}\n.es-float.es-float-compact .es-float-header {padding:8px 10px 6px;}\n.es-float.es-float-compact .es-float-actions {padding-top:0;}\n@media (max-width:600px), (pointer:coarse) {\n  .es-float button.es-float-resize {display:none;}\n  .es-float .es-float-header {padding:10px 10px 8px 12px;}\n  .es-float button {min-height:40px;font-size:12px;padding:6px 9px;}\n  .es-float button.es-float-icon {min-width:38px;min-height:38px;}\n  .es-float .es-float-actions button {min-height:42px;}\n}\n@media (max-width:480px) {\n  .es-float {--es-float-gap:10px;}\n  .es-float.es-float-compact {width:min(380px,calc(100vw - 20px));}\n  .es-float:not(.es-float-compact) {width:calc(100vw - 20px);height:min(var(--es-float-height,320px),54dvh);}\n}\n@container es-floating (max-width:335px) {\n  .es-float .es-float-actions {grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr));}\n  .es-float .es-float-actions button:last-child:nth-child(odd) {grid-column:1 / -1;}\n}\n@container es-floating (max-width:255px) {\n  .es-float .es-float-mark {display:none;}\n}\n@container es-floating (max-width:195px) {\n  .es-float .es-float-actions {grid-template-columns:minmax(0,1fr);}\n}\n";

// src/floating-size.js
var KEY = "dsh.english-studio.float-size.v1";
var DEFAULT_FLOAT_SIZE = Object.freeze({ width: 380, height: 320 });
var MIN_FLOAT_SIZE = Object.freeze({ width: 240, height: 200 });
var MAX_FLOAT_SIZE = Object.freeze({ width: 900, height: 900 });
function fitFloatSize(size, available = MAX_FLOAT_SIZE) {
  function fit(axis) {
    const max = Math.max(1, Math.min(MAX_FLOAT_SIZE[axis], Number.isFinite(available?.[axis]) ? Math.floor(available[axis]) : MAX_FLOAT_SIZE[axis]));
    const min = Math.min(MIN_FLOAT_SIZE[axis], max);
    return Math.min(max, Math.max(min, Math.round(Number.isFinite(size?.[axis]) ? size[axis] : DEFAULT_FLOAT_SIZE[axis])));
  }
  return { width: fit("width"), height: fit("height") };
}
function resizeFloatFromCorner(size, dx, dy, available) {
  return fitFloatSize({ width: size.width - dx, height: size.height - dy }, available);
}
function loadFloatSize(storage) {
  try {
    return fitFloatSize(JSON.parse((storage ?? globalThis.localStorage)?.getItem(KEY) || "null"));
  } catch {
    return { ...DEFAULT_FLOAT_SIZE };
  }
}
function saveFloatSize(size, storage) {
  try {
    (storage ?? globalThis.localStorage)?.setItem(KEY, JSON.stringify(fitFloatSize(size)));
  } catch {
  }
}

// src/floating.jsx
var phaseLabels = {
  permission: "\u5728\u672C\u673A\u51C6\u5907\u9EA6\u514B\u98CE",
  connecting: "\u6B63\u5728\u8FDE\u63A5\u5343\u95EE",
  live: "\u5B9E\u65F6\u5BF9\u8BDD\u4E2D",
  paused: "\u5DF2\u6682\u505C",
  stopping: "\u6B63\u5728\u7ED3\u675F",
  idle: "\u8BED\u97F3\u8FDE\u63A5\u5DF2\u5173\u95ED\u3002"
};
var paths = {
  headphones: "M3 13v-1a9 9 0 0 1 18 0v1M3 13a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm13 0a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2z",
  mic: "M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zm-4 6v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6",
  mute: "m3 3 18 18M9 9v3a3 3 0 0 0 5.3 2M9 5a3 3 0 0 1 6 0v5M5 11v1a7 7 0 0 0 12 5m2-5v-1m-7 8v3m-3 0h6",
  pause: "M9 5v14m6-14v14",
  play: "m8 5 11 7-11 7z",
  stop: "M7 7h10v10H7z",
  minimize: "M5 12h14",
  maximize: "M7 4H4v3m13-3h3v3M7 20H4v-3m13 3h3v-3",
  back: "M7 17 17 7M8 7h9v9",
  close: "m6 6 12 12M18 6 6 18",
  resize: "M4 15 15 4M4 9l5-5M4 4h.01"
};
function formatTime(elapsed) {
  const seconds = Math.max(0, Math.floor(Number(elapsed) || 0));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
function makeFloating(React, t) {
  const { useId, useLayoutEffect, useEffect, useRef, useState } = React;
  function Icon({ name, size = 15 }) {
    return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", width: size, height: size, fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: paths[name] }));
  }
  function Button({ icon, children, ...props }) {
    return /* @__PURE__ */ React.createElement("button", { type: "button", ...props }, /* @__PURE__ */ React.createElement(Icon, { name: icon }), children);
  }
  const preferCompact = () => Boolean(globalThis.window?.matchMedia?.("(max-width: 600px), (pointer: coarse)")?.matches);
  return function Floating({ phase, inputMode = "voice", muted, messages = [], elapsed, responding, onMute, onPause, onResume, onEnd, onReturn, error, notice, onRetry, onDismiss }) {
    const [minimized, setMinimized] = useState(preferCompact);
    const [size, setSize] = useState(loadFloatSize);
    const [resizing, setResizing] = useState(false);
    const panel = useRef(null), drag = useRef(null), sizeRef = useRef(size);
    const follow = useRef(true);
    const log = useRef(null);
    const titleId = useId();
    const captionsId = useId();
    const resizeHelpId = useId();
    const live = phase === "live";
    const paused = phase === "paused";
    const finishing = phase === "stopping";
    const pending = phase === "permission" || phase === "connecting";
    const errorText = typeof error === "string" ? error : error?.text || error?.message || "";
    const compact = minimized && !errorText && !onRetry;
    const textOnly = inputMode === "text";
    const micOpen = live && !textOnly && !muted;
    const status = t(phaseLabels[phase] || phaseLabels.idle);
    const visible = messages.filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.text === "string" && m.text.trim()).slice(-24);
    useLayoutEffect(() => {
      if (!compact && follow.current && log.current) log.current.scrollTop = log.current.scrollHeight;
    }, [compact, messages]);
    useEffect(() => {
      const el = log.current;
      if (!el || compact || typeof ResizeObserver !== "function") return;
      const observer = new ResizeObserver(() => {
        if (follow.current) el.scrollTop = el.scrollHeight;
      });
      observer.observe(el);
      return () => observer.disconnect();
    }, [compact]);
    function measure() {
      const node = panel.current;
      if (!node) return;
      const rect = node.getBoundingClientRect(), viewport = node.ownerDocument.documentElement;
      const maxWidth = node.computedStyleMap?.().get("max-width"), maxHeight = node.computedStyleMap?.().get("max-height");
      const px = (value, fallback) => {
        try {
          return value?.to("px").value ?? fallback;
        } catch {
          return fallback;
        }
      };
      return { width: rect.width, height: rect.height, available: { width: px(maxWidth, viewport.clientWidth - 20), height: px(maxHeight, viewport.clientHeight - 46) } };
    }
    function applySize(next, persist = false) {
      sizeRef.current = next;
      setSize(next);
      if (persist) saveFloatSize(next);
    }
    function beginResize(e) {
      if (e.button !== 0 || e.isPrimary === false || drag.current) return;
      const bounds = measure();
      if (!bounds) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.focus({ preventScroll: true });
      drag.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY, bounds, moved: false };
      setResizing(true);
    }
    function moveResize(e) {
      const start = drag.current;
      if (!start || start.pointer !== e.pointerId) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!dx && !dy && !start.moved) return;
      start.moved = true;
      applySize(resizeFloatFromCorner(start.bounds, dx, dy, start.bounds.available));
    }
    function finishResize(e) {
      const start = drag.current;
      if (!start || start.pointer !== e.pointerId) return;
      if (e.type === "pointerup") moveResize(e);
      drag.current = null;
      setResizing(false);
      if (start.moved) saveFloatSize(sizeRef.current);
    }
    function resizeKeys(e) {
      const step = e.shiftKey ? 48 : 16;
      const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (!delta || e.altKey || e.metaKey || e.ctrlKey || drag.current) return;
      const bounds = measure();
      if (!bounds) return;
      e.preventDefault();
      applySize(resizeFloatFromCorner(bounds, ...delta, bounds.available), true);
    }
    return /* @__PURE__ */ React.createElement("section", { ref: panel, "data-dsh-adapt": "off", className: "es-float" + (compact ? " es-float-compact" : "") + (resizing ? " es-float-resizing" : ""), "aria-labelledby": titleId, style: { "--es-float-width": `${size.width}px`, "--es-float-height": `${size.height}px` } }, /* @__PURE__ */ React.createElement("style", null, floating_default), !compact && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { id: resizeHelpId, className: "es-float-sr" }, t("\u62D6\u52A8\u5DE6\u4E0A\u89D2\u6216\u6309\u65B9\u5411\u952E\u8C03\u6574\u5BBD\u9AD8\uFF0C\u6309\u56DE\u8F66\u6062\u590D\u9ED8\u8BA4\u5C3A\u5BF8\u3002")), /* @__PURE__ */ React.createElement(Button, { className: "es-float-resize", icon: "resize", title: t("\u62D6\u52A8\u8C03\u6574\u5927\u5C0F"), "aria-label": t("\u8C03\u6574\u60AC\u6D6E\u7A97\u5927\u5C0F"), "aria-describedby": resizeHelpId, onPointerDown: beginResize, onPointerMove: moveResize, onPointerUp: finishResize, onPointerCancel: finishResize, onLostPointerCapture: finishResize, onKeyDown: resizeKeys, onClick: (e) => {
      if (e.detail === 0) applySize(DEFAULT_FLOAT_SIZE, true);
    } })), /* @__PURE__ */ React.createElement("header", { className: "es-float-header" }, /* @__PURE__ */ React.createElement("span", { className: "es-float-mark" }, /* @__PURE__ */ React.createElement(Icon, { name: "headphones", size: 18 })), /* @__PURE__ */ React.createElement("div", { className: "es-float-title" }, /* @__PURE__ */ React.createElement("h2", { id: titleId }, t("\u5B9E\u65F6\u8BED\u97F3\u7EC3\u4E60")), /* @__PURE__ */ React.createElement("div", { className: "es-float-state" }, /* @__PURE__ */ React.createElement("span", { className: "es-float-state-dot" + (micOpen ? " es-float-mic-on" : paused ? " es-float-paused" : ""), "aria-hidden": "true" }), /* @__PURE__ */ React.createElement("span", { role: "status" }, status, live && ` \xB7 ${t(textOnly ? "\u65E0\u9EA6\u6A21\u5F0F" : micOpen ? "\u9EA6\u514B\u98CE\u5F00\u542F" : "\u9EA6\u514B\u98CE\u5DF2\u9759\u97F3")}`), (live || paused || finishing) && /* @__PURE__ */ React.createElement("span", { className: "es-float-time" }, formatTime(elapsed)))), /* @__PURE__ */ React.createElement(Button, { className: "es-float-icon es-float-return", icon: "back", title: t("\u56DE\u5230\u82F1\u8BED\u5DE5\u4F5C\u53F0"), "aria-label": t("\u56DE\u5230\u82F1\u8BED\u5DE5\u4F5C\u53F0"), onClick: onReturn }), !errorText && !onRetry && /* @__PURE__ */ React.createElement(Button, { className: "es-float-icon", icon: compact ? "maximize" : "minimize", title: t(compact ? "\u5C55\u5F00\u5B57\u5E55" : "\u6536\u8D77\u5B57\u5E55"), "aria-label": t(compact ? "\u5C55\u5F00\u5B57\u5E55" : "\u6536\u8D77\u5B57\u5E55"), "aria-expanded": !compact, "aria-controls": captionsId, onClick: () => {
      if (compact) follow.current = true;
      setMinimized(!compact);
    } }), phase === "idle" && errorText && !onRetry && /* @__PURE__ */ React.createElement(Button, { className: "es-float-icon", icon: "close", title: t("\u5173\u95ED"), "aria-label": t("\u5173\u95ED"), onClick: onDismiss })), errorText && /* @__PURE__ */ React.createElement("p", { className: "es-float-error", role: "alert" }, errorText), !errorText && notice && /* @__PURE__ */ React.createElement("p", { className: "es-float-speaking", role: "status" }, notice), /* @__PURE__ */ React.createElement("div", { id: captionsId, className: "es-float-captions", hidden: compact, ref: log, role: "region", "aria-label": t("\u5B9E\u65F6\u5B57\u5E55"), tabIndex: 0, onScroll: (e) => {
      const box = e.currentTarget;
      follow.current = box.scrollHeight - box.scrollTop - box.clientHeight < 36;
    } }, !visible.length ? /* @__PURE__ */ React.createElement("p", { className: "es-float-empty" }, t(live ? "\u6B63\u5728\u7B49\u5F85\u7B2C\u4E00\u53E5\u2026" : phase === "idle" ? "\u6CA1\u6709\u5B57\u5E55" : phaseLabels[phase] || "\u6CA1\u6709\u5B57\u5E55")) : visible.map((m, i) => {
      const self = m.role === "user";
      return /* @__PURE__ */ React.createElement("div", { className: "es-float-caption" + (self ? " es-float-caption-self" : ""), key: m.id ?? i }, /* @__PURE__ */ React.createElement("span", { className: "es-float-speaker" }, t(self ? "\u4F60" : "\u5BF9\u8BDD\u4F19\u4F34"), m.final === false && ` \xB7 ${t("\u8F6C\u5199\u4E2D")}`), /* @__PURE__ */ React.createElement("p", null, m.text));
    })), !compact && live && responding && /* @__PURE__ */ React.createElement("p", { className: "es-float-speaking" }, t("\u6B63\u5728\u63A5\u6536\u56DE\u590D")), /* @__PURE__ */ React.createElement("footer", { className: "es-float-actions", "aria-label": t("\u901A\u8BDD\u63A7\u5236") }, live && !textOnly && /* @__PURE__ */ React.createElement(Button, { icon: muted ? "mute" : "mic", "aria-pressed": muted, onClick: onMute }, t(muted ? "\u5F00\u542F\u9EA6\u514B\u98CE" : "\u9759\u97F3")), (live || paused) && /* @__PURE__ */ React.createElement(Button, { icon: paused ? "play" : "pause", onClick: paused ? onResume : onPause }, t(paused ? "\u7EE7\u7EED\u7EC3\u4E60" : "\u6682\u505C")), onRetry && /* @__PURE__ */ React.createElement(Button, { icon: "back", onClick: onRetry }, t("\u91CD\u8BD5\u4FDD\u5B58\u5B57\u5E55")), (live || paused || pending || finishing) && /* @__PURE__ */ React.createElement(Button, { className: "es-float-end", icon: "stop", onClick: onEnd, disabled: finishing }, t(finishing ? "\u6B63\u5728\u7ED3\u675F" : pending ? "\u53D6\u6D88\u8FDE\u63A5" : "\u7ED3\u675F\u5E76\u4FDD\u5B58"))));
  };
}

// src/phrase.js
var WORDS_PATTERN = /([A-Za-z]+(?:[’'-][A-Za-z]+)*)/g;
var WORD_PATTERN = /^[A-Za-z]+(?:[’'-][A-Za-z]+)*$/;
var JOIN_PATTERN = /^[ \t‐‑-]+$/;
var MAX_PHRASE_WORDS = 6;
var MAX_PHRASE_CHARS = 100;
var normWord = (s) => String(s || "").normalize("NFKC").replace(/[‘’]/g, "'").replace(/[‐‑]/g, "-").trim().toLowerCase();
function tokenizeSentence(text) {
  const parts = String(text || "").split(WORDS_PATTERN);
  const words = [];
  const partToWord = /* @__PURE__ */ new Map();
  for (let i = 0; i < parts.length; i++) {
    if (WORD_PATTERN.test(parts[i])) {
      partToWord.set(i, words.length);
      words.push({ index: words.length, partIndex: i, text: parts[i] });
    }
  }
  return { parts, words, partToWord };
}
function validRange(words, range) {
  return Boolean(
    range && Number.isInteger(range.start) && Number.isInteger(range.end) && range.start >= 0 && range.end >= range.start && range.end < words.length
  );
}
function phraseFromRange(text, range) {
  const { words } = tokenizeSentence(text);
  if (!validRange(words, range)) return "";
  const phrase = words.slice(range.start, range.end + 1).map((w) => w.text).join(" ");
  return phrase.length <= MAX_PHRASE_CHARS ? phrase : "";
}
function expansionOptions(text, range) {
  const empty = { canPrev: false, canNext: false, prevWord: "", nextWord: "", canReset: false };
  const { parts, words } = tokenizeSentence(text);
  if (!validRange(words, range)) return empty;
  const count = range.end - range.start + 1;
  let canPrev = false, prevWord = "";
  if (count < MAX_PHRASE_WORDS && range.start > 0) {
    const sep = parts[words[range.start - 1].partIndex + 1] || "";
    if (JOIN_PATTERN.test(sep)) {
      const candidate = words.slice(range.start - 1, range.end + 1).map((w) => w.text).join(" ");
      if (candidate.length <= MAX_PHRASE_CHARS) {
        canPrev = true;
        prevWord = words[range.start - 1].text;
      }
    }
  }
  let canNext = false, nextWord = "";
  if (count < MAX_PHRASE_WORDS && range.end + 1 < words.length) {
    const sep = parts[words[range.end].partIndex + 1] || "";
    if (JOIN_PATTERN.test(sep)) {
      const candidate = words.slice(range.start, range.end + 2).map((w) => w.text).join(" ");
      if (candidate.length <= MAX_PHRASE_CHARS) {
        canNext = true;
        nextWord = words[range.end + 1].text;
      }
    }
  }
  const canReset = Number.isInteger(range.originStart) && Number.isInteger(range.originEnd) && (range.start !== range.originStart || range.end !== range.originEnd);
  return { canPrev, canNext, prevWord, nextWord, canReset };
}
function expandRange(text, range, direction) {
  const opts = expansionOptions(text, range);
  let next;
  if (direction === "prev" && opts.canPrev) {
    next = { ...range, start: range.start - 1 };
  } else if (direction === "next" && opts.canNext) {
    next = { ...range, end: range.end + 1 };
  } else if (direction === "reset" && opts.canReset) {
    next = { ...range, start: range.originStart, end: range.originEnd };
  } else {
    return null;
  }
  const phrase = phraseFromRange(text, next);
  return phrase ? { range: next, phrase } : null;
}
function findRangeForPhrase(text, phrase) {
  const target = normWord(phrase).split(/\s+/).filter(Boolean);
  if (!target.length || target.length > MAX_PHRASE_WORDS) return null;
  const { words } = tokenizeSentence(text);
  if (target.length > words.length) return null;
  for (let i = 0; i <= words.length - target.length; i++) {
    let match = true;
    for (let j = 0; j < target.length; j++) {
      if (normWord(words[i + j].text) !== target[j]) {
        match = false;
        break;
      }
    }
    if (match) return { start: i, end: i + target.length - 1, originStart: i, originEnd: i + target.length - 1 };
  }
  return null;
}

// src/ui.jsx
var import_turn_timing = __toESM(require_turn_timing(), 1);
var import_voices_data = __toESM(require_voices_data(), 1);
var SAMPLE = "Let\u2019s figure out how to address the issue.";
var { TURN_SILENCE_MIN_MS, TURN_SILENCE_MAX_MS, TURN_SILENCE_STEP_MS, TURN_SILENCE_DEFAULT_MS } = import_turn_timing.default;
var { VOICE_LIST_URL, voicesFor, selectedVoice } = import_voices_data.default;
var DEFAULTS = { provider: "dashscope", hyVad: "server_duplex_vad", hySpeculation: false, hySearch: false, hasKey: false, model: "qwen3.5-omni-flash-realtime", region: "cn", voice: "Tina", workspace: "", webSearch: true, webSearchSupported: true, silenceDurationMs: TURN_SILENCE_DEFAULT_MS, explainProvider: "", explainModel: "", explainReasoningEffort: "" };
var explainModeFor = (s) => s?.explainProvider && s?.explainModel ? "manual" : "default";
var modelSupportsSearch = (model) => /^qwen(?:3\.5-omni-(?:flash|plus)|3\.8-omni-flash)-realtime(?:-[\d-]+)?$/i.test(model.trim());
var sourceHref = (value) => {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
};
var EMPTY = { profile: { level: "", goal: "", notes: "", share: false }, words: [], sessions: [] };
var clock = (n) => `${Math.floor(Math.max(0, n) / 60)}:${String(Math.floor(Math.max(0, n) % 60)).padStart(2, "0")}`;
var describe = (e) => String(e?.message || e || "").slice(0, 900);
var copy = {
  "\u6B63\u5728\u66F4\u65B0\u5B98\u65B9\u97F3\u8272\u2026": "Updating the official voice list\u2026",
  "\u5DF2\u540C\u6B65\u767E\u70BC\u5B98\u65B9\u97F3\u8272": "Official Model Studio voices synced",
  "\u6682\u672A\u66F4\u65B0\uFF0C\u663E\u793A\u6700\u8FD1\u83B7\u53D6\u7684\u5217\u8868": "Showing the last fetched list",
  "\u6682\u672A\u66F4\u65B0\uFF0C\u663E\u793A\u5185\u7F6E\u97F3\u8272": "Showing the built-in voice list",
  "\u8BE5\u6A21\u578B\u548C\u5730\u57DF\u7EC4\u5408\u6682\u65E0\u97F3\u8272\u76EE\u5F55\u3002": "No voice catalog for this model and region.",
  "\u8BF7\u5148\u9009\u62E9\u652F\u6301\u7684\u6A21\u578B\u548C\u5730\u57DF\u3002": "Choose a supported model and region first.",
  "{voice}\uFF08\u5F53\u524D\u8BBE\u7F6E\uFF0C\u672A\u5217\u5728\u76EE\u5F55\u4E2D\uFF09": "{voice} (saved, not listed)",
  "\u539F\u9009\u97F3\u8272\u4E0D\u5728\u6B64\u76EE\u5F55\uFF0C\u4FDD\u5B58\u65F6\u5C06\u4F7F\u7528 {voice}\uFF1B\u4E5F\u53EF\u53E6\u9009\u3002": "The previous voice is not listed here. Saving will use {voice}, or you can choose another.",
  "\u5B98\u65B9\u97F3\u8272\u5217\u8868": "Official voice list",
  "\u6536\u8D77\u5B57\u5E55": "Collapse captions",
  "\u5C55\u5F00\u5B57\u5E55": "Expand captions",
  "\u56DE\u5230\u82F1\u8BED\u5DE5\u4F5C\u53F0": "Back to English Studio",
  "\u9EA6\u514B\u98CE\u5F00\u542F": "Microphone on",
  "\u9EA6\u514B\u98CE\u5DF2\u9759\u97F3": "Microphone muted",
  "\u8C03\u6574\u60AC\u6D6E\u7A97\u5927\u5C0F": "Resize floating window",
  "\u62D6\u52A8\u8C03\u6574\u5927\u5C0F": "Drag to resize",
  "\u62D6\u52A8\u5DE6\u4E0A\u89D2\u6216\u6309\u65B9\u5411\u952E\u8C03\u6574\u5BBD\u9AD8\uFF0C\u6309\u56DE\u8F66\u6062\u590D\u9ED8\u8BA4\u5C3A\u5BF8\u3002": "Drag the upper-left corner or use the arrow keys to resize. Press Enter to reset.",
  "\u901A\u8BDD\u63A7\u5236": "Call controls",
  "\u8FD9\u6761\u56DE\u590D\u7684\u97F3\u9891\u8FC7\u957F\uFF0C\u8D85\u51FA\u7F13\u51B2\u7684\u90E8\u5206\u8BF7\u770B\u5B57\u5E55\u3002\u901A\u8BDD\u53EF\u7EE7\u7EED\u3002": "This reply exceeded the audio buffer. The rest is in the captions; the call can continue.",
  "\u6682\u65F6\u65E0\u6CD5\u64AD\u653E\u8FD9\u6761\u56DE\u590D\uFF0C\u8BF7\u770B\u5B57\u5E55\u3002\u901A\u8BDD\u53EF\u7EE7\u7EED\u3002": "This reply could not be played. Read the captions; the call can continue.",
  "\u6709\u4E00\u5C0F\u6BB5\u97F3\u9891\u672A\u80FD\u64AD\u653E\uFF0C\u8BF7\u770B\u5B57\u5E55\u3002\u901A\u8BDD\u53EF\u7EE7\u7EED\u3002": "An audio fragment could not be played. Read the captions; the call can continue.",
  "\u5207\u6362 DSH \u9875\u9762\u4E0D\u4F1A\u7ED3\u675F\u901A\u8BDD\uFF1B\u53EF\u5728\u60AC\u6D6E\u7A97\u9759\u97F3\u3001\u6682\u505C\u6216\u7ED3\u675F\u3002": "Switching DSH pages keeps the call active. Use the floating window to mute, pause, or end it.",
  "\u8FDE\u63A5\u5DF2\u4E2D\u65AD\uFF0C\u6700\u540E\u4E00\u6BB5\u5B57\u5E55\u53EF\u80FD\u672A\u4FDD\u5B58\u3002\u8BF7\u8FD4\u56DE\u5DE5\u4F5C\u53F0\u67E5\u770B\u7EC3\u4E60\u5386\u53F2\u3002": "Connection lost. The latest captions may not have been saved. Check practice history in English Studio.",
  "\u5317\u4EAC": "Beijing",
  "\u65B0\u52A0\u5761": "Singapore",
  "\u5F00\u59CB\u540E\uFF0C\u9EA6\u514B\u98CE\u97F3\u9891\u4F1A\u53D1\u9001\u81F3\u767E\u70BC\uFF08{region}\uFF09\u3002\u672C\u6B21\u9644\u5E26 {count} \u6761\u804A\u5929\u6458\u5F55\uFF0C\u4EC5\u4F7F\u7528\u4E00\u6B21\uFF1B\u5B57\u5E55\u4FDD\u5B58\u5728\u672C\u673A\u3002": "Starting sends microphone audio to Model Studio ({region}). This session includes {count} one-time chat excerpts. Captions are stored on the host.",
  "\u5DF2\u5F00\u542F\u5B66\u4E60\u8BB0\u5FC6\u5171\u4EAB\u3002": "Learning memory sharing enabled.",
  "\u5DF2\u5173\u95ED\u5B66\u4E60\u8BB0\u5FC6\u5171\u4EAB\u3002": "Learning memory sharing disabled.",
  "\u66F4\u6539\u7ACB\u5373\u4FDD\u5B58\uFF1B\u8FDB\u884C\u4E2D\u7684\u8BED\u97F3\u7EC3\u4E60\u4E0D\u53D8\uFF0C\u4E0B\u6B21\u7EC3\u4E60\u751F\u6548\u3002": "Changes are saved immediately. A call in progress is unchanged; the new setting applies to the next practice.",
  "\u53EF\u5728\u666E\u901A DSH \u804A\u5929\u4E2D\u95EE\uFF1A\u300C\u6839\u636E\u6211\u7684\u751F\u8BCD\u672C\uFF0C\u51FA\u4E09\u9053\u590D\u4E60\u9898\u3002\u300D": "Try asking DSH in an ordinary chat: \u201CGive me three review questions based on my saved words.\u201D",
  "\u91CD\u8BD5\u4FDD\u5B58\u5B57\u5E55": "Retry saving captions",
  "\u65AD\u53E5\u7B49\u5F85": "End-of-turn wait",
  "{seconds} \u79D2": "{seconds} seconds",
  "\u63A5\u8BDD\u66F4\u5FEB": "Faster reply",
  "\u591A\u7559\u4E00\u70B9\u505C\u987F": "More time to pause",
  "\u505C\u987F\u8FBE\u5230\u8FD9\u4E2A\u65F6\u957F\uFF0C\u6A21\u578B\u624D\u4F1A\u5224\u65AD\u4F60\u8BF4\u5B8C\u3002\u8C03\u957F\u53EF\u51CF\u5C11\u627E\u8BCD\u65F6\u88AB\u6253\u65AD\uFF1B\u4FDD\u5B58\u540E\u4ECE\u4E0B\u4E00\u6B21\u7EC3\u4E60\u751F\u6548\u3002": "How long the model waits during a pause before replying. Increase it for more time to find your words. Saved changes apply to the next practice.",
  "\u8054\u7F51\u641C\u7D22": "Web search",
  "\u6309\u9700\u67E5\u627E\u6700\u65B0\u4FE1\u606F\uFF1B\u666E\u901A\u53E3\u8BED\u7EC3\u4E60\u4E0D\u5FC5\u641C\u7D22\u3002\u5B9E\u9645\u8C03\u7528\u53EF\u80FD\u4EA7\u751F\u989D\u5916\u8D39\u7528\u3002\u4FDD\u5B58\u540E\uFF0C\u4E0B\u6B21\u7EC3\u4E60\u751F\u6548\u3002": "Search for up-to-date information when needed, not for routine practice. Searches may incur extra charges. Saved changes apply to the next practice.",
  "\u5F53\u524D\u6A21\u578B\u4E0D\u652F\u6301\u767E\u70BC\u8054\u7F51\u641C\u7D22\u3002": "The selected model does not support Model Studio web search.",
  "\u8054\u7F51\u641C\u7D22\u5DF2\u5F00\u542F \xB7 \u6309\u9700\u641C\u7D22": "Web search on \xB7 as needed",
  "\u5DF2\u641C\u7D22": "Searched the web",
  "\u641C\u7D22\u6765\u6E90": "Search sources",
  "\u82F1\u8BED\u5DE5\u4F5C\u53F0": "English Studio",
  "\u53E3\u8BED\u7EC3\u4E60": "Practice",
  "\u751F\u8BCD\u672C": "Wordbook",
  "\u7EC3\u4E60\u5386\u53F2": "History",
  "\u8BBE\u7F6E": "Settings",
  "\u51C6\u5907\u5C31\u7EEA": "Standby",
  "\u8FDE\u63A5\u4E2D": "Connecting",
  "\u5728\u672C\u673A\u51C6\u5907\u9EA6\u514B\u98CE": "Preparing your microphone",
  "\u6B63\u5728\u8FDE\u63A5\u5343\u95EE": "Connecting to Qwen",
  "\u6B63\u5728\u7ED3\u675F": "Finishing",
  "\u5B9E\u65F6\u5BF9\u8BDD\u4E2D": "Live conversation",
  "\u672C\u673A\u8FDE\u63A5\u4E2D\u65AD": "Local connection lost",
  "\u6B63\u5728\u8BFB\u53D6\u5DE5\u4F5C\u53F0": "Loading studio",
  "\u91CD\u8FDE": "Reconnect",
  "\u5B9E\u65F6\u8BED\u97F3\u7EC3\u4E60": "Live speaking practice",
  "\u7528\u82F1\u8BED\u804A\u4E00\u4F1A\u513F": "Start a conversation",
  "\u9009\u62E9\u8BDD\u9898\uFF0C\u4E0E\u5343\u95EE\u81EA\u7136\u4EA4\u8C08\u3002\u9047\u5230\u964C\u751F\u8868\u8FBE\uFF0C\u76F4\u63A5\u5728\u5B57\u5E55\u4E0A\u9009\u8BCD\u3002": "Choose a topic and speak naturally with Qwen. Select an unfamiliar expression in the captions to look it up.",
  "\u8BF7\u5141\u8BB8\u6D4F\u89C8\u5668\u4F7F\u7528\u9EA6\u514B\u98CE\u3002\u82E5\u6388\u6743\u6846\u672A\u51FA\u73B0\uFF0C\u8BF7\u68C0\u67E5\u6D4F\u89C8\u5668\u7684\u9EA6\u514B\u98CE\u6743\u9650\u3002": "Allow microphone access in your browser. If no prompt appears, check the site\u2019s microphone permission.",
  "\u6B63\u5728\u5EFA\u7ACB\u8BED\u97F3\u8FDE\u63A5\uFF0C\u51C6\u5907\u597D\u540E\u5C31\u53EF\u4EE5\u5F00\u53E3\u3002": "Opening the voice connection. Speak when it is ready.",
  "\u9EA6\u514B\u98CE\u5DF2\u9759\u97F3\uFF0C\u53EF\u7EE7\u7EED\u4F7F\u7528\u6587\u5B57\u3002": "Microphone muted. You can still type.",
  "\u76F4\u63A5\u5F00\u53E3\u5373\u53EF\uFF1B\u4F60\u8BF4\u8BDD\u65F6\u4F1A\u6253\u65AD\u5F53\u524D\u56DE\u590D\u3002": "Speak whenever you are ready. Speaking interrupts the current reply.",
  "\u6B63\u5728\u4FDD\u5B58\u672C\u6B21\u5B57\u5E55\u5E76\u91CA\u653E\u9EA6\u514B\u98CE\u3002": "Saving captions and releasing the microphone.",
  "\u5F00\u59CB\u8BED\u97F3\u7EC3\u4E60": "Start voice practice",
  "\u914D\u7F6E\u8BED\u97F3\u8FDE\u63A5": "Set up voice",
  "\u7ED3\u675F\u5E76\u4FDD\u5B58": "Finish & save",
  "\u53D6\u6D88\u8FDE\u63A5": "Cancel",
  "\u5F00\u542F\u9EA6\u514B\u98CE": "Unmute",
  "\u9759\u97F3": "Mute",
  "\u6253\u65AD\u56DE\u590D": "Interrupt",
  "\u9700\u8981\u767E\u70BC API Key\uFF1B\u4E0B\u65B9\u5212\u8BCD\u793A\u4F8B\u4E0D\u9700\u8981\u5BC6\u94A5\u3002": "Voice needs a DashScope API key. Try the sample below without one.",
  "\u9EA6\u514B\u98CE\u53EA\u5728\u5F00\u59CB\u7EC3\u4E60\u540E\u542F\u7528\u3002": "The microphone is only enabled when you start.",
  "\u8FD4\u56DE\u901A\u8BDD": "Return to call",
  "\u4E92\u52A8\u793A\u4F8B": "Interactive sample",
  "\u70B9\u51FB\u5355\u8BCD\uFF0C\u62D6\u9009\u77ED\u8BED": "Click a word or select a phrase",
  "\u8BD5\u8BD5\u8FD9\u4E09\u4E2A\u8868\u8FBE": "Try these expressions",
  "\u5C55\u5F00\u53C2\u8003\u8BD1\u6587": "Show Chinese translation",
  "\u6536\u8D77\u53C2\u8003\u8BD1\u6587": "Hide translation",
  "\u5B9E\u65F6\u5B57\u5E55": "Live captions",
  "\u672C\u6B21\u5B57\u5E55": "Session captions",
  "\u6B63\u5728\u7B49\u5F85\u7B2C\u4E00\u53E5\u2026": "Waiting for the first sentence\u2026",
  "\u4F60": "You",
  "\u5BF9\u8BDD\u4F19\u4F34": "Partner",
  "\u8F6C\u5199\u4E2D": "Transcribing",
  "\u4E5F\u53EF\u4EE5\u8F93\u5165\u82F1\u6587\u2026": "Or type in English\u2026",
  "\u53D1\u9001": "Send",
  "\u672C\u6B21\u8BDD\u9898": "Practice topic",
  "\u81EA\u7531\u5BF9\u8BDD": "Free conversation",
  "\u5496\u5561\u5E97\u70B9\u5355": "Ordering coffee",
  "\u5DE5\u4F5C\u6C9F\u901A": "At work",
  "\u65C5\u884C\u95EE\u8DEF": "Asking directions",
  "\u5199\u4E0B\u60F3\u7EC3\u4E60\u7684\u8BDD\u9898": "What would you like to practise?",
  "\u6DFB\u52A0\u804A\u5929\u6458\u5F55": "Add a chat excerpt",
  "\u4ECE DSH \u804A\u5929\u4E2D\u641C\u7D22\uFF0C\u53EA\u6709\u4F60\u9009\u4E2D\u7684\u6458\u5F55\u4F1A\u4F5C\u4E3A\u672C\u6B21\u8BDD\u9898\u7D20\u6750\u3002": "Search your DSH chats. Only excerpts you select here are attached to this topic.",
  "\u641C\u7D22\u804A\u5929\u5173\u952E\u8BCD": "Search chat keywords",
  "\u641C\u7D22": "Search",
  "\u6CA1\u6709\u627E\u5230\u5339\u914D\u7684\u6458\u5F55\u3002": "No matching excerpts.",
  "\u5DF2\u9009\u62E9\u6458\u5F55": "Selected excerpts",
  "\u79FB\u9664": "Remove",
  "\u672C\u673A\u6863\u6848": "Local notebook",
  "\u6700\u8FD1\u751F\u8BCD": "Recent words",
  "\u5C1A\u65E0\u751F\u8BCD\u3002\u70B9\u51FB\u793A\u4F8B\u4E2D\u7684\u5355\u8BCD\uFF0C\u5373\u53EF\u67E5\u770B\u91CA\u4E49\u5E76\u6536\u85CF\u3002": "No saved words yet. Click a word in the sample to look it up and save it.",
  "\u5168\u90E8\u751F\u8BCD": "All words",
  "\u67E5\u8BCD": "Word lookup",
  "\u672C\u5730\u91CA\u4E49": "Offline",
  "\u5728\u7EBF\u8BCD\u5178": "Online dictionary",
  "AI \u8BED\u5883\u91CA\u4E49": "AI in context",
  "\u67E5\u8BE2\u4E2D\u2026": "Looking up\u2026",
  "\u672C\u5730\u6682\u672A\u6536\u5F55\u3002\u53EF\u4EE5\u67E5\u8BE2\u5728\u7EBF\u8BCD\u5178\uFF0C\u6216\u4F7F\u7528 AI \u8BED\u5883\u91CA\u4E49\u7ED3\u5408\u539F\u53E5\u89E3\u91CA\u3002": "Not in the local dictionary. Try the online dictionary or use AI in context for an explanation.",
  "\u8BCD\u5143": "Lemma",
  "\u4F8B\u53E5": "Example",
  "\u539F\u53E5": "Original sentence",
  "\u6536\u85CF": "Save word",
  "\u5DF2\u6536\u85CF": "Saved",
  "\u6717\u8BFB": "Read aloud",
  "\u7CFB\u7EDF\u6717\u8BFB\u4E0D\u53EF\u7528\u3002": "System speech is unavailable.",
  "\u7CFB\u7EDF\u65E0\u6CD5\u6717\u8BFB\u6B64\u6761\u76EE\uFF0C\u8BF7\u68C0\u67E5\u8BBE\u5907\u8BED\u97F3\u8BBE\u7F6E\u3002": "Speech failed. Check the device\u2019s voice settings.",
  "\u5173\u95ED": "Close",
  "\u91CD\u8BD5": "Retry",
  "\u5728\u7EBF\u67E5\u8BE2\u53EA\u53D1\u9001\u6240\u9009\u8BCD\u8BED\uFF1BAI \u91CA\u4E49\u4F1A\u5C06\u8BCD\u8BED\u548C\u539F\u53E5\u53D1\u9001\u7ED9\u8BBE\u7F6E\u4E2D\u9009\u5B9A\u7684\u6587\u672C\u6A21\u578B\uFF08\u9ED8\u8BA4\u8DDF\u968F DSH\uFF09\u3002": "Online lookup sends only the selected term. AI lookup sends the term and sentence to the text model chosen in Settings (DSH default unless overridden).",
  "\u6536\u85CF\u7684\u5355\u8BCD\u548C\u77ED\u8BED": "Saved words and phrases",
  "\u7B5B\u9009\u751F\u8BCD": "Filter words",
  "\u672A\u627E\u5230\u5339\u914D\u7684\u751F\u8BCD\u3002": "No matching words.",
  "\u8FD8\u6CA1\u6709\u6536\u85CF\u7684\u8868\u8FBE": "No saved expressions yet",
  "\u524D\u5F80\u7EC3\u4E60\uFF0C\u70B9\u9009\u4E00\u4E2A\u82F1\u6587\u5355\u8BCD\u6216\u5212\u9009\u77ED\u8BED\uFF0C\u518D\u70B9\u51FB\u300C\u6536\u85CF\u300D\u3002": "Go to Practice, click a word or select a phrase, and choose Save word.",
  "\u53BB\u8BD5\u8BD5\u5212\u8BCD": "Explore the sample",
  "\u5220\u9664": "Delete",
  "\u786E\u8BA4\u5220\u9664": "Confirm delete",
  "\u53D6\u6D88": "Cancel",
  "\u56DE\u987E\u672C\u673A\u4FDD\u5B58\u7684\u5BF9\u8BDD": "Review locally saved conversations",
  "\u8FD8\u6CA1\u6709\u7EC3\u4E60\u8BB0\u5F55": "No practice sessions yet",
  "\u5B8C\u6210\u4E00\u6B21\u6709\u5B57\u5E55\u7684\u8BED\u97F3\u7EC3\u4E60\u540E\uFF0C\u53EF\u4EE5\u5728\u8FD9\u91CC\u9010\u53E5\u56DE\u770B\u548C\u67E5\u8BCD\u3002": "Sessions with captions appear here. Review the conversation and look up words at your own pace.",
  "\u53BB\u7EC3\u4E60": "Go to practice",
  "\u6CA1\u6709\u5B57\u5E55": "No captions",
  "\u6761\u5B57\u5E55": "captions",
  "\u8FD4\u56DE\u5386\u53F2": "Back to history",
  "\u8BED\u97F3\u8FDE\u63A5": "Voice connection",
  "\u5728\u672C\u673A\u4FDD\u5B58\u5BC6\u94A5\uFF0C\u5BC6\u94A5\u4E0D\u4F1A\u56DE\u663E\u3002": "Keys are saved on the host and never displayed here.",
  "\u5DF2\u914D\u7F6E\u5BC6\u94A5": "Key configured",
  "\u672A\u914D\u7F6E\u5BC6\u94A5": "Key not configured",
  "\u5728\u963F\u91CC\u4E91\u767E\u70BC\u63A7\u5236\u53F0\uFF0C\u4E3A\u6240\u9009\u5730\u57DF\u521B\u5EFA API Key\uFF0C\u518D\u586B\u5165\u4E0B\u65B9\u3002": "Create an API key for your selected region in Alibaba Cloud Model Studio and enter it below.",
  "\u767E\u70BC API Key": "DashScope API key",
  "\u7559\u7A7A\u4FDD\u7559\u73B0\u6709\u5BC6\u94A5": "Leave blank to keep your key",
  "\u8F93\u5165 API Key": "Enter API key",
  "\u5730\u57DF": "Region",
  "\u4E2D\u56FD\u5185\u5730\uFF08\u5317\u4EAC\uFF09": "China (Beijing)",
  "\u56FD\u9645\uFF08\u65B0\u52A0\u5761\uFF09": "International (Singapore)",
  "\u6A21\u578B": "Model",
  "\u97F3\u8272": "Voice",
  "\u4E1A\u52A1\u7A7A\u95F4 ID\uFF08\u53EF\u9009\uFF09": "Workspace ID (optional)",
  "\u4F7F\u7528\u9ED8\u8BA4\u4E1A\u52A1\u7A7A\u95F4": "Use the default workspace",
  "\u4FDD\u5B58\u8FDE\u63A5\u8BBE\u7F6E": "Save connection",
  "\u6E05\u9664\u4FDD\u5B58\u7684\u5BC6\u94A5": "Clear saved key",
  "\u7ED3\u675F\u5F53\u524D\u7EC3\u4E60\u540E\u53EF\u4FEE\u6539\u8FDE\u63A5\u3002": "End the current practice before editing the connection.",
  "\u8FDE\u63A5\u8BBE\u7F6E\u5DF2\u4FDD\u5B58\u3002": "Connection settings saved.",
  "\u5DF2\u6E05\u9664\u63D2\u4EF6\u4FDD\u5B58\u7684\u5BC6\u94A5\uFF1B\u73AF\u5883\u5BC6\u94A5\u4ECD\u53EF\u751F\u6548\u3002": "Saved key cleared. An environment key may still apply.",
  "AI \u91CA\u4E49\u6A21\u578B": "AI lookup model",
  "\u53EA\u5F71\u54CD\u5212\u8BCD AI \u91CA\u4E49\uFF0C\u4E0D\u4F1A\u66F4\u6539\u8BED\u97F3\u8FDE\u63A5\u6216 DSH \u9ED8\u8BA4\u6A21\u578B\u3002\u7EC3\u4E60\u4E2D\u4E5F\u53EF\u4FDD\u5B58\u3002": "Affects only AI word lookups. It does not change the voice connection or your DSH default model. You can save it during practice.",
  "\u6A21\u578B\u6765\u6E90": "Model source",
  "\u8DDF\u968F DSH \u9ED8\u8BA4\u6A21\u578B": "Follow DSH default model",
  "\u624B\u52A8\u6307\u5B9A": "Choose manually",
  "\u5F53\u524D DSH \u9ED8\u8BA4\u6A21\u578B\uFF1A{model}": "Current DSH default: {model}",
  "DSH \u5F53\u524D\u672A\u914D\u7F6E\u9ED8\u8BA4\u6A21\u578B\uFF1B\u8BF7\u9009\u62E9\u624B\u52A8\u6307\u5B9A\u3002": "DSH has no default model configured. Choose a model manually.",
  "\u6B63\u5728\u8BFB\u53D6 DSH \u9ED8\u8BA4\u6A21\u578B\u2026": "Reading the DSH default model\u2026",
  "\u65E0\u6CD5\u8BFB\u53D6 DSH \u6A21\u578B\u76EE\u5F55\uFF1A{error}": "Could not read the DSH model catalog: {error}",
  "Provider": "Provider",
  "\u8BF7\u9009\u62E9 Provider": "Choose a provider",
  "\u8BF7\u9009\u62E9\u6A21\u578B": "Choose a model",
  "\u8BF7\u9009\u62E9 AI \u91CA\u4E49\u7684 Provider \u548C\u6A21\u578B\u3002": "Choose a provider and model for AI lookup.",
  "\u6682\u65E0\u53EF\u9009 Provider": "No providers available",
  "\u6682\u65E0\u53EF\u9009\u6A21\u578B": "No models available",
  "\u8BF7\u5148\u9009\u62E9 Provider": "Choose a provider first",
  "\u6B63\u5728\u8BFB\u53D6\u6A21\u578B\u76EE\u5F55\u2026": "Reading the model catalog\u2026",
  "{value}\uFF08\u5F53\u524D\u8BBE\u7F6E\uFF0C\u672A\u5217\u5728\u76EE\u5F55\u4E2D\uFF09": "{value} (saved, not listed)",
  "\u63A8\u7406\u5F3A\u5EA6": "Reasoning effort",
  "\u4F7F\u7528\u6A21\u578B\u9ED8\u8BA4\u503C": "Use the model default",
  "\u4F7F\u7528\u6A21\u578B\u9ED8\u8BA4\u503C\uFF08{effort}\uFF09": "Use the model default ({effort})",
  "\u6B63\u5728\u8BFB\u53D6\u63A8\u7406\u5F3A\u5EA6\u2026": "Reading reasoning efforts\u2026",
  "\u6B64\u6A21\u578B\u672A\u63D0\u4F9B\u53EF\u9009\u7684\u63A8\u7406\u5F3A\u5EA6\uFF0C\u5C06\u4F7F\u7528\u6A21\u578B\u9ED8\u8BA4\u503C\u3002": "This model exposes no selectable reasoning efforts; the model default will be used.",
  "\u65E0\u6CD5\u8BFB\u53D6\u6B64\u6A21\u578B\u7684\u63A8\u7406\u5F3A\u5EA6\u9009\u9879\uFF0C\u5C06\u4F7F\u7528\u6A21\u578B\u9ED8\u8BA4\u503C\u3002": "Could not read this model\u2019s reasoning efforts; the model default will be used.",
  "\u4FDD\u5B58 AI \u91CA\u4E49\u8BBE\u7F6E": "Save AI lookup settings",
  "AI \u91CA\u4E49\u8BBE\u7F6E\u5DF2\u4FDD\u5B58\u3002": "AI lookup settings saved.",
  "\u5B66\u4E60\u6863\u6848": "Learning profile",
  "\u6C34\u5E73": "Level",
  "\u4F8B\u5982\uFF1AB1 / \u4E2D\u7EA7": "e.g. B1 / intermediate",
  "\u5B66\u4E60\u76EE\u6807": "Learning goal",
  "\u4F8B\u5982\uFF1A\u7528\u82F1\u8BED\u4E3B\u6301\u6BCF\u5468\u4F8B\u4F1A": "e.g. Lead a weekly meeting in English",
  "\u7EC3\u4E60\u504F\u597D": "Preferences",
  "\u4F8B\u5982\uFF1A\u8BF7\u5728\u6211\u8BF4\u5B8C\u540E\u7EA0\u6B63\u65F6\u6001": "e.g. Correct my tenses after I finish speaking",
  "\u5171\u4EAB\u5B66\u4E60\u8BB0\u5FC6": "Share learning memory",
  "\u5F00\u542F\u540E\uFF0C\u666E\u901A DSH \u804A\u5929\u4E0E\u53E3\u8BED\u6559\u7EC3\u53EF\u4F7F\u7528\u5B66\u4E60\u6863\u6848\u3001\u8FD1\u671F\u7EC3\u4E60\u548C\u751F\u8BCD\u6765\u8854\u63A5\u5B66\u4E60\u3002": "When enabled, DSH chats and the speaking coach can use your profile, recent practice and saved words for continuity.",
  "\u4FDD\u5B58\u5B66\u4E60\u6863\u6848": "Save profile",
  "\u5B66\u4E60\u6863\u6848\u5DF2\u4FDD\u5B58\u3002": "Profile saved.",
  "\u6B63\u5728\u4FDD\u5B58\u2026": "Saving\u2026",
  "\u5DF2\u4FDD\u5B58\u5230\u751F\u8BCD\u672C\u3002": "Saved to Wordbook.",
  "\u5DF2\u5220\u9664\u3002": "Deleted.",
  "\u7EC3\u4E60\u5DF2\u7ED3\u675F\u3002": "Practice ended.",
  "\u8BED\u97F3\u8FDE\u63A5\u5DF2\u5173\u95ED\u3002": "Voice connection closed.",
  "\u672C\u673A\u670D\u52A1\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u8FDE\u3002": "Local service unavailable. Please reconnect.",
  "\u672A\u80FD\u542F\u52A8\u9EA6\u514B\u98CE\u3002\u8BF7\u68C0\u67E5\u6D4F\u89C8\u5668\u6743\u9650\u548C\u8F93\u5165\u8BBE\u5907\u3002": "Could not start the microphone. Check site permissions and your input device.",
  "\u8BDD\u9898\u7D20\u6750\u5DF2\u8FBE\u4E0A\u9650\uFF0C\u8BF7\u5148\u79FB\u9664\u4E00\u6761\u3002": "Excerpt limit reached. Remove one before adding another.",
  "\u8BED\u97F3\u8FDE\u63A5\u8D85\u65F6\uFF0C\u8BF7\u68C0\u67E5\u5730\u57DF\u3001\u6A21\u578B\u548C\u7F51\u7EDC\u540E\u91CD\u8BD5\u3002": "Voice connection timed out. Check the region, model and network.",
  "\u641C\u7D22\u4E2D\u2026": "Searching\u2026",
  "\u72B6\u6001": "Status",
  "\u641C\u7D22\u7ED3\u679C": "Search results",
  "\u7B49\u5F85\u8F93\u5165": "Ready for input",
  "\u6253\u5F00\u7EC3\u4E60": "Open practice",
  "\u7CFB\u7EDF\u6717\u8BFB": "System speech",
  "\u51C6\u5907\u8FDE\u63A5": "Getting ready",
  "\u67E5\u770B\u91CA\u4E49": "Look up",
  "\u5DE5\u4F5C\u53F0\u5BFC\u822A": "Studio navigation",
  "\u786E\u8BA4\u6E05\u9664\u5BC6\u94A5": "Confirm clear",
  "\u9EA6\u514B\u98CE\u8F93\u5165\u97F3\u91CF": "Microphone input level",
  "\u6B63\u5728\u63A5\u6536\u56DE\u590D": "Receiving a reply",
  "\u8BED\u97F3\u9700\u8981\u9EA6\u514B\u98CE\u6743\u9650\u3002": "Voice practice needs microphone permission.",
  "\u5F00\u59CB\u524D\u53EF\u66F4\u6539": "Editable before practice",
  "\u6587\u5B57\u5DF2\u53D1\u9001\u3002": "Message sent.",
  "\u5DF2\u6682\u505C": "Paused",
  "\u6682\u505C": "Pause",
  "\u7EE7\u7EED\u7EC3\u4E60": "Resume practice",
  "\u5DF2\u6682\u505C\uFF1A\u9EA6\u514B\u98CE\u3001\u64AD\u653E\u4E0E\u8BA1\u65F6\u5DF2\u505C\u6B62\uFF0C\u8BDD\u9898\u4E0A\u4E0B\u6587\u4FDD\u7559\u4E2D\u3002\u70B9\u300C\u7EE7\u7EED\u7EC3\u4E60\u300D\u63A5\u7740\u521A\u624D\u7684\u8BDD\u9898\u804A\u3002": "Paused: microphone, playback and timer are stopped while conversation context is kept. Choose Resume to continue where you left off.",
  "\u5DF2\u6682\u505C\uFF0C\u70B9\u51FB\u300C\u7EE7\u7EED\u300D\u6062\u590D\u5BF9\u8BDD\u2026": "Paused. Choose Resume to continue\u2026",
  "\u65E0\u9EA6\u6587\u5B57\u7EC3\u4E60": "Listen & type",
  "\u65E0\u9EA6\u6A21\u5F0F": "Listen & type",
  "\u6539\u7528\u65E0\u9EA6\u6587\u5B57\u7EC3\u4E60": "Try Listen & type",
  "\u65E0\u9EA6\u6A21\u5F0F\uFF1A\u5916\u6559\u7167\u5E38\u8BED\u97F3\u56DE\u590D\uFF0C\u8BF7\u5728\u4E0B\u65B9\u6253\u5B57\u6216\u7528\u624B\u673A\u952E\u76D8\u8BED\u97F3\u8F93\u5165\u3002": "Listen & type: your partner speaks aloud; reply below by typing or using keyboard dictation.",
  "\u8F93\u5165\u6587\u5B57": "Type",
  "\u6536\u8D77\u952E\u76D8": "Hide input",
  "\u91CD\u7F6E\u9009\u8BCD": "Reset",
  "\u52A0\u524D\u8BCD": "Add previous word",
  "\u52A0\u540E\u8BCD": "Add next word",
  "\u70B9\u8BCD\u67E5\u91CA\u4E49\uFF0C\u5E95\u90E8\u53EF\u4E00\u952E\u6269\u6210\u77ED\u8BED": "Tap a word to look up, then expand into a phrase",
  "\u5EFA\u8BAE\u4F69\u6234\u8033\u673A\uFF0C\u53EF\u51CF\u5C11\u5916\u653E\u56DE\u58F0\u3002": "Headphones recommended to reduce speaker echo."
};
Object.assign(copy, {
  "\u8BED\u97F3\u670D\u52A1\u5546": "Provider",
  "\u767E\u70BC \xB7 \u901A\u4E49\u5343\u95EE": "Alibaba Cloud \xB7 Qwen",
  "\u817E\u8BAF\u4E91 \xB7 \u6DF7\u5143": "Tencent Cloud \xB7 Hunyuan",
  "\u817E\u8BAF\u4E91 TokenHub API Key": "Tencent Cloud TokenHub API Key",
  "\u5728\u817E\u8BAF\u4E91 TokenHub \u63A7\u5236\u53F0\u83B7\u53D6 API Key \u540E\u586B\u5165\u4E0B\u65B9\uFF08\u4E0E\u767E\u70BC\u5BC6\u94A5\u5206\u5F00\u4FDD\u5B58\uFF09\u3002": "Enter an API key from the Tencent Cloud TokenHub console below (stored separately from the DashScope key).",
  "\u8BED\u4E49\u53CC\u5DE5\u65AD\u53E5\uFF08\u63A8\u8350\uFF0C\u51CF\u5C11\u62A2\u8BDD\uFF09": "Duplex semantic VAD (recommended, fewer interruptions)",
  "\u666E\u901A\u670D\u52A1\u7AEF\u65AD\u53E5": "Standard server VAD",
  "\u65AD\u53E5\u65B9\u5F0F\uFF08\u6DF7\u5143\uFF09": "Turn detection (Hunyuan)",
  "\u5F53\u524D\u5F00\u653E\u97F3\u8272\uFF1Af1\uFF08\u901A\u7528\u5973\u58F0\uFF09": "Available voice: f1 (current female voice)",
  "\u6DF7\u5143 B \u7AEF\u5F53\u524D\u4EC5\u5F00\u653E f1 \u97F3\u8272\u3002": "Only the f1 voice is currently open to Hunyuan B-side users.",
  "\u505C\u987F\u9884\u63A8\u7406\uFF08\u9ED8\u8BA4\u5173\u95ED\uFF0C\u7701\u94B1\uFF09": "Speculative pre-inference (off by default to save cost)",
  "\u5173\u95ED\u540E\u53EA\u5728\u4F60\u5B8C\u6574\u8BF4\u5B8C\u624D\u63A8\u7406\u3002\u5F00\u542F\u540E\u9996\u5305\u66F4\u5FEB\uFF0C\u4F46\u4F60\u505C\u987F\u65F6\u63D0\u524D\u89E6\u53D1\u53C8\u88AB\u64A4\u9500\u7684\u63A8\u7406\u540C\u6837\u6263\u8D39\u3002": "When off, inference runs only after you finish speaking. Enabling lowers first-byte latency, but cancelled pre-reasoning runs on pauses are also billed.",
  "\u6DF7\u5143\u6258\u7BA1\u8054\u7F51\u641C\u7D22\uFF08\u9ED8\u8BA4\u5173\u95ED\uFF09": "Managed web search (off by default)",
  "\u5F00\u542F\u540E\u6309 \xA50.026/\u6B21\u989D\u5916\u8BA1\u8D39\uFF1B\u666E\u901A\u53E3\u8BED\u7EC3\u4E60\u5EFA\u8BAE\u4FDD\u6301\u5173\u95ED\u3002": "Billed \xA50.026 per search call when enabled. Keep off for normal speaking practice.",
  "\u672C\u6B21\u4F30\u7B97\uFF1A\xA5": "Est. cost: \xA5",
  "\u6DF7\u5143\u6682\u4EC5\u652F\u6301\u8BED\u97F3\u5BF9\u8BDD\uFF0C\u8BF7\u76F4\u63A5\u5F00\u53E3\u4EA4\u6D41": "Hunyuan mode supports live voice turns; please speak",
  "\u5F00\u59CB\u540E\uFF0C\u9EA6\u514B\u98CE\u97F3\u9891\u4F1A\u53D1\u9001\u81F3\u817E\u8BAF\u4E91 TokenHub\uFF08\u6DF7\u5143 Hy Realtime\uFF0C\u97F3\u8272 f1\uFF09\u3002\u672C\u6B21\u9644\u5E26 {count} \u6761\u804A\u5929\u6458\u5F55\uFF0C\u4EC5\u4F7F\u7528\u4E00\u6B21\uFF1B\u5B57\u5E55\u4FDD\u5B58\u5728\u672C\u673A\u3002": "Microphone audio goes to Tencent Cloud TokenHub (Hy Realtime, voice f1). {count} selected excerpt(s) used once; captions stay local.",
  "\u9700\u8981\u817E\u8BAF\u4E91 TokenHub API Key\uFF1B\u53EF\u5728\u8BBE\u7F6E\u4E2D\u5207\u56DE\u767E\u70BC\u5343\u95EE": "A Tencent Cloud TokenHub API key is required; you can switch back to Qwen in Settings",
  "\u9009\u62E9\u8BDD\u9898\uFF0C\u4E0E\u6DF7\u5143\u81EA\u7136\u4EA4\u8C08\u3002": "Choose a topic and speak naturally with Hunyuan.",
  "\u6DF7\u5143\u53C2\u6570\u5DF2\u4FDD\u5B58\u3002": "Hunyuan settings saved.",
  "\u5DF2\u5207\u6362\u8BED\u97F3\u670D\u52A1\u5546\u3002": "Voice provider switched.",
  "\u5728\u8BBE\u7F6E\u4E2D\u4FDD\u5B58\u540E\uFF0C\u6DF7\u5143\u4E0B\u6B21\u7EC3\u4E60\u751F\u6548\u3002": "Saved changes apply to the next Hunyuan session.",
  "\u6DF7\u5143\u6309 Token \u8BA1\u8D39\uFF0C\u8BED\u97F3\u4E0E\u5B57\u5E55\u5747\u8BA1\u5165\u7528\u91CF\u3002": "Hunyuan is billed per token, including audio and transcripts."
});
var ids = Object.fromEntries(Object.keys(copy).map((s, i) => [s, `page_${i}`]));
var D = {
  mark: "M3 12h3l2-6 3 13 3-15 3 12 2-5h2",
  mic: "M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3m-3 0h6",
  mute: "M3 3l18 18 M9 5a3 3 0 0 1 6 0v6 M9 9v3a3 3 0 0 0 5 2 M5 11v1a7 7 0 0 0 12 5 M19 11v1 M12 19v3m-3 0h6",
  book: "M3 5.5c3-1.5 6-1.5 9 .5 3-2 6-2 9-.5v14c-3-1.5-6-1.5-9 .5-3-2-6-2-9-.5z M12 6v14",
  history: "M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l3 2",
  tune: "M3 6h7m5 0h6 M3 12h2m5 0h11 M3 18h10m5 0h3 M10 4v4m-5 2v4m8 2v4",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  back: "M20 12H5m6 6-6-6 6-6",
  chevron: "m6 9 6 6 6-6",
  close: "m6 6 12 12M18 6 6 18",
  audio: "m3 9 4 0 5-4v14l-5-4H3z M15 9a4 4 0 0 1 0 6 M18 6a8 8 0 0 1 0 12",
  bookmark: "M6 3h12v18l-6-4-6 4z",
  check: "m4 12 5 5L20 6",
  quote: "M4 7h6v7l-4 4m8-11h6v7l-4 4",
  topic: "M3 4h18v13H9l-5 4v-4H3z M7 8h10m-10 4h7",
  search: "M16 10A6 6 0 1 1 4 10a6 6 0 0 1 12 0z M15 15l6 6",
  stop: "M6 6h12v12H6z",
  send: "M3 3l18 9-18 9 3-9z M6 12h15",
  link: "m9 15 6-6 M6 10l-1 1a4 4 0 0 0 6 6l2-2 M11 9l2-2a4 4 0 0 1 6 6l-1 1",
  trash: "M3 6h18m-16 0 1 15h12l1-15M9 6V3h6v3m-5 4v7m4-7v7",
  key: "M13 10a5 5 0 1 0-4 4l3 3h3v3h5v-4z M6.5 7.5h.2",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3",
  library: "M4 4h4v16H4z M11 4v16 M15 5l3-1 4 15-3 1z",
  headphones: "M3 14v-3a9 9 0 0 1 18 0v3 M3 12h4v8H4a1 1 0 0 1-1-1z M21 12h-4v8h3a1 1 0 0 0 1-1z",
  plus: "M12 5v14M5 12h14",
  pause: "M8.5 5.5v13m7-13v13",
  play: "M8 5.5 19 12 8 18.5z",
  keyboard: "M3 6h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"
};
function makeStudio(React, ctx, panelId) {
  const { useState, useRef, useEffect, useLayoutEffect, useSyncExternalStore } = React;
  const loc = ctx.get?.("locale") || ctx.locale;
  if (loc) ctx.effect(() => loc.register("english-studio-page", Object.fromEntries(["en", "zh"].map((lang) => [lang, Object.fromEntries(Object.entries(copy).map(([s, e]) => [ids[s], lang === "en" ? e : s]))]))));
  const bind = loc?.bind("english-studio-page");
  const t = (s, params) => String(bind && ids[s] ? bind(ids[s], params) : s).replace(/\{(\w+)\}/g, (token, k) => params?.[k] ?? token);
  const subscribeLocale = (fn) => loc.subscribe(fn), localeSnapshot = () => loc.getLocale();
  const call = createCall(ctx, { t, defaults: DEFAULTS, empty: EMPTY });
  ctx.effect(() => call.dispose);
  const Floating = makeFloating(React, t);
  const isStudio = (info) => info.activePanelId === panelId;
  function Overlay({ usePanelInfo }) {
    const visible = usePanelInfo(isStudio);
    const state = useSyncExternalStore(call.subscribe, call.getSnapshot);
    useSyncExternalStore(subscribeLocale, localeSnapshot);
    if (!showFloatingCall(visible, state)) return null;
    return /* @__PURE__ */ React.createElement(Floating, { key: state.callVersion, phase: state.phase, inputMode: state.inputMode, muted: state.muted, messages: state.messages, elapsed: state.elapsed, responding: state.responding, onMute: call.mute, onPause: call.pause, onResume: call.resume, onEnd: call.end, error: state.callError, notice: !state.notice?.err ? state.notice?.text : void 0, onRetry: state.saveFailed && state.phase === "idle" ? call.retrySave : void 0, onDismiss: call.dismissNotice, onReturn: () => ctx.layout.selectPanel(panelId) });
  }
  const date = (at) => {
    const d = new Date(at);
    return Number.isFinite(+d) ? d.toLocaleString(loc?.getLocale()?.active || "zh", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
  };
  function Icon({ name, size = 17 }) {
    return /* @__PURE__ */ React.createElement("svg", { className: "es-icon", viewBox: "0 0 24 24", width: size, height: size, fill: "none", stroke: "currentColor", strokeWidth: "1.65", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: D[name] }));
  }
  function Btn({ children, icon, variant = "", className = "", ...props }) {
    return /* @__PURE__ */ React.createElement("button", { type: "button", className: `es-btn ${variant ? "es-" + variant : ""} ${className}`, ...props }, icon && /* @__PURE__ */ React.createElement(Icon, { name: icon }), " ", children);
  }
  function Head({ over, title, aside }) {
    return /* @__PURE__ */ React.createElement("div", { className: "es-sectionhead" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "es-kicker" }, over), /* @__PURE__ */ React.createElement("h2", null, t(title))), aside);
  }
  function Blank({ icon, title, body, action }) {
    return /* @__PURE__ */ React.createElement("div", { className: "es-blank" }, /* @__PURE__ */ React.createElement("span", { className: "es-empty-icon" }, /* @__PURE__ */ React.createElement(Icon, { name: icon, size: 25 })), /* @__PURE__ */ React.createElement("h3", null, t(title)), /* @__PURE__ */ React.createElement("p", null, t(body)), action);
  }
  const selectionHandlers = /* @__PURE__ */ new WeakMap();
  const Sentence = React.memo(function Sentence2({ text, onPick, example = false }) {
    const ref = useRef(null), last = useRef(null);
    const { parts, partToWord } = tokenizeSentence(text), first = parts.findIndex((w) => WORD_PATTERN.test(w));
    function selected() {
      const root = ref.current, s = root?.ownerDocument.getSelection();
      if (!s || s.isCollapsed || !s.rangeCount) return false;
      const r = s.getRangeAt(0);
      if (!root.contains(r.startContainer) || !root.contains(r.endContainer)) return false;
      const value = s.toString().trim().replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "").trim();
      if (!value || value.length > 100 || !/^[a-z]+(?:[ ’'-][a-z]+)*$/i.test(value)) return false;
      const stamp = `${value}:${r.startOffset}:${r.endOffset}`;
      if (last.current === stamp) return true;
      last.current = stamp;
      onPick(value, text, r.cloneRange(), findRangeForPhrase(text, value));
      return true;
    }
    useLayoutEffect(() => {
      const el = ref.current;
      if (!el) return;
      selectionHandlers.set(el, { selected, clear: () => {
        last.current = null;
      } });
      return () => selectionHandlers.delete(el);
    }, [text, onPick]);
    return /* @__PURE__ */ React.createElement("span", { className: "es-sentence" + (example ? " es-example-text" : ""), ref, onPointerUp: selected, onKeyUp: (e) => {
      if (e.shiftKey) selected();
    } }, parts.map((w, i) => {
      if (!WORD_PATTERN.test(w)) return /* @__PURE__ */ React.createElement(React.Fragment, { key: i }, w);
      const wi = partToWord.get(i), range = wi === void 0 ? null : { start: wi, end: wi, originStart: wi, originEnd: wi };
      return /* @__PURE__ */ React.createElement("span", { key: i, className: "es-word" + (example && ["figure", "out", "address", "issue"].includes(w) ? " es-ink" : ""), role: "button", tabIndex: i === first ? 0 : -1, title: `${t("\u67E5\u770B\u91CA\u4E49")} \xB7 ${w}`, onClick: (e) => {
        if (!selected()) onPick(w, text, e.currentTarget, range);
      }, onKeyDown: (e) => {
        if (e.shiftKey) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPick(w, text, e.currentTarget, range);
        }
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          const all = Array.from(ref.current.querySelectorAll("[role=button]"));
          const n = all.indexOf(e.currentTarget) + (e.key === "ArrowRight" ? 1 : -1);
          all[n]?.focus();
        }
      } }, w);
    }));
  });
  function Page() {
    const [, rerender] = useState(0);
    useEffect(() => loc?.subscribe(() => rerender((n) => n + 1)), []);
    const root = useRef(null), popEl = useRef(null), anchor = useRef(null);
    const alive = useRef(false), lookupTicket = useRef(0), searchTicket = useRef(0);
    const { link, memory, settings, phase, inputMode, messages, responding, elapsed, level, muted, notice, saveFailed, cost } = useSyncExternalStore(call.subscribe, call.getSnapshot);
    const { req, notify, end, mute, interrupt, pause, resume, speak, retrySave } = call;
    const setSettings = (settings2) => call.patch({ settings: settings2 });
    const [tab, setTab] = useState("practice"), [typing, setTyping] = useState("");
    const [topic, setTopic] = useState(""), [query, setQuery] = useState(""), [results, setResults] = useState(null), [searching, setSearching] = useState(false), [excerpt, setExcerpt] = useState([]);
    const [pop, setPop] = useState(null), [placement, setPlacement] = useState(null), [translated, setTranslated] = useState(false);
    const [compact, setCompact] = useState(() => typeof window !== "undefined" && window.innerWidth <= 600);
    const [composerOpen, setComposerOpen] = useState(false);
    const [filter, setFilter] = useState(""), [review, setReview] = useState(""), [confirm, setConfirm] = useState(""), [form, setForm] = useState(settings), [key, setKey] = useState(""), [profile, setProfile] = useState(memory.profile), [busy, setBusy] = useState("");
    const [llmCatalog, setLlmCatalog] = useState(null), [llmCatalogError, setLlmCatalogError] = useState(""), [llmCatalogLoading, setLlmCatalogLoading] = useState(false);
    const [explainMode, setExplainMode] = useState(explainModeFor(settings)), [explainInfo, setExplainInfo] = useState(null);
    const catalogTicket = useRef(0), explainInfoTicket = useRef(0);
    const active = phase !== "idle", live = phase === "live", textOnly = inputMode === "text", ready = link === "ok", busyRef = useRef("");
    const mobileCallMode = compact && tab === "practice" && active;
    const [officialVoices, setOfficialVoices] = useState(null);
    const modelForVoices = form.model.trim(), voiceKey = `${form.region}:${modelForVoices}`;
    const voiceCatalog = officialVoices?.key === voiceKey ? officialVoices : { ...voicesFor(modelForVoices, form.region), source: "builtin" };
    const voiceValue = selectedVoice(form, settings, voiceCatalog);
    const explainProviders = Array.isArray(llmCatalog?.providers) ? llmCatalog.providers : [];
    const explainDefault = llmCatalog?.default || {};
    const defaultExplainLabel = explainDefault.provider && explainDefault.model ? `${explainDefault.provider} / ${explainDefault.model}${explainDefault.reasoningEffort ? " \xB7 " + explainDefault.reasoningEffort : ""}` : "";
    const explainProviderEntry = explainProviders.find((p) => p.id === form.explainProvider);
    const explainModels = Array.isArray(explainProviderEntry?.models) ? explainProviderEntry.models : [];
    const explainKey = form.explainProvider && form.explainModel ? JSON.stringify([form.explainProvider, form.explainModel]) : "";
    const currentExplainInfo = explainInfo?.key === explainKey ? explainInfo : null;
    const explainEfforts = Array.isArray(currentExplainInfo?.efforts) ? currentExplainInfo.efforts : [];
    function loadLlmCatalog() {
      const ticket = ++catalogTicket.current;
      setLlmCatalogLoading(true);
      setLlmCatalogError("");
      req("llmModels").then((result) => {
        if (ticket !== catalogTicket.current) return;
        setLlmCatalog({ providers: Array.isArray(result?.providers) ? result.providers : [], default: result?.default || {} });
      }, (error) => {
        if (ticket !== catalogTicket.current) return;
        setLlmCatalogError(describe(error));
      }).finally(() => {
        if (ticket === catalogTicket.current) setLlmCatalogLoading(false);
      });
    }
    useEffect(() => {
      if (!ready || tab !== "settings") return;
      let disposed = false;
      const timer = setTimeout(() => {
        req("voices", { model: modelForVoices, region: form.region }).then((result) => {
          if (!disposed && Array.isArray(result?.voices)) setOfficialVoices({ ...result, key: voiceKey });
        }, () => {
          if (!disposed) setOfficialVoices({ ...voicesFor(modelForVoices, form.region), key: voiceKey, source: "builtin" });
        });
      }, 180);
      return () => {
        disposed = true;
        clearTimeout(timer);
      };
    }, [ready, tab, voiceKey]);
    useEffect(() => {
      if (!ready || tab !== "settings") return;
      loadLlmCatalog();
      return () => {
        catalogTicket.current++;
      };
    }, [ready, tab]);
    useEffect(() => {
      if (tab !== "settings" || explainMode !== "manual" || !llmCatalog) return;
      setForm((f) => {
        if (f.explainProvider && f.explainModel) return f;
        const providers = Array.isArray(llmCatalog.providers) ? llmCatalog.providers : [];
        if (!providers.length) return f;
        const def = llmCatalog.default || {};
        let providerId = f.explainProvider;
        if (!providerId || !providers.some((p) => p.id === providerId)) providerId = providers.some((p) => p.id === def.provider) ? def.provider : providers[0].id;
        const entry = providers.find((p) => p.id === providerId) || providers[0];
        const models = Array.isArray(entry?.models) ? entry.models : [];
        let modelId = f.explainModel;
        if (!modelId || !models.some((m) => m.id === modelId)) modelId = entry?.id === def.provider && models.some((m) => m.id === def.model) ? def.model : models[0]?.id || "";
        if (providerId === f.explainProvider && modelId === f.explainModel) return f;
        return { ...f, explainProvider: providerId, explainModel: modelId, explainReasoningEffort: providerId === f.explainProvider ? f.explainReasoningEffort : "" };
      });
    }, [tab, explainMode, llmCatalog]);
    useEffect(() => {
      if (tab !== "settings" || explainMode !== "manual" || !ready || !explainKey) return;
      const ticket = ++explainInfoTicket.current;
      setExplainInfo({ key: explainKey, efforts: [], defaultEffort: "", loading: true, error: false });
      req("llmModelInfo", { provider: form.explainProvider, model: form.explainModel }).then((result) => {
        if (ticket !== explainInfoTicket.current) return;
        setExplainInfo({ key: explainKey, efforts: Array.isArray(result?.efforts) ? result.efforts : [], defaultEffort: result?.defaultEffort || "", loading: false, error: false });
      }, () => {
        if (ticket !== explainInfoTicket.current) return;
        setExplainInfo({ key: explainKey, efforts: [], defaultEffort: "", loading: false, error: true });
      });
      return () => {
        explainInfoTicket.current++;
      };
    }, [tab, explainMode, ready, explainKey]);
    const [shareDraft, setShareDraft] = useState(null);
    const dismiss = (restore = false) => {
      lookupTicket.current++;
      setPop(null);
      setPlacement(null);
      if (restore && anchor.current?.focus) anchor.current.focus({ preventScroll: true });
      anchor.current = null;
    };
    function navigate(next) {
      dismiss();
      if (next !== tab) setKey("");
      setTab(next);
      setConfirm("");
      setReview("");
      if (next === "settings") {
        setForm(settings);
        setProfile(memory.profile);
        setExplainMode(explainModeFor(settings));
      }
      root.current?.scrollTo({ top: 0 });
    }
    useEffect(() => {
      alive.current = true;
      call.ensureConnected();
      return () => {
        alive.current = false;
        lookupTicket.current++;
        searchTicket.current++;
        call.stopSpeech();
      };
    }, []);
    useEffect(() => {
      if (ready) {
        const saved2 = call.getSnapshot();
        setForm(saved2.settings);
        setProfile(saved2.memory.profile);
        setExplainMode(explainModeFor(saved2.settings));
      }
    }, [ready]);
    useEffect(() => {
      const saved2 = call.getSnapshot();
      if (saved2.link === "ok" && saved2.phase === "idle") call.refresh().catch(() => {
      });
    }, []);
    useEffect(() => {
      if (live) {
        setExcerpt([]);
        setResults(null);
        setQuery("");
      }
    }, [live]);
    useEffect(() => {
      if (!active) setComposerOpen(false);
      else if (textOnly) setComposerOpen(true);
    }, [active, textOnly]);
    useEffect(() => {
      const el = root.current;
      if (!el) return;
      const updateSize = () => {
        const w = el.clientWidth || el.ownerDocument.defaultView?.innerWidth || 0;
        setCompact(w > 0 && w <= 600);
      };
      updateSize();
      const ro = typeof ResizeObserver === "function" ? new ResizeObserver(updateSize) : null;
      ro?.observe(el);
      const win = el.ownerDocument.defaultView;
      win?.addEventListener("resize", updateSize);
      return () => {
        ro?.disconnect();
        win?.removeEventListener("resize", updateSize);
      };
    }, []);
    useEffect(() => {
      const el = root.current, win = el?.ownerDocument?.defaultView, vv = win?.visualViewport;
      if (!el || !vv || !mobileCallMode) {
        el?.style.removeProperty("--es-vvh");
        return;
      }
      const sync = () => {
        el.style.setProperty("--es-vvh", `${Math.round(vv.height)}px`);
        if (follow.current && captionBox.current && !pop) captionBox.current.scrollTop = captionBox.current.scrollHeight;
      };
      sync();
      vv.addEventListener("resize", sync);
      return () => {
        vv.removeEventListener("resize", sync);
        el.style.removeProperty("--es-vvh");
      };
    }, [mobileCallMode, pop]);
    const captionBox = useRef(null), follow = useRef(true);
    useLayoutEffect(() => {
      const el = captionBox.current;
      if (follow.current && el && !pop) el.scrollTop = el.scrollHeight;
    }, [messages, tab, mobileCallMode, composerOpen]);
    useEffect(() => {
      const panel = root.current, doc = panel.ownerDocument;
      let timer, previous = null;
      function changed() {
        clearTimeout(timer);
        const s = doc.getSelection();
        if (!s || s.isCollapsed) {
          previous?.clear();
          previous = null;
          return;
        }
        const node = s.anchorNode, element = node?.nodeType === 1 ? node : node?.parentElement;
        const sentence = element?.closest(".es-sentence");
        if (!sentence || !panel.contains(sentence) || !sentence.contains(s.focusNode)) return;
        previous = selectionHandlers.get(sentence);
        if (previous) timer = setTimeout(previous.selected, 440);
      }
      doc.addEventListener("selectionchange", changed);
      return () => {
        clearTimeout(timer);
        doc.removeEventListener("selectionchange", changed);
      };
    }, []);
    function start(playbackOnly = false) {
      if (active || !ready) return;
      if (!settings.hasKey) {
        navigate("settings");
        return;
      }
      follow.current = true;
      dismiss();
      setComposerOpen(Boolean(playbackOnly));
      void call.start({ topic: topic.trim() || t("\u81EA\u7531\u5BF9\u8BDD"), context: excerpt.map((x) => `${x.title}
${x.snippet}`).join("\n\n"), playbackOnly: Boolean(playbackOnly) });
    }
    function sendText(e) {
      e.preventDefault();
      const text = typing.trim();
      if (!text || !live) return;
      job("text", async () => {
        await call.sendText(text);
        if (alive.current) setTyping((old) => old.trim() === text ? "" : old);
        notify(t("\u6587\u5B57\u5DF2\u53D1\u9001\u3002"));
      });
    }
    async function job(name, work) {
      if (busyRef.current) return;
      busyRef.current = name;
      setBusy(name);
      try {
        await work();
      } catch (e) {
        notify(describe(e), true);
      } finally {
        busyRef.current = "";
        if (alive.current) setBusy("");
      }
    }
    async function switchProvider(next) {
      if (next === settings.provider || active || !ready) return;
      await job("provider", async () => {
        const s = await req("settings", { provider: next });
        setSettings(s);
        setForm(s);
        setKey("");
        setConfirm("");
        notify(t("\u5DF2\u5207\u6362\u8BED\u97F3\u670D\u52A1\u5546\u3002"));
      });
    }
    const update = async (action, payload, success) => {
      const m = await req(action, payload);
      call.patch({ memory: m });
      if (alive.current && success) notify(t(success));
      return m;
    };
    function toggleShare(share) {
      job("share", async () => {
        setShareDraft(share);
        try {
          await update("profile", { share }, share ? "\u5DF2\u5F00\u542F\u5B66\u4E60\u8BB0\u5FC6\u5171\u4EAB\u3002" : "\u5DF2\u5173\u95ED\u5B66\u4E60\u8BB0\u5FC6\u5171\u4EAB\u3002");
        } finally {
          if (alive.current) setShareDraft(null);
        }
      });
    }
    function changeExplainMode(mode) {
      setExplainMode(mode);
      if (mode === "default") {
        setForm((f) => ({ ...f, explainProvider: "", explainModel: "", explainReasoningEffort: "" }));
        return;
      }
      setForm((f) => {
        if (f.explainProvider && f.explainModel) return f;
        if (settings.explainProvider && settings.explainModel) return { ...f, explainProvider: settings.explainProvider, explainModel: settings.explainModel, explainReasoningEffort: settings.explainReasoningEffort || "" };
        const providers = Array.isArray(llmCatalog?.providers) ? llmCatalog.providers : [], def = llmCatalog?.default || {};
        const providerId = providers.some((p) => p.id === def.provider) ? def.provider : providers[0]?.id || "";
        const entry = providers.find((p) => p.id === providerId), models = Array.isArray(entry?.models) ? entry.models : [];
        const modelId = providerId === def.provider && models.some((m) => m.id === def.model) ? def.model : models[0]?.id || "";
        return { ...f, explainProvider: providerId, explainModel: modelId, explainReasoningEffort: "" };
      });
    }
    function changeExplainProvider(providerId) {
      const entry = llmCatalog?.providers?.find((p) => p.id === providerId), models = Array.isArray(entry?.models) ? entry.models : [];
      setForm((f) => ({ ...f, explainProvider: providerId, explainModel: models[0]?.id || "", explainReasoningEffort: "" }));
    }
    function changeExplainModel(modelId) {
      setForm((f) => ({ ...f, explainModel: modelId, explainReasoningEffort: "" }));
    }
    function saveExplainSettings(e) {
      e.preventDefault();
      job("explainSettings", async () => {
        const manual = explainMode === "manual";
        const payload = { explainProvider: manual ? (form.explainProvider || "").trim() : "", explainModel: manual ? (form.explainModel || "").trim() : "", explainReasoningEffort: manual ? form.explainReasoningEffort || "" : "" };
        if (manual && (!payload.explainProvider || !payload.explainModel)) throw Error(t("\u8BF7\u9009\u62E9 AI \u91CA\u4E49\u7684 Provider \u548C\u6A21\u578B\u3002"));
        const s = await req("settings", payload);
        setSettings(s);
        setForm((f) => ({ ...f, explainProvider: s.explainProvider || "", explainModel: s.explainModel || "", explainReasoningEffort: s.explainReasoningEffort || "" }));
        setExplainMode(explainModeFor(s));
        notify(t("AI \u91CA\u4E49\u8BBE\u7F6E\u5DF2\u4FDD\u5B58\u3002"));
      });
    }
    function saveProfile(e) {
      e.preventDefault();
      job("profile", async () => {
        const { level: level2, goal, notes } = profile;
        const m = await update("profile", { level: level2, goal, notes }, "\u5B66\u4E60\u6863\u6848\u5DF2\u4FDD\u5B58\u3002");
        setProfile(m.profile);
      });
    }
    async function lookup(action, word, sentence, el, range) {
      const ticket = ++lookupTicket.current;
      if (el) {
        anchor.current = el;
        setPlacement(null);
      }
      setPop((p) => {
        const nextRange = range !== void 0 ? range : p?.sentence === sentence && p?.word === word ? p.range : findRangeForPhrase(sentence, word);
        return { word, sentence, action, range: nextRange, loading: true, result: el ? null : p?.result, error: "" };
      });
      try {
        const r = await req(action, { word, sentence });
        if (ticket === lookupTicket.current) setPop((p) => ({ word, sentence, action, range: range !== void 0 ? range : p?.range ?? null, loading: false, result: r, error: "" }));
      } catch (e) {
        if (ticket === lookupTicket.current) setPop((p) => ({ ...p, loading: false, error: describe(e) }));
      }
    }
    const pick = React.useCallback((w, s, el, range) => {
      lookup("lookup", w, s, el, range ?? findRangeForPhrase(s, w));
    }, []);
    function expandPop(direction) {
      if (!pop?.range) return;
      const next = expandRange(pop.sentence, pop.range, direction);
      if (!next) return;
      lookup("lookup", next.phrase, pop.sentence, null, next.range);
    }
    const popOpen = !!pop, focusBubble = useRef(false);
    useLayoutEffect(() => {
      if (!popOpen) return;
      const el = popEl.current, r = root.current;
      if (!el || !r) return;
      const doc = r.ownerDocument, win = doc.defaultView;
      function keydown(e) {
        if (e.key === "Escape") {
          e.preventDefault();
          dismiss(true);
        }
      }
      if (compact) {
        setPlacement(null);
        doc.addEventListener("keydown", keydown);
        return () => doc.removeEventListener("keydown", keydown);
      }
      function position() {
        if (!anchor.current) return;
        const a = anchor.current.getBoundingClientRect(), b = r.getBoundingClientRect();
        const left = Math.max(8, b.left + 6), right = Math.min(win.innerWidth - 8, b.right - 6), top = Math.max(6, b.top + 5), bottom = Math.min(win.innerHeight - 8, b.bottom - 6);
        if (a.bottom < b.top || a.top > b.bottom) {
          dismiss();
          return;
        }
        const width = Math.max(0, Math.min(350, right - left)), maxHeight = Math.max(64, bottom - top);
        const h = Math.min(el.offsetHeight, maxHeight), down = bottom - a.bottom - 9, up = a.top - top - 9;
        const x = Math.max(left, Math.min(right - width, a.left)), y = down >= h || down >= up ? Math.max(top, Math.min(a.bottom + 8, bottom - h)) : Math.max(top, Math.min(a.top - 8 - h, bottom - h));
        const px = x - b.left - r.clientLeft + r.scrollLeft, py = y - b.top - r.clientTop + r.scrollTop;
        setPlacement((p) => p && p.left === px && p.top === py && p.width === width && p.maxHeight === maxHeight ? p : { left: px, top: py, width, maxHeight });
      }
      position();
      const ro = typeof ResizeObserver === "function" ? new ResizeObserver(position) : null;
      ro?.observe(el);
      ro?.observe(r);
      win.addEventListener("resize", position);
      r.addEventListener("scroll", position, true);
      function outside(e) {
        if (!el.contains(e.target) && !anchor.current?.contains?.(e.target)) dismiss();
      }
      doc.addEventListener("pointerdown", outside);
      doc.addEventListener("keydown", keydown);
      return () => {
        ro?.disconnect();
        win.removeEventListener("resize", position);
        r.removeEventListener("scroll", position, true);
        doc.removeEventListener("pointerdown", outside);
        doc.removeEventListener("keydown", keydown);
      };
    }, [compact, popOpen, pop?.word, pop?.sentence, pop?.loading, pop?.result, pop?.error]);
    useLayoutEffect(() => {
      if (!popOpen) {
        focusBubble.current = false;
        return;
      }
      if (!placement || focusBubble.current) return;
      focusBubble.current = true;
      if (anchor.current?.matches?.(":focus-visible")) popEl.current?.querySelector("button")?.focus({ preventScroll: true });
    }, [placement, popOpen]);
    function search() {
      const q = query.trim();
      if (!q) return;
      const k = ++searchTicket.current;
      setSearching(true);
      setResults(null);
      req("search", { query: q }).then((list) => {
        if (k === searchTicket.current) setResults(Array.isArray(list) ? list : []);
      }, (err) => {
        if (k === searchTicket.current) notify(describe(err), true);
      }).finally(() => {
        if (k === searchTicket.current) setSearching(false);
      });
    }
    const exKey = (x) => `${x.title}
${x.snippet}`;
    function choose(x) {
      const k = exKey(x);
      if (excerpt.some((e) => exKey(e) === k)) {
        setExcerpt(excerpt.filter((e) => exKey(e) !== k));
        return;
      }
      if (excerpt.length >= 3 || [...excerpt, x].map(exKey).join("\n\n").length > 1800) {
        notify(t("\u8BDD\u9898\u7D20\u6750\u5DF2\u8FBE\u4E0A\u9650\uFF0C\u8BF7\u5148\u79FB\u9664\u4E00\u6761\u3002"), true);
        return;
      }
      setExcerpt([...excerpt, x]);
    }
    function removeBtn(action, id, payload) {
      const target = `${action}:${id}`;
      return confirm === target ? /* @__PURE__ */ React.createElement("span", { className: "es-actions" }, /* @__PURE__ */ React.createElement(Btn, { variant: "danger", disabled: !!busy, onClick: () => job("remove", async () => {
        await update(action, payload, "\u5DF2\u5220\u9664\u3002");
        setConfirm("");
        if (action === "removeSession") setReview("");
      }) }, t("\u786E\u8BA4\u5220\u9664")), /* @__PURE__ */ React.createElement(Btn, { variant: "flat", onClick: () => setConfirm("") }, t("\u53D6\u6D88"))) : /* @__PURE__ */ React.createElement(Btn, { icon: "trash", variant: "icononly", "aria-label": t("\u5220\u9664"), title: t("\u5220\u9664"), disabled: !ready || !!busy, onClick: () => setConfirm(target) });
    }
    const stateLabel = link === "down" ? "\u672C\u673A\u8FDE\u63A5\u4E2D\u65AD" : link === "pending" ? "\u6B63\u5728\u8BFB\u53D6\u5DE5\u4F5C\u53F0" : { idle: "\u51C6\u5907\u5C31\u7EEA", permission: "\u5728\u672C\u673A\u51C6\u5907\u9EA6\u514B\u98CE", connecting: "\u6B63\u5728\u8FDE\u63A5\u5343\u95EE", live: "\u5B9E\u65F6\u5BF9\u8BDD\u4E2D", paused: "\u5DF2\u6682\u505C", stopping: "\u6B63\u5728\u7ED3\u675F" }[phase];
    const rows = memory.words || [], sessions = memory.sessions || [], detail = review ? sessions.find((x) => x.id === review) : null;
    const saved = pop && rows.some((x) => x.word?.toLowerCase() === (pop.result?.word || pop.word).toLowerCase());
    const popExpand = pop?.range ? expansionOptions(pop.sentence, pop.range) : null;
    const showNoMicShortcut = Boolean(notice?.err && !active && settings.hasKey && notice.text.includes("\u65E0\u9EA6\u6587\u5B57\u7EC3\u4E60"));
    function saveWord() {
      const w = pop?.result;
      if (!w) return;
      job("word", () => update("word", { word: w.word || pop.word, lemma: w.lemma || w.word || pop.word, meaning: w.meaning || "", phonetic: w.phonetic || "", sentence: pop.sentence, example: w.example || "", translation: w.translation || "" }, "\u5DF2\u4FDD\u5B58\u5230\u751F\u8BCD\u672C\u3002"));
    }
    function transcript(lines) {
      const visible = (lines || []).filter((m) => m && (m.role === "user" || m.role === "assistant") && String(m.text || "").trim());
      if (!visible.length) return /* @__PURE__ */ React.createElement("p", { className: "es-muted es-bubble-empty" }, t("\u6B63\u5728\u7B49\u5F85\u7B2C\u4E00\u53E5\u2026"));
      return visible.map((m, i) => {
        const self = m.role === "user", text = String(m.text);
        return /* @__PURE__ */ React.createElement("div", { className: "es-bubble-row" + (self ? " es-me" : ""), key: m.id || i }, !self && /* @__PURE__ */ React.createElement("span", { className: "es-avatar es-avatar-ai", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement(Icon, { name: "headphones", size: 15 })), /* @__PURE__ */ React.createElement("div", { className: "es-bubble-stack" }, /* @__PURE__ */ React.createElement("span", { className: "es-bubble-name" }, t(self ? "\u4F60" : "\u5BF9\u8BDD\u4F19\u4F34"), m.final === false && /* @__PURE__ */ React.createElement("em", { className: "es-bubble-live" }, " \xB7 ", t("\u8F6C\u5199\u4E2D"))), /* @__PURE__ */ React.createElement("div", { className: "es-bubble-body" }, /* @__PURE__ */ React.createElement(Sentence, { text, onPick: pick })), !self && m.webSearch?.count > 0 && /* @__PURE__ */ React.createElement("div", { className: "es-search-evidence" }, /* @__PURE__ */ React.createElement("span", { className: "es-search-badge" }, /* @__PURE__ */ React.createElement(Icon, { name: "search", size: 12 }), t("\u5DF2\u641C\u7D22")), m.webSearch.sources?.length > 0 && /* @__PURE__ */ React.createElement("ul", { "aria-label": t("\u641C\u7D22\u6765\u6E90") }, m.webSearch.sources.map((source) => {
          const href = sourceHref(source.url);
          return href ? /* @__PURE__ */ React.createElement("li", { key: href }, /* @__PURE__ */ React.createElement("a", { href, target: "_blank", rel: "noopener noreferrer" }, source.title)) : null;
        }))), /* @__PURE__ */ React.createElement("button", { type: "button", className: "es-bubble-read", onClick: () => speak(text), title: t("\u6717\u8BFB"), "aria-label": t("\u6717\u8BFB") + " \xB7 " + text.slice(0, 60) }, /* @__PURE__ */ React.createElement(Icon, { name: "audio", size: 12 }), t("\u6717\u8BFB"))), self && /* @__PURE__ */ React.createElement("span", { className: "es-avatar es-avatar-me", "aria-hidden": "true" }, t("\u4F60").slice(0, 1)));
      });
    }
    return /* @__PURE__ */ React.createElement("div", { className: "es-root" + (mobileCallMode ? " es-root-oncall" : ""), "data-dsh-adapt": "off", ref: root }, /* @__PURE__ */ React.createElement("style", null, studio_default), mobileCallMode ? /* @__PURE__ */ React.createElement("div", { className: "es-mobile-call" }, /* @__PURE__ */ React.createElement("header", { className: "es-mcall-top" }, /* @__PURE__ */ React.createElement("div", { className: "es-mcall-meta" }, /* @__PURE__ */ React.createElement("span", { className: "es-status" + (live ? " es-live" : phase === "paused" ? " es-paused" : ""), role: "status" }, /* @__PURE__ */ React.createElement("i", null), t(stateLabel), (live || phase === "paused") && " \xB7 " + clock(elapsed)), live && !textOnly && /* @__PURE__ */ React.createElement("meter", { className: "es-mcall-meter", min: "0", max: "1", value: muted ? 0 : level, "aria-label": t("\u9EA6\u514B\u98CE\u8F93\u5165\u97F3\u91CF"), title: t("\u9EA6\u514B\u98CE\u8F93\u5165\u97F3\u91CF") }), textOnly && /* @__PURE__ */ React.createElement("span", { className: "es-label" }, t("\u65E0\u9EA6\u6A21\u5F0F"))), /* @__PURE__ */ React.createElement("div", { className: "es-header-actions" }, (live || phase === "paused") && !textOnly && /* @__PURE__ */ React.createElement(Btn, { icon: "keyboard", variant: composerOpen ? "soft" : "plain", "aria-pressed": composerOpen, "aria-label": t(composerOpen ? "\u6536\u8D77\u952E\u76D8" : "\u8F93\u5165\u6587\u5B57"), title: t(composerOpen ? "\u6536\u8D77\u952E\u76D8" : "\u8F93\u5165\u6587\u5B57"), onClick: () => setComposerOpen((v) => !v) }), /* @__PURE__ */ React.createElement(Btn, { icon: "tune", variant: "plain", "aria-label": t("\u8BBE\u7F6E"), title: t("\u8BBE\u7F6E"), onClick: () => navigate("settings") }))), (phase === "connecting" || phase === "permission" || phase === "stopping" || link === "pending") && /* @__PURE__ */ React.createElement("progress", { className: "es-progress es-mcall-progress", "aria-label": t(stateLabel) }), notice && /* @__PURE__ */ React.createElement("div", { role: notice.err ? "alert" : "status", className: "es-notice es-mcall-notice" + (notice.err ? " es-error" : "") }, /* @__PURE__ */ React.createElement("span", null, notice.text), /* @__PURE__ */ React.createElement(Btn, { variant: "icononly", icon: "close", "aria-label": t("\u5173\u95ED"), onClick: call.dismissNotice })), /* @__PURE__ */ React.createElement("div", { className: "es-captions es-mcall-captions", ref: captionBox, onScroll: (e) => {
      const el = e.currentTarget;
      follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
    } }, transcript(messages)), /* @__PURE__ */ React.createElement("div", { className: "es-mcall-dock" }, /* @__PURE__ */ React.createElement("div", { className: "es-mcall-hint" }, live && responding ? t("\u6B63\u5728\u63A5\u6536\u56DE\u590D") : phase === "paused" ? t("\u5DF2\u6682\u505C\uFF0C\u70B9\u51FB\u300C\u7EE7\u7EED\u300D\u6062\u590D\u5BF9\u8BDD\u2026") : textOnly && live ? t("\u65E0\u9EA6\u6A21\u5F0F\uFF1A\u5916\u6559\u7167\u5E38\u8BED\u97F3\u56DE\u590D\uFF0C\u8BF7\u5728\u4E0B\u65B9\u6253\u5B57\u6216\u7528\u624B\u673A\u952E\u76D8\u8BED\u97F3\u8F93\u5165\u3002") : live && muted ? t("\u9EA6\u514B\u98CE\u5DF2\u9759\u97F3\uFF0C\u53EF\u7EE7\u7EED\u4F7F\u7528\u6587\u5B57\u3002") : t("\u70B9\u8BCD\u67E5\u91CA\u4E49\uFF0C\u5E95\u90E8\u53EF\u4E00\u952E\u6269\u6210\u77ED\u8BED")), (live || phase === "paused") && (textOnly || composerOpen) && /* @__PURE__ */ React.createElement("form", { className: "es-inputrow", onSubmit: sendText }, /* @__PURE__ */ React.createElement("input", { "aria-label": t("\u4E5F\u53EF\u4EE5\u8F93\u5165\u82F1\u6587\u2026"), placeholder: phase === "paused" ? t("\u5DF2\u6682\u505C\uFF0C\u70B9\u51FB\u300C\u7EE7\u7EED\u300D\u6062\u590D\u5BF9\u8BDD\u2026") : t("\u4E5F\u53EF\u4EE5\u8F93\u5165\u82F1\u6587\u2026"), value: typing, disabled: phase === "paused", maxLength: 2e3, onChange: (e) => setTyping(e.target.value) }), /* @__PURE__ */ React.createElement("button", { className: "es-btn es-primary", disabled: !live || !typing.trim() || !!busy, type: "submit" }, /* @__PURE__ */ React.createElement(Icon, { name: "send" }), t("\u53D1\u9001"))), /* @__PURE__ */ React.createElement("div", { className: "es-mcall-controls", role: "group", "aria-label": t("\u901A\u8BDD\u63A7\u5236") }, live && !textOnly && /* @__PURE__ */ React.createElement(Btn, { icon: muted ? "mute" : "mic", variant: muted ? "soft" : "plain", "aria-pressed": muted, onClick: mute }, t(muted ? "\u5F00\u542F\u9EA6\u514B\u98CE" : "\u9759\u97F3")), (live || phase === "paused") && /* @__PURE__ */ React.createElement(Btn, { icon: phase === "paused" ? "play" : "pause", variant: phase === "paused" ? "soft" : "plain", onClick: phase === "paused" ? resume : pause }, t(phase === "paused" ? "\u7EE7\u7EED\u7EC3\u4E60" : "\u6682\u505C")), live && /* @__PURE__ */ React.createElement(Btn, { icon: "stop", variant: "plain", onClick: interrupt }, t("\u6253\u65AD\u56DE\u590D")), /* @__PURE__ */ React.createElement(Btn, { icon: "stop", variant: "primary", className: "es-mcall-end", disabled: phase === "stopping", onClick: end }, t(live || phase === "paused" ? "\u7ED3\u675F\u5E76\u4FDD\u5B58" : "\u53D6\u6D88\u8FDE\u63A5"))))) : /* @__PURE__ */ React.createElement("div", { className: "es-wrap" }, /* @__PURE__ */ React.createElement("header", { className: "es-header" }, /* @__PURE__ */ React.createElement("div", { className: "es-brand" }, /* @__PURE__ */ React.createElement("span", { className: "es-brandmark" }, /* @__PURE__ */ React.createElement(Icon, { name: "mark", size: 26 })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "es-kicker" }, "ENGLISH STUDIO"), /* @__PURE__ */ React.createElement("h1", null, t("\u82F1\u8BED\u5DE5\u4F5C\u53F0")))), /* @__PURE__ */ React.createElement("div", { className: "es-header-actions" }, active && tab !== "practice" && /* @__PURE__ */ React.createElement(Btn, { icon: "mic", onClick: () => navigate("practice") }, t("\u8FD4\u56DE\u901A\u8BDD")), /* @__PURE__ */ React.createElement(Btn, { icon: "tune", variant: tab === "settings" ? "soft" : "plain", "aria-current": tab === "settings" ? "page" : void 0, onClick: () => navigate("settings") }, t("\u8BBE\u7F6E")))), /* @__PURE__ */ React.createElement("nav", { className: "es-nav", "aria-label": t("\u5DE5\u4F5C\u53F0\u5BFC\u822A") }, [["practice", "headphones", "\u53E3\u8BED\u7EC3\u4E60"], ["words", "book", "\u751F\u8BCD\u672C"], ["history", "history", "\u7EC3\u4E60\u5386\u53F2"]].map(([id, icon, label]) => /* @__PURE__ */ React.createElement("button", { type: "button", key: id, "aria-current": tab === id ? "page" : void 0, className: tab === id ? "es-selected" : "", onClick: () => navigate(id) }, /* @__PURE__ */ React.createElement(Icon, { name: icon }), t(label), id === "words" && rows.length > 0 && /* @__PURE__ */ React.createElement("span", { className: "es-count" }, rows.length)))), notice && /* @__PURE__ */ React.createElement("div", { role: notice.err ? "alert" : "status", className: "es-notice" + (notice.err ? " es-error" : "") }, /* @__PURE__ */ React.createElement("span", null, notice.text), showNoMicShortcut && /* @__PURE__ */ React.createElement(Btn, { variant: "soft", onClick: () => start(true) }, t("\u6539\u7528\u65E0\u9EA6\u6587\u5B57\u7EC3\u4E60")), link === "down" && /* @__PURE__ */ React.createElement(Btn, { onClick: call.ensureConnected }, t("\u91CD\u8FDE")), /* @__PURE__ */ React.createElement(Btn, { variant: "icononly", icon: "close", "aria-label": t("\u5173\u95ED"), onClick: call.dismissNotice })), link === "down" && !notice && /* @__PURE__ */ React.createElement("div", { className: "es-notice es-error" }, t("\u672C\u673A\u8FDE\u63A5\u4E2D\u65AD"), /* @__PURE__ */ React.createElement(Btn, { onClick: call.ensureConnected }, t("\u91CD\u8FDE"))), saveFailed && ready && !active && /* @__PURE__ */ React.createElement("div", { className: "es-notice" }, /* @__PURE__ */ React.createElement(Btn, { onClick: retrySave, disabled: !!busy }, t("\u91CD\u8BD5\u4FDD\u5B58\u5B57\u5E55"))), tab === "practice" && /* @__PURE__ */ React.createElement("div", { className: "es-grid" }, /* @__PURE__ */ React.createElement("main", { className: "es-stream" }, /* @__PURE__ */ React.createElement("section", { className: "es-card es-hero" + (live ? " es-onair" : "") }, /* @__PURE__ */ React.createElement("div", { className: "es-hero-top" }, /* @__PURE__ */ React.createElement("span", { className: "es-kicker" }, /* @__PURE__ */ React.createElement(Icon, { name: "headphones", size: 14 }), " SPEAKING ROOM"), /* @__PURE__ */ React.createElement("span", { className: "es-status" + (live ? " es-live" : phase === "paused" ? " es-paused" : ""), role: "status" }, /* @__PURE__ */ React.createElement("i", null), t(stateLabel), (live || phase === "paused") && " \xB7 " + clock(elapsed))), /* @__PURE__ */ React.createElement("h2", null, t(active ? "\u5B9E\u65F6\u8BED\u97F3\u7EC3\u4E60" : "\u7528\u82F1\u8BED\u804A\u4E00\u4F1A\u513F")), /* @__PURE__ */ React.createElement("p", { className: "es-hero-description" }, t({ idle: settings.provider === "tokenhub" ? "\u9009\u62E9\u8BDD\u9898\uFF0C\u4E0E\u6DF7\u5143\u81EA\u7136\u4EA4\u8C08\u3002" : "\u9009\u62E9\u8BDD\u9898\uFF0C\u4E0E\u5343\u95EE\u81EA\u7136\u4EA4\u8C08\u3002\u9047\u5230\u964C\u751F\u8868\u8FBE\uFF0C\u76F4\u63A5\u5728\u5B57\u5E55\u4E0A\u9009\u8BCD\u3002", permission: "\u8BF7\u5141\u8BB8\u6D4F\u89C8\u5668\u4F7F\u7528\u9EA6\u514B\u98CE\u3002\u82E5\u6388\u6743\u6846\u672A\u51FA\u73B0\uFF0C\u8BF7\u68C0\u67E5\u6D4F\u89C8\u5668\u7684\u9EA6\u514B\u98CE\u6743\u9650\u3002", connecting: "\u6B63\u5728\u5EFA\u7ACB\u8BED\u97F3\u8FDE\u63A5\uFF0C\u51C6\u5907\u597D\u540E\u5C31\u53EF\u4EE5\u5F00\u53E3\u3002", live: textOnly ? "\u65E0\u9EA6\u6A21\u5F0F\uFF1A\u5916\u6559\u7167\u5E38\u8BED\u97F3\u56DE\u590D\uFF0C\u8BF7\u5728\u4E0B\u65B9\u6253\u5B57\u6216\u7528\u624B\u673A\u952E\u76D8\u8BED\u97F3\u8F93\u5165\u3002" : muted ? "\u9EA6\u514B\u98CE\u5DF2\u9759\u97F3\uFF0C\u53EF\u7EE7\u7EED\u4F7F\u7528\u6587\u5B57\u3002" : "\u76F4\u63A5\u5F00\u53E3\u5373\u53EF\uFF1B\u4F60\u8BF4\u8BDD\u65F6\u4F1A\u6253\u65AD\u5F53\u524D\u56DE\u590D\u3002", paused: "\u5DF2\u6682\u505C\uFF1A\u9EA6\u514B\u98CE\u3001\u64AD\u653E\u4E0E\u8BA1\u65F6\u5DF2\u505C\u6B62\uFF0C\u8BDD\u9898\u4E0A\u4E0B\u6587\u4FDD\u7559\u4E2D\u3002\u70B9\u300C\u7EE7\u7EED\u7EC3\u4E60\u300D\u63A5\u7740\u521A\u624D\u7684\u8BDD\u9898\u804A\u3002", stopping: "\u6B63\u5728\u4FDD\u5B58\u672C\u6B21\u5B57\u5E55\u5E76\u91CA\u653E\u9EA6\u514B\u98CE\u3002" }[phase])), (phase === "connecting" || phase === "permission" || phase === "stopping" || link === "pending") && /* @__PURE__ */ React.createElement("progress", { className: "es-progress", "aria-label": t(stateLabel) }), /* @__PURE__ */ React.createElement("div", { className: "es-hero-bottom" }, /* @__PURE__ */ React.createElement("div", { className: "es-actions" }, !active ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Btn, { variant: "primary", icon: settings.hasKey ? "mic" : "key", disabled: !ready, onClick: () => start(false) }, t(settings.hasKey ? "\u5F00\u59CB\u8BED\u97F3\u7EC3\u4E60" : "\u914D\u7F6E\u8BED\u97F3\u8FDE\u63A5"), /* @__PURE__ */ React.createElement(Icon, { name: "arrow", size: 14 })), settings.hasKey && settings.provider !== "tokenhub" && /* @__PURE__ */ React.createElement(Btn, { variant: "plain", icon: "keyboard", disabled: !ready, onClick: () => start(true) }, t("\u65E0\u9EA6\u6587\u5B57\u7EC3\u4E60"))) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Btn, { icon: "stop", variant: "primary", disabled: phase === "stopping", onClick: end }, t(live || phase === "paused" ? "\u7ED3\u675F\u5E76\u4FDD\u5B58" : "\u53D6\u6D88\u8FDE\u63A5")), (live || phase === "paused") && /* @__PURE__ */ React.createElement(Btn, { icon: phase === "paused" ? "play" : "pause", variant: phase === "paused" ? "soft" : "plain", onClick: phase === "paused" ? resume : pause }, t(phase === "paused" ? "\u7EE7\u7EED\u7EC3\u4E60" : "\u6682\u505C")), live && !textOnly && /* @__PURE__ */ React.createElement(Btn, { icon: muted ? "mute" : "mic", "aria-pressed": muted, onClick: mute }, t(muted ? "\u5F00\u542F\u9EA6\u514B\u98CE" : "\u9759\u97F3")), live && /* @__PURE__ */ React.createElement(Btn, { icon: "stop", variant: "flat", onClick: interrupt }, t("\u6253\u65AD\u56DE\u590D")))), live && !textOnly && /* @__PURE__ */ React.createElement("meter", { min: "0", max: "1", value: muted ? 0 : level, "aria-label": t("\u9EA6\u514B\u98CE\u8F93\u5165\u97F3\u91CF"), title: t("\u9EA6\u514B\u98CE\u8F93\u5165\u97F3\u91CF") })), (live || phase === "paused") && /* @__PURE__ */ React.createElement("small", { className: "es-footnote" }, t("\u5207\u6362 DSH \u9875\u9762\u4E0D\u4F1A\u7ED3\u675F\u901A\u8BDD\uFF1B\u53EF\u5728\u60AC\u6D6E\u7A97\u9759\u97F3\u3001\u6682\u505C\u6216\u7ED3\u675F\u3002")), !active && /* @__PURE__ */ React.createElement("small", { className: "es-footnote" }, !ready ? t(stateLabel) : settings.hasKey ? settings.provider === "tokenhub" ? t("\u5F00\u59CB\u540E\uFF0C\u9EA6\u514B\u98CE\u97F3\u9891\u4F1A\u53D1\u9001\u81F3\u817E\u8BAF\u4E91 TokenHub\uFF08\u6DF7\u5143 Hy Realtime\uFF0C\u97F3\u8272 f1\uFF09\u3002\u672C\u6B21\u9644\u5E26 {count} \u6761\u804A\u5929\u6458\u5F55\uFF0C\u4EC5\u4F7F\u7528\u4E00\u6B21\uFF1B\u5B57\u5E55\u4FDD\u5B58\u5728\u672C\u673A\u3002", { count: excerpt.length }) : t("\u5F00\u59CB\u540E\uFF0C\u9EA6\u514B\u98CE\u97F3\u9891\u4F1A\u53D1\u9001\u81F3\u767E\u70BC\uFF08{region}\uFF09\u3002\u672C\u6B21\u9644\u5E26 {count} \u6761\u804A\u5929\u6458\u5F55\uFF0C\u4EC5\u4F7F\u7528\u4E00\u6B21\uFF1B\u5B57\u5E55\u4FDD\u5B58\u5728\u672C\u673A\u3002", { region: t(settings.region === "sg" ? "\u65B0\u52A0\u5761" : "\u5317\u4EAC"), count: excerpt.length }) : settings.provider === "tokenhub" ? t("\u9700\u8981\u817E\u8BAF\u4E91 TokenHub API Key\uFF1B\u53EF\u5728\u8BBE\u7F6E\u4E2D\u5207\u56DE\u767E\u70BC\u5343\u95EE") : t("\u9700\u8981\u767E\u70BC API Key\uFF1B\u4E0B\u65B9\u5212\u8BCD\u793A\u4F8B\u4E0D\u9700\u8981\u5BC6\u94A5\u3002"), compact && settings.hasKey && /* @__PURE__ */ React.createElement("span", null, " ", t("\u5EFA\u8BAE\u4F69\u6234\u8033\u673A\uFF0C\u53EF\u51CF\u5C11\u5916\u653E\u56DE\u58F0\u3002")), ready && settings.provider !== "tokenhub" && settings.webSearch !== false && settings.webSearchSupported && /* @__PURE__ */ React.createElement("span", { className: "es-search-badge" }, /* @__PURE__ */ React.createElement(Icon, { name: "search", size: 12 }), t("\u8054\u7F51\u641C\u7D22\u5DF2\u5F00\u542F \xB7 \u6309\u9700\u641C\u7D22")))), (active || messages.length > 0) && /* @__PURE__ */ React.createElement("section", { className: "es-card es-pad" }, /* @__PURE__ */ React.createElement(Head, { over: "TRANSCRIPT", title: live || phase === "paused" ? "\u5B9E\u65F6\u5B57\u5E55" : "\u672C\u6B21\u5B57\u5E55", aside: /* @__PURE__ */ React.createElement("span", { className: "es-meta" }, live ? t(responding ? "\u6B63\u5728\u63A5\u6536\u56DE\u590D" : "\u7B49\u5F85\u8F93\u5165") : phase === "paused" ? t("\u5DF2\u6682\u505C") : "", cost > 0 ? " \xB7 " + t("\u672C\u6B21\u4F30\u7B97\uFF1A\xA5") + cost.toFixed(4) : "") }), /* @__PURE__ */ React.createElement("div", { className: "es-captions", ref: captionBox, onScroll: (e) => {
      const el = e.currentTarget;
      follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
    } }, transcript(messages)), (live || phase === "paused") && /* @__PURE__ */ React.createElement("form", { className: "es-inputrow", onSubmit: sendText }, /* @__PURE__ */ React.createElement("input", { "aria-label": t("\u4E5F\u53EF\u4EE5\u8F93\u5165\u82F1\u6587\u2026"), placeholder: phase === "paused" ? t("\u5DF2\u6682\u505C\uFF0C\u70B9\u51FB\u300C\u7EE7\u7EED\u300D\u6062\u590D\u5BF9\u8BDD\u2026") : t("\u4E5F\u53EF\u4EE5\u8F93\u5165\u82F1\u6587\u2026"), value: typing, disabled: phase === "paused", maxLength: 2e3, onChange: (e) => setTyping(e.target.value) }), /* @__PURE__ */ React.createElement("button", { className: "es-btn", disabled: !live || !typing.trim() || !!busy, type: "submit" }, /* @__PURE__ */ React.createElement(Icon, { name: "send" }), t("\u53D1\u9001")))), /* @__PURE__ */ React.createElement("section", { className: "es-card es-sample es-pad" }, /* @__PURE__ */ React.createElement(Head, { over: "PHRASE LAB", title: "\u4E92\u52A8\u793A\u4F8B", aside: /* @__PURE__ */ React.createElement("span", { className: "es-label" }, t(compact ? "\u70B9\u8BCD\u67E5\u91CA\u4E49\uFF0C\u5E95\u90E8\u53EF\u4E00\u952E\u6269\u6210\u77ED\u8BED" : "\u70B9\u51FB\u5355\u8BCD\uFF0C\u62D6\u9009\u77ED\u8BED")) }), /* @__PURE__ */ React.createElement("div", { className: "es-quote" }, /* @__PURE__ */ React.createElement(Icon, { name: "quote", size: 22 }), /* @__PURE__ */ React.createElement("p", { lang: "en" }, /* @__PURE__ */ React.createElement(Sentence, { text: SAMPLE, onPick: pick, example: true })), /* @__PURE__ */ React.createElement("button", { className: "es-textbutton", onClick: () => setTranslated(!translated), "aria-expanded": translated }, t(translated ? "\u6536\u8D77\u53C2\u8003\u8BD1\u6587" : "\u5C55\u5F00\u53C2\u8003\u8BD1\u6587"), /* @__PURE__ */ React.createElement(Icon, { name: "chevron", size: 13 })), translated && /* @__PURE__ */ React.createElement("div", { className: "es-translation", lang: "zh" }, "\u8BA9\u6211\u4EEC\u60F3\u60F3\uFF0C\u8BE5\u600E\u4E48\u89E3\u51B3\u8FD9\u4E2A\u95EE\u9898\u3002")), /* @__PURE__ */ React.createElement("div", { className: "es-examples" }, /* @__PURE__ */ React.createElement("span", null, t("\u8BD5\u8BD5\u8FD9\u4E09\u4E2A\u8868\u8FBE")), ["figure out", "address", "issue"].map((w) => /* @__PURE__ */ React.createElement("button", { key: w, type: "button", className: "es-chip", onClick: (e) => pick(w, SAMPLE, e.currentTarget) }, w, /* @__PURE__ */ React.createElement(Icon, { name: "arrow", size: 12 })))))), /* @__PURE__ */ React.createElement("aside", { className: "es-stream" }, /* @__PURE__ */ React.createElement("section", { className: "es-card es-pad" }, /* @__PURE__ */ React.createElement(Head, { over: "TOPIC", title: "\u672C\u6B21\u8BDD\u9898", aside: /* @__PURE__ */ React.createElement("span", { className: "es-heading-icon" }, /* @__PURE__ */ React.createElement(Icon, { name: "topic" })) }), /* @__PURE__ */ React.createElement("input", { className: "es-topic-input", "aria-label": t("\u672C\u6B21\u8BDD\u9898"), value: topic, maxLength: 300, disabled: active, onChange: (e) => setTopic(e.target.value), placeholder: t("\u5199\u4E0B\u60F3\u7EC3\u4E60\u7684\u8BDD\u9898") }), /* @__PURE__ */ React.createElement("div", { className: "es-chips" }, ["\u81EA\u7531\u5BF9\u8BDD", "\u5496\u5561\u5E97\u70B9\u5355", "\u5DE5\u4F5C\u6C9F\u901A", "\u65C5\u884C\u95EE\u8DEF"].map((x) => /* @__PURE__ */ React.createElement("button", { type: "button", disabled: active, key: x, className: "es-chip" + ((topic || t("\u81EA\u7531\u5BF9\u8BDD")) === t(x) ? " es-chosen" : ""), "aria-pressed": (topic || t("\u81EA\u7531\u5BF9\u8BDD")) === t(x), onClick: () => setTopic(t(x)) }, t(x)))), /* @__PURE__ */ React.createElement("details", { className: "es-context" }, /* @__PURE__ */ React.createElement("summary", null, /* @__PURE__ */ React.createElement(Icon, { name: "link", size: 15 }), t("\u6DFB\u52A0\u804A\u5929\u6458\u5F55"), !!excerpt.length && /* @__PURE__ */ React.createElement("span", { className: "es-count" }, excerpt.length), /* @__PURE__ */ React.createElement(Icon, { name: "chevron", size: 14 })), /* @__PURE__ */ React.createElement("p", { className: "es-help" }, t("\u4ECE DSH \u804A\u5929\u4E2D\u641C\u7D22\uFF0C\u53EA\u6709\u4F60\u9009\u4E2D\u7684\u6458\u5F55\u4F1A\u4F5C\u4E3A\u672C\u6B21\u8BDD\u9898\u7D20\u6750\u3002")), /* @__PURE__ */ React.createElement("form", { className: "es-inputrow", onSubmit: (e) => {
      e.preventDefault();
      search();
    } }, /* @__PURE__ */ React.createElement("input", { value: query, onChange: (e) => {
      setQuery(e.target.value);
      ++searchTicket.current;
      setResults(null);
      setSearching(false);
    }, maxLength: 150, disabled: active, "aria-label": t("\u641C\u7D22\u804A\u5929\u5173\u952E\u8BCD"), placeholder: t("\u641C\u7D22\u804A\u5929\u5173\u952E\u8BCD") }), /* @__PURE__ */ React.createElement("button", { type: "submit", className: "es-btn", title: t("\u641C\u7D22"), "aria-label": t("\u641C\u7D22"), disabled: !ready || active || searching || !query.trim() }, /* @__PURE__ */ React.createElement(Icon, { name: "search" }))), searching && /* @__PURE__ */ React.createElement("progress", { className: "es-progress", "aria-label": t("\u641C\u7D22\u4E2D\u2026") }), " ", results && /* @__PURE__ */ React.createElement("div", { className: "es-searchlist" }, results.length === 0 && /* @__PURE__ */ React.createElement("p", { className: "es-muted" }, t("\u6CA1\u6709\u627E\u5230\u5339\u914D\u7684\u6458\u5F55\u3002")), results.map((x, i) => /* @__PURE__ */ React.createElement("label", { className: "es-excerpt", key: i }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", disabled: active, checked: excerpt.some((y) => exKey(y) === exKey(x)), onChange: () => choose(x) }), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("b", null, x.title), /* @__PURE__ */ React.createElement("small", null, x.snippet))))), excerpt.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "es-picked" }, /* @__PURE__ */ React.createElement("b", null, t("\u5DF2\u9009\u62E9\u6458\u5F55")), excerpt.map((x, i) => /* @__PURE__ */ React.createElement("div", { key: i }, /* @__PURE__ */ React.createElement("span", null, x.title), /* @__PURE__ */ React.createElement(Btn, { icon: "close", variant: "icononly", disabled: active, title: t("\u79FB\u9664"), "aria-label": t("\u79FB\u9664"), onClick: () => choose(x) })))))), /* @__PURE__ */ React.createElement("section", { className: "es-card es-pad es-notebook" }, /* @__PURE__ */ React.createElement(Head, { over: "NOTEBOOK", title: "\u6700\u8FD1\u751F\u8BCD", aside: /* @__PURE__ */ React.createElement("span", { className: "es-heading-icon" }, /* @__PURE__ */ React.createElement(Icon, { name: "bookmark" })) }), rows.length ? /* @__PURE__ */ React.createElement("div", { className: "es-miniwords" }, rows.slice(0, 3).map((w) => /* @__PURE__ */ React.createElement("button", { type: "button", key: w.word, onClick: (e) => pick(w.word, w.sentence || w.example || "", e.currentTarget) }, /* @__PURE__ */ React.createElement("strong", null, w.word), /* @__PURE__ */ React.createElement("span", null, w.meaning)))) : /* @__PURE__ */ React.createElement("p", { className: "es-help" }, t("\u5C1A\u65E0\u751F\u8BCD\u3002\u70B9\u51FB\u793A\u4F8B\u4E2D\u7684\u5355\u8BCD\uFF0C\u5373\u53EF\u67E5\u770B\u91CA\u4E49\u5E76\u6536\u85CF\u3002")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "es-textbutton", onClick: () => navigate("words") }, t("\u5168\u90E8\u751F\u8BCD"), /* @__PURE__ */ React.createElement(Icon, { name: "arrow", size: 14 }))))), tab === "words" && /* @__PURE__ */ React.createElement("section", { className: "es-card es-pad" }, /* @__PURE__ */ React.createElement(Head, { over: "WORDBOOK", title: "\u6536\u85CF\u7684\u5355\u8BCD\u548C\u77ED\u8BED", aside: /* @__PURE__ */ React.createElement("span", { className: "es-count" }, rows.length) }), rows.length === 0 ? /* @__PURE__ */ React.createElement(Blank, { icon: "bookmark", title: "\u8FD8\u6CA1\u6709\u6536\u85CF\u7684\u8868\u8FBE", body: "\u524D\u5F80\u7EC3\u4E60\uFF0C\u70B9\u9009\u4E00\u4E2A\u82F1\u6587\u5355\u8BCD\u6216\u5212\u9009\u77ED\u8BED\uFF0C\u518D\u70B9\u51FB\u300C\u6536\u85CF\u300D\u3002", action: /* @__PURE__ */ React.createElement(Btn, { onClick: () => navigate("practice"), icon: "arrow" }, t("\u53BB\u8BD5\u8BD5\u5212\u8BCD")) }) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "es-filter" }, /* @__PURE__ */ React.createElement(Icon, { name: "search" }), /* @__PURE__ */ React.createElement("input", { placeholder: t("\u7B5B\u9009\u751F\u8BCD"), "aria-label": t("\u7B5B\u9009\u751F\u8BCD"), value: filter, onChange: (e) => setFilter(e.target.value) })), !rows.some((x) => `${x.word} ${x.meaning}`.toLowerCase().includes(filter.trim().toLowerCase())) && /* @__PURE__ */ React.createElement("p", { className: "es-help" }, t("\u672A\u627E\u5230\u5339\u914D\u7684\u751F\u8BCD\u3002")), rows.filter((x) => `${x.word} ${x.meaning}`.toLowerCase().includes(filter.trim().toLowerCase())).map((w) => /* @__PURE__ */ React.createElement("article", { className: "es-entry", key: w.word }, /* @__PURE__ */ React.createElement("div", { className: "es-entryhead" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { className: "es-wordtitle", type: "button", onClick: (e) => pick(w.word, w.sentence || w.example || "", e.currentTarget) }, w.word), " ", /* @__PURE__ */ React.createElement("span", { className: "es-meta" }, w.phonetic)), /* @__PURE__ */ React.createElement("div", { className: "es-actions" }, /* @__PURE__ */ React.createElement(Btn, { variant: "icononly", icon: "audio", title: t("\u6717\u8BFB"), "aria-label": t("\u6717\u8BFB"), onClick: () => speak(w.word) }), removeBtn("removeWord", w.word, { word: w.word }))), /* @__PURE__ */ React.createElement("p", null, w.meaning), (w.sentence || w.example) && /* @__PURE__ */ React.createElement("div", { className: "es-original" }, /* @__PURE__ */ React.createElement(Sentence, { text: w.sentence || w.example, onPick: pick })))))), tab === "history" && /* @__PURE__ */ React.createElement("section", { className: "es-card es-pad" }, /* @__PURE__ */ React.createElement(Head, { over: "PRACTICE LOG", title: detail ? detail.title : "\u56DE\u987E\u672C\u673A\u4FDD\u5B58\u7684\u5BF9\u8BDD", aside: detail ? /* @__PURE__ */ React.createElement(Btn, { variant: "flat", icon: "back", onClick: () => {
      setReview("");
      setConfirm("");
      dismiss();
    } }, t("\u8FD4\u56DE\u5386\u53F2")) : /* @__PURE__ */ React.createElement("span", { className: "es-count" }, sessions.length) }), detail ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "es-meta" }, date(detail.at), " \xB7 ", clock(detail.duration || 0)), /* @__PURE__ */ React.createElement("div", { className: "es-history-chat" }, detail.messages?.length ? transcript(detail.messages) : t("\u6CA1\u6709\u5B57\u5E55"))) : sessions.length ? sessions.map((s) => /* @__PURE__ */ React.createElement("div", { key: s.id, className: "es-historyrow" }, /* @__PURE__ */ React.createElement("button", { className: "es-historylink", type: "button", onClick: () => {
      setReview(s.id);
      setConfirm("");
    } }, /* @__PURE__ */ React.createElement("span", { className: "es-historyglyph" }, /* @__PURE__ */ React.createElement(Icon, { name: "history" })), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("b", null, s.title), /* @__PURE__ */ React.createElement("small", null, date(s.at), " \xB7 ", clock(s.duration || 0), " \xB7 ", s.messages?.length || 0, " ", t("\u6761\u5B57\u5E55"))), /* @__PURE__ */ React.createElement(Icon, { name: "arrow", size: 15 })), removeBtn("removeSession", s.id, { id: s.id }))) : /* @__PURE__ */ React.createElement(Blank, { icon: "history", title: "\u8FD8\u6CA1\u6709\u7EC3\u4E60\u8BB0\u5F55", body: "\u5B8C\u6210\u4E00\u6B21\u6709\u5B57\u5E55\u7684\u8BED\u97F3\u7EC3\u4E60\u540E\uFF0C\u53EF\u4EE5\u5728\u8FD9\u91CC\u9010\u53E5\u56DE\u770B\u548C\u67E5\u8BCD\u3002", action: /* @__PURE__ */ React.createElement(Btn, { icon: "arrow", onClick: () => navigate("practice") }, t("\u53BB\u7EC3\u4E60")) })), tab === "settings" && /* @__PURE__ */ React.createElement("div", { className: "es-settings" }, /* @__PURE__ */ React.createElement("section", { className: "es-card es-pad" }, /* @__PURE__ */ React.createElement(Head, { over: "VOICE CONNECTION", title: "\u8BED\u97F3\u8FDE\u63A5" }), /* @__PURE__ */ React.createElement("div", { className: "es-chips", role: "group", "aria-label": t("\u8BED\u97F3\u670D\u52A1\u5546"), style: { marginBottom: 12 } }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "es-chip" + (settings.provider !== "tokenhub" ? " es-chosen" : ""), disabled: !ready || active || !!busy, onClick: () => switchProvider("dashscope") }, t("\u767E\u70BC \xB7 \u901A\u4E49\u5343\u95EE")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "es-chip" + (settings.provider === "tokenhub" ? " es-chosen" : ""), disabled: !ready || active || !!busy, onClick: () => switchProvider("tokenhub") }, t("\u817E\u8BAF\u4E91 \xB7 \u6DF7\u5143"))), settings.provider !== "tokenhub" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "es-keyhint" + (settings.hasKey ? " es-keyok" : "") }, /* @__PURE__ */ React.createElement(Icon, { name: settings.hasKey ? "check" : "key" }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, t(settings.hasKey ? "\u5DF2\u914D\u7F6E\u5BC6\u94A5" : "\u672A\u914D\u7F6E\u5BC6\u94A5")), /* @__PURE__ */ React.createElement("small", null, t(settings.hasKey ? "\u5728\u672C\u673A\u4FDD\u5B58\u5BC6\u94A5\uFF0C\u5BC6\u94A5\u4E0D\u4F1A\u56DE\u663E\u3002" : "\u5728\u963F\u91CC\u4E91\u767E\u70BC\u63A7\u5236\u53F0\uFF0C\u4E3A\u6240\u9009\u5730\u57DF\u521B\u5EFA API Key\uFF0C\u518D\u586B\u5165\u4E0B\u65B9\u3002")))), /* @__PURE__ */ React.createElement("form", { onSubmit: (e) => {
      e.preventDefault();
      job("settings", async () => {
        const p = { model: form.model.trim(), region: form.region, voice: voiceValue, workspace: form.workspace.trim(), webSearch: form.webSearch !== false, silenceDurationMs: form.silenceDurationMs ?? TURN_SILENCE_DEFAULT_MS };
        if (key.trim()) p.key = key.trim();
        const s = await req("settings", p);
        setSettings(s);
        setForm(s);
        setKey("");
        notify(t("\u8FDE\u63A5\u8BBE\u7F6E\u5DF2\u4FDD\u5B58\u3002"));
      });
    } }, /* @__PURE__ */ React.createElement("fieldset", { disabled: !ready || active || !!busy }, /* @__PURE__ */ React.createElement("label", { className: "es-field" }, t("\u767E\u70BC API Key"), /* @__PURE__ */ React.createElement("input", { type: "password", autoComplete: "off", spellCheck: false, value: key, maxLength: 8192, onChange: (e) => setKey(e.target.value), placeholder: t(settings.hasKey ? "\u7559\u7A7A\u4FDD\u7559\u73B0\u6709\u5BC6\u94A5" : "\u8F93\u5165 API Key") })), /* @__PURE__ */ React.createElement("label", { className: "es-field" }, t("\u5730\u57DF"), /* @__PURE__ */ React.createElement("select", { value: form.region, onChange: (e) => setForm({ ...form, region: e.target.value }) }, /* @__PURE__ */ React.createElement("option", { value: "cn" }, t("\u4E2D\u56FD\u5185\u5730\uFF08\u5317\u4EAC\uFF09")), /* @__PURE__ */ React.createElement("option", { value: "sg" }, t("\u56FD\u9645\uFF08\u65B0\u52A0\u5761\uFF09")))), /* @__PURE__ */ React.createElement("label", { className: "es-field" }, t("\u6A21\u578B"), /* @__PURE__ */ React.createElement("input", { value: form.model, spellCheck: false, required: true, maxLength: 100, onChange: (e) => setForm({ ...form, model: e.target.value }) })), /* @__PURE__ */ React.createElement("div", { className: "es-field" }, /* @__PURE__ */ React.createElement("label", { htmlFor: "es-voice-select" }, t("\u97F3\u8272")), /* @__PURE__ */ React.createElement("select", { id: "es-voice-select", value: voiceValue, disabled: !voiceValue, "aria-describedby": "es-voice-note", onChange: (e) => setForm({ ...form, voice: e.target.value }) }, !voiceValue && /* @__PURE__ */ React.createElement("option", { value: "" }, t("\u8BF7\u5148\u9009\u62E9\u652F\u6301\u7684\u6A21\u578B\u548C\u5730\u57DF\u3002")), voiceValue && !voiceCatalog.voices.some((v) => v.id === voiceValue) && /* @__PURE__ */ React.createElement("option", { value: voiceValue }, t("{voice}\uFF08\u5F53\u524D\u8BBE\u7F6E\uFF0C\u672A\u5217\u5728\u76EE\u5F55\u4E2D\uFF09", { voice: voiceValue })), voiceCatalog.voices.map(({ id, name }) => /* @__PURE__ */ React.createElement("option", { key: id, value: id }, id === name || (loc?.getLocale().active ?? "zh") !== "zh" ? id : `${name} \xB7 ${id}`))), /* @__PURE__ */ React.createElement("p", { id: "es-voice-note", className: "es-help" }, t(!voiceCatalog.voices.length ? "\u8BE5\u6A21\u578B\u548C\u5730\u57DF\u7EC4\u5408\u6682\u65E0\u97F3\u8272\u76EE\u5F55\u3002" : officialVoices?.key !== voiceKey && ready ? "\u6B63\u5728\u66F4\u65B0\u5B98\u65B9\u97F3\u8272\u2026" : voiceCatalog.source === "official" ? "\u5DF2\u540C\u6B65\u767E\u70BC\u5B98\u65B9\u97F3\u8272" : voiceCatalog.source === "cached" ? "\u6682\u672A\u66F4\u65B0\uFF0C\u663E\u793A\u6700\u8FD1\u83B7\u53D6\u7684\u5217\u8868" : "\u6682\u672A\u66F4\u65B0\uFF0C\u663E\u793A\u5185\u7F6E\u97F3\u8272"), " \xB7 ", /* @__PURE__ */ React.createElement("a", { href: VOICE_LIST_URL, target: "_blank", rel: "noopener noreferrer", className: "es-voice-doc" }, t("\u5B98\u65B9\u97F3\u8272\u5217\u8868"))), voiceValue && voiceValue !== form.voice && /* @__PURE__ */ React.createElement("p", { className: "es-help" }, t("\u539F\u9009\u97F3\u8272\u4E0D\u5728\u6B64\u76EE\u5F55\uFF0C\u4FDD\u5B58\u65F6\u5C06\u4F7F\u7528 {voice}\uFF1B\u4E5F\u53EF\u53E6\u9009\u3002", { voice: voiceValue }))), /* @__PURE__ */ React.createElement("label", { className: "es-switchrow es-web-search-setting" }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("b", null, t("\u8054\u7F51\u641C\u7D22")), /* @__PURE__ */ React.createElement("small", { id: "es-web-search-help" }, t(modelSupportsSearch(form.model) ? "\u6309\u9700\u67E5\u627E\u6700\u65B0\u4FE1\u606F\uFF1B\u666E\u901A\u53E3\u8BED\u7EC3\u4E60\u4E0D\u5FC5\u641C\u7D22\u3002\u5B9E\u9645\u8C03\u7528\u53EF\u80FD\u4EA7\u751F\u989D\u5916\u8D39\u7528\u3002\u4FDD\u5B58\u540E\uFF0C\u4E0B\u6B21\u7EC3\u4E60\u751F\u6548\u3002" : "\u5F53\u524D\u6A21\u578B\u4E0D\u652F\u6301\u767E\u70BC\u8054\u7F51\u641C\u7D22\u3002"))), /* @__PURE__ */ React.createElement("input", { type: "checkbox", role: "switch", "aria-label": t("\u8054\u7F51\u641C\u7D22"), "aria-describedby": "es-web-search-help", checked: modelSupportsSearch(form.model) && form.webSearch !== false, disabled: !modelSupportsSearch(form.model), onChange: (e) => setForm({ ...form, webSearch: e.target.checked }) })), /* @__PURE__ */ React.createElement("label", { className: "es-field" }, t("\u4E1A\u52A1\u7A7A\u95F4 ID\uFF08\u53EF\u9009\uFF09"), /* @__PURE__ */ React.createElement("input", { value: form.workspace, spellCheck: false, maxLength: 100, placeholder: t("\u4F7F\u7528\u9ED8\u8BA4\u4E1A\u52A1\u7A7A\u95F4"), onChange: (e) => setForm({ ...form, workspace: e.target.value }) })), /* @__PURE__ */ React.createElement("div", { className: "es-vad" }, /* @__PURE__ */ React.createElement("div", { className: "es-vad-head" }, /* @__PURE__ */ React.createElement("label", { htmlFor: "es-turn-silence" }, t("\u65AD\u53E5\u7B49\u5F85")), /* @__PURE__ */ React.createElement("output", { htmlFor: "es-turn-silence", className: "es-vad-value", "aria-hidden": "true" }, t("{seconds} \u79D2", { seconds: ((form.silenceDurationMs ?? TURN_SILENCE_DEFAULT_MS) / 1e3).toFixed(1) }))), /* @__PURE__ */ React.createElement("input", { id: "es-turn-silence", type: "range", min: TURN_SILENCE_MIN_MS, max: TURN_SILENCE_MAX_MS, step: TURN_SILENCE_STEP_MS, value: form.silenceDurationMs ?? TURN_SILENCE_DEFAULT_MS, "aria-describedby": "es-turn-help", "aria-valuetext": t("{seconds} \u79D2", { seconds: ((form.silenceDurationMs ?? TURN_SILENCE_DEFAULT_MS) / 1e3).toFixed(1) }), onChange: (e) => setForm({ ...form, silenceDurationMs: e.target.valueAsNumber }) }), /* @__PURE__ */ React.createElement("div", { className: "es-vad-scale", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("span", null, t("\u63A5\u8BDD\u66F4\u5FEB")), /* @__PURE__ */ React.createElement("span", null, t("\u591A\u7559\u4E00\u70B9\u505C\u987F"))), /* @__PURE__ */ React.createElement("p", { id: "es-turn-help", className: "es-help" }, t("\u505C\u987F\u8FBE\u5230\u8FD9\u4E2A\u65F6\u957F\uFF0C\u6A21\u578B\u624D\u4F1A\u5224\u65AD\u4F60\u8BF4\u5B8C\u3002\u8C03\u957F\u53EF\u51CF\u5C11\u627E\u8BCD\u65F6\u88AB\u6253\u65AD\uFF1B\u4FDD\u5B58\u540E\u4ECE\u4E0B\u4E00\u6B21\u7EC3\u4E60\u751F\u6548\u3002"))), /* @__PURE__ */ React.createElement("div", { className: "es-actions" }, /* @__PURE__ */ React.createElement("button", { type: "submit", className: "es-btn es-primary", disabled: !voiceValue }, t(busy === "settings" ? "\u6B63\u5728\u4FDD\u5B58\u2026" : "\u4FDD\u5B58\u8FDE\u63A5\u8BBE\u7F6E")), settings.hasKey && (confirm === "key" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Btn, { variant: "danger", onClick: () => job("key", async () => {
      const s = await req("settings", { clearKey: true });
      setSettings(s);
      setKey("");
      setConfirm("");
      notify(t("\u5DF2\u6E05\u9664\u63D2\u4EF6\u4FDD\u5B58\u7684\u5BC6\u94A5\uFF1B\u73AF\u5883\u5BC6\u94A5\u4ECD\u53EF\u751F\u6548\u3002"));
    }) }, t("\u786E\u8BA4\u6E05\u9664\u5BC6\u94A5")), /* @__PURE__ */ React.createElement(Btn, { variant: "flat", onClick: () => setConfirm("") }, t("\u53D6\u6D88"))) : /* @__PURE__ */ React.createElement(Btn, { variant: "flat", onClick: () => setConfirm("key") }, t("\u6E05\u9664\u4FDD\u5B58\u7684\u5BC6\u94A5"))))))) : /* @__PURE__ */ React.createElement("div", { className: "es-hy-form" }, /* @__PURE__ */ React.createElement("div", { className: "es-keyhint" + (settings.hasKey ? " es-keyok" : "") }, /* @__PURE__ */ React.createElement(Icon, { name: settings.hasKey ? "check" : "key" }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, t(settings.hasKey ? "\u5DF2\u914D\u7F6E\u5BC6\u94A5" : "\u672A\u914D\u7F6E\u5BC6\u94A5")), /* @__PURE__ */ React.createElement("small", null, t("\u5728\u817E\u8BAF\u4E91 TokenHub \u63A7\u5236\u53F0\u83B7\u53D6 API Key \u540E\u586B\u5165\u4E0B\u65B9\uFF08\u4E0E\u767E\u70BC\u5BC6\u94A5\u5206\u5F00\u4FDD\u5B58\uFF09\u3002")))), /* @__PURE__ */ React.createElement("form", { onSubmit: (e) => {
      e.preventDefault();
      job("hySettings", async () => {
        const p = { provider: "tokenhub", hyVad: form.hyVad || "server_duplex_vad", hySpeculation: form.hySpeculation === true, hySearch: form.hySearch === true };
        if (key.trim()) p.key = key.trim();
        const s = await req("settings", p);
        setSettings(s);
        setForm(s);
        setKey("");
        notify(t("\u6DF7\u5143\u53C2\u6570\u5DF2\u4FDD\u5B58\u3002"));
      });
    } }, /* @__PURE__ */ React.createElement("fieldset", { disabled: !ready || active || !!busy }, /* @__PURE__ */ React.createElement("label", { className: "es-field" }, t("\u817E\u8BAF\u4E91 TokenHub API Key"), /* @__PURE__ */ React.createElement("input", { type: "password", autoComplete: "off", spellCheck: false, value: key, maxLength: 8192, onChange: (e) => setKey(e.target.value), placeholder: t(settings.hasKey ? "\u7559\u7A7A\u4FDD\u7559\u73B0\u6709\u5BC6\u94A5" : "\u8F93\u5165 API Key") })), /* @__PURE__ */ React.createElement("label", { className: "es-field" }, t("\u65AD\u53E5\u65B9\u5F0F\uFF08\u6DF7\u5143\uFF09"), /* @__PURE__ */ React.createElement("select", { value: form.hyVad || "server_duplex_vad", onChange: (e) => setForm({ ...form, hyVad: e.target.value }) }, /* @__PURE__ */ React.createElement("option", { value: "server_duplex_vad" }, t("\u8BED\u4E49\u53CC\u5DE5\u65AD\u53E5\uFF08\u63A8\u8350\uFF0C\u51CF\u5C11\u62A2\u8BDD\uFF09")), /* @__PURE__ */ React.createElement("option", { value: "server_vad" }, t("\u666E\u901A\u670D\u52A1\u7AEF\u65AD\u53E5")))), /* @__PURE__ */ React.createElement("div", { className: "es-keyhint" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, t("\u5F53\u524D\u5F00\u653E\u97F3\u8272\uFF1Af1\uFF08\u901A\u7528\u5973\u58F0\uFF09")), /* @__PURE__ */ React.createElement("small", null, t("\u6DF7\u5143 B \u7AEF\u5F53\u524D\u4EC5\u5F00\u653E f1 \u97F3\u8272\u3002")))), /* @__PURE__ */ React.createElement("label", { className: "es-switchrow es-web-search-setting" }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("b", null, t("\u505C\u987F\u9884\u63A8\u7406\uFF08\u9ED8\u8BA4\u5173\u95ED\uFF0C\u7701\u94B1\uFF09")), /* @__PURE__ */ React.createElement("small", null, t("\u5173\u95ED\u540E\u53EA\u5728\u4F60\u5B8C\u6574\u8BF4\u5B8C\u624D\u63A8\u7406\u3002\u5F00\u542F\u540E\u9996\u5305\u66F4\u5FEB\uFF0C\u4F46\u4F60\u505C\u987F\u65F6\u63D0\u524D\u89E6\u53D1\u53C8\u88AB\u64A4\u9500\u7684\u63A8\u7406\u540C\u6837\u6263\u8D39\u3002"))), /* @__PURE__ */ React.createElement("input", { type: "checkbox", role: "switch", checked: form.hySpeculation === true, onChange: (e) => setForm({ ...form, hySpeculation: e.target.checked }) })), /* @__PURE__ */ React.createElement("label", { className: "es-switchrow es-web-search-setting" }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("b", null, t("\u6DF7\u5143\u6258\u7BA1\u8054\u7F51\u641C\u7D22\uFF08\u9ED8\u8BA4\u5173\u95ED\uFF09")), /* @__PURE__ */ React.createElement("small", null, t("\u5F00\u542F\u540E\u6309 \xA50.026/\u6B21\u989D\u5916\u8BA1\u8D39\uFF1B\u666E\u901A\u53E3\u8BED\u7EC3\u4E60\u5EFA\u8BAE\u4FDD\u6301\u5173\u95ED\u3002"))), /* @__PURE__ */ React.createElement("input", { type: "checkbox", role: "switch", checked: form.hySearch === true, onChange: (e) => setForm({ ...form, hySearch: e.target.checked }) })), /* @__PURE__ */ React.createElement("div", { className: "es-actions" }, /* @__PURE__ */ React.createElement("button", { type: "submit", className: "es-btn es-primary" }, t(busy === "hySettings" ? "\u6B63\u5728\u4FDD\u5B58\u2026" : "\u4FDD\u5B58\u8FDE\u63A5\u8BBE\u7F6E")), settings.hasKey && (confirm === "key" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Btn, { variant: "danger", onClick: () => job("hyKeyClear", async () => {
      const s = await req("settings", { provider: "tokenhub", clearKey: true });
      setSettings(s);
      setKey("");
      setConfirm("");
      notify(t("\u5DF2\u6E05\u9664\u63D2\u4EF6\u4FDD\u5B58\u7684\u5BC6\u94A5\uFF1B\u73AF\u5883\u5BC6\u94A5\u4ECD\u53EF\u751F\u6548\u3002"));
    }) }, t("\u786E\u8BA4\u6E05\u9664\u5BC6\u94A5")), /* @__PURE__ */ React.createElement(Btn, { variant: "flat", onClick: () => setConfirm("") }, t("\u53D6\u6D88"))) : /* @__PURE__ */ React.createElement(Btn, { variant: "flat", onClick: () => setConfirm("key") }, t("\u6E05\u9664\u4FDD\u5B58\u7684\u5BC6\u94A5")))), /* @__PURE__ */ React.createElement("p", { className: "es-help" }, t("\u5728\u8BBE\u7F6E\u4E2D\u4FDD\u5B58\u540E\uFF0C\u6DF7\u5143\u4E0B\u6B21\u7EC3\u4E60\u751F\u6548\u3002"), " ", t("\u6DF7\u5143\u6309 Token \u8BA1\u8D39\uFF0C\u8BED\u97F3\u4E0E\u5B57\u5E55\u5747\u8BA1\u5165\u7528\u91CF\u3002"))))), active && /* @__PURE__ */ React.createElement("p", { className: "es-help" }, t("\u7ED3\u675F\u5F53\u524D\u7EC3\u4E60\u540E\u53EF\u4FEE\u6539\u8FDE\u63A5\u3002"))), /* @__PURE__ */ React.createElement("section", { className: "es-card es-pad" }, /* @__PURE__ */ React.createElement(Head, { over: "AI LOOKUP", title: "AI \u91CA\u4E49\u6A21\u578B" }), /* @__PURE__ */ React.createElement("p", { className: "es-help es-ai-help" }, t("\u53EA\u5F71\u54CD\u5212\u8BCD AI \u91CA\u4E49\uFF0C\u4E0D\u4F1A\u66F4\u6539\u8BED\u97F3\u8FDE\u63A5\u6216 DSH \u9ED8\u8BA4\u6A21\u578B\u3002\u7EC3\u4E60\u4E2D\u4E5F\u53EF\u4FDD\u5B58\u3002")), /* @__PURE__ */ React.createElement("form", { onSubmit: saveExplainSettings }, /* @__PURE__ */ React.createElement("fieldset", { disabled: !ready || !!busy }, /* @__PURE__ */ React.createElement("label", { className: "es-field" }, t("\u6A21\u578B\u6765\u6E90"), /* @__PURE__ */ React.createElement("select", { value: explainMode, onChange: (e) => changeExplainMode(e.target.value) }, /* @__PURE__ */ React.createElement("option", { value: "default" }, t("\u8DDF\u968F DSH \u9ED8\u8BA4\u6A21\u578B")), /* @__PURE__ */ React.createElement("option", { value: "manual" }, t("\u624B\u52A8\u6307\u5B9A")))), explainMode === "default" && /* @__PURE__ */ React.createElement(React.Fragment, null, llmCatalogLoading && !llmCatalog && /* @__PURE__ */ React.createElement("p", { className: "es-help" }, t("\u6B63\u5728\u8BFB\u53D6 DSH \u9ED8\u8BA4\u6A21\u578B\u2026")), llmCatalog && defaultExplainLabel && /* @__PURE__ */ React.createElement("p", { className: "es-help" }, t("\u5F53\u524D DSH \u9ED8\u8BA4\u6A21\u578B\uFF1A{model}", { model: defaultExplainLabel })), llmCatalog && !defaultExplainLabel && /* @__PURE__ */ React.createElement("p", { className: "es-help" }, t("DSH \u5F53\u524D\u672A\u914D\u7F6E\u9ED8\u8BA4\u6A21\u578B\uFF1B\u8BF7\u9009\u62E9\u624B\u52A8\u6307\u5B9A\u3002"))), explainMode === "manual" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "es-twocol" }, /* @__PURE__ */ React.createElement("label", { className: "es-field" }, t("Provider"), /* @__PURE__ */ React.createElement("select", { value: form.explainProvider || "", onChange: (e) => changeExplainProvider(e.target.value) }, !form.explainProvider && /* @__PURE__ */ React.createElement("option", { value: "" }, t(explainProviders.length ? "\u8BF7\u9009\u62E9 Provider" : llmCatalogLoading || !llmCatalog && !llmCatalogError ? "\u6B63\u5728\u8BFB\u53D6\u6A21\u578B\u76EE\u5F55\u2026" : "\u6682\u65E0\u53EF\u9009 Provider")), form.explainProvider && !explainProviders.some((p) => p.id === form.explainProvider) && /* @__PURE__ */ React.createElement("option", { value: form.explainProvider }, t("{value}\uFF08\u5F53\u524D\u8BBE\u7F6E\uFF0C\u672A\u5217\u5728\u76EE\u5F55\u4E2D\uFF09", { value: form.explainProvider })), explainProviders.map((p) => /* @__PURE__ */ React.createElement("option", { key: p.id, value: p.id }, p.name && p.name !== p.id ? `${p.name} \xB7 ${p.id}` : p.id)))), /* @__PURE__ */ React.createElement("label", { className: "es-field" }, t("\u6A21\u578B"), /* @__PURE__ */ React.createElement("select", { value: form.explainModel || "", onChange: (e) => changeExplainModel(e.target.value), disabled: !form.explainProvider }, !form.explainModel && /* @__PURE__ */ React.createElement("option", { value: "" }, t(!form.explainProvider ? "\u8BF7\u5148\u9009\u62E9 Provider" : llmCatalogLoading || !llmCatalog && !llmCatalogError ? "\u6B63\u5728\u8BFB\u53D6\u6A21\u578B\u76EE\u5F55\u2026" : explainModels.length ? "\u8BF7\u9009\u62E9\u6A21\u578B" : "\u6682\u65E0\u53EF\u9009\u6A21\u578B")), form.explainModel && !explainModels.some((m) => m.id === form.explainModel) && /* @__PURE__ */ React.createElement("option", { value: form.explainModel }, t("{value}\uFF08\u5F53\u524D\u8BBE\u7F6E\uFF0C\u672A\u5217\u5728\u76EE\u5F55\u4E2D\uFF09", { value: form.explainModel })), explainModels.map((m) => /* @__PURE__ */ React.createElement("option", { key: m.id, value: m.id }, m.name && m.name !== m.id ? `${m.name} \xB7 ${m.id}` : m.id))))), /* @__PURE__ */ React.createElement("label", { className: "es-field" }, t("\u63A8\u7406\u5F3A\u5EA6"), /* @__PURE__ */ React.createElement("select", { value: form.explainReasoningEffort || "", onChange: (e) => setForm({ ...form, explainReasoningEffort: e.target.value }), disabled: !!currentExplainInfo?.loading }, /* @__PURE__ */ React.createElement("option", { value: "" }, currentExplainInfo?.defaultEffort ? t("\u4F7F\u7528\u6A21\u578B\u9ED8\u8BA4\u503C\uFF08{effort}\uFF09", { effort: currentExplainInfo.defaultEffort }) : t("\u4F7F\u7528\u6A21\u578B\u9ED8\u8BA4\u503C")), explainEfforts.map((e) => /* @__PURE__ */ React.createElement("option", { key: e.id, value: e.id }, e.name && e.name !== e.id ? `${e.name} \xB7 ${e.id}` : e.id)), form.explainReasoningEffort && !explainEfforts.some((e) => e.id === form.explainReasoningEffort) && /* @__PURE__ */ React.createElement("option", { value: form.explainReasoningEffort }, t("{value}\uFF08\u5F53\u524D\u8BBE\u7F6E\uFF0C\u672A\u5217\u5728\u76EE\u5F55\u4E2D\uFF09", { value: form.explainReasoningEffort })))), currentExplainInfo?.loading && /* @__PURE__ */ React.createElement("p", { className: "es-help" }, t("\u6B63\u5728\u8BFB\u53D6\u63A8\u7406\u5F3A\u5EA6\u2026")), currentExplainInfo && !currentExplainInfo.loading && !currentExplainInfo.error && explainEfforts.length === 0 && /* @__PURE__ */ React.createElement("p", { className: "es-help" }, t("\u6B64\u6A21\u578B\u672A\u63D0\u4F9B\u53EF\u9009\u7684\u63A8\u7406\u5F3A\u5EA6\uFF0C\u5C06\u4F7F\u7528\u6A21\u578B\u9ED8\u8BA4\u503C\u3002")), currentExplainInfo?.error && /* @__PURE__ */ React.createElement("p", { className: "es-help es-ai-error" }, t("\u65E0\u6CD5\u8BFB\u53D6\u6B64\u6A21\u578B\u7684\u63A8\u7406\u5F3A\u5EA6\u9009\u9879\uFF0C\u5C06\u4F7F\u7528\u6A21\u578B\u9ED8\u8BA4\u503C\u3002"))), llmCatalogError && /* @__PURE__ */ React.createElement("p", { className: "es-help es-ai-error" }, t("\u65E0\u6CD5\u8BFB\u53D6 DSH \u6A21\u578B\u76EE\u5F55\uFF1A{error}", { error: llmCatalogError }), " ", /* @__PURE__ */ React.createElement("button", { type: "button", className: "es-textbutton", onClick: loadLlmCatalog }, t("\u91CD\u8BD5"))), /* @__PURE__ */ React.createElement("div", { className: "es-actions" }, /* @__PURE__ */ React.createElement("button", { type: "submit", className: "es-btn es-primary", disabled: !ready || explainMode === "manual" && (!form.explainProvider || !form.explainModel) }, t(busy === "explainSettings" ? "\u6B63\u5728\u4FDD\u5B58\u2026" : "\u4FDD\u5B58 AI \u91CA\u4E49\u8BBE\u7F6E")))))), /* @__PURE__ */ React.createElement("section", { className: "es-card es-pad" }, /* @__PURE__ */ React.createElement(Head, { over: "LEARNER PROFILE", title: "\u5B66\u4E60\u6863\u6848" }), /* @__PURE__ */ React.createElement("form", { onSubmit: saveProfile }, /* @__PURE__ */ React.createElement("fieldset", { disabled: !ready || !!busy }, /* @__PURE__ */ React.createElement("label", { className: "es-field" }, t("\u6C34\u5E73"), /* @__PURE__ */ React.createElement("input", { placeholder: t("\u4F8B\u5982\uFF1AB1 / \u4E2D\u7EA7"), value: profile.level || "", onChange: (e) => setProfile({ ...profile, level: e.target.value }), maxLength: 80 })), /* @__PURE__ */ React.createElement("label", { className: "es-field" }, t("\u5B66\u4E60\u76EE\u6807"), /* @__PURE__ */ React.createElement("textarea", { value: profile.goal || "", onChange: (e) => setProfile({ ...profile, goal: e.target.value }), maxLength: 300, placeholder: t("\u4F8B\u5982\uFF1A\u7528\u82F1\u8BED\u4E3B\u6301\u6BCF\u5468\u4F8B\u4F1A") })), /* @__PURE__ */ React.createElement("label", { className: "es-field" }, t("\u7EC3\u4E60\u504F\u597D"), /* @__PURE__ */ React.createElement("textarea", { value: profile.notes || "", onChange: (e) => setProfile({ ...profile, notes: e.target.value }), maxLength: 1e3, placeholder: t("\u4F8B\u5982\uFF1A\u8BF7\u5728\u6211\u8BF4\u5B8C\u540E\u7EA0\u6B63\u65F6\u6001") })), /* @__PURE__ */ React.createElement("button", { type: "submit", className: "es-btn es-primary" }, t(busy === "profile" ? "\u6B63\u5728\u4FDD\u5B58\u2026" : "\u4FDD\u5B58\u5B66\u4E60\u6863\u6848")))), /* @__PURE__ */ React.createElement("label", { className: "es-switchrow" }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("b", null, t("\u5171\u4EAB\u5B66\u4E60\u8BB0\u5FC6")), /* @__PURE__ */ React.createElement("small", null, t("\u5F00\u542F\u540E\uFF0C\u666E\u901A DSH \u804A\u5929\u4E0E\u53E3\u8BED\u6559\u7EC3\u53EF\u4F7F\u7528\u5B66\u4E60\u6863\u6848\u3001\u8FD1\u671F\u7EC3\u4E60\u548C\u751F\u8BCD\u6765\u8854\u63A5\u5B66\u4E60\u3002"))), /* @__PURE__ */ React.createElement("input", { type: "checkbox", role: "switch", "aria-label": t("\u5171\u4EAB\u5B66\u4E60\u8BB0\u5FC6"), disabled: !ready || !!busy, "aria-checked": shareDraft ?? !!memory.profile.share, checked: shareDraft ?? !!memory.profile.share, onChange: (e) => toggleShare(e.target.checked) })), /* @__PURE__ */ React.createElement("p", { className: "es-help" }, t("\u66F4\u6539\u7ACB\u5373\u4FDD\u5B58\uFF1B\u8FDB\u884C\u4E2D\u7684\u8BED\u97F3\u7EC3\u4E60\u4E0D\u53D8\uFF0C\u4E0B\u6B21\u7EC3\u4E60\u751F\u6548\u3002")), /* @__PURE__ */ React.createElement("p", { className: "es-chat-hint" }, t("\u53EF\u5728\u666E\u901A DSH \u804A\u5929\u4E2D\u95EE\uFF1A\u300C\u6839\u636E\u6211\u7684\u751F\u8BCD\u672C\uFF0C\u51FA\u4E09\u9053\u590D\u4E60\u9898\u3002\u300D"))))), pop && compact && /* @__PURE__ */ React.createElement("div", { className: "es-sheet-backdrop", "aria-hidden": "true", onPointerDown: () => dismiss() }), pop && /* @__PURE__ */ React.createElement("div", { className: "es-pop" + (compact ? " es-pop-sheet" : ""), ref: popEl, role: "dialog", "aria-modal": compact || void 0, "aria-label": t("\u67E5\u8BCD"), style: compact ? void 0 : placement || { visibility: "hidden" } }, compact && /* @__PURE__ */ React.createElement("div", { className: "es-sheet-handle", "aria-hidden": "true" }), /* @__PURE__ */ React.createElement("div", { className: "es-popheader" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "es-kicker" }, "WORD LENS"), /* @__PURE__ */ React.createElement("h3", { lang: "en" }, pop.word)), /* @__PURE__ */ React.createElement("div", { className: "es-actions" }, /* @__PURE__ */ React.createElement(Btn, { icon: "audio", variant: "icononly", "aria-label": t("\u7CFB\u7EDF\u6717\u8BFB"), title: t("\u7CFB\u7EDF\u6717\u8BFB"), onClick: () => speak(pop.word) }), /* @__PURE__ */ React.createElement(Btn, { icon: "close", variant: "icononly", "aria-label": t("\u5173\u95ED"), onClick: () => dismiss(true) }))), popExpand && (popExpand.canPrev || popExpand.canNext || popExpand.canReset) && /* @__PURE__ */ React.createElement("div", { className: "es-phrase-expand" }, popExpand.canPrev && /* @__PURE__ */ React.createElement("button", { type: "button", className: "es-chip", disabled: pop.loading, "aria-label": `${t("\u52A0\u524D\u8BCD")} ${popExpand.prevWord}`, onClick: () => expandPop("prev") }, "\u2190 +", popExpand.prevWord), popExpand.canNext && /* @__PURE__ */ React.createElement("button", { type: "button", className: "es-chip", disabled: pop.loading, "aria-label": `${t("\u52A0\u540E\u8BCD")} ${popExpand.nextWord}`, onClick: () => expandPop("next") }, "+", popExpand.nextWord, " \u2192"), popExpand.canReset && /* @__PURE__ */ React.createElement("button", { type: "button", className: "es-textbutton", disabled: pop.loading, onClick: () => expandPop("reset") }, t("\u91CD\u7F6E\u9009\u8BCD"))), pop.loading && /* @__PURE__ */ React.createElement("progress", { className: "es-progress", "aria-label": t("\u67E5\u8BE2\u4E2D\u2026") }), " ", pop.error && /* @__PURE__ */ React.createElement("div", { className: "es-poperror", role: "alert" }, pop.error, " ", /* @__PURE__ */ React.createElement("button", { className: "es-textbutton", type: "button", onClick: () => lookup(pop.action, pop.word, pop.sentence) }, t("\u91CD\u8BD5"))), pop.result && /* @__PURE__ */ React.createElement("div", { className: "es-definition" }, /* @__PURE__ */ React.createElement("div", { className: "es-meta" }, [pop.result.phonetic, pop.result.lemma && pop.result.lemma !== pop.result.word ? t("\u8BCD\u5143") + ": " + pop.result.lemma : ""].filter(Boolean).join(" \xB7 ")), /* @__PURE__ */ React.createElement("p", null, pop.result.meaning || t("\u672C\u5730\u6682\u672A\u6536\u5F55\u3002\u53EF\u4EE5\u67E5\u8BE2\u5728\u7EBF\u8BCD\u5178\uFF0C\u6216\u4F7F\u7528 AI \u8BED\u5883\u91CA\u4E49\u7ED3\u5408\u539F\u53E5\u89E3\u91CA\u3002")), pop.result.example && /* @__PURE__ */ React.createElement("div", { className: "es-example" }, /* @__PURE__ */ React.createElement("small", null, t("\u4F8B\u53E5")), /* @__PURE__ */ React.createElement("div", { lang: "en" }, pop.result.example), pop.result.translation && /* @__PURE__ */ React.createElement("div", { className: "es-help" }, pop.result.translation)), /* @__PURE__ */ React.createElement("span", { className: "es-source" }, pop.result.source)), /* @__PURE__ */ React.createElement("div", { className: "es-popactions" }, /* @__PURE__ */ React.createElement(Btn, { icon: saved ? "check" : "bookmark", variant: "soft", disabled: !ready || !!busy || saved || pop.loading || !pop.result, onClick: saveWord }, t(saved ? "\u5DF2\u6536\u85CF" : "\u6536\u85CF")), [["lookup", "\u672C\u5730\u91CA\u4E49"], ["online", "\u5728\u7EBF\u8BCD\u5178"], ["explain", "AI \u8BED\u5883\u91CA\u4E49"]].filter(([action]) => pop.action !== action || pop.error).map(([action, label]) => /* @__PURE__ */ React.createElement(Btn, { variant: "flat", key: action, disabled: !ready || pop.loading, onClick: () => lookup(action, pop.word, pop.sentence) }, t(label)))), /* @__PURE__ */ React.createElement("small", { className: "es-disclosure" }, t("\u5728\u7EBF\u67E5\u8BE2\u53EA\u53D1\u9001\u6240\u9009\u8BCD\u8BED\uFF1BAI \u91CA\u4E49\u4F1A\u5C06\u8BCD\u8BED\u548C\u539F\u53E5\u53D1\u9001\u7ED9\u8BBE\u7F6E\u4E2D\u9009\u5B9A\u7684\u6587\u672C\u6A21\u578B\uFF08\u9ED8\u8BA4\u8DDF\u968F DSH\uFF09\u3002"))));
  }
  return { Page, Overlay };
}

// src/entry.js
function plugin(React) {
  return {
    inject: ["slots", "locale", "remote", "typert", "layout"],
    apply(ctx) {
      const name = "english-studio";
      ctx.effect(() => ctx.locale.register(name, { en: { title: "English Studio" }, zh: { title: "\u82F1\u8BED\u5DE5\u4F5C\u53F0" } }));
      const label = () => ctx.locale.bind(name)("title");
      const { Page, Overlay } = makeStudio(React, ctx, name);
      const Icon = ({ size = 18 }) => React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }, React.createElement("path", { d: "M5 3.5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-7.5L6 21v-3.5H5a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2Z M7 9v3m3-5v7m3-5.8v4.5m3-3.8v3.2" }));
      ctx.slots.inject("main", () => ctx.slots.register({ name: "main", key: name }, Page));
      ctx.slots.inject("shell.overlay", () => ctx.slots.register({ name: "shell.overlay", id: name, order: 25 }, Overlay));
      ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: name, label, order: 25 }, Icon));
    }
  };
}

return module.exports.plugin(React);}});
