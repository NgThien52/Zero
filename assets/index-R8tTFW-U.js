(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const d of r.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&i(d)}).observe(document,{childList:!0,subtree:!0});function n(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=n(s);fetch(s.href,r)}})();const Me="modulepreload",Ce=function(t,e){return new URL(t,e).href},Xt={},Pt=function(e,n,i){let s=Promise.resolve();if(n&&n.length>0){const d=document.getElementsByTagName("link"),l=document.querySelector("meta[property=csp-nonce]"),f=(l==null?void 0:l.nonce)||(l==null?void 0:l.getAttribute("nonce"));s=Promise.allSettled(n.map(h=>{if(h=Ce(h,i),h in Xt)return;Xt[h]=!0;const E=h.endsWith(".css"),k=E?'[rel="stylesheet"]':"";if(!!i)for(let K=d.length-1;K>=0;K--){const M=d[K];if(M.href===h&&(!E||M.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${h}"]${k}`))return;const _=document.createElement("link");if(_.rel=E?"stylesheet":Me,E||(_.as="script"),_.crossOrigin="",_.href=h,f&&_.setAttribute("nonce",f),document.head.appendChild(_),E)return new Promise((K,M)=>{_.addEventListener("load",K),_.addEventListener("error",()=>M(new Error(`Unable to preload CSS for ${h}`)))})}))}function r(d){const l=new Event("vite:preloadError",{cancelable:!0});if(l.payload=d,window.dispatchEvent(l),!l.defaultPrevented)throw d}return s.then(d=>{for(const l of d||[])l.status==="rejected"&&r(l.reason);return e().catch(r)})};/*! Capacitor: https://capacitorjs.com/ - MIT License */const Ne=t=>{const e=new Map;e.set("web",{name:"web"});const n=t.CapacitorPlatforms||{currentPlatform:{name:"web"},platforms:e},i=(r,d)=>{n.platforms.set(r,d)},s=r=>{n.platforms.has(r)&&(n.currentPlatform=n.platforms.get(r))};return n.addPlatform=i,n.setPlatform=s,n},_e=t=>t.CapacitorPlatforms=Ne(t),he=_e(typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{});he.addPlatform;he.setPlatform;var pt;(function(t){t.Unimplemented="UNIMPLEMENTED",t.Unavailable="UNAVAILABLE"})(pt||(pt={}));class Ct extends Error{constructor(e,n,i){super(e),this.message=e,this.code=n,this.data=i}}const Oe=t=>{var e,n;return t!=null&&t.androidBridge?"android":!((n=(e=t==null?void 0:t.webkit)===null||e===void 0?void 0:e.messageHandlers)===null||n===void 0)&&n.bridge?"ios":"web"},De=t=>{var e,n,i,s,r;const d=t.CapacitorCustomPlatform||null,l=t.Capacitor||{},f=l.Plugins=l.Plugins||{},h=t.CapacitorPlatforms,E=()=>d!==null?d.name:Oe(t),k=((e=h==null?void 0:h.currentPlatform)===null||e===void 0?void 0:e.getPlatform)||E,I=()=>k()!=="web",_=((n=h==null?void 0:h.currentPlatform)===null||n===void 0?void 0:n.isNativePlatform)||I,K=v=>{const b=Y.get(v);return!!(b!=null&&b.platforms.has(k())||X(v))},M=((i=h==null?void 0:h.currentPlatform)===null||i===void 0?void 0:i.isPluginAvailable)||K,j=v=>{var b;return(b=l.PluginHeaders)===null||b===void 0?void 0:b.find(S=>S.name===v)},X=((s=h==null?void 0:h.currentPlatform)===null||s===void 0?void 0:s.getPluginHeader)||j,at=v=>t.console.error(v),nt=(v,b,S)=>Promise.reject(`${S} does not have an implementation of "${b}".`),Y=new Map,u=(v,b={})=>{const S=Y.get(v);if(S)return console.warn(`Capacitor plugin "${v}" already registered. Cannot register plugins twice.`),S.proxy;const W=k(),H=X(v);let q;const Et=async()=>(!q&&W in b?q=typeof b[W]=="function"?q=await b[W]():q=b[W]:d!==null&&!q&&"web"in b&&(q=typeof b.web=="function"?q=await b.web():q=b.web),q),Lt=(O,c)=>{var o,p;if(H){const m=H==null?void 0:H.methods.find(y=>c===y.name);if(m)return m.rtype==="promise"?y=>l.nativePromise(v,c.toString(),y):(y,x)=>l.nativeCallback(v,c.toString(),y,x);if(O)return(o=O[c])===null||o===void 0?void 0:o.bind(O)}else{if(O)return(p=O[c])===null||p===void 0?void 0:p.bind(O);throw new Ct(`"${v}" plugin is not implemented on ${W}`,pt.Unimplemented)}},lt=O=>{let c;const o=(...p)=>{const m=Et().then(y=>{const x=Lt(y,O);if(x){const P=x(...p);return c=P==null?void 0:P.remove,P}else throw new Ct(`"${v}.${O}()" is not implemented on ${W}`,pt.Unimplemented)});return O==="addListener"&&(m.remove=async()=>c()),m};return o.toString=()=>`${O.toString()}() { [capacitor code] }`,Object.defineProperty(o,"name",{value:O,writable:!1,configurable:!1}),o},mt=lt("addListener"),gt=lt("removeListener"),$t=(O,c)=>{const o=mt({eventName:O},c),p=async()=>{const y=await o;gt({eventName:O,callbackId:y},c)},m=new Promise(y=>o.then(()=>y({remove:p})));return m.remove=async()=>{console.warn("Using addListener() without 'await' is deprecated."),await p()},m},dt=new Proxy({},{get(O,c){switch(c){case"$$typeof":return;case"toJSON":return()=>({});case"addListener":return H?$t:mt;case"removeListener":return gt;default:return lt(c)}}});return f[v]=dt,Y.set(v,{name:v,proxy:dt,platforms:new Set([...Object.keys(b),...H?[W]:[]])}),dt},w=((r=h==null?void 0:h.currentPlatform)===null||r===void 0?void 0:r.registerPlugin)||u;return l.convertFileSrc||(l.convertFileSrc=v=>v),l.getPlatform=k,l.handleError=at,l.isNativePlatform=_,l.isPluginAvailable=M,l.pluginMethodNoop=nt,l.registerPlugin=w,l.Exception=Ct,l.DEBUG=!!l.DEBUG,l.isLoggingEnabled=!!l.isLoggingEnabled,l.platform=l.getPlatform(),l.isNative=l.isNativePlatform(),l},Fe=t=>t.Capacitor=De(t),R=Fe(typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{}),rt=R.registerPlugin;R.Plugins;class Rt{constructor(e){this.listeners={},this.retainedEventArguments={},this.windowListeners={},e&&(console.warn(`Capacitor WebPlugin "${e.name}" config object was deprecated in v3 and will be removed in v4.`),this.config=e)}addListener(e,n){let i=!1;this.listeners[e]||(this.listeners[e]=[],i=!0),this.listeners[e].push(n);const r=this.windowListeners[e];r&&!r.registered&&this.addWindowListener(r),i&&this.sendRetainedArgumentsForEvent(e);const d=async()=>this.removeListener(e,n);return Promise.resolve({remove:d})}async removeAllListeners(){this.listeners={};for(const e in this.windowListeners)this.removeWindowListener(this.windowListeners[e]);this.windowListeners={}}notifyListeners(e,n,i){const s=this.listeners[e];if(!s){if(i){let r=this.retainedEventArguments[e];r||(r=[]),r.push(n),this.retainedEventArguments[e]=r}return}s.forEach(r=>r(n))}hasListeners(e){return!!this.listeners[e].length}registerWindowListener(e,n){this.windowListeners[n]={registered:!1,windowEventName:e,pluginEventName:n,handler:i=>{this.notifyListeners(n,i)}}}unimplemented(e="not implemented"){return new R.Exception(e,pt.Unimplemented)}unavailable(e="not available"){return new R.Exception(e,pt.Unavailable)}async removeListener(e,n){const i=this.listeners[e];if(!i)return;const s=i.indexOf(n);this.listeners[e].splice(s,1),this.listeners[e].length||this.removeWindowListener(this.windowListeners[e])}addWindowListener(e){window.addEventListener(e.windowEventName,e.handler),e.registered=!0}removeWindowListener(e){e&&(window.removeEventListener(e.windowEventName,e.handler),e.registered=!1)}sendRetainedArgumentsForEvent(e){const n=this.retainedEventArguments[e];n&&(delete this.retainedEventArguments[e],n.forEach(i=>{this.notifyListeners(e,i)}))}}const Jt=t=>encodeURIComponent(t).replace(/%(2[346B]|5E|60|7C)/g,decodeURIComponent).replace(/[()]/g,escape),Yt=t=>t.replace(/(%[\dA-F]{2})+/gi,decodeURIComponent);class Re extends Rt{async getCookies(){const e=document.cookie,n={};return e.split(";").forEach(i=>{if(i.length<=0)return;let[s,r]=i.replace(/=/,"CAP_COOKIE").split("CAP_COOKIE");s=Yt(s).trim(),r=Yt(r).trim(),n[s]=r}),n}async setCookie(e){try{const n=Jt(e.key),i=Jt(e.value),s=`; expires=${(e.expires||"").replace("expires=","")}`,r=(e.path||"/").replace("path=",""),d=e.url!=null&&e.url.length>0?`domain=${e.url}`:"";document.cookie=`${n}=${i||""}${s}; path=${r}; ${d};`}catch(n){return Promise.reject(n)}}async deleteCookie(e){try{document.cookie=`${e.key}=; Max-Age=0`}catch(n){return Promise.reject(n)}}async clearCookies(){try{const e=document.cookie.split(";")||[];for(const n of e)document.cookie=n.replace(/^ +/,"").replace(/=.*/,`=;expires=${new Date().toUTCString()};path=/`)}catch(e){return Promise.reject(e)}}async clearAllCookies(){try{await this.clearCookies()}catch(e){return Promise.reject(e)}}}rt("CapacitorCookies",{web:()=>new Re});const Be=async t=>new Promise((e,n)=>{const i=new FileReader;i.onload=()=>{const s=i.result;e(s.indexOf(",")>=0?s.split(",")[1]:s)},i.onerror=s=>n(s),i.readAsDataURL(t)}),Ue=(t={})=>{const e=Object.keys(t);return Object.keys(t).map(s=>s.toLocaleLowerCase()).reduce((s,r,d)=>(s[r]=t[e[d]],s),{})},Ke=(t,e=!0)=>t?Object.entries(t).reduce((i,s)=>{const[r,d]=s;let l,f;return Array.isArray(d)?(f="",d.forEach(h=>{l=e?encodeURIComponent(h):h,f+=`${r}=${l}&`}),f.slice(0,-1)):(l=e?encodeURIComponent(d):d,f=`${r}=${l}`),`${i}&${f}`},"").substr(1):null,je=(t,e={})=>{const n=Object.assign({method:t.method||"GET",headers:t.headers},e),s=Ue(t.headers)["content-type"]||"";if(typeof t.data=="string")n.body=t.data;else if(s.includes("application/x-www-form-urlencoded")){const r=new URLSearchParams;for(const[d,l]of Object.entries(t.data||{}))r.set(d,l);n.body=r.toString()}else if(s.includes("multipart/form-data")||t.data instanceof FormData){const r=new FormData;if(t.data instanceof FormData)t.data.forEach((l,f)=>{r.append(f,l)});else for(const l of Object.keys(t.data))r.append(l,t.data[l]);n.body=r;const d=new Headers(n.headers);d.delete("content-type"),n.headers=d}else(s.includes("application/json")||typeof t.data=="object")&&(n.body=JSON.stringify(t.data));return n};class He extends Rt{async request(e){const n=je(e,e.webFetchExtra),i=Ke(e.params,e.shouldEncodeUrlParams),s=i?`${e.url}?${i}`:e.url,r=await fetch(s,n),d=r.headers.get("content-type")||"";let{responseType:l="text"}=r.ok?e:{};d.includes("application/json")&&(l="json");let f,h;switch(l){case"arraybuffer":case"blob":h=await r.blob(),f=await Be(h);break;case"json":f=await r.json();break;case"document":case"text":default:f=await r.text()}const E={};return r.headers.forEach((k,I)=>{E[I]=k}),{data:f,headers:E,status:r.status,url:r.url}}async get(e){return this.request(Object.assign(Object.assign({},e),{method:"GET"}))}async post(e){return this.request(Object.assign(Object.assign({},e),{method:"POST"}))}async put(e){return this.request(Object.assign(Object.assign({},e),{method:"PUT"}))}async patch(e){return this.request(Object.assign(Object.assign({},e),{method:"PATCH"}))}async delete(e){return this.request(Object.assign(Object.assign({},e),{method:"DELETE"}))}}rt("CapacitorHttp",{web:()=>new He});const pe=rt("App",{web:()=>Pt(()=>import("./web-BngJIpXz.js"),[],import.meta.url).then(t=>new t.AppWeb)});class Ve extends Rt{constructor(){super(...arguments),this.ERROR_PICK_FILE_CANCELED="pickFiles canceled."}async checkPermissions(){throw this.unimplemented("Not implemented on web.")}async convertHeicToJpeg(e){throw this.unimplemented("Not implemented on web.")}async pickFiles(e){const n=await this.openFilePicker(e);if(!n)throw new Error(this.ERROR_PICK_FILE_CANCELED);const i={files:[]};for(const s of n){const r={blob:s,modifiedAt:s.lastModified,mimeType:this.getMimeTypeFromUrl(s),name:this.getNameFromUrl(s),path:void 0,size:this.getSizeFromUrl(s)};e!=null&&e.readData&&(r.data=await this.getDataFromFile(s)),i.files.push(r)}return i}async pickDirectory(){throw this.unimplemented("Not implemented on web.")}async pickImages(e){return this.pickFiles(Object.assign({types:["image/*"]},e))}async pickMedia(e){return this.pickFiles(Object.assign({types:["image/*","video/*"]},e))}async pickVideos(e){return this.pickFiles(Object.assign({types:["video/*"]},e))}async requestPermissions(e){throw this.unimplemented("Not implemented on web.")}async openFilePicker(e){var n;const i=((n=e==null?void 0:e.types)===null||n===void 0?void 0:n.join(","))||"",s=(e==null?void 0:e.limit)===void 0?0:e.limit;return new Promise(r=>{let d=!1;const l=document.createElement("input");l.type="file",l.accept=i,l.multiple=s===0,l.addEventListener("change",()=>{d=!0;const f=Array.from(l.files||[]);r(f)},{once:!0}),window.addEventListener("focus",async()=>{await this.wait(1e3),!d&&r(void 0)},{once:!0}),l.click()})}async getDataFromFile(e){return new Promise((n,i)=>{const s=new FileReader;s.readAsDataURL(e),s.onload=()=>{const l=(typeof s.result=="string"?s.result:"").split("base64,")[1]||"";n(l)},s.onerror=r=>{i(r)}})}getNameFromUrl(e){return e.name}getMimeTypeFromUrl(e){return e.type}getSizeFromUrl(e){return e.size}async wait(e){return new Promise(n=>setTimeout(n,e))}}const We=rt("FilePicker",{web:()=>new Ve});var Qt;(function(t){t[t.NONE=0]="NONE",t[t.TOUCH_ID=1]="TOUCH_ID",t[t.FACE_ID=2]="FACE_ID",t[t.FINGERPRINT=3]="FINGERPRINT",t[t.FACE_AUTHENTICATION=4]="FACE_AUTHENTICATION",t[t.IRIS_AUTHENTICATION=5]="IRIS_AUTHENTICATION",t[t.MULTIPLE=6]="MULTIPLE"})(Qt||(Qt={}));var te;(function(t){t[t.UNKNOWN_ERROR=0]="UNKNOWN_ERROR",t[t.BIOMETRICS_UNAVAILABLE=1]="BIOMETRICS_UNAVAILABLE",t[t.USER_LOCKOUT=2]="USER_LOCKOUT",t[t.BIOMETRICS_NOT_ENROLLED=3]="BIOMETRICS_NOT_ENROLLED",t[t.USER_TEMPORARY_LOCKOUT=4]="USER_TEMPORARY_LOCKOUT",t[t.AUTHENTICATION_FAILED=10]="AUTHENTICATION_FAILED",t[t.APP_CANCEL=11]="APP_CANCEL",t[t.INVALID_CONTEXT=12]="INVALID_CONTEXT",t[t.NOT_INTERACTIVE=13]="NOT_INTERACTIVE",t[t.PASSCODE_NOT_SET=14]="PASSCODE_NOT_SET",t[t.SYSTEM_CANCEL=15]="SYSTEM_CANCEL",t[t.USER_CANCEL=16]="USER_CANCEL",t[t.USER_FALLBACK=17]="USER_FALLBACK"})(te||(te={}));const bt=rt("NativeBiometric",{web:()=>Pt(()=>import("./web-ColkEAHW.js"),[],import.meta.url).then(t=>new t.NativeBiometricWeb)}),Bt="com.ketsat.baomat.zero",qe="zero_vault_user";async function me(){if(!R.isNativePlatform())return{available:!1,reason:"Chỉ hỗ trợ trên thiết bị Android/iOS."};try{const t=await bt.isAvailable();return{available:!!(t!=null&&t.isAvailable),biometryType:t==null?void 0:t.biometryType,errorCode:t==null?void 0:t.errorCode}}catch(t){return{available:!1,reason:(t==null?void 0:t.message)||"Thiết bị không hỗ trợ sinh trắc học."}}}async function ee(t){if(!t)throw new Error("Không có mật khẩu/PIN để lưu.");await bt.setCredentials({username:qe,password:String(t),server:Bt})}async function Ze(){if(R.isNativePlatform())try{await bt.deleteCredentials({server:Bt})}catch{}}async function Ge(){if(!R.isNativePlatform())return{ok:!1,cancelled:!0,reason:"Chỉ hỗ trợ trên thiết bị Android."};try{const t=await me();if(!t.available)return{ok:!1,cancelled:!1,reason:t.reason||`Sinh trắc học chưa sẵn sàng (mã ${t.errorCode??"N/A"}).`};await bt.verifyIdentity({reason:"Xác thực vân tay để mở khóa Zero",title:"Mở khóa Zero",subtitle:"Chạm cảm biến vân tay",negativeButtonText:"Dùng PIN / Mật khẩu",maxAttempts:5});const e=await bt.getCredentials({server:Bt});return e!=null&&e.password?{ok:!0,secret:e.password}:{ok:!1,cancelled:!1,reason:"Chưa có dữ liệu vân tay. Hãy mở khóa bằng PIN/Mật khẩu rồi bật lại vân tay trong Cài đặt."}}catch(t){const e=(t==null?void 0:t.code)!=null?String(t.code):"",n=String((t==null?void 0:t.message)||t||"");return e==="16"||/cancel|negative|user|dismiss|abort/i.test(n)?{ok:!1,cancelled:!0,reason:"Đã chuyển sang nhập PIN / Mật khẩu."}:/no credentials|failed to get credentials/i.test(n)?{ok:!1,cancelled:!1,reason:"Dữ liệu vân tay chưa được lưu hoặc đã thay đổi. Hãy nhập PIN/Mật khẩu và bật lại vân tay trong Cài đặt."}:{ok:!1,cancelled:!1,reason:`Lỗi vân tay${e?" ("+e+")":""}: ${n||"Vui lòng nhập PIN / Mật khẩu."}`}}}const ze=6e5,Xe=16,_t=12;function vt(t){const e=new Uint8Array(t),n=16384,i=[];for(let s=0;s<e.length;s+=n){const r=e.subarray(s,Math.min(s+n,e.length));let d="";for(let l=0;l<r.length;l++)d+=String.fromCharCode(r[l]);i.push(d)}return btoa(i.join(""))}function Ut(t){if(typeof FileReader<"u"&&typeof Blob<"u")return new Promise((s,r)=>{const d=new FileReader;d.onload=()=>{const l=d.result;if(typeof l!="string"){r(new Error("FileReader trả về dữ liệu không hợp lệ."));return}const f=l.indexOf(",");s(f>=0?l.slice(f+1):l)},d.onerror=()=>{var l;r(new Error("Lỗi FileReader khi chuyển đổi Base64: "+(((l=d.error)==null?void 0:l.message)||"Không rõ")))},d.readAsDataURL(new Blob([t],{type:"application/octet-stream"}))});const e=new Uint8Array(t),n=3*8192,i=[];for(let s=0;s<e.length;s+=n){const r=Math.min(s+n,e.length);let d="";for(let l=s;l<r;l++)d+=String.fromCharCode(e[l]);i.push(btoa(d))}return Promise.resolve(i.join(""))}function It(t){const e=t.replace(/\s+/g,""),n=atob(e),i=n.length,s=new Uint8Array(i);for(let r=0;r<i;r++)s[r]=n.charCodeAt(r);return s.buffer}async function At(t){const e=t.replace(/\s+/g,"");if(!e.length)return new ArrayBuffer(0);const n=e.endsWith("==")?2:e.endsWith("=")?1:0,i=Math.floor(e.length*3/4)-n,s=new Uint8Array(i),r=4*16384;let d=0;for(let l=0;l<e.length;l+=r){const f=e.slice(l,l+r),h=atob(f);for(let E=0;E<h.length;E++)s[d++]=h.charCodeAt(E)}return s.buffer}function ge(){return crypto.getRandomValues(new Uint8Array(Xe))}function Je(){return crypto.getRandomValues(new Uint8Array(_t))}async function Kt(t,e){const n=new TextEncoder,i=await crypto.subtle.importKey("raw",n.encode(t),{name:"PBKDF2"},!1,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:e,iterations:ze,hash:"SHA-256"},i,{name:"AES-GCM",length:256},!1,["encrypt","decrypt"])}async function jt(t,e){const n=Je(),i=await crypto.subtle.encrypt({name:"AES-GCM",iv:n},t,e);return{iv:n,ciphertext:i}}async function Ht(t,e,n){return crypto.subtle.decrypt({name:"AES-GCM",iv:e},t,n)}async function Ye(t,e){const n=new TextEncoder,{iv:i,ciphertext:s}=await jt(t,n.encode(e));return{iv:vt(i),data:await Ut(s)}}async function Qe(t,e){const n=new Uint8Array(It(e.iv)),i=await At(e.data),s=await Ht(t,n,i);return new TextDecoder().decode(s)}async function tn(t,e){const{iv:n,ciphertext:i}=await jt(t,e),s=new Uint8Array(n.byteLength+i.byteLength);return s.set(n,0),s.set(new Uint8Array(i),n.byteLength),Ut(s.buffer)}async function en(t,e){const n=new Uint8Array(await At(e)),i=n.slice(0,_t),s=n.slice(_t);return Ht(t,i,s.buffer)}async function fe(){return crypto.subtle.generateKey({name:"AES-GCM",length:256},!0,["encrypt","decrypt"])}async function be(t,e){const n=await crypto.subtle.exportKey("raw",e),{iv:i,ciphertext:s}=await jt(t,n);return{iv:vt(i),data:vt(s)}}async function nn(t,e){const n=new Uint8Array(It(e.iv)),i=It(e.data),s=await Ht(t,n,i);return crypto.subtle.importKey("raw",s,{name:"AES-GCM",length:256},!0,["encrypt","decrypt"])}function an(t=16){const e="ABCDEFGHIJKLMNOPQRSTUVWXYZ",n="abcdefghijklmnopqrstuvwxyz",i="0123456789",s="!@#$%^&*()-_=+[]{}|;:,.<>?",r=e+n+i+s,d=new Uint32Array(t);crypto.getRandomValues(d);let l=[e[d[0]%e.length],n[d[1]%n.length],i[d[2]%i.length],s[d[3]%s.length]];for(let h=4;h<t;h++)l.push(r[d[h]%r.length]);const f=new Uint32Array(l.length);crypto.getRandomValues(f);for(let h=l.length-1;h>0;h--){const E=f[h]%(h+1);[l[h],l[E]]=[l[E],l[h]]}return l.join("")}/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sn=[["path",{d:"m12 19-7-7 7-7"}],["path",{d:"M19 12H5"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rn=[["path",{d:"M20 6 9 17l-5-5"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const on=[["path",{d:"m15 18-6-6 6-6"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cn=[["path",{d:"m9 18 6-6-6-6"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ln=[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dn=[["rect",{width:"12",height:"12",x:"2",y:"10",rx:"2",ry:"2"}],["path",{d:"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"}],["path",{d:"M6 18h.01"}],["path",{d:"M10 14h.01"}],["path",{d:"M15 6h.01"}],["path",{d:"M18 9h.01"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const un=[["path",{d:"M12 15V3"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["path",{d:"m7 10 5 5 5-5"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hn=[["path",{d:"M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"}],["circle",{cx:"18",cy:"16",r:"3"}],["circle",{cx:"6",cy:"19",r:"3"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pn=[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"}],["path",{d:"m2 2 20 20"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mn=[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{cx:"12",cy:"12",r:"3"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gn=[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{d:"M10 9H8"}],["path",{d:"M16 13H8"}],["path",{d:"M16 17H8"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fn=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 3v18"}],["path",{d:"M3 7.5h4"}],["path",{d:"M3 12h18"}],["path",{d:"M3 16.5h4"}],["path",{d:"M17 3v18"}],["path",{d:"M17 7.5h4"}],["path",{d:"M17 16.5h4"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bn=[["path",{d:"M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"}],["path",{d:"M14 13.12c0 2.38 0 6.38-1 8.88"}],["path",{d:"M17.29 21.02c.12-.6.43-2.3.5-3.02"}],["path",{d:"M2 12a10 10 0 0 1 18-6"}],["path",{d:"M2 16h.01"}],["path",{d:"M21.8 16c.2-2 .131-5.354 0-6"}],["path",{d:"M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"}],["path",{d:"M8.65 22c.21-.66.45-1.32.57-2"}],["path",{d:"M9 6.8a6 6 0 0 1 9 5.2v2"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vn=[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yn=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["circle",{cx:"9",cy:"9",r:"2"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wn=[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kn=[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const En=[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ln=[["path",{d:"M5 12h14"}],["path",{d:"M12 5v14"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $n=[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],["path",{d:"M8 16H3v5"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tn=[["path",{d:"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}],["circle",{cx:"12",cy:"12",r:"3"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xn=[["circle",{cx:"18",cy:"5",r:"3"}],["circle",{cx:"6",cy:"12",r:"3"}],["circle",{cx:"18",cy:"19",r:"3"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sn=[["path",{d:"M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344"}],["path",{d:"m9 11 3 3L22 4"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const In=[["path",{d:"M10 11v6"}],["path",{d:"M14 11v6"}],["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"}],["path",{d:"M3 6h18"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pn=[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"}],["path",{d:"M12 9v4"}],["path",{d:"M12 17h.01"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const An=[["path",{d:"M12 3v12"}],["path",{d:"m17 8-5-5-5 5"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mn=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]],Cn={KeyRound:wn,FileText:gn,Image:yn,Film:fn,Folder:vn,Settings:Tn,Download:un,Lock:kn,Plus:Ln,CheckSquare:Sn,Trash2:In,Share2:xn,Eye:mn,EyeOff:pn,Copy:ln,Fingerprint:bn,ArrowLeft:sn,X:Mn,ChevronLeft:on,ChevronRight:cn,Play:En,Music:hn,Check:rn,AlertTriangle:Pn,RefreshCw:$n,Upload:An,Dices:dn};function ve([t,e={},n=[]]){const i=Object.entries(e).filter(([r])=>r!=="key").map(([r,d])=>`${r}="${String(d).replace(/"/g,"&quot;")}"`).join(" "),s=Array.isArray(n)?n.map(ve).join(""):"";return`<${t}${i?" "+i:""}>${s}</${t}>`}function g(t,e=18,n=""){const i=Cn[t];if(!i)return"";const s=i.map(ve).join("");return`<svg class="lucide-icon${n?" "+n:""}" xmlns="http://www.w3.org/2000/svg" width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`}const kt=rt("MediaVault"),ye="zero_auto_delete_original";function we(t=null){const e=localStorage.getItem(ye);return e!==null?e!=="false":t&&typeof t.autoDeleteOriginal=="boolean"?t.autoDeleteOriginal:!0}function Nn(t){localStorage.setItem(ye,t?"true":"false")}async function _n(){return kt.pickMedia()}async function On(t){const e=await kt.readMediaBase64({uri:t});if(!(e!=null&&e.data))throw new Error("Không đọc được dữ liệu từ tệp gốc.");return At(e.data)}async function Dn(t){return!R.isNativePlatform()||!t||!t.length?{deletedCount:0,failedCount:0,errorReason:"",mode:"none"}:kt.deleteMediaBatch({items:t})}async function Fn(){if(!R.isNativePlatform())return{granted:!1,sdkInt:0,unsupported:!0};try{return await kt.hasAllFilesAccess()}catch{return{granted:!1,sdkInt:0}}}async function Rn(){return R.isNativePlatform()?kt.openAllFilesAccessSettings():{opened:!1}}var B;(function(t){t.Documents="DOCUMENTS",t.Data="DATA",t.Library="LIBRARY",t.Cache="CACHE",t.External="EXTERNAL",t.ExternalStorage="EXTERNAL_STORAGE"})(B||(B={}));var z;(function(t){t.UTF8="utf8",t.ASCII="ascii",t.UTF16="utf16"})(z||(z={}));const U=rt("Filesystem",{web:()=>Pt(()=>import("./web-CebR7h46.js"),[],import.meta.url).then(t=>new t.FilesystemWeb)}),ut="vault_meta.json",Z="vault_data.enc",ct="vault_files",V=()=>R.isNativePlatform();function et(t){return t?typeof t=="string"?t:t.message||t.errorMessage||JSON.stringify(t):"Lỗi không xác định"}const Bn="KetSatVaultDB",st="files";function Vt(){return new Promise((t,e)=>{const n=indexedDB.open(Bn,1);n.onupgradeneeded=()=>{n.result.objectStoreNames.contains(st)||n.result.createObjectStore(st)},n.onsuccess=()=>t(n.result),n.onerror=()=>e(n.error)})}async function ke(t,e){const n=await Vt();return new Promise((i,s)=>{const r=n.transaction(st,"readwrite");r.objectStore(st).put(e,t),r.oncomplete=()=>i(),r.onerror=()=>s(r.error)})}async function Wt(t){const e=await Vt();return new Promise((n,i)=>{const r=e.transaction(st,"readonly").objectStore(st).get(t);r.onsuccess=()=>n(r.result??null),r.onerror=()=>i(r.error)})}async function Un(t){const e=await Vt();return new Promise((n,i)=>{const s=e.transaction(st,"readwrite");s.objectStore(st).delete(t),s.oncomplete=()=>n(),s.onerror=()=>i(s.error)})}async function Ee(){if(V())try{await U.mkdir({path:ct,directory:B.Data,recursive:!0})}catch{}}async function yt(t,e=!0){if(V())try{const n=await U.stat({path:t,directory:B.Data});if(!n||typeof n.size=="number"&&n.size<=0)throw new Error(`Tệp "${t}" rỗng hoặc chưa được ghi xuống bộ nhớ.`);return n}catch(n){throw new Error(`Xác minh tệp "${t}" thất bại: ${et(n)}`)}else if(e){const n=await Wt(t);if(!n||n.length===0)throw new Error(`Tệp "${t}" không tồn tại trong IndexedDB sau khi ghi.`)}else{const n=localStorage.getItem(t);if(!n||n.length===0)throw new Error(`Dữ liệu "${t}" không tồn tại trong localStorage sau khi ghi.`)}}async function Le(){if(V())try{const t=await U.readFile({path:ut,directory:B.Data,encoding:z.UTF8});return JSON.parse(t.data)}catch{return null}else{const t=localStorage.getItem(ut);return t?JSON.parse(t):null}}async function ot(t){const e=JSON.stringify(t);try{V()?(await U.writeFile({path:ut,data:e,directory:B.Data,encoding:z.UTF8,recursive:!0}),await yt(ut,!1)):localStorage.setItem(ut,e)}catch(n){throw new Error(`Không thể lưu thông tin Zero (${ut}): ${et(n)}`)}}async function Kn(t,e){try{const n=await Ye(t,JSON.stringify(e)),i=JSON.stringify(n);V()?(await U.writeFile({path:Z,data:i,directory:B.Data,encoding:z.UTF8,recursive:!0}),await yt(Z,!1)):localStorage.setItem(Z,i)}catch(n){throw new Error(`Không thể lưu danh sách dữ liệu Zero (${Z}): ${et(n)}`)}}async function jn(t){let e=null;try{V()?e=(await U.readFile({path:Z,directory:B.Data,encoding:z.UTF8})).data:e=localStorage.getItem(Z)}catch(s){throw new Error(`Không thể đọc dữ liệu Zero (${Z}): ${et(s)}`)}if(!e)return null;const n=JSON.parse(e),i=await Qe(t,n);return JSON.parse(i)}async function ne(t,e,n){const i=`${ct}/${e}.enc`;let s;try{s=await tn(t,n)}catch(r){throw new Error(`Lỗi mã hóa tệp: ${et(r)}`)}try{V()?(await Ee(),await U.writeFile({path:i,data:s,directory:B.Data,encoding:z.UTF8,recursive:!0})):await ke(i,s)}catch(r){throw new Error(`Lỗi ghi tệp mã hóa (${i}): ${et(r)}`)}await yt(i,!0)}async function ft(t,e){const n=`${ct}/${e}.enc`;let i=null;try{V()?i=(await U.readFile({path:n,directory:B.Data,encoding:z.UTF8})).data:i=await Wt(n)}catch(s){throw new Error(`Không thể đọc tệp mã hóa (${n}): ${et(s)}`)}if(!i)throw new Error(`Không tìm thấy tệp mã hóa (${n}).`);try{return await en(t,i)}catch(s){throw new Error(`Không thể giải mã tệp (${n}): ${et(s)}`)}}async function xt(t){const e=`${ct}/${t}.enc`;if(V())try{await U.deleteFile({path:e,directory:B.Data})}catch{}else await Un(e)}async function Hn(t){const e=await U.readFile({path:t});if(!(e!=null&&e.data))throw new Error("Không đọc được dữ liệu từ tệp gốc trên thiết bị.");return At(e.data)}async function Vn(t){if(!V()||!t)return{deleted:!1};try{return await U.deleteFile({path:t}),{deleted:!0}}catch(e){return{deleted:!1,error:et(e)}}}async function St(t,e,n="application/octet-stream"){try{if(V()){const i=await Ut(e),s=`Download/KetSatBaoMat/${t}`;try{await U.mkdir({path:"Download/KetSatBaoMat",directory:B.ExternalStorage,recursive:!0})}catch{}return await U.writeFile({path:s,data:i,directory:B.ExternalStorage,recursive:!0}),s}else{const i=new Blob([e],{type:n}),s=URL.createObjectURL(i),r=document.createElement("a");return r.href=s,r.download=t,document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(s),t}}catch(i){throw new Error(`Lỗi xuất tệp "${t}": ${et(i)}`)}}async function Wn(t){const e=await Le();let n=null;V()?n=(await U.readFile({path:Z,directory:B.Data,encoding:z.UTF8})).data:n=localStorage.getItem(Z);const i={},s=[...t.media||[],...t.docs||[]];for(const h of s){const E=`${ct}/${h.id}.enc`;if(V())try{const k=await U.readFile({path:E,directory:B.Data,encoding:z.UTF8});i[h.id]=k.data}catch{}else{const k=await Wt(E);k&&(i[h.id]=k)}}const r={version:1,exportedAt:new Date().toISOString(),meta:e,dataEnc:n,files:i},d=JSON.stringify(r),l=new TextEncoder,f=`zero-backup-${new Date().toISOString().slice(0,10)}.vault`;return St(f,l.encode(d).buffer,"application/json")}async function $e(t){const e=JSON.parse(t);if(!e||!e.meta||!e.dataEnc)throw new Error("File .vault không hợp lệ.");if(await ot(e.meta),V()){await U.writeFile({path:Z,data:e.dataEnc,directory:B.Data,encoding:z.UTF8,recursive:!0}),await yt(Z,!1),await Ee();for(const[n,i]of Object.entries(e.files||{})){const s=`${ct}/${n}.enc`;await U.writeFile({path:s,data:i,directory:B.Data,encoding:z.UTF8,recursive:!0}),await yt(s,!0)}}else{localStorage.setItem(Z,e.dataEnc);for(const[n,i]of Object.entries(e.files||{}))await ke(`${ct}/${n}.enc`,i)}}const qn="__capgo_keep_url_path_after_reload",Nt="__capgo_history_stack__",ae=100,Zn=typeof window<"u"&&typeof document<"u"&&typeof history<"u";if(Zn){const t=window;if(!t.__capgoHistoryPatched){t.__capgoHistoryPatched=!0;const e=()=>{try{if(t.__capgoKeepUrlPathAfterReload)return!0}catch{}try{return window.localStorage.getItem(qn)==="1"}catch{return!1}},n=()=>{try{const u=window.sessionStorage.getItem(Nt);if(!u)return{stack:[],index:-1};const w=JSON.parse(u);return!w||!Array.isArray(w.stack)||typeof w.index!="number"?{stack:[],index:-1}:w}catch{return{stack:[],index:-1}}},i=(u,w)=>{try{window.sessionStorage.setItem(Nt,JSON.stringify({stack:u,index:w}))}catch{}},s=()=>{try{window.sessionStorage.removeItem(Nt)}catch{}},r=u=>{try{const w=u??window.location.href,v=new URL(w instanceof URL?w.toString():w,window.location.href);return`${v.pathname}${v.search}${v.hash}`}catch{return null}},d=(u,w)=>{if(u.length<=ae)return{stack:u,index:w};const v=u.length-ae,b=u.slice(v),S=Math.max(0,w-v);return{stack:b,index:S}},l=u=>{document.readyState==="complete"||document.readyState==="interactive"?u():window.addEventListener("DOMContentLoaded",u,{once:!0})};let f=!1,h=!1,E=!1;const k=()=>{if(!f)return;const u=n(),w=r();if(w){if(u.stack.length===0){u.stack.push(w),u.index=0,i(u.stack,u.index);return}(u.index<0||u.index>=u.stack.length)&&(u.index=u.stack.length-1),u.stack[u.index]!==w&&(u.stack[u.index]=w,i(u.stack,u.index))}},I=(u,w)=>{if(!f||h)return;const v=r(u);if(!v)return;let{stack:b,index:S}=n();b.length===0?(b.push(v),S=b.length-1):w?((S<0||S>=b.length)&&(S=b.length-1),b[S]=v):S>=b.length-1?(b.push(v),S=b.length-1):(b=b.slice(0,S+1),b.push(v),S=b.length-1),{stack:b,index:S}=d(b,S),i(b,S)},_=()=>{if(!f||h)return;const u=n();if(u.stack.length===0){k();return}const w=u.index>=0&&u.index<u.stack.length?u.index:u.stack.length-1,v=r();if(u.stack.length===1&&v===u.stack[0])return;const b=u.stack[0];if(!b)return;h=!0;try{history.replaceState(history.state,document.title,b);for(let H=1;H<u.stack.length;H+=1)history.pushState(history.state,document.title,u.stack[H])}catch{h=!1;return}h=!1;const S=u.stack.length-1,W=w-S;W!==0?history.go(W):(history.replaceState(history.state,document.title,u.stack[w]),window.dispatchEvent(new PopStateEvent("popstate")))},K=()=>{!f||E||(E=!0,l(()=>{E=!1,_()}))};let M=null,j=null;const X=()=>{if(!f||h)return;const u=r();if(!u)return;const w=n(),v=w.stack.lastIndexOf(u);v>=0?w.index=v:(w.stack.push(u),w.index=w.stack.length-1);const b=d(w.stack,w.index);i(b.stack,b.index)},at=()=>{M&&j||(M=history.pushState,j=history.replaceState,history.pushState=function(w,v,b){const S=M==null?void 0:M.call(history,w,v,b);return I(b,!1),S},history.replaceState=function(w,v,b){const S=j==null?void 0:j.call(history,w,v,b);return I(b,!0),S},window.addEventListener("popstate",X))},nt=()=>{M&&(history.pushState=M,M=null),j&&(history.replaceState=j,j=null),window.removeEventListener("popstate",X)},Y=u=>{if(f===u){f&&(k(),K());return}f=u,f?(at(),k(),K()):(nt(),s())};window.addEventListener("CapacitorUpdaterKeepUrlPathAfterReload",u=>{var w;const v=u,b=(w=v==null?void 0:v.detail)===null||w===void 0?void 0:w.enabled;typeof b=="boolean"?(t.__capgoKeepUrlPathAfterReload=b,Y(b)):(t.__capgoKeepUrlPathAfterReload=!0,Y(!0))}),Y(e())}}var ie;(function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.UPDATE_NOT_AVAILABLE=1]="UPDATE_NOT_AVAILABLE",t[t.UPDATE_AVAILABLE=2]="UPDATE_AVAILABLE",t[t.UPDATE_IN_PROGRESS=3]="UPDATE_IN_PROGRESS"})(ie||(ie={}));var se;(function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.PENDING=1]="PENDING",t[t.DOWNLOADING=2]="DOWNLOADING",t[t.INSTALLING=3]="INSTALLING",t[t.INSTALLED=4]="INSTALLED",t[t.FAILED=5]="FAILED",t[t.CANCELED=6]="CANCELED",t[t.DOWNLOADED=11]="DOWNLOADED"})(se||(se={}));var re;(function(t){t[t.OK=0]="OK",t[t.CANCELED=1]="CANCELED",t[t.FAILED=2]="FAILED",t[t.NOT_AVAILABLE=3]="NOT_AVAILABLE",t[t.NOT_ALLOWED=4]="NOT_ALLOWED",t[t.INFO_MISSING=5]="INFO_MISSING"})(re||(re={}));const Ot=rt("CapacitorUpdater",{web:()=>Pt(()=>import("./web-BIFnUpHV.js"),[],import.meta.url).then(t=>new t.CapacitorUpdaterWeb)}),oe="zero_ota_version",Dt="https://github.com/NgThien52/Zero/releases/latest/download/app-debug.apk",Gn=["https://ngthien52.github.io/Zero/version.json","https://ngthien52.github.io/KetSatApp/version.json"];async function zn(){if(R.isNativePlatform())try{await Ot.notifyAppReady()}catch{}}function qt(t=null){return(t==null?void 0:t.apkUrl)||Dt}async function Zt(t=!1,e=null){const n=i=>{typeof e=="function"&&e(i)};if(!R.isNativePlatform()){const i="Bạn đang dùng bản Web Preview (OTA chỉ chạy trên Android).";return t&&n(i),{updated:!1,message:i,apkUrl:Dt}}try{t&&n("Đang kiểm tra...");let i=null;for(const f of Gn)try{const h=await fetch(`${f}?t=${Date.now()}`,{cache:"no-store"});if(h.ok){i=await h.json();break}}catch{}const s=qt(i);if(!i||!i.version||!i.url){const f="Chưa tìm thấy thông tin phiên bản mới.";return t&&n(f),{updated:!1,message:f,apkUrl:s}}const r=String(i.version);if(localStorage.getItem(oe)===r){const f="Bạn đang dùng bản mới nhất";return t&&n(f),{updated:!1,message:f,apkUrl:s,version:r}}t&&n("Đang tải bản cập nhật...");const l=await Ot.download({url:i.url,version:r});localStorage.setItem(oe,r),await Ot.set(l);try{window.location.reload()}catch{}return{updated:!0,message:`Đã cập nhật bản mới (v${r})!`,apkUrl:s,version:r}}catch(i){const s="Lỗi kiểm tra cập nhật: "+((i==null?void 0:i.message)||String(i));return t&&n(s),{updated:!1,message:s,apkUrl:Dt}}}const Xn=2*60*1e3,Jn=30*1e3,Yn={".jpg":"image/jpeg",".jpeg":"image/jpeg",".png":"image/png",".webp":"image/webp",".heic":"image/heic",".gif":"image/gif",".mp4":"video/mp4",".mov":"video/quicktime",".mkv":"video/x-matroska",".mp3":"audio/mpeg",".m4a":"audio/mp4",".wav":"audio/wav"};function Qn(t=""){const e=t.lastIndexOf(".");return e>=0?t.slice(e).toLowerCase():""}function Mt(t,e){const n=Qn(t.name),i=Yn[n]||"";let r=(t.type||"").trim().toLowerCase();(!r||r==="application/octet-stream")&&(r=i||"application/octet-stream");const l=r.startsWith("image/")||r.startsWith("video/")||r.startsWith("audio/")||!!i?"media":e||"docs";return{mime:r,category:l}}function ta(t){return typeof t.arrayBuffer=="function"?t.arrayBuffer():new Promise((e,n)=>{const i=new FileReader;i.onload=()=>e(i.result),i.onerror=()=>{var s;return n(new Error("Không thể đọc tệp từ thiết bị: "+(((s=i.error)==null?void 0:s.message)||"Không rõ")))},i.readAsArrayBuffer(t)})}function Te(t,e){return e==="pin"?/^\d{4,6}$/.test(t)?null:"Mã PIN phải gồm 4 đến 6 chữ số.":!t||t.length<6?"Mật khẩu phải có ít nhất 6 ký tự.":null}function ea(){if(R.isNativePlatform())try{return pe.exitApp(),!0}catch{return!1}return!1}const a={unlocked:!1,key:null,isLegacyKey:!1,currentSecret:null,meta:null,activeTab:"passwords",vault:{passwords:[],notes:[],media:[],docs:[]},inactivityTimer:null,clipboardTimer:null,pickingFile:!1,biometricAutoTriggered:!1,biometricInFlight:!1,allFilesAccessGranted:!1,setupLockType:"password",settingsLockType:"password",revealedPasswordIds:new Set,selectionMode:!1,selectedMediaIds:new Set,lightbox:null,modal:null,toastMsg:"",toastTimer:null},G=new Map,ht=new Set;function na(){for(const t of G.values())t!=null&&t.url&&URL.revokeObjectURL(t.url);G.clear(),ht.clear()}function ce(t){const e=G.get(t);e!=null&&e.url&&URL.revokeObjectURL(e.url),G.delete(t),ht.delete(t)}function aa(t){if(!Number.isFinite(t)||t<=0)return"";const e=Math.floor(t/60),n=Math.floor(t%60);return`${e}:${n.toString().padStart(2,"0")}`}const xe=document.getElementById("app");function T(t,e=3500){a.toastMsg=t,le(),clearTimeout(a.toastTimer),a.toastTimer=setTimeout(()=>{a.toastMsg===t&&(a.toastMsg="",le())},e)}function N(t,e){a.modal={type:"error",title:t,detail:e},L()}function le(){let t=document.querySelector(".toast");if(!a.toastMsg){t&&t.remove();return}t||(t=document.createElement("div"),t.className="toast",document.body.appendChild(t)),t.textContent=a.toastMsg}function wt(t=""){a.unlocked=!1,a.key=null,a.isLegacyKey=!1,a.currentSecret=null,a.vault={passwords:[],notes:[],media:[],docs:[]},a.revealedPasswordIds.clear(),a.selectionMode=!1,a.selectedMediaIds=new Set,a.lightbox=null,a.modal=null,a.pickingFile=!1,a.biometricAutoTriggered=!1,na(),clearTimeout(a.inactivityTimer),L(),t&&T(t)}function Gt(){a.unlocked&&(clearTimeout(a.inactivityTimer),a.inactivityTimer=setTimeout(()=>{wt("Đã tự động khóa sau 2 phút không thao tác.")},Xn))}["click","keydown","touchstart","scroll"].forEach(t=>{window.addEventListener(t,Gt,{passive:!0})});window.addEventListener("focus",()=>{a.pickingFile&&setTimeout(()=>{a.pickingFile=!1},1500)});document.addEventListener("visibilitychange",()=>{document.hidden&&a.unlocked&&!a.pickingFile&&wt("Đã tự động khóa khi thoát ra màn hình chính.")});try{pe.addListener("appStateChange",({isActive:t})=>{!t&&a.unlocked&&!a.pickingFile&&wt("Đã tự động khóa khi thoát ứng dụng.")})}catch{}function F(t=""){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function ia(t){return t<1024?`${t} B`:t<1024*1024?`${(t/1024).toFixed(1)} KB`:`${(t/(1024*1024)).toFixed(1)} MB`}async function de(t){try{await navigator.clipboard.writeText(t),T("Đã sao chép! Tự động xóa clipboard sau 30 giây."),clearTimeout(a.clipboardTimer),a.clipboardTimer=setTimeout(async()=>{try{await navigator.clipboard.writeText("")}catch{}},Jn)}catch{T("Không thể truy cập clipboard.")}}async function tt(){if(!a.key)throw new Error("Zero đang bị khóa (thiếu khóa mã hóa).");await Kn(a.key,a.vault)}async function Se(t,e){const n=new Uint8Array(It(e.salt)),i=await Kt(t,n);let s=i,r=!0;e.wrappedDek&&(s=await nn(i,e.wrappedDek),r=!1);const d=await jn(s);a.key=s,a.isLegacyKey=r,a.currentSecret=t,a.meta=e,a.settingsLockType=e.lockType||"password",a.vault={passwords:(d==null?void 0:d.passwords)||[],notes:(d==null?void 0:d.notes)||[],media:(d==null?void 0:d.media)||[],docs:(d==null?void 0:d.docs)||[]},a.unlocked=!0,Gt(),L()}async function ue(t){if(!(!t||a.biometricInFlight||a.unlocked)){a.biometricInFlight=!0;try{const e=await Ge();if(e!=null&&e.ok&&e.secret){await Se(e.secret,t);return}const n=document.getElementById("master-pw");n&&n.focus(),e!=null&&e.reason&&!e.cancelled&&T(e.reason,5e3)}catch{const n=document.getElementById("master-pw");n&&n.focus(),T("Vui lòng nhập PIN / Mật khẩu để mở khóa.")}finally{a.biometricInFlight=!1}}}async function Ie(){var l,f,h;const t=await Le();a.meta=t;const e=!t,n=e?a.setupLockType:t.lockType||"password",i=n==="pin",s=!!(!e&&t.biometricEnabled),r=e?!1:t.autoExitOnFail!==!1;xe.innerHTML=`
    <div class="auth-screen">
      <div class="auth-box">
        <div class="auth-logo"><img src="./zero-logo.png" alt="Zero" class="zero-logo-img" /></div>
        <h1 class="auth-title">Zero</h1>
        <p class="auth-desc">
          ${e?"Thiết lập khóa bảo vệ lần đầu. Dữ liệu được mã hóa AES-GCM 256-bit (PBKDF2 600.000 vòng).":i?"Nhập mã PIN (4–6 số) để mở khóa Zero.":"Nhập Master Password để mở khóa Zero."}
        </p>

        ${e?`
          <div class="segmented">
            <button type="button" class="segmented-btn ${i?"":"active"}" data-setup-type="password">Mật khẩu chữ + số</button>
            <button type="button" class="segmented-btn ${i?"active":""}" data-setup-type="pin">Mã PIN (4–6 số)</button>
          </div>
        `:""}

        <form id="auth-form">
          <div class="input-wrap">
            <input
              id="master-pw"
              class="input ${i?"pin-input":""}"
              type="password"
              ${i?'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="••••"':'placeholder="Master Password"'}
              required
              autocomplete="current-password"
            />
            <button type="button" class="input-eye-btn" id="toggle-master-pw-eye" aria-label="Hiện/Ẩn">
              ${g("Eye",17)}
            </button>
          </div>
          ${e?`
            <input
              id="master-pw-confirm"
              class="input ${i?"pin-input":""}"
              type="password"
              ${i?'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="Nhập lại mã PIN"':'placeholder="Nhập lại Master Password"'}
              required
            />
          `:""}
          <button type="submit" class="btn btn-primary btn-block" id="auth-submit">
            ${g("Lock",17)}
            <span>${e?"Tạo Zero":"Mở Khóa"}</span>
          </button>
        </form>

        ${s?`
          <button type="button" class="btn btn-block" id="biometric-unlock-btn" style="margin-top: 10px;">
            ${g("Fingerprint",18)}
            <span>Quét vân tay để mở khóa</span>
          </button>
        `:""}

        ${e?"":`
          <div style="margin-top: 14px; text-align: center; display: flex; flex-direction: column; gap: 8px; align-items: center;">
            <label class="btn btn-sm" style="cursor: pointer;">
              ${g("Upload",16)}
              <span>Khôi phục từ file .vault</span>
              <input type="file" id="auth-restore-input" accept=".vault,application/json" style="display:none;" />
            </label>
            <button type="button" class="btn btn-sm" id="auth-check-update-btn">
              ${g("RefreshCw",15)}
              <span>Kiểm tra cập nhật</span>
            </button>
            <div id="auth-update-status" class="card-sub" style="min-height: 16px;"></div>
          </div>
        `}
      </div>
    </div>
  `,(l=document.getElementById("toggle-master-pw-eye"))==null||l.addEventListener("click",E=>{const k=document.getElementById("master-pw"),I=E.currentTarget;if(!k)return;const _=k.type==="password";k.type=_?"text":"password",I.innerHTML=g(_?"EyeOff":"Eye",17)}),e&&document.querySelectorAll("[data-setup-type]").forEach(E=>{E.addEventListener("click",()=>{a.setupLockType=E.dataset.setupType,Ie()})}),document.getElementById("auth-form").addEventListener("submit",async E=>{E.preventDefault();const k=document.getElementById("auth-submit"),I=document.getElementById("master-pw").value;if(I)if(e){const _=document.getElementById("master-pw-confirm").value,K=Te(I,n);if(K){T(K);return}if(I!==_){T("Xác nhận mật khẩu / mã PIN không khớp.");return}k.disabled=!0,k.innerHTML="<span>Đang khởi tạo...</span>";try{const M=ge(),j=await Kt(I,M),X=await fe(),at=await be(j,X),nt={salt:vt(M),iterations:6e5,lockType:n,wrappedDek:at,biometricEnabled:!1,autoExitOnFail:!0,autoDeleteOriginal:!0,createdAt:new Date().toISOString()};await ot(nt),a.meta=nt,a.key=X,a.isLegacyKey=!1,a.currentSecret=I,a.settingsLockType=n,a.vault={passwords:[],notes:[],media:[],docs:[]},await tt(),a.unlocked=!0,Gt(),L()}catch(M){T("Lỗi khởi tạo: "+((M==null?void 0:M.message)||String(M)),6e3),k.disabled=!1,k.innerHTML=`${g("Lock",17)}<span>Tạo Zero</span>`}}else{k.disabled=!0,k.innerHTML="<span>Đang giải mã...</span>";try{await Se(I,t)}catch{if(r&&ea())return;T(i?"Sai mã PIN.":"Sai Master Password."),k.disabled=!1,k.innerHTML=`${g("Lock",17)}<span>Mở Khóa</span>`}}}),(f=document.getElementById("biometric-unlock-btn"))==null||f.addEventListener("click",()=>{t&&ue(t)}),(h=document.getElementById("auth-check-update-btn"))==null||h.addEventListener("click",async()=>{const E=document.getElementById("auth-update-status"),k=await Zt(!0,I=>{E&&(E.textContent=I)});E&&(k!=null&&k.message)&&(E.innerHTML=`${F(k.message)} · <a href="${F(k.apkUrl||qt())}" target="_blank" rel="noopener" style="color:var(--gold);text-decoration:none;font-weight:600;">Tải APK</a>`)});const d=document.getElementById("auth-restore-input");d&&d.addEventListener("change",async E=>{const k=E.target.files[0];if(k)try{const I=await k.text();await $e(I),a.biometricAutoTriggered=!1,T("Đã khôi phục file .vault! Hãy mở khóa Zero."),L()}catch(I){T("Lỗi khôi phục: "+((I==null?void 0:I.message)||String(I)),6e3)}}),s&&!a.biometricAutoTriggered&&(a.biometricAutoTriggered=!0,setTimeout(()=>{!a.unlocked&&!a.biometricInFlight&&ue(t)},450))}function sa(){const t=a.vault.passwords;return`
    <div class="toolbar">
      <strong>Mật khẩu (${t.length})</strong>
      <button class="btn btn-primary btn-sm" id="add-pw-btn">${g("Plus",16)}<span>Thêm mới</span></button>
    </div>
    ${t.length===0?'<div class="empty-state">Chưa có mật khẩu nào được lưu.</div>':""}
    ${t.map(e=>{const n=a.revealedPasswordIds.has(e.id);return`
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">${F(e.title)}</div>
              <div class="card-sub">${F(e.username)}</div>
            </div>
            <button class="btn btn-danger btn-sm btn-icon" data-del-pw="${e.id}" aria-label="Xóa">${g("Trash2",16)}</button>
          </div>
          ${n?`<div class="pw-reveal-box"><span>${F(e.password)}</span></div>`:""}
          <div class="row-wrap">
            <button class="btn btn-sm" data-toggle-pw="${e.id}">${g(n?"EyeOff":"Eye",16)}<span>${n?"Ẩn":"Xem"}</span></button>
            <button class="btn btn-sm" data-copy-user="${e.id}">${g("Copy",16)}<span>Copy TK</span></button>
            <button class="btn btn-primary btn-sm" data-copy-pw="${e.id}">${g("Copy",16)}<span>Copy MK (30s)</span></button>
          </div>
        </div>
      `}).join("")}
  `}function ra(){const t=a.vault.notes;return`
    <div class="toolbar">
      <strong>Ghi chú mật (${t.length})</strong>
      <button class="btn btn-primary btn-sm" id="add-note-btn">${g("Plus",16)}<span>Thêm mới</span></button>
    </div>
    ${t.length===0?'<div class="empty-state">Chưa có ghi chú nào.</div>':""}
    ${t.map(e=>`
      <div class="card">
        <div class="card-header">
          <div class="card-title">${F(e.title)}</div>
          <button class="btn btn-danger btn-sm btn-icon" data-del-note="${e.id}" aria-label="Xóa">${g("Trash2",16)}</button>
        </div>
        <div class="card-sub" style="white-space: pre-wrap;">${F(e.content)}</div>
      </div>
    `).join("")}
  `}function Pe(t,e){const{mime:n}=Mt({name:t.name,type:t.mime},"media"),i=a.selectedMediaIds.has(t.id),s=a.selectionMode?`<div class="media-select-check">${i?g("Check",14):""}</div>`:"";return e?n.startsWith("image/")?`<img class="media-thumb" src="${e.url}" alt="${F(t.name)}" loading="lazy" />${s}`:n.startsWith("video/")?`
      <video class="media-thumb" src="${e.url}#t=0.1" muted playsinline preload="metadata" data-video-thumb="${t.id}"></video>
      <div class="media-video-badge" data-video-badge="${t.id}">${g("Play",11)}${e.duration?"<span>"+e.duration+"</span>":""}</div>
      ${s}
    `:`
    <div class="media-thumb-placeholder">
      ${g("Music",24)}
      <span>${F(t.name)}</span>
    </div>
    ${s}
  `:`
      <div class="media-thumb-placeholder">
        ${n.startsWith("video/")?g("Film",22):n.startsWith("audio/")?g("Music",22):g("Image",22)}
        <span>Đang tải...</span>
      </div>
      ${s}
    `}async function Ft(t){if(G.has(t.id))return G.get(t.id);if(!a.unlocked||!a.key)throw new Error("Zero đang bị khóa.");const e=await ft(a.key,t.id),{mime:n}=Mt({name:t.name,type:t.mime},"media"),i=new Blob([e],{type:n}),r={url:URL.createObjectURL(i),mime:n,duration:""};return G.set(t.id,r),r}function oa(){if(!(!a.unlocked||a.activeTab!=="media"))for(const t of a.vault.media)G.has(t.id)||ht.has(t.id)||(ht.add(t.id),Ft(t).then(e=>{if(ht.delete(t.id),!a.unlocked||a.activeTab!=="media")return;const n=document.querySelector(`.media-cell[data-media-id="${t.id}"]`);if(n){n.innerHTML=Pe(t,e);const i=n.querySelector(`video[data-video-thumb="${t.id}"]`);i&&i.addEventListener("loadedmetadata",()=>{const s=aa(i.duration);if(s){e.duration=s;const r=n.querySelector(`[data-video-badge="${t.id}"]`);r&&(r.innerHTML=`${g("Play",11)}<span>${s}</span>`)}},{once:!0})}}).catch(()=>{ht.delete(t.id)}))}function ca(){const t=a.vault.media,e=a.selectedMediaIds.size,n=R.isNativePlatform();return`
    <div class="toolbar">
      <strong>Media (${t.length})</strong>
      <div class="row">
        ${t.length>0?`
          <button class="btn btn-sm" id="toggle-select-media-btn">
            ${g("CheckSquare",16)}
            <span>${a.selectionMode?"Xong":"Chọn"}</span>
          </button>
        `:""}
        ${n?`
          <button class="btn btn-primary btn-sm" id="native-add-media-btn">${g("Plus",16)}<span>Nhập Media</span></button>
        `:`
          <label class="btn btn-primary btn-sm" style="cursor:pointer;">
            ${g("Plus",16)}<span>Nhập Media</span>
            <input type="file" id="add-media-input" accept="image/*,video/*,audio/*,.jpg,.jpeg,.png,.webp,.heic,.gif,.mp4,.mov,.mkv,.mp3,.m4a,.wav" multiple style="display:none;" />
          </label>
        `}
      </div>
    </div>

    ${a.selectionMode?`
      <div class="batch-bar">
        <span style="font-size:0.82rem;font-weight:600;">Đã chọn ${e}</span>
        <div class="row">
          <button class="btn btn-sm" id="batch-select-all-btn">${e===t.length?"Bỏ chọn":"Tất cả"}</button>
          <button class="btn btn-primary btn-sm" id="batch-export-btn" ${e===0?"disabled":""}>${g("Download",15)}<span>Xuất (${e})</span></button>
          <button class="btn btn-danger btn-sm" id="batch-delete-btn" ${e===0?"disabled":""}>${g("Trash2",15)}<span>Xóa (${e})</span></button>
        </div>
      </div>
    `:""}

    ${t.length===0?'<div class="empty-state">Chưa có Ảnh, Video hoặc Âm thanh nào.</div>':`
      <div class="media-grid">
        ${t.map(i=>{const s=G.get(i.id);return`
            <div class="media-cell ${a.selectedMediaIds.has(i.id)?"selected":""}" data-media-id="${i.id}">
              ${Pe(i,s)}
            </div>
          `}).join("")}
      </div>
    `}
  `}function la(){if(!a.lightbox)return"";const t=a.vault.media,e=a.lightbox.index,n=t[e];if(!n)return"";const i=G.get(n.id),{mime:s}=Mt({name:n.name,type:n.mime},"media");let r='<div class="empty-state" style="color:#fff;">Đang giải mã...</div>';return i&&(s.startsWith("image/")?r=`<img class="lightbox-media" src="${i.url}" alt="${F(n.name)}" />`:s.startsWith("video/")?r=`<video class="lightbox-media" src="${i.url}" controls autoplay playsinline></video>`:s.startsWith("audio/")?r=`
        <div style="width:90%;max-width:420px;text-align:center;color:#fff;">
          <div style="margin-bottom:14px;color:var(--gold);">${g("Music",48)}</div>
          <audio style="width:100%;" src="${i.url}" controls autoplay></audio>
        </div>
      `:r=`<div class="empty-state" style="color:#fff;">Không hỗ trợ xem trực tiếp (${F(s)}).</div>`),`
    <div class="lightbox" id="lightbox-root">
      <div class="lightbox-top">
        <button class="btn btn-sm btn-icon" id="lb-close-btn" aria-label="Đóng">${g("X",18)}</button>
        <div class="lightbox-title">${F(n.name)}</div>
        <div class="lightbox-counter">${e+1} / ${t.length}</div>
      </div>
      <div class="lightbox-stage" id="lb-stage">
        ${e>0?`<button class="lightbox-nav prev" id="lb-prev-btn" aria-label="Trước">${g("ChevronLeft",22)}</button>`:""}
        ${r}
        ${e<t.length-1?`<button class="lightbox-nav next" id="lb-next-btn" aria-label="Tiếp">${g("ChevronRight",22)}</button>`:""}
      </div>
      <div class="lightbox-bottom">
        <button class="lightbox-action-btn" id="lb-export-btn">${g("Download",17)}<span>Xuất ra Download</span></button>
        <button class="lightbox-action-btn danger" id="lb-delete-btn">${g("Trash2",17)}<span>Xóa khỏi Zero</span></button>
      </div>
    </div>
  `}function da(){const t=a.vault.docs,e=R.isNativePlatform();return`
    <div class="toolbar">
      <strong>Tài liệu (${t.length})</strong>
      ${e?`
        <button class="btn btn-primary btn-sm" id="native-add-doc-btn">${g("Plus",16)}<span>Nhập Tài liệu</span></button>
      `:`
        <label class="btn btn-primary btn-sm" style="cursor:pointer;">
          ${g("Plus",16)}<span>Nhập Tài liệu</span>
          <input type="file" id="add-doc-input" multiple style="display:none;" />
        </label>
      `}
    </div>
    ${t.length===0?'<div class="empty-state">Chưa có tài liệu nào (PDF, Word, Excel, ZIP...).</div>':""}
    ${t.map(n=>`
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">${F(n.name)}</div>
            <div class="card-sub">${F(n.mime||"Tệp tin")} • ${ia(n.size)}</div>
          </div>
          <button class="btn btn-danger btn-sm btn-icon" data-del-file="docs:${n.id}" aria-label="Xóa">${g("Trash2",16)}</button>
        </div>
        <div class="row-wrap">
          <button class="btn btn-primary btn-sm" data-export-file="docs:${n.id}">${g("Download",16)}<span>Xuất ra Download</span></button>
        </div>
      </div>
    `).join("")}
  `}function ua(){var t,e;if(!a.modal)return"";if(a.modal.type==="error")return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <span class="modal-title" style="color: #F87171;">${g("AlertTriangle",18)}<span>${F(a.modal.title)}</span></span>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${g("X",16)}</button>
          </div>
          <div class="card-sub" style="white-space: pre-wrap; margin-bottom: 14px; color: var(--text);">${F(a.modal.detail)}</div>
          <button class="btn btn-primary btn-block" id="close-modal-ok">Đóng</button>
        </div>
      </div>
    `;if(a.modal.type==="add-pw")return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>Thêm tài khoản</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${g("X",16)}</button>
          </div>
          <form id="pw-form">
            <input class="input" id="pw-title" placeholder="Tên dịch vụ (VD: Gmail, Facebook)" required />
            <input class="input" id="pw-user" placeholder="Tên đăng nhập / Email" required />
            <div class="row" style="margin-bottom: 10px;">
              <input class="input" id="pw-pass" style="margin-bottom:0;" placeholder="Mật khẩu" required />
              <button type="button" class="btn btn-sm" id="gen-pw-btn">${g("Dices",16)}<span>Tạo mạnh</span></button>
            </div>
            <button type="submit" class="btn btn-primary btn-block">${g("Check",16)}<span>Lưu vào Zero</span></button>
          </form>
        </div>
      </div>
    `;if(a.modal.type==="add-note")return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>Thêm ghi chú mật</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${g("X",16)}</button>
          </div>
          <form id="note-form">
            <input class="input" id="note-title" placeholder="Tiêu đề ghi chú" required />
            <textarea class="textarea" id="note-content" placeholder="Nội dung bí mật..." required></textarea>
            <button type="submit" class="btn btn-primary btn-block">${g("Check",16)}<span>Lưu ghi chú</span></button>
          </form>
        </div>
      </div>
    `;if(a.modal.type==="backup")return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>Sao lưu & Khôi phục (.vault)</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${g("X",16)}</button>
          </div>
          <p class="card-sub" style="margin-bottom: 14px;">
            Xuất toàn bộ mật khẩu, ghi chú và các file mã hóa (.enc) của Zero thành 1 file <code>.vault</code> duy nhất để dự phòng.
          </p>
          <button class="btn btn-primary btn-block" id="export-vault-btn" style="margin-bottom: 10px;">
            ${g("Download",17)}<span>Xuất toàn bộ dữ liệu Zero (.vault)</span>
          </button>
          <label class="btn btn-block" style="cursor:pointer;">
            ${g("Upload",17)}<span>Nhập file .vault dự phòng</span>
            <input type="file" id="import-vault-input" accept=".vault,application/json" style="display:none;" />
          </label>
        </div>
      </div>
    `;if(a.modal.type==="settings"){const n=!!((t=a.meta)!=null&&t.biometricEnabled),i=((e=a.meta)==null?void 0:e.autoExitOnFail)!==!1,s=we(a.meta),r=a.settingsLockType==="pin",d=R.isNativePlatform();return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <span class="modal-title">${g("Settings",18)}<span>Cài đặt bảo mật Zero</span></span>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${g("X",16)}</button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Mở khóa bằng vân tay</div>
              <div class="setting-desc">Tự động quét vân tay khi mở Zero</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-biometric" ${n?"checked":""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Tự thoát ứng dụng khi nhập sai</div>
              <div class="setting-desc">Đóng hẳn Zero nếu sai mật khẩu, mã PIN hoặc vân tay</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-auto-exit" ${i?"checked":""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Tự động xóa file gốc sau khi nhập</div>
              <div class="setting-desc">Xóa ảnh/video khỏi Bộ sưu tập sau khi mã hóa & xác minh lưu thành công.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-auto-delete" ${s?"checked":""} />
              <span class="slider"></span>
            </label>
          </div>

          ${d?`
            <div class="setting-row">
              <div>
                <div class="setting-label">Quyền xóa ngầm không cần hỏi lại (All Files Access)</div>
                <div class="setting-desc" style="color: ${a.allFilesAccessGranted?"var(--success)":"var(--gold)"}; font-weight: 600;">
                  ${a.allFilesAccessGranted?"Đã cấp quyền — Xóa ngầm tức thì":"Chưa cấp quyền — Sẽ hiện hộp thoại xác nhận của Android"}
                </div>
              </div>
              <button type="button" class="btn btn-sm" id="open-all-files-btn">
                ${g("Settings",15)}<span>Cài đặt</span>
              </button>
            </div>
          `:""}

          <div style="margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--border);">
            <button type="button" class="btn btn-block" id="check-ota-btn" style="margin-bottom: 8px;">
              ${g("RefreshCw",16)}<span>Kiểm tra cập nhật</span>
            </button>
            <div id="ota-status-text" class="card-sub" style="text-align: center; margin-bottom: 8px;"></div>
            <a class="btn btn-sm btn-block" href="${F(qt())}" target="_blank" rel="noopener" style="text-decoration: none; margin-bottom: 12px;">
              ${g("Download",15)}<span>Tải file app-debug.apk mới nhất</span>
            </a>
          </div>

          <div style="padding-top: 12px; border-top: 1px solid var(--border);">
            <div class="setting-label" style="margin-bottom: 8px;">Phương thức khóa</div>
            <div class="segmented">
              <button type="button" class="segmented-btn ${r?"":"active"}" data-settings-lock="password">Mật khẩu chữ + số</button>
              <button type="button" class="segmented-btn ${r?"active":""}" data-settings-lock="pin">Mã PIN (4–6 số)</button>
            </div>
            <form id="change-lock-form">
              <input
                id="new-lock-secret"
                class="input ${r?"pin-input":""}"
                type="password"
                ${r?'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="Nhập mã PIN mới (4–6 số)"':'placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"'}
                required
              />
              <input
                id="confirm-lock-secret"
                class="input ${r?"pin-input":""}"
                type="password"
                ${r?'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="Xác nhận mã PIN mới"':'placeholder="Xác nhận mật khẩu mới"'}
                required
              />
              <button type="submit" class="btn btn-primary btn-block" id="save-lock-btn">
                ${g("Check",16)}<span>Lưu phương thức khóa</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    `}return""}function L(){if(!a.unlocked){Ie();return}let t="";a.activeTab==="passwords"?t=sa():a.activeTab==="notes"?t=ra():a.activeTab==="media"?t=ca():a.activeTab==="docs"&&(t=da()),xe.innerHTML=`
    <div class="app-shell">
      <header class="header">
        <div class="header-title"><img src="./zero-logo.png" alt="Zero" class="header-logo-img" /> Zero</div>
        <div class="header-actions">
          <button class="btn btn-sm btn-icon" id="settings-btn" aria-label="Cài đặt">${g("Settings",17)}</button>
          <button class="btn btn-sm" id="backup-btn">${g("Download",16)}<span>Sao lưu</span></button>
          <button class="btn btn-danger btn-sm" id="lock-btn">${g("Lock",16)}<span>Khóa</span></button>
        </div>
      </header>
      <main class="main-content">${t}</main>
      <nav class="bottom-nav">
        <button class="nav-btn ${a.activeTab==="passwords"?"active":""}" data-tab="passwords">
          <span class="nav-icon">${g("KeyRound",20)}</span><span>Mật khẩu</span>
        </button>
        <button class="nav-btn ${a.activeTab==="notes"?"active":""}" data-tab="notes">
          <span class="nav-icon">${g("FileText",20)}</span><span>Ghi chú</span>
        </button>
        <button class="nav-btn ${a.activeTab==="media"?"active":""}" data-tab="media">
          <span class="nav-icon">${g("Image",20)}</span><span>Media</span>
        </button>
        <button class="nav-btn ${a.activeTab==="docs"?"active":""}" data-tab="docs">
          <span class="nav-icon">${g("Folder",20)}</span><span>Tài liệu</span>
        </button>
      </nav>
    </div>
    ${la()}
    ${ua()}
  `,ha(),a.activeTab==="media"&&oa()}function ha(){var h,E,k,I,_,K,M,j,X,at,nt,Y,u,w,v,b,S,W,H,q,Et,Lt,lt,mt,gt,$t,dt,O;(h=document.getElementById("lock-btn"))==null||h.addEventListener("click",()=>wt("Đã khóa Zero.")),(E=document.getElementById("backup-btn"))==null||E.addEventListener("click",()=>{a.modal={type:"backup"},L()}),(k=document.getElementById("settings-btn"))==null||k.addEventListener("click",async()=>{var o;a.settingsLockType=((o=a.meta)==null?void 0:o.lockType)||"password";const c=await Fn();a.allFilesAccessGranted=!!(c!=null&&c.granted),a.modal={type:"settings"},L()}),document.querySelectorAll("[data-tab]").forEach(c=>{c.addEventListener("click",()=>{a.activeTab=c.dataset.tab,L()})}),(I=document.getElementById("add-pw-btn"))==null||I.addEventListener("click",()=>{a.modal={type:"add-pw"},L()}),document.querySelectorAll("[data-toggle-pw]").forEach(c=>{c.addEventListener("click",()=>{const o=c.dataset.togglePw;a.revealedPasswordIds.has(o)?a.revealedPasswordIds.delete(o):a.revealedPasswordIds.add(o),L()})}),document.querySelectorAll("[data-copy-user]").forEach(c=>{c.addEventListener("click",()=>{const o=a.vault.passwords.find(p=>p.id===c.dataset.copyUser);o&&de(o.username)})}),document.querySelectorAll("[data-copy-pw]").forEach(c=>{c.addEventListener("click",()=>{const o=a.vault.passwords.find(p=>p.id===c.dataset.copyPw);o&&de(o.password)})}),document.querySelectorAll("[data-del-pw]").forEach(c=>{c.addEventListener("click",async()=>{try{a.revealedPasswordIds.delete(c.dataset.delPw),a.vault.passwords=a.vault.passwords.filter(o=>o.id!==c.dataset.delPw),await tt(),L()}catch(o){N("Lỗi xóa mật khẩu",(o==null?void 0:o.message)||String(o))}})}),(_=document.getElementById("add-note-btn"))==null||_.addEventListener("click",()=>{a.modal={type:"add-note"},L()}),document.querySelectorAll("[data-del-note]").forEach(c=>{c.addEventListener("click",async()=>{try{a.vault.notes=a.vault.notes.filter(o=>o.id!==c.dataset.delNote),await tt(),L()}catch(o){N("Lỗi xóa ghi chú",(o==null?void 0:o.message)||String(o))}})});const t=async({name:c,mimeType:o,size:p,path:m,getBuffer:y},x)=>{var Tt;const{mime:P,category:C}=Mt({name:c,type:o},x),A=crypto.randomUUID();let J=!1;const Q=await y();if(!Q||Q.byteLength===0)throw new Error("Tệp rỗng (0 byte) hoặc không đọc được dữ liệu từ bộ nhớ.");await ne(a.key,A,Q),J=!0;const $={id:A,name:c||`file-${A.slice(0,8)}`,mime:P,size:p||Q.byteLength,addedAt:new Date().toISOString()};a.vault[C].push($);try{await tt()}catch(zt){throw a.vault[C]=a.vault[C].filter(Ae=>Ae.id!==A),await xt(A),zt}let D="";return((Tt=a.meta)==null?void 0:Tt.autoDeleteOriginal)!==!1&&m&&((await Vn(m)).deleted||(D=`Không thể tự xóa tệp gốc "${c}" (hãy cấp quyền Quản lý tất cả tệp cho Zero trong Cài đặt Android).`)),{category:C,fileSaved:J,deleteWarning:D}},e=async(c,o)=>{a.pickingFile=!1;const p=Array.from(c||[]);if(!p.length)return;if(!a.unlocked||!a.key){N("Zero đã bị khóa","Vui lòng mở khóa lại Zero trước khi nhập tệp.");return}T(`Đang mã hóa và lưu ${p.length} tệp...`,1e4);let m=0;const y=[],x=[];let P=o;for(const C of p)try{const A=await t({name:C.name,mimeType:C.type,size:C.size,path:C.path||null,getBuffer:()=>ta(C)},o);P=A.category,A.deleteWarning&&x.push(A.deleteWarning),m++}catch(A){y.push(`• ${C.name||"Tệp không tên"}: ${(A==null?void 0:A.message)||String(A)}`)}if(m>0&&a.activeTab!==P&&(a.activeTab=P),y.length>0){const C=m>0?`Đã lưu thành công ${m} tệp.

Các tệp bị lỗi:
`:"";N("Lỗi khi nhập tệp vào Zero",C+y.join(`
`))}else x.length>0?(T(`Đã lưu ${m} tệp. ${x[0]}`,5e3),L()):(m>0&&T(`Đã mã hóa và lưu thành công ${m} tệp vào Zero!`),L())},n=async c=>{if(!a.unlocked||!a.key){N("Zero đã bị khóa","Vui lòng mở khóa lại Zero trước khi nhập tệp.");return}a.pickingFile=!0;try{const o=c==="media",p=o?await _n():await We.pickFiles({multiple:!0}),m=(p==null?void 0:p.files)||[];if(!m.length)return;T(`Đang mã hóa và lưu ${m.length} tệp...`,1e4);let y=0;const x=[],P=[],C=[];let A=c;for(const $ of m)try{const D=await t({name:$.name,mimeType:$.mimeType,size:$.size,path:o?null:$.path,getBuffer:()=>{if(o&&$.uri)return On($.uri);if($.blob)return $.blob.arrayBuffer();if($.path)return Hn($.path);throw new Error("Không lấy được dữ liệu tệp từ trình chọn.")}},c);A=D.category,D.deleteWarning&&P.push(D.deleteWarning),o&&C.push({uri:$.uri||"",mediaStoreUri:$.mediaStoreUri||"",filePath:$.filePath||""}),y++}catch(D){x.push(`• ${$.name||"Tệp không tên"}: ${(D==null?void 0:D.message)||String(D)}`)}y>0&&a.activeTab!==A&&(a.activeTab=A);let J="";const Q=we(a.meta);if(o&&Q&&C.length>0)try{const $=await Dn(C),D=($==null?void 0:$.deletedCount)||0,it=($==null?void 0:$.failedCount)||0;D>0&&it===0?J=`Đã nhập ${y} tệp và xóa sạch ${D} bản gốc khỏi Bộ sưu tập!`:D>0&&it>0?J=`Đã nhập ${y} tệp; xóa ${D} bản gốc, còn ${it} tệp chưa xóa được.`:it>0&&(J=`Đã nhập ${y} tệp vào Zero (${($==null?void 0:$.errorReason)||"chưa xóa được bản gốc"}).`)}catch($){J=`Đã nhập ${y} tệp vào Zero (lỗi xóa bản gốc: ${($==null?void 0:$.message)||String($)}).`}if(x.length>0){const $=y>0?`Đã lưu thành công ${y} tệp.

Các tệp bị lỗi:
`:"";N("Lỗi khi nhập tệp vào Zero",$+x.join(`
`))}else J?(T(J,5e3),L()):P.length>0?(T(`Đã lưu ${y} tệp. ${P[0]}`,5e3),L()):y>0&&(T(`Đã mã hóa và lưu thành công ${y} tệp vào Zero!`),L())}catch(o){const p=(o==null?void 0:o.message)||String(o);/cancel/i.test(p)||N("Lỗi chọn tệp",p)}finally{a.pickingFile=!1}};(K=document.getElementById("native-add-media-btn"))==null||K.addEventListener("click",()=>n("media")),(M=document.getElementById("native-add-doc-btn"))==null||M.addEventListener("click",()=>n("docs"));const i=document.getElementById("add-media-input");i==null||i.addEventListener("click",()=>{a.pickingFile=!0}),i==null||i.addEventListener("change",async c=>{const o=c.target.files;await e(o,"media"),c.target.value=""});const s=document.getElementById("add-doc-input");s==null||s.addEventListener("click",()=>{a.pickingFile=!0}),s==null||s.addEventListener("change",async c=>{const o=c.target.files;await e(o,"docs"),c.target.value=""}),(j=document.getElementById("toggle-select-media-btn"))==null||j.addEventListener("click",()=>{a.selectionMode=!a.selectionMode,a.selectionMode||a.selectedMediaIds.clear(),L()}),(X=document.getElementById("batch-select-all-btn"))==null||X.addEventListener("click",()=>{a.selectedMediaIds.size===a.vault.media.length?a.selectedMediaIds.clear():a.selectedMediaIds=new Set(a.vault.media.map(c=>c.id)),L()}),(at=document.getElementById("batch-export-btn"))==null||at.addEventListener("click",async()=>{const c=Array.from(a.selectedMediaIds);if(!c.length)return;T(`Đang xuất ${c.length} tệp ra Download...`,8e3);let o=0;for(const p of c){const m=a.vault.media.find(y=>y.id===p);if(m)try{const y=await ft(a.key,m.id);await St(m.name,y,m.mime),o++}catch(y){N("Lỗi xuất tệp hàng loạt",`${m.name}: ${(y==null?void 0:y.message)||String(y)}`);return}}a.selectionMode=!1,a.selectedMediaIds.clear(),T(`Đã xuất ${o} tệp ra thư mục Download!`),L()}),(nt=document.getElementById("batch-delete-btn"))==null||nt.addEventListener("click",async()=>{const c=Array.from(a.selectedMediaIds);if(c.length)try{for(const o of c)await xt(o),ce(o);a.vault.media=a.vault.media.filter(o=>!a.selectedMediaIds.has(o.id)),await tt(),a.selectionMode=!1,a.selectedMediaIds.clear(),T(`Đã xóa ${c.length} tệp khỏi Zero.`),L()}catch(o){N("Lỗi xóa hàng loạt",(o==null?void 0:o.message)||String(o))}}),document.querySelectorAll(".media-cell").forEach(c=>{const o=c.dataset.mediaId;let p=null,m=!1;c.addEventListener("pointerdown",()=>{m=!1,p=setTimeout(()=>{m=!0,a.selectionMode=!0,a.selectedMediaIds.add(o),L()},480)});const y=()=>{clearTimeout(p)};c.addEventListener("pointerup",y),c.addEventListener("pointercancel",y),c.addEventListener("pointermove",y),c.addEventListener("click",async()=>{var C;if(m)return;if(a.selectionMode){a.selectedMediaIds.has(o)?a.selectedMediaIds.delete(o):a.selectedMediaIds.add(o),L();return}const x=a.vault.media.findIndex(A=>A.id===o);if(x<0)return;a.lightbox={index:x},L();const P=a.vault.media[x];if(P&&!G.has(P.id))try{await Ft(P),((C=a.lightbox)==null?void 0:C.index)===x&&L()}catch(A){N("Lỗi mở Media",(A==null?void 0:A.message)||String(A))}})});const r=async c=>{var p;if(c<0||c>=a.vault.media.length)return;a.lightbox={index:c},L();const o=a.vault.media[c];if(o&&!G.has(o.id))try{await Ft(o),((p=a.lightbox)==null?void 0:p.index)===c&&L()}catch(m){N("Lỗi mở Media",(m==null?void 0:m.message)||String(m))}};(Y=document.getElementById("lb-close-btn"))==null||Y.addEventListener("click",()=>{a.lightbox=null,L()}),(u=document.getElementById("lb-prev-btn"))==null||u.addEventListener("click",()=>{a.lightbox&&r(a.lightbox.index-1)}),(w=document.getElementById("lb-next-btn"))==null||w.addEventListener("click",()=>{a.lightbox&&r(a.lightbox.index+1)});const d=document.getElementById("lb-stage");if(d){let c=0;d.addEventListener("touchstart",o=>{c=o.changedTouches[0].clientX},{passive:!0}),d.addEventListener("touchend",o=>{const p=o.changedTouches[0].clientX-c;Math.abs(p)>45&&a.lightbox&&(p<0?r(a.lightbox.index+1):r(a.lightbox.index-1))},{passive:!0})}(v=document.getElementById("lb-export-btn"))==null||v.addEventListener("click",async()=>{var o;const c=a.vault.media[(o=a.lightbox)==null?void 0:o.index];if(c)try{T("Đang xuất tệp ra Download...",4e3);const p=await ft(a.key,c.id),m=await St(c.name,p,c.mime);T(`Đã xuất ra: ${m}`)}catch(p){N("Lỗi xuất tệp",(p==null?void 0:p.message)||String(p))}}),(b=document.getElementById("lb-delete-btn"))==null||b.addEventListener("click",async()=>{var p;const c=(p=a.lightbox)==null?void 0:p.index,o=a.vault.media[c];if(o)try{a.vault.media=a.vault.media.filter(m=>m.id!==o.id),await xt(o.id),ce(o.id),await tt(),a.vault.media.length===0?a.lightbox=null:a.lightbox={index:Math.min(c,a.vault.media.length-1)},T("Đã xóa khỏi Zero."),L()}catch(m){N("Lỗi xóa tệp",(m==null?void 0:m.message)||String(m))}}),document.querySelectorAll("[data-export-file]").forEach(c=>{c.addEventListener("click",async()=>{var y;const[o,p]=c.dataset.exportFile.split(":"),m=(y=a.vault[o])==null?void 0:y.find(x=>x.id===p);if(m)try{T("Đang giải mã và xuất tệp...",5e3);const x=await ft(a.key,m.id),P=await St(m.name,x,m.mime);T(`Đã xuất ra: ${P}`)}catch(x){N("Lỗi xuất tệp",(x==null?void 0:x.message)||String(x))}})}),document.querySelectorAll("[data-del-file]").forEach(c=>{c.addEventListener("click",async()=>{try{const[o,p]=c.dataset.delFile.split(":");a.vault[o]=a.vault[o].filter(m=>m.id!==p),await xt(p),await tt(),L()}catch(o){N("Lỗi xóa tệp",(o==null?void 0:o.message)||String(o))}})});const l=()=>{var c;(c=a.modal)!=null&&c.url&&URL.revokeObjectURL(a.modal.url),a.modal=null,L()};(S=document.getElementById("close-modal"))==null||S.addEventListener("click",l),(W=document.getElementById("close-modal-ok"))==null||W.addEventListener("click",l),(H=document.getElementById("gen-pw-btn"))==null||H.addEventListener("click",()=>{document.getElementById("pw-pass").value=an(16)}),(q=document.getElementById("pw-form"))==null||q.addEventListener("submit",async c=>{c.preventDefault();try{a.vault.passwords.push({id:crypto.randomUUID(),title:document.getElementById("pw-title").value.trim(),username:document.getElementById("pw-user").value.trim(),password:document.getElementById("pw-pass").value}),await tt(),a.modal=null,L()}catch(o){N("Lỗi lưu mật khẩu",(o==null?void 0:o.message)||String(o))}}),(Et=document.getElementById("note-form"))==null||Et.addEventListener("submit",async c=>{c.preventDefault();try{a.vault.notes.push({id:crypto.randomUUID(),title:document.getElementById("note-title").value.trim(),content:document.getElementById("note-content").value}),await tt(),a.modal=null,L()}catch(o){N("Lỗi lưu ghi chú",(o==null?void 0:o.message)||String(o))}}),(Lt=document.getElementById("export-vault-btn"))==null||Lt.addEventListener("click",async()=>{try{T("Đang xuất toàn bộ dữ liệu Zero...",5e3);const c=await Wn(a.vault);T(`Đã xuất file dự phòng: ${c}`)}catch(c){N("Lỗi xuất file (.vault)",(c==null?void 0:c.message)||String(c))}});const f=document.getElementById("import-vault-input");f==null||f.addEventListener("click",()=>{a.pickingFile=!0}),f==null||f.addEventListener("change",async c=>{a.pickingFile=!1;const o=c.target.files[0];if(o)try{const p=await o.text();await $e(p),wt("Đã nhập file .vault! Vui lòng mở khóa lại Zero.")}catch(p){N("Lỗi nhập file .vault",(p==null?void 0:p.message)||String(p))}}),(lt=document.getElementById("toggle-biometric"))==null||lt.addEventListener("change",async c=>{if(c.target.checked){const p=await me();if(!p.available){c.target.checked=!1,T(p.reason||"Thiết bị không hỗ trợ mở khóa bằng vân tay.");return}try{await ee(a.currentSecret),a.meta.biometricEnabled=!0,await ot(a.meta),T("Đã bật mở khóa bằng vân tay.")}catch(m){c.target.checked=!1,N("Không thể bật vân tay",(m==null?void 0:m.message)||String(m))}}else await Ze(),a.meta.biometricEnabled=!1,await ot(a.meta),T("Đã tắt mở khóa bằng vân tay.")}),(mt=document.getElementById("toggle-auto-exit"))==null||mt.addEventListener("change",async c=>{a.meta.autoExitOnFail=c.target.checked,await ot(a.meta),T(c.target.checked?"Đã bật tự thoát khi nhập sai.":"Đã tắt tự thoát khi nhập sai.")}),(gt=document.getElementById("toggle-auto-delete"))==null||gt.addEventListener("change",async c=>{const o=c.target.checked;Nn(o),a.meta.autoDeleteOriginal=o,await ot(a.meta),T(o?"Đã bật tự động xóa file gốc sau khi nhập.":"Đã tắt tự động xóa file gốc.")}),($t=document.getElementById("open-all-files-btn"))==null||$t.addEventListener("click",async()=>{try{await Rn()}catch(c){N("Lỗi mở Cài đặt",(c==null?void 0:c.message)||String(c))}}),(dt=document.getElementById("check-ota-btn"))==null||dt.addEventListener("click",async()=>{const c=document.getElementById("ota-status-text"),o=await Zt(!0,p=>{c&&(c.textContent=p)});c&&(o!=null&&o.message)&&(c.textContent=o.message),T((o==null?void 0:o.message)||"Hoàn tất kiểm tra cập nhật.")}),document.querySelectorAll("[data-settings-lock]").forEach(c=>{c.addEventListener("click",()=>{a.settingsLockType=c.dataset.settingsLock,L()})}),(O=document.getElementById("change-lock-form"))==null||O.addEventListener("submit",async c=>{c.preventDefault();const o=document.getElementById("new-lock-secret").value,p=document.getElementById("confirm-lock-secret").value,m=a.settingsLockType,y=Te(o,m);if(y){T(y);return}if(o!==p){T("Xác nhận mật khẩu / mã PIN không khớp.");return}const x=document.getElementById("save-lock-btn");x.disabled=!0,x.textContent="Đang cập nhật...";try{const P=ge(),C=await Kt(o,P);let A=a.key;if(a.isLegacyKey){const $=await fe(),D=[...a.vault.media||[],...a.vault.docs||[]];for(const it of D){const Tt=await ft(a.key,it.id);await ne($,it.id,Tt)}a.key=$,a.isLegacyKey=!1,A=$,await tt()}const J=await be(C,A),Q={...a.meta||{},salt:vt(P),iterations:6e5,lockType:m,wrappedDek:J};await ot(Q),a.meta=Q,a.currentSecret=o,Q.biometricEnabled&&await ee(o),T(m==="pin"?"Đã chuyển sang Mã PIN nhanh!":"Đã chuyển sang Mật khẩu chữ + số!"),a.modal=null,L()}catch(P){N("Lỗi đổi phương thức khóa",(P==null?void 0:P.message)||String(P)),x.disabled=!1,x.textContent="Lưu phương thức khóa"}})}zn().then(()=>{Zt(!1)});L();export{ie as A,z as E,Rt as W,je as b};
