(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))s(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const u of r.addedNodes)u.tagName==="LINK"&&u.rel==="modulepreload"&&s(u)}).observe(document,{childList:!0,subtree:!0});function a(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function s(i){if(i.ep)return;i.ep=!0;const r=a(i);fetch(i.href,r)}})();const ze="modulepreload",We=function(t,e){return new URL(t,e).href},ce={},Nt=function(e,a,s){let i=Promise.resolve();if(a&&a.length>0){const u=document.getElementsByTagName("link"),l=document.querySelector("meta[property=csp-nonce]"),g=(l==null?void 0:l.nonce)||(l==null?void 0:l.getAttribute("nonce"));i=Promise.allSettled(a.map(m=>{if(m=We(m,s),m in ce)return;ce[m]=!0;const E=m.endsWith(".css"),T=E?'[rel="stylesheet"]':"";if(!!s)for(let j=u.length-1;j>=0;j--){const A=u[j];if(A.href===m&&(!E||A.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${m}"]${T}`))return;const N=document.createElement("link");if(N.rel=E?"stylesheet":ze,E||(N.as="script"),N.crossOrigin="",N.href=m,g&&N.setAttribute("nonce",g),document.head.appendChild(N),E)return new Promise((j,A)=>{N.addEventListener("load",j),N.addEventListener("error",()=>A(new Error(`Unable to preload CSS for ${m}`)))})}))}function r(u){const l=new Event("vite:preloadError",{cancelable:!0});if(l.payload=u,window.dispatchEvent(l),!l.defaultPrevented)throw u}return i.then(u=>{for(const l of u||[])l.status==="rejected"&&r(l.reason);return e().catch(r)})};/*! Capacitor: https://capacitorjs.com/ - MIT License */const Xe=t=>{const e=new Map;e.set("web",{name:"web"});const a=t.CapacitorPlatforms||{currentPlatform:{name:"web"},platforms:e},s=(r,u)=>{a.platforms.set(r,u)},i=r=>{a.platforms.has(r)&&(a.currentPlatform=a.platforms.get(r))};return a.addPlatform=s,a.setPlatform=i,a},Ge=t=>t.CapacitorPlatforms=Xe(t),xe=Ge(typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{});xe.addPlatform;xe.setPlatform;var bt;(function(t){t.Unimplemented="UNIMPLEMENTED",t.Unavailable="UNAVAILABLE"})(bt||(bt={}));class Rt extends Error{constructor(e,a,s){super(e),this.message=e,this.code=a,this.data=s}}const Ze=t=>{var e,a;return t!=null&&t.androidBridge?"android":!((a=(e=t==null?void 0:t.webkit)===null||e===void 0?void 0:e.messageHandlers)===null||a===void 0)&&a.bridge?"ios":"web"},Je=t=>{var e,a,s,i,r;const u=t.CapacitorCustomPlatform||null,l=t.Capacitor||{},g=l.Plugins=l.Plugins||{},m=t.CapacitorPlatforms,E=()=>u!==null?u.name:Ze(t),T=((e=m==null?void 0:m.currentPlatform)===null||e===void 0?void 0:e.getPlatform)||E,P=()=>T()!=="web",N=((a=m==null?void 0:m.currentPlatform)===null||a===void 0?void 0:a.isNativePlatform)||P,j=k=>{const v=et.get(k);return!!(v!=null&&v.platforms.has(T())||Q(k))},A=((s=m==null?void 0:m.currentPlatform)===null||s===void 0?void 0:s.isPluginAvailable)||j,q=k=>{var v;return(v=l.PluginHeaders)===null||v===void 0?void 0:v.find(I=>I.name===k)},Q=((i=m==null?void 0:m.currentPlatform)===null||i===void 0?void 0:i.getPluginHeader)||q,rt=k=>t.console.error(k),at=(k,v,I)=>Promise.reject(`${I} does not have an implementation of "${v}".`),et=new Map,b=(k,v={})=>{const I=et.get(k);if(I)return console.warn(`Capacitor plugin "${k}" already registered. Cannot register plugins twice.`),I.proxy;const W=T(),V=Q(k);let Z;const xt=async()=>(!Z&&W in v?Z=typeof v[W]=="function"?Z=await v[W]():Z=v[W]:u!==null&&!Z&&"web"in v&&(Z=typeof v.web=="function"?Z=await v.web():Z=v.web),Z),It=(F,o)=>{var c,d;if(V){const h=V==null?void 0:V.methods.find(f=>o===f.name);if(h)return h.rtype==="promise"?f=>l.nativePromise(k,o.toString(),f):(f,w)=>l.nativeCallback(k,o.toString(),f,w);if(F)return(c=F[o])===null||c===void 0?void 0:c.bind(F)}else{if(F)return(d=F[o])===null||d===void 0?void 0:d.bind(F);throw new Rt(`"${k}" plugin is not implemented on ${W}`,bt.Unimplemented)}},dt=F=>{let o;const c=(...d)=>{const h=xt().then(f=>{const w=It(f,F);if(w){const L=w(...d);return o=L==null?void 0:L.remove,L}else throw new Rt(`"${k}.${F}()" is not implemented on ${W}`,bt.Unimplemented)});return F==="addListener"&&(h.remove=async()=>o()),h};return c.toString=()=>`${F.toString()}() { [capacitor code] }`,Object.defineProperty(c,"name",{value:F,writable:!1,configurable:!1}),c},kt=dt("addListener"),Et=dt("removeListener"),Pt=(F,o)=>{const c=kt({eventName:F},o),d=async()=>{const f=await c;Et({eventName:F,callbackId:f},o)},h=new Promise(f=>c.then(()=>f({remove:d})));return h.remove=async()=>{console.warn("Using addListener() without 'await' is deprecated."),await d()},h},ut=new Proxy({},{get(F,o){switch(o){case"$$typeof":return;case"toJSON":return()=>({});case"addListener":return V?Pt:kt;case"removeListener":return Et;default:return dt(o)}}});return g[k]=ut,et.set(k,{name:k,proxy:ut,platforms:new Set([...Object.keys(v),...V?[W]:[]])}),ut},$=((r=m==null?void 0:m.currentPlatform)===null||r===void 0?void 0:r.registerPlugin)||b;return l.convertFileSrc||(l.convertFileSrc=k=>k),l.getPlatform=T,l.handleError=rt,l.isNativePlatform=N,l.isPluginAvailable=A,l.pluginMethodNoop=at,l.registerPlugin=$,l.Exception=Rt,l.DEBUG=!!l.DEBUG,l.isLoggingEnabled=!!l.isLoggingEnabled,l.platform=l.getPlatform(),l.isNative=l.isNativePlatform(),l},Ye=t=>t.Capacitor=Je(t),K=Ye(typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{}),ct=K.registerPlugin;K.Plugins;class Jt{constructor(e){this.listeners={},this.retainedEventArguments={},this.windowListeners={},e&&(console.warn(`Capacitor WebPlugin "${e.name}" config object was deprecated in v3 and will be removed in v4.`),this.config=e)}addListener(e,a){let s=!1;this.listeners[e]||(this.listeners[e]=[],s=!0),this.listeners[e].push(a);const r=this.windowListeners[e];r&&!r.registered&&this.addWindowListener(r),s&&this.sendRetainedArgumentsForEvent(e);const u=async()=>this.removeListener(e,a);return Promise.resolve({remove:u})}async removeAllListeners(){this.listeners={};for(const e in this.windowListeners)this.removeWindowListener(this.windowListeners[e]);this.windowListeners={}}notifyListeners(e,a,s){const i=this.listeners[e];if(!i){if(s){let r=this.retainedEventArguments[e];r||(r=[]),r.push(a),this.retainedEventArguments[e]=r}return}i.forEach(r=>r(a))}hasListeners(e){return!!this.listeners[e].length}registerWindowListener(e,a){this.windowListeners[a]={registered:!1,windowEventName:e,pluginEventName:a,handler:s=>{this.notifyListeners(a,s)}}}unimplemented(e="not implemented"){return new K.Exception(e,bt.Unimplemented)}unavailable(e="not available"){return new K.Exception(e,bt.Unavailable)}async removeListener(e,a){const s=this.listeners[e];if(!s)return;const i=s.indexOf(a);this.listeners[e].splice(i,1),this.listeners[e].length||this.removeWindowListener(this.windowListeners[e])}addWindowListener(e){window.addEventListener(e.windowEventName,e.handler),e.registered=!0}removeWindowListener(e){e&&(window.removeEventListener(e.windowEventName,e.handler),e.registered=!1)}sendRetainedArgumentsForEvent(e){const a=this.retainedEventArguments[e];a&&(delete this.retainedEventArguments[e],a.forEach(s=>{this.notifyListeners(e,s)}))}}const le=t=>encodeURIComponent(t).replace(/%(2[346B]|5E|60|7C)/g,decodeURIComponent).replace(/[()]/g,escape),de=t=>t.replace(/(%[\dA-F]{2})+/gi,decodeURIComponent);class Qe extends Jt{async getCookies(){const e=document.cookie,a={};return e.split(";").forEach(s=>{if(s.length<=0)return;let[i,r]=s.replace(/=/,"CAP_COOKIE").split("CAP_COOKIE");i=de(i).trim(),r=de(r).trim(),a[i]=r}),a}async setCookie(e){try{const a=le(e.key),s=le(e.value),i=`; expires=${(e.expires||"").replace("expires=","")}`,r=(e.path||"/").replace("path=",""),u=e.url!=null&&e.url.length>0?`domain=${e.url}`:"";document.cookie=`${a}=${s||""}${i}; path=${r}; ${u};`}catch(a){return Promise.reject(a)}}async deleteCookie(e){try{document.cookie=`${e.key}=; Max-Age=0`}catch(a){return Promise.reject(a)}}async clearCookies(){try{const e=document.cookie.split(";")||[];for(const a of e)document.cookie=a.replace(/^ +/,"").replace(/=.*/,`=;expires=${new Date().toUTCString()};path=/`)}catch(e){return Promise.reject(e)}}async clearAllCookies(){try{await this.clearCookies()}catch(e){return Promise.reject(e)}}}ct("CapacitorCookies",{web:()=>new Qe});const tn=async t=>new Promise((e,a)=>{const s=new FileReader;s.onload=()=>{const i=s.result;e(i.indexOf(",")>=0?i.split(",")[1]:i)},s.onerror=i=>a(i),s.readAsDataURL(t)}),en=(t={})=>{const e=Object.keys(t);return Object.keys(t).map(i=>i.toLocaleLowerCase()).reduce((i,r,u)=>(i[r]=t[e[u]],i),{})},nn=(t,e=!0)=>t?Object.entries(t).reduce((s,i)=>{const[r,u]=i;let l,g;return Array.isArray(u)?(g="",u.forEach(m=>{l=e?encodeURIComponent(m):m,g+=`${r}=${l}&`}),g.slice(0,-1)):(l=e?encodeURIComponent(u):u,g=`${r}=${l}`),`${s}&${g}`},"").substr(1):null,an=(t,e={})=>{const a=Object.assign({method:t.method||"GET",headers:t.headers},e),i=en(t.headers)["content-type"]||"";if(typeof t.data=="string")a.body=t.data;else if(i.includes("application/x-www-form-urlencoded")){const r=new URLSearchParams;for(const[u,l]of Object.entries(t.data||{}))r.set(u,l);a.body=r.toString()}else if(i.includes("multipart/form-data")||t.data instanceof FormData){const r=new FormData;if(t.data instanceof FormData)t.data.forEach((l,g)=>{r.append(g,l)});else for(const l of Object.keys(t.data))r.append(l,t.data[l]);a.body=r;const u=new Headers(a.headers);u.delete("content-type"),a.headers=u}else(i.includes("application/json")||typeof t.data=="object")&&(a.body=JSON.stringify(t.data));return a};class sn extends Jt{async request(e){const a=an(e,e.webFetchExtra),s=nn(e.params,e.shouldEncodeUrlParams),i=s?`${e.url}?${s}`:e.url,r=await fetch(i,a),u=r.headers.get("content-type")||"";let{responseType:l="text"}=r.ok?e:{};u.includes("application/json")&&(l="json");let g,m;switch(l){case"arraybuffer":case"blob":m=await r.blob(),g=await tn(m);break;case"json":g=await r.json();break;case"document":case"text":default:g=await r.text()}const E={};return r.headers.forEach((T,P)=>{E[P]=T}),{data:g,headers:E,status:r.status,url:r.url}}async get(e){return this.request(Object.assign(Object.assign({},e),{method:"GET"}))}async post(e){return this.request(Object.assign(Object.assign({},e),{method:"POST"}))}async put(e){return this.request(Object.assign(Object.assign({},e),{method:"PUT"}))}async patch(e){return this.request(Object.assign(Object.assign({},e),{method:"PATCH"}))}async delete(e){return this.request(Object.assign(Object.assign({},e),{method:"DELETE"}))}}ct("CapacitorHttp",{web:()=>new sn});const Ie=ct("App",{web:()=>Nt(()=>import("./web-IBBxZC3N.js"),[],import.meta.url).then(t=>new t.AppWeb)});class rn extends Jt{constructor(){super(...arguments),this.ERROR_PICK_FILE_CANCELED="pickFiles canceled."}async checkPermissions(){throw this.unimplemented("Not implemented on web.")}async convertHeicToJpeg(e){throw this.unimplemented("Not implemented on web.")}async pickFiles(e){const a=await this.openFilePicker(e);if(!a)throw new Error(this.ERROR_PICK_FILE_CANCELED);const s={files:[]};for(const i of a){const r={blob:i,modifiedAt:i.lastModified,mimeType:this.getMimeTypeFromUrl(i),name:this.getNameFromUrl(i),path:void 0,size:this.getSizeFromUrl(i)};e!=null&&e.readData&&(r.data=await this.getDataFromFile(i)),s.files.push(r)}return s}async pickDirectory(){throw this.unimplemented("Not implemented on web.")}async pickImages(e){return this.pickFiles(Object.assign({types:["image/*"]},e))}async pickMedia(e){return this.pickFiles(Object.assign({types:["image/*","video/*"]},e))}async pickVideos(e){return this.pickFiles(Object.assign({types:["video/*"]},e))}async requestPermissions(e){throw this.unimplemented("Not implemented on web.")}async openFilePicker(e){var a;const s=((a=e==null?void 0:e.types)===null||a===void 0?void 0:a.join(","))||"",i=(e==null?void 0:e.limit)===void 0?0:e.limit;return new Promise(r=>{let u=!1;const l=document.createElement("input");l.type="file",l.accept=s,l.multiple=i===0,l.addEventListener("change",()=>{u=!0;const g=Array.from(l.files||[]);r(g)},{once:!0}),window.addEventListener("focus",async()=>{await this.wait(1e3),!u&&r(void 0)},{once:!0}),l.click()})}async getDataFromFile(e){return new Promise((a,s)=>{const i=new FileReader;i.readAsDataURL(e),i.onload=()=>{const l=(typeof i.result=="string"?i.result:"").split("base64,")[1]||"";a(l)},i.onerror=r=>{s(r)}})}getNameFromUrl(e){return e.name}getMimeTypeFromUrl(e){return e.type}getSizeFromUrl(e){return e.size}async wait(e){return new Promise(a=>setTimeout(a,e))}}const on=ct("FilePicker",{web:()=>new rn});var ue;(function(t){t[t.NONE=0]="NONE",t[t.TOUCH_ID=1]="TOUCH_ID",t[t.FACE_ID=2]="FACE_ID",t[t.FINGERPRINT=3]="FINGERPRINT",t[t.FACE_AUTHENTICATION=4]="FACE_AUTHENTICATION",t[t.IRIS_AUTHENTICATION=5]="IRIS_AUTHENTICATION",t[t.MULTIPLE=6]="MULTIPLE"})(ue||(ue={}));var he;(function(t){t[t.UNKNOWN_ERROR=0]="UNKNOWN_ERROR",t[t.BIOMETRICS_UNAVAILABLE=1]="BIOMETRICS_UNAVAILABLE",t[t.USER_LOCKOUT=2]="USER_LOCKOUT",t[t.BIOMETRICS_NOT_ENROLLED=3]="BIOMETRICS_NOT_ENROLLED",t[t.USER_TEMPORARY_LOCKOUT=4]="USER_TEMPORARY_LOCKOUT",t[t.AUTHENTICATION_FAILED=10]="AUTHENTICATION_FAILED",t[t.APP_CANCEL=11]="APP_CANCEL",t[t.INVALID_CONTEXT=12]="INVALID_CONTEXT",t[t.NOT_INTERACTIVE=13]="NOT_INTERACTIVE",t[t.PASSCODE_NOT_SET=14]="PASSCODE_NOT_SET",t[t.SYSTEM_CANCEL=15]="SYSTEM_CANCEL",t[t.USER_CANCEL=16]="USER_CANCEL",t[t.USER_FALLBACK=17]="USER_FALLBACK"})(he||(he={}));const $t=ct("NativeBiometric",{web:()=>Nt(()=>import("./web-DR_ky6-F.js"),[],import.meta.url).then(t=>new t.NativeBiometricWeb)}),Yt="com.ketsat.baomat.zero",cn="zero_vault_user";async function Kt(){if(!K.isNativePlatform())return{available:!1,reason:"Chỉ hỗ trợ trên thiết bị Android/iOS."};try{const t=await $t.isAvailable();return{available:!!(t!=null&&t.isAvailable),biometryType:t==null?void 0:t.biometryType,errorCode:t==null?void 0:t.errorCode}}catch(t){return{available:!1,reason:(t==null?void 0:t.message)||"Thiết bị không hỗ trợ sinh trắc học."}}}async function pe(t){if(!t)throw new Error("Không có mật khẩu/PIN để lưu.");await $t.setCredentials({username:cn,password:String(t),server:Yt})}async function ln(){if(K.isNativePlatform())try{await $t.deleteCredentials({server:Yt})}catch{}}async function dn(){if(!K.isNativePlatform())return{ok:!1,cancelled:!0,reason:"Chỉ hỗ trợ trên thiết bị Android."};try{const t=await Kt();if(!t.available)return{ok:!1,cancelled:!1,reason:t.reason||`Sinh trắc học chưa sẵn sàng (mã ${t.errorCode??"N/A"}).`};await $t.verifyIdentity({reason:"Xác thực vân tay để mở khóa Zero",title:"Mở khóa Zero",subtitle:"Chạm cảm biến vân tay",negativeButtonText:"Dùng PIN / Mật khẩu",maxAttempts:5});const e=await $t.getCredentials({server:Yt});return e!=null&&e.password?{ok:!0,secret:e.password}:{ok:!1,cancelled:!1,reason:"Chưa có dữ liệu vân tay. Hãy mở khóa bằng PIN/Mật khẩu rồi bật lại vân tay trong Cài đặt."}}catch(t){const e=(t==null?void 0:t.code)!=null?String(t.code):"",a=String((t==null?void 0:t.message)||t||"");return e==="16"||/cancel|negative|user|dismiss|abort/i.test(a)?{ok:!1,cancelled:!0,reason:"Đã chuyển sang nhập PIN / Mật khẩu."}:/no credentials|failed to get credentials/i.test(a)?{ok:!1,cancelled:!1,reason:"Dữ liệu vân tay chưa được lưu hoặc đã thay đổi. Hãy nhập PIN/Mật khẩu và bật lại vân tay trong Cài đặt."}:{ok:!1,cancelled:!1,reason:`Lỗi vân tay${e?" ("+e+")":""}: ${a||"Vui lòng nhập PIN / Mật khẩu."}`}}}const un=6e5,hn=16,jt=12;function vt(t){const e=new Uint8Array(t),a=16384,s=[];for(let i=0;i<e.length;i+=a){const r=e.subarray(i,Math.min(i+a,e.length));let u="";for(let l=0;l<r.length;l++)u+=String.fromCharCode(r[l]);s.push(u)}return btoa(s.join(""))}function Qt(t){if(typeof FileReader<"u"&&typeof Blob<"u")return new Promise((i,r)=>{const u=new FileReader;u.onload=()=>{const l=u.result;if(typeof l!="string"){r(new Error("FileReader trả về dữ liệu không hợp lệ."));return}const g=l.indexOf(",");i(g>=0?l.slice(g+1):l)},u.onerror=()=>{var l;r(new Error("Lỗi FileReader khi chuyển đổi Base64: "+(((l=u.error)==null?void 0:l.message)||"Không rõ")))},u.readAsDataURL(new Blob([t],{type:"application/octet-stream"}))});const e=new Uint8Array(t),a=3*8192,s=[];for(let i=0;i<e.length;i+=a){const r=Math.min(i+a,e.length);let u="";for(let l=i;l<r;l++)u+=String.fromCharCode(e[l]);s.push(btoa(u))}return Promise.resolve(s.join(""))}function Lt(t){const e=t.replace(/\s+/g,""),a=atob(e),s=a.length,i=new Uint8Array(s);for(let r=0;r<s;r++)i[r]=a.charCodeAt(r);return i.buffer}async function Dt(t){const e=t.replace(/\s+/g,"");if(!e.length)return new ArrayBuffer(0);const a=e.endsWith("==")?2:e.endsWith("=")?1:0,s=Math.floor(e.length*3/4)-a,i=new Uint8Array(s),r=4*16384;let u=0;for(let l=0;l<e.length;l+=r){const g=e.slice(l,l+r),m=atob(g);for(let E=0;E<m.length;E++)i[u++]=m.charCodeAt(E)}return i.buffer}function Ht(){return crypto.getRandomValues(new Uint8Array(hn))}function pn(){return crypto.getRandomValues(new Uint8Array(jt))}async function Tt(t,e){const a=new TextEncoder,s=await crypto.subtle.importKey("raw",a.encode(t),{name:"PBKDF2"},!1,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:e,iterations:un,hash:"SHA-256"},s,{name:"AES-GCM",length:256},!1,["encrypt","decrypt"])}async function te(t,e){const a=pn(),s=await crypto.subtle.encrypt({name:"AES-GCM",iv:a},t,e);return{iv:a,ciphertext:s}}async function ee(t,e,a){return crypto.subtle.decrypt({name:"AES-GCM",iv:e},t,a)}async function Pe(t,e){const a=new TextEncoder,{iv:s,ciphertext:i}=await te(t,a.encode(e));return{iv:vt(s),data:await Qt(i)}}async function Ae(t,e){const a=new Uint8Array(Lt(e.iv)),s=await Dt(e.data),i=await ee(t,a,s);return new TextDecoder().decode(i)}async function mn(t,e){const{iv:a,ciphertext:s}=await te(t,e),i=new Uint8Array(a.byteLength+s.byteLength);return i.set(a,0),i.set(new Uint8Array(s),a.byteLength),Qt(i.buffer)}async function fn(t,e){const a=new Uint8Array(await Dt(e)),s=a.slice(0,jt),i=a.slice(jt);return ee(t,s,i.buffer)}async function qt(){return crypto.subtle.generateKey({name:"AES-GCM",length:256},!0,["encrypt","decrypt"])}async function Vt(t,e){const a=await crypto.subtle.exportKey("raw",e),{iv:s,ciphertext:i}=await te(t,a);return{iv:vt(s),data:vt(i)}}async function me(t,e){const a=new Uint8Array(Lt(e.iv)),s=Lt(e.data),i=await ee(t,a,s);return crypto.subtle.importKey("raw",i,{name:"AES-GCM",length:256},!0,["encrypt","decrypt"])}function gn(t=16){const e="ABCDEFGHIJKLMNOPQRSTUVWXYZ",a="abcdefghijklmnopqrstuvwxyz",s="0123456789",i="!@#$%^&*()-_=+[]{}|;:,.<>?",r=e+a+s+i,u=new Uint32Array(t);crypto.getRandomValues(u);let l=[e[u[0]%e.length],a[u[1]%a.length],s[u[2]%s.length],i[u[3]%i.length]];for(let m=4;m<t;m++)l.push(r[u[m]%r.length]);const g=new Uint32Array(l.length);crypto.getRandomValues(g);for(let m=l.length-1;m>0;m--){const E=g[m]%(m+1);[l[m],l[E]]=[l[E],l[m]]}return l.join("")}/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bn=[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vn=[["path",{d:"m12 19-7-7 7-7"}],["path",{d:"M19 12H5"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yn=[["path",{d:"M20 6 9 17l-5-5"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wn=[["path",{d:"m15 18-6-6 6-6"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kn=[["path",{d:"m9 18 6-6-6-6"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const En=[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $n=[["rect",{width:"12",height:"12",x:"2",y:"10",rx:"2",ry:"2"}],["path",{d:"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"}],["path",{d:"M6 18h.01"}],["path",{d:"M10 14h.01"}],["path",{d:"M15 6h.01"}],["path",{d:"M18 9h.01"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ln=[["path",{d:"M12 15V3"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["path",{d:"m7 10 5 5 5-5"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tn=[["path",{d:"M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"}],["circle",{cx:"18",cy:"16",r:"3"}],["circle",{cx:"6",cy:"19",r:"3"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sn=[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"}],["path",{d:"m2 2 20 20"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xn=[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{cx:"12",cy:"12",r:"3"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const In=[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{d:"M10 9H8"}],["path",{d:"M16 13H8"}],["path",{d:"M16 17H8"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pn=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 3v18"}],["path",{d:"M3 7.5h4"}],["path",{d:"M3 12h18"}],["path",{d:"M3 16.5h4"}],["path",{d:"M17 3v18"}],["path",{d:"M17 7.5h4"}],["path",{d:"M17 16.5h4"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const An=[["path",{d:"M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"}],["path",{d:"M14 13.12c0 2.38 0 6.38-1 8.88"}],["path",{d:"M17.29 21.02c.12-.6.43-2.3.5-3.02"}],["path",{d:"M2 12a10 10 0 0 1 18-6"}],["path",{d:"M2 16h.01"}],["path",{d:"M21.8 16c.2-2 .131-5.354 0-6"}],["path",{d:"M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"}],["path",{d:"M8.65 22c.21-.66.45-1.32.57-2"}],["path",{d:"M9 6.8a6 6 0 0 1 9 5.2v2"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cn=[["path",{d:"M2 13h8"}],["path",{d:"M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1"}],["path",{d:"m7 16 3-3-3-3"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mn=[["path",{d:"M12 10v6"}],["path",{d:"M9 13h6"}],["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nn=[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dn=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["circle",{cx:"9",cy:"9",r:"2"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fn=[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _n=[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const On=[["path",{d:"M13 21h8"}],["path",{d:"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bn=[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rn=[["path",{d:"M5 12h14"}],["path",{d:"M12 5v14"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Un=[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],["path",{d:"M8 16H3v5"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kn=[["path",{d:"m21 21-4.34-4.34"}],["circle",{cx:"11",cy:"11",r:"8"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jn=[["path",{d:"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}],["circle",{cx:"12",cy:"12",r:"3"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hn=[["circle",{cx:"18",cy:"5",r:"3"}],["circle",{cx:"6",cy:"12",r:"3"}],["circle",{cx:"18",cy:"19",r:"3"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qn=[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m9 12 2 2 4-4"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vn=[["rect",{x:"6",y:"2",width:"12",height:"20",rx:"2",ry:"2"}],["path",{d:"M12 18h.01"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zn=[["path",{d:"M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344"}],["path",{d:"m9 11 3 3L22 4"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wn=[["path",{d:"M10 11v6"}],["path",{d:"M14 11v6"}],["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"}],["path",{d:"M3 6h18"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xn=[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"}],["path",{d:"M12 9v4"}],["path",{d:"M12 17h.01"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gn=[["path",{d:"M12 3v12"}],["path",{d:"m17 8-5-5-5 5"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zn=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]],Jn={Activity:bn,KeyRound:Fn,FileText:In,Image:Dn,Film:Pn,Folder:Nn,FolderInput:Cn,FolderPlus:Mn,Settings:jn,Download:Ln,Edit3:On,Lock:_n,Plus:Rn,CheckSquare:zn,Trash2:Wn,Share2:Hn,ShieldCheck:qn,Smartphone:Vn,Search:Kn,Eye:xn,EyeOff:Sn,Copy:En,Fingerprint:An,ArrowLeft:vn,X:Zn,ChevronLeft:wn,ChevronRight:kn,Play:Bn,Music:Tn,Check:yn,AlertTriangle:Xn,RefreshCw:Un,Upload:Gn,Dices:$n};function Ce([t,e={},a=[]]){const s=Object.entries(e).filter(([r])=>r!=="key").map(([r,u])=>`${r}="${String(u).replace(/"/g,"&quot;")}"`).join(" "),i=Array.isArray(a)?a.map(Ce).join(""):"";return`<${t}${s?" "+s:""}>${i}</${t}>`}function p(t,e=18,a=""){const s=Jn[t];if(!s)return"";const i=s.map(Ce).join("");return`<svg class="lucide-icon${a?" "+a:""}" xmlns="http://www.w3.org/2000/svg" width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${i}</svg>`}const St=ct("MediaVault"),Me="zero_auto_delete_original";function zt(t=null){const e=localStorage.getItem(Me);return e!==null?e!=="false":t&&typeof t.autoDeleteOriginal=="boolean"?t.autoDeleteOriginal:!0}function Yn(t){localStorage.setItem(Me,t?"true":"false")}async function Qn(){return St.pickMedia()}async function ta(t,e="",a=""){const s=await St.readMediaBase64({uri:t,name:e,mimeType:a});if(!(s!=null&&s.data))throw new Error("Không đọc được dữ liệu từ tệp gốc.");return{buffer:await Dt(s.data),convertedMime:s.convertedMime||"",convertedExt:s.convertedExt||""}}async function ea(t){return!K.isNativePlatform()||!t||!t.length?{deletedCount:0,failedCount:0,errorReason:"",mode:"none"}:St.deleteMediaBatch({items:t})}async function na(){if(!K.isNativePlatform())return{granted:!1,sdkInt:0,unsupported:!0};try{return await St.hasAllFilesAccess()}catch{return{granted:!1,sdkInt:0}}}async function aa(){return K.isNativePlatform()?St.openAllFilesAccessSettings():{opened:!1}}var O;(function(t){t.Documents="DOCUMENTS",t.Data="DATA",t.Library="LIBRARY",t.Cache="CACHE",t.External="EXTERNAL",t.ExternalStorage="EXTERNAL_STORAGE"})(O||(O={}));var z;(function(t){t.UTF8="utf8",t.ASCII="ascii",t.UTF16="utf16"})(z||(z={}));const B=ct("Filesystem",{web:()=>Nt(()=>import("./web-BN70FQO1.js"),[],import.meta.url).then(t=>new t.FilesystemWeb)}),mt="vault_meta.json",J="vault_data.enc",ft="decoy_data.enc",lt="vault_files",H=()=>K.isNativePlatform();function tt(t){return t?typeof t=="string"?t:t.message||t.errorMessage||JSON.stringify(t):"Lỗi không xác định"}const sa="KetSatVaultDB",ot="files";function ne(){return new Promise((t,e)=>{const a=indexedDB.open(sa,1);a.onupgradeneeded=()=>{a.result.objectStoreNames.contains(ot)||a.result.createObjectStore(ot)},a.onsuccess=()=>t(a.result),a.onerror=()=>e(a.error)})}async function Ne(t,e){const a=await ne();return new Promise((s,i)=>{const r=a.transaction(ot,"readwrite");r.objectStore(ot).put(e,t),r.oncomplete=()=>s(),r.onerror=()=>i(r.error)})}async function ae(t){const e=await ne();return new Promise((a,s)=>{const r=e.transaction(ot,"readonly").objectStore(ot).get(t);r.onsuccess=()=>a(r.result??null),r.onerror=()=>s(r.error)})}async function ia(t){const e=await ne();return new Promise((a,s)=>{const i=e.transaction(ot,"readwrite");i.objectStore(ot).delete(t),i.oncomplete=()=>a(),i.onerror=()=>s(i.error)})}async function De(){if(H())try{await B.mkdir({path:lt,directory:O.Data,recursive:!0})}catch{}}async function yt(t,e=!0){if(H())try{const a=await B.stat({path:t,directory:O.Data});if(!a||typeof a.size=="number"&&a.size<=0)throw new Error(`Tệp "${t}" rỗng hoặc chưa được ghi xuống bộ nhớ.`);return a}catch(a){throw new Error(`Xác minh tệp "${t}" thất bại: ${tt(a)}`)}else if(e){const a=await ae(t);if(!a||a.length===0)throw new Error(`Tệp "${t}" không tồn tại trong IndexedDB sau khi ghi.`)}else{const a=localStorage.getItem(t);if(!a||a.length===0)throw new Error(`Dữ liệu "${t}" không tồn tại trong localStorage sau khi ghi.`)}}async function Fe(){if(H())try{const t=await B.readFile({path:mt,directory:O.Data,encoding:z.UTF8});return JSON.parse(t.data)}catch{return null}else{const t=localStorage.getItem(mt);return t?JSON.parse(t):null}}async function st(t){const e=JSON.stringify(t);try{H()?(await B.writeFile({path:mt,data:e,directory:O.Data,encoding:z.UTF8,recursive:!0}),await yt(mt,!1)):localStorage.setItem(mt,e)}catch(a){throw new Error(`Không thể lưu thông tin Zero (${mt}): ${tt(a)}`)}}async function ra(t,e){try{const a=await Pe(t,JSON.stringify(e)),s=JSON.stringify(a);H()?(await B.writeFile({path:J,data:s,directory:O.Data,encoding:z.UTF8,recursive:!0}),await yt(J,!1)):localStorage.setItem(J,s)}catch(a){throw new Error(`Không thể lưu danh sách dữ liệu Zero (${J}): ${tt(a)}`)}}async function oa(t){let e=null;try{H()?e=(await B.readFile({path:J,directory:O.Data,encoding:z.UTF8})).data:e=localStorage.getItem(J)}catch(i){throw new Error(`Không thể đọc dữ liệu Zero (${J}): ${tt(i)}`)}if(!e)return null;const a=JSON.parse(e),s=await Ae(t,a);return JSON.parse(s)}async function _e(t,e){try{const a=await Pe(t,JSON.stringify(e)),s=JSON.stringify(a);H()?(await B.writeFile({path:ft,data:s,directory:O.Data,encoding:z.UTF8,recursive:!0}),await yt(ft,!1)):localStorage.setItem(ft,s)}catch(a){throw new Error(`Không thể lưu dữ liệu két mồi (${ft}): ${tt(a)}`)}}async function ca(t){let e=null;try{H()?e=(await B.readFile({path:ft,directory:O.Data,encoding:z.UTF8})).data:e=localStorage.getItem(ft)}catch{return null}if(!e)return null;const a=JSON.parse(e),s=await Ae(t,a);return JSON.parse(s)}async function fe(t,e,a){const s=`${lt}/${e}.enc`;let i;try{i=await mn(t,a)}catch(r){throw new Error(`Lỗi mã hóa tệp: ${tt(r)}`)}try{H()?(await De(),await B.writeFile({path:s,data:i,directory:O.Data,encoding:z.UTF8,recursive:!0})):await Ne(s,i)}catch(r){throw new Error(`Lỗi ghi tệp mã hóa (${s}): ${tt(r)}`)}await yt(s,!0)}async function pt(t,e){const a=`${lt}/${e}.enc`;let s=null;try{H()?s=(await B.readFile({path:a,directory:O.Data,encoding:z.UTF8})).data:s=await ae(a)}catch(i){throw new Error(`Không thể đọc tệp mã hóa (${a}): ${tt(i)}`)}if(!s)throw new Error(`Không tìm thấy tệp mã hóa (${a}).`);try{return await fn(t,s)}catch(i){throw new Error(`Không thể giải mã tệp (${a}): ${tt(i)}`)}}async function At(t){const e=`${lt}/${t}.enc`;if(H())try{await B.deleteFile({path:e,directory:O.Data})}catch{}else await ia(e)}async function la(t){const e=await B.readFile({path:t});if(!(e!=null&&e.data))throw new Error("Không đọc được dữ liệu từ tệp gốc trên thiết bị.");return Dt(e.data)}async function da(t){if(!H()||!t)return{deleted:!1};try{return await B.deleteFile({path:t}),{deleted:!0}}catch(e){return{deleted:!1,error:tt(e)}}}async function Ct(t,e,a="application/octet-stream"){try{if(H()){const s=await Qt(e),i=`Download/KetSatBaoMat/${t}`;try{await B.mkdir({path:"Download/KetSatBaoMat",directory:O.ExternalStorage,recursive:!0})}catch{}return await B.writeFile({path:i,data:s,directory:O.ExternalStorage,recursive:!0}),i}else{const s=new Blob([e],{type:a}),i=URL.createObjectURL(s),r=document.createElement("a");return r.href=i,r.download=t,document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(i),t}}catch(s){throw new Error(`Lỗi xuất tệp "${t}": ${tt(s)}`)}}async function ua(t){const e=await Fe();let a=null;H()?a=(await B.readFile({path:J,directory:O.Data,encoding:z.UTF8})).data:a=localStorage.getItem(J);const s={},i=[...t.media||[],...t.docs||[]];for(const m of i){const E=`${lt}/${m.id}.enc`;if(H())try{const T=await B.readFile({path:E,directory:O.Data,encoding:z.UTF8});s[m.id]=T.data}catch{}else{const T=await ae(E);T&&(s[m.id]=T)}}const r={version:1,exportedAt:new Date().toISOString(),meta:e,dataEnc:a,files:s},u=JSON.stringify(r),l=new TextEncoder,g=`zero-backup-${new Date().toISOString().slice(0,10)}.vault`;return Ct(g,l.encode(u).buffer,"application/json")}async function Oe(t){const e=JSON.parse(t);if(!e||!e.meta||!e.dataEnc)throw new Error("File .vault không hợp lệ.");if(await st(e.meta),H()){await B.writeFile({path:J,data:e.dataEnc,directory:O.Data,encoding:z.UTF8,recursive:!0}),await yt(J,!1),await De();for(const[a,s]of Object.entries(e.files||{})){const i=`${lt}/${a}.enc`;await B.writeFile({path:i,data:s,directory:O.Data,encoding:z.UTF8,recursive:!0}),await yt(i,!0)}}else{localStorage.setItem(J,e.dataEnc);for(const[a,s]of Object.entries(e.files||{}))await Ne(`${lt}/${a}.enc`,s)}}const ha="__capgo_keep_url_path_after_reload",Ut="__capgo_history_stack__",ge=100,pa=typeof window<"u"&&typeof document<"u"&&typeof history<"u";if(pa){const t=window;if(!t.__capgoHistoryPatched){t.__capgoHistoryPatched=!0;const e=()=>{try{if(t.__capgoKeepUrlPathAfterReload)return!0}catch{}try{return window.localStorage.getItem(ha)==="1"}catch{return!1}},a=()=>{try{const b=window.sessionStorage.getItem(Ut);if(!b)return{stack:[],index:-1};const $=JSON.parse(b);return!$||!Array.isArray($.stack)||typeof $.index!="number"?{stack:[],index:-1}:$}catch{return{stack:[],index:-1}}},s=(b,$)=>{try{window.sessionStorage.setItem(Ut,JSON.stringify({stack:b,index:$}))}catch{}},i=()=>{try{window.sessionStorage.removeItem(Ut)}catch{}},r=b=>{try{const $=b??window.location.href,k=new URL($ instanceof URL?$.toString():$,window.location.href);return`${k.pathname}${k.search}${k.hash}`}catch{return null}},u=(b,$)=>{if(b.length<=ge)return{stack:b,index:$};const k=b.length-ge,v=b.slice(k),I=Math.max(0,$-k);return{stack:v,index:I}},l=b=>{document.readyState==="complete"||document.readyState==="interactive"?b():window.addEventListener("DOMContentLoaded",b,{once:!0})};let g=!1,m=!1,E=!1;const T=()=>{if(!g)return;const b=a(),$=r();if($){if(b.stack.length===0){b.stack.push($),b.index=0,s(b.stack,b.index);return}(b.index<0||b.index>=b.stack.length)&&(b.index=b.stack.length-1),b.stack[b.index]!==$&&(b.stack[b.index]=$,s(b.stack,b.index))}},P=(b,$)=>{if(!g||m)return;const k=r(b);if(!k)return;let{stack:v,index:I}=a();v.length===0?(v.push(k),I=v.length-1):$?((I<0||I>=v.length)&&(I=v.length-1),v[I]=k):I>=v.length-1?(v.push(k),I=v.length-1):(v=v.slice(0,I+1),v.push(k),I=v.length-1),{stack:v,index:I}=u(v,I),s(v,I)},N=()=>{if(!g||m)return;const b=a();if(b.stack.length===0){T();return}const $=b.index>=0&&b.index<b.stack.length?b.index:b.stack.length-1,k=r();if(b.stack.length===1&&k===b.stack[0])return;const v=b.stack[0];if(!v)return;m=!0;try{history.replaceState(history.state,document.title,v);for(let V=1;V<b.stack.length;V+=1)history.pushState(history.state,document.title,b.stack[V])}catch{m=!1;return}m=!1;const I=b.stack.length-1,W=$-I;W!==0?history.go(W):(history.replaceState(history.state,document.title,b.stack[$]),window.dispatchEvent(new PopStateEvent("popstate")))},j=()=>{!g||E||(E=!0,l(()=>{E=!1,N()}))};let A=null,q=null;const Q=()=>{if(!g||m)return;const b=r();if(!b)return;const $=a(),k=$.stack.lastIndexOf(b);k>=0?$.index=k:($.stack.push(b),$.index=$.stack.length-1);const v=u($.stack,$.index);s(v.stack,v.index)},rt=()=>{A&&q||(A=history.pushState,q=history.replaceState,history.pushState=function($,k,v){const I=A==null?void 0:A.call(history,$,k,v);return P(v,!1),I},history.replaceState=function($,k,v){const I=q==null?void 0:q.call(history,$,k,v);return P(v,!0),I},window.addEventListener("popstate",Q))},at=()=>{A&&(history.pushState=A,A=null),q&&(history.replaceState=q,q=null),window.removeEventListener("popstate",Q)},et=b=>{if(g===b){g&&(T(),j());return}g=b,g?(rt(),T(),j()):(at(),i())};window.addEventListener("CapacitorUpdaterKeepUrlPathAfterReload",b=>{var $;const k=b,v=($=k==null?void 0:k.detail)===null||$===void 0?void 0:$.enabled;typeof v=="boolean"?(t.__capgoKeepUrlPathAfterReload=v,et(v)):(t.__capgoKeepUrlPathAfterReload=!0,et(!0))}),et(e())}}var be;(function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.UPDATE_NOT_AVAILABLE=1]="UPDATE_NOT_AVAILABLE",t[t.UPDATE_AVAILABLE=2]="UPDATE_AVAILABLE",t[t.UPDATE_IN_PROGRESS=3]="UPDATE_IN_PROGRESS"})(be||(be={}));var ve;(function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.PENDING=1]="PENDING",t[t.DOWNLOADING=2]="DOWNLOADING",t[t.INSTALLING=3]="INSTALLING",t[t.INSTALLED=4]="INSTALLED",t[t.FAILED=5]="FAILED",t[t.CANCELED=6]="CANCELED",t[t.DOWNLOADED=11]="DOWNLOADED"})(ve||(ve={}));var ye;(function(t){t[t.OK=0]="OK",t[t.CANCELED=1]="CANCELED",t[t.FAILED=2]="FAILED",t[t.NOT_AVAILABLE=3]="NOT_AVAILABLE",t[t.NOT_ALLOWED=4]="NOT_ALLOWED",t[t.INFO_MISSING=5]="INFO_MISSING"})(ye||(ye={}));const Wt=ct("CapacitorUpdater",{web:()=>Nt(()=>import("./web-Cx_r4aN6.js"),[],import.meta.url).then(t=>new t.CapacitorUpdaterWeb)}),we="zero_ota_version",Xt="https://github.com/NgThien52/Zero/releases/latest/download/app-debug.apk",ma=["https://ngthien52.github.io/Zero/version.json","https://ngthien52.github.io/KetSatApp/version.json"];async function fa(){if(K.isNativePlatform())try{await Wt.notifyAppReady()}catch{}}function se(t=null){return(t==null?void 0:t.apkUrl)||Xt}async function ie(t=!1,e=null){const a=s=>{typeof e=="function"&&e(s)};if(!K.isNativePlatform()){const s="Bạn đang dùng bản Web Preview (OTA chỉ chạy trên Android).";return t&&a(s),{updated:!1,message:s,apkUrl:Xt}}try{t&&a("Đang kiểm tra...");let s=null;for(const g of ma)try{const m=await fetch(`${g}?t=${Date.now()}`,{cache:"no-store"});if(m.ok){s=await m.json();break}}catch{}const i=se(s);if(!s||!s.version||!s.url){const g="Chưa tìm thấy thông tin phiên bản mới.";return t&&a(g),{updated:!1,message:g,apkUrl:i}}const r=String(s.version);if(localStorage.getItem(we)===r){const g="Bạn đang dùng bản mới nhất";return t&&a(g),{updated:!1,message:g,apkUrl:i,version:r}}t&&a("Đang tải bản cập nhật...");const l=await Wt.download({url:s.url,version:r});localStorage.setItem(we,r),await Wt.set(l);try{window.location.reload()}catch{}return{updated:!0,message:`Đã cập nhật bản mới (v${r})!`,apkUrl:i,version:r}}catch(s){const i="Lỗi kiểm tra cập nhật: "+((s==null?void 0:s.message)||String(s));return t&&a(i),{updated:!1,message:i,apkUrl:Xt}}}const ga=2*60*1e3,ba=30*1e3,va=400,ya={".jpg":"image/jpeg",".jpeg":"image/jpeg",".png":"image/png",".webp":"image/webp",".heic":"image/heic",".heif":"image/heif",".gif":"image/gif",".mp4":"video/mp4",".mov":"video/quicktime",".mkv":"video/x-matroska",".mp3":"audio/mpeg",".m4a":"audio/mp4",".wav":"audio/wav"};function wa(t=""){const e=t.lastIndexOf(".");return e>=0?t.slice(e).toLowerCase():""}function ka(t=""){return/\.(heic|heif)$/i.test(t)?t.replace(/\.(heic|heif)$/i,".jpg"):t?`${t}.jpg`:"image.jpg"}function Ft(t,e){const a=wa(t.name),s=ya[a]||"";let r=(t.type||"").trim().toLowerCase();(!r||r==="application/octet-stream")&&(r=s||"application/octet-stream");const l=r.startsWith("image/")||r.startsWith("video/")||r.startsWith("audio/")||!!s?"media":e||"docs";return{mime:r,category:l}}function Ea(t){return typeof t.arrayBuffer=="function"?t.arrayBuffer():new Promise((e,a)=>{const s=new FileReader;s.onload=()=>e(s.result),s.onerror=()=>{var i;return a(new Error("Không thể đọc tệp từ thiết bị: "+(((i=s.error)==null?void 0:i.message)||"Không rõ")))},s.readAsArrayBuffer(t)})}function Gt(t,e){return e==="pin"?/^\d{4,6}$/.test(t)?null:"Mã PIN phải gồm 4 đến 6 chữ số.":!t||t.length<6?"Mật khẩu phải có ít nhất 6 ký tự.":null}function $a(){if(K.isNativePlatform())try{return Ie.exitApp(),!0}catch{return!1}return!1}function _t(){return{passwords:[],notes:[],media:[],docs:[],folders:{media:[],docs:[]}}}function ke(t){var e,a;return{passwords:(t==null?void 0:t.passwords)||[],notes:(t==null?void 0:t.notes)||[],media:(t==null?void 0:t.media)||[],docs:(t==null?void 0:t.docs)||[],folders:{media:((e=t==null?void 0:t.folders)==null?void 0:e.media)||[],docs:((a=t==null?void 0:t.folders)==null?void 0:a.docs)||[]}}}const n={unlocked:!1,isDecoy:!1,key:null,isLegacyKey:!1,currentSecret:null,meta:null,activeTab:"passwords",vault:_t(),inactivityTimer:null,clipboardTimer:null,pickingFile:!1,biometricAutoTriggered:!1,biometricInFlight:!1,allFilesAccessGranted:!1,biometricHardwareReady:!1,setupLockType:"password",settingsLockType:"password",revealedPasswordIds:new Set,selectionMode:{passwords:!1,notes:!1,media:!1,docs:!1},selectedIds:{passwords:new Set,notes:new Set,media:new Set,docs:new Set},currentFolder:{media:null,docs:null},searchQuery:{passwords:"",notes:"",media:"",docs:""},healthReport:"",lightbox:null,modal:null,toastMsg:"",toastTimer:null},Y=new Map,gt=new Set;function La(){for(const t of Y.values())t!=null&&t.url&&URL.revokeObjectURL(t.url);Y.clear(),gt.clear()}function Ee(t){const e=Y.get(t);e!=null&&e.url&&URL.revokeObjectURL(e.url),Y.delete(t),gt.delete(t)}function Ta(t){if(!Number.isFinite(t)||t<=0)return"";const e=Math.floor(t/60),a=Math.floor(t%60);return`${e}:${a.toString().padStart(2,"0")}`}const Be=document.getElementById("app");function S(t,e=3500){n.toastMsg=t,$e(),clearTimeout(n.toastTimer),n.toastTimer=setTimeout(()=>{n.toastMsg===t&&(n.toastMsg="",$e())},e)}function M(t,e){n.modal={type:"error",title:t,detail:e},y()}function $e(){let t=document.querySelector(".toast");if(!n.toastMsg){t&&t.remove();return}t||(t=document.createElement("div"),t.className="toast",document.body.appendChild(t)),t.textContent=n.toastMsg}function wt(t=""){n.unlocked=!1,n.isDecoy=!1,n.key=null,n.isLegacyKey=!1,n.currentSecret=null,n.vault=_t(),n.revealedPasswordIds.clear(),n.selectionMode={passwords:!1,notes:!1,media:!1,docs:!1},n.selectedIds={passwords:new Set,notes:new Set,media:new Set,docs:new Set},n.currentFolder={media:null,docs:null},n.searchQuery={passwords:"",notes:"",media:"",docs:""},n.healthReport="",n.lightbox=null,n.modal=null,n.pickingFile=!1,n.biometricAutoTriggered=!1,La(),clearTimeout(n.inactivityTimer),y(),t&&S(t)}function Mt(){n.unlocked&&(clearTimeout(n.inactivityTimer),n.inactivityTimer=setTimeout(()=>{wt("Đã tự động khóa sau 2 phút không thao tác.")},ga))}["click","keydown","touchstart","scroll"].forEach(t=>{window.addEventListener(t,Mt,{passive:!0})});window.addEventListener("focus",()=>{n.pickingFile&&setTimeout(()=>{n.pickingFile=!1},1500)});document.addEventListener("visibilitychange",()=>{document.hidden&&n.unlocked&&!n.pickingFile&&wt("Đã tự động khóa khi thoát ra màn hình chính.")});try{Ie.addListener("appStateChange",({isActive:t})=>{!t&&n.unlocked&&!n.pickingFile&&wt("Đã tự động khóa khi thoát ứng dụng.")})}catch{}let ht=0;window.addEventListener("devicemotion",t=>{var a,s;if(!n.unlocked||!((a=n.meta)!=null&&a.flipToLock)||n.pickingFile){ht=0;return}const e=(s=t==null?void 0:t.accelerationIncludingGravity)==null?void 0:s.z;if(typeof e=="number")if(e<-7.5){const i=Date.now();ht?i-ht>=300&&(ht=0,wt("Đã khóa tức thì khi úp điện thoại.")):ht=i}else ht=0},{passive:!0});function C(t=""){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Re(t){return t<1024?`${t} B`:t<1024*1024?`${(t/1024).toFixed(1)} KB`:`${(t/(1024*1024)).toFixed(1)} MB`}async function Le(t){try{await navigator.clipboard.writeText(t),S("Đã sao chép! Tự động xóa clipboard sau 30 giây."),clearTimeout(n.clipboardTimer),n.clipboardTimer=setTimeout(async()=>{try{await navigator.clipboard.writeText("")}catch{}},ba)}catch{S("Không thể truy cập clipboard.")}}async function G(){if(!n.key)throw new Error("Zero đang bị khóa (thiếu khóa mã hóa).");n.isDecoy?await _e(n.key,n.vault):await ra(n.key,n.vault)}async function Ue(t,e){var i,r;const a=new Uint8Array(Lt(e.salt)),s=await Tt(t,a);try{let u=s,l=!0;e.wrappedDek&&(u=await me(s,e.wrappedDek),l=!1);const g=await oa(u);n.isDecoy=!1,n.key=u,n.isLegacyKey=l,n.currentSecret=t,n.meta=e,n.settingsLockType=e.lockType||"password",n.vault=ke(g),n.unlocked=!0,Mt(),y();return}catch(u){if((i=e.decoy)!=null&&i.salt&&((r=e.decoy)!=null&&r.wrappedDek)){const l=new Uint8Array(Lt(e.decoy.salt)),g=await Tt(t,l),m=await me(g,e.decoy.wrappedDek),E=await ca(m);n.isDecoy=!0,n.key=m,n.isLegacyKey=!1,n.currentSecret=t,n.meta=e,n.settingsLockType="pin",n.vault=ke(E),n.unlocked=!0,Mt(),y();return}throw u}}async function Te(t){if(!(!t||n.biometricInFlight||n.unlocked)){n.biometricInFlight=!0;try{const e=await dn();if(e!=null&&e.ok&&e.secret){await Ue(e.secret,t);return}const a=document.getElementById("master-pw");a&&a.focus(),e!=null&&e.reason&&!e.cancelled&&S(e.reason,5e3)}catch{const e=document.getElementById("master-pw");e&&e.focus(),S("Vui lòng nhập PIN / Mật khẩu để mở khóa.")}finally{n.biometricInFlight=!1}}}async function Ke(){var l,g,m;const t=await Fe();n.meta=t;const e=!t,a=e?n.setupLockType:t.lockType||"password",s=a==="pin",i=!!(!e&&t.biometricEnabled),r=e?!1:t.autoExitOnFail!==!1;Be.innerHTML=`
    <div class="auth-screen">
      <div class="auth-box">
        <div class="auth-logo"><img src="./zero-logo.png" alt="Zero" class="zero-logo-img" /></div>
        <h1 class="auth-title">Zero</h1>
        <p class="auth-desc">
          ${e?"Thiết lập khóa bảo vệ lần đầu. Dữ liệu được mã hóa AES-GCM 256-bit (PBKDF2 600.000 vòng).":s?"Nhập mã PIN (4–6 số) để mở khóa Zero.":"Nhập Master Password để mở khóa Zero."}
        </p>

        ${e?`
          <div class="segmented">
            <button type="button" class="segmented-btn ${s?"":"active"}" data-setup-type="password">Mật khẩu chữ + số</button>
            <button type="button" class="segmented-btn ${s?"active":""}" data-setup-type="pin">Mã PIN (4–6 số)</button>
          </div>
        `:""}

        <form id="auth-form">
          <div class="input-wrap">
            <input
              id="master-pw"
              class="input ${s?"pin-input":""}"
              type="password"
              ${s?'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="••••"':'placeholder="Master Password"'}
              required
              autocomplete="current-password"
            />
            <button type="button" class="input-eye-btn" id="toggle-master-pw-eye" aria-label="Hiện/Ẩn">
              ${p("Eye",17)}
            </button>
          </div>
          ${e?`
            <input
              id="master-pw-confirm"
              class="input ${s?"pin-input":""}"
              type="password"
              ${s?'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="Nhập lại mã PIN"':'placeholder="Nhập lại Master Password"'}
              required
            />
          `:""}
          <button type="submit" class="btn btn-primary btn-block" id="auth-submit">
            ${p("Lock",17)}
            <span>${e?"Tạo Zero":"Mở Khóa"}</span>
          </button>
        </form>

        ${i?`
          <button type="button" class="btn btn-block" id="biometric-unlock-btn" style="margin-top: 10px;">
            ${p("Fingerprint",18)}
            <span>Quét vân tay để mở khóa</span>
          </button>
        `:""}

        ${e?"":`
          <div style="margin-top: 14px; text-align: center; display: flex; flex-direction: column; gap: 8px; align-items: center;">
            <label class="btn btn-sm" style="cursor: pointer;">
              ${p("Upload",16)}
              <span>Khôi phục từ file .vault</span>
              <input type="file" id="auth-restore-input" accept=".vault,application/json" style="display:none;" />
            </label>
            <button type="button" class="btn btn-sm" id="auth-check-update-btn">
              ${p("RefreshCw",15)}
              <span>Kiểm tra cập nhật</span>
            </button>
            <div id="auth-update-status" class="card-sub" style="min-height: 16px;"></div>
          </div>
        `}
      </div>
    </div>
  `,(l=document.getElementById("toggle-master-pw-eye"))==null||l.addEventListener("click",E=>{const T=document.getElementById("master-pw"),P=E.currentTarget;if(!T)return;const N=T.type==="password";T.type=N?"text":"password",P.innerHTML=p(N?"EyeOff":"Eye",17)}),e&&document.querySelectorAll("[data-setup-type]").forEach(E=>{E.addEventListener("click",()=>{n.setupLockType=E.dataset.setupType,Ke()})}),document.getElementById("auth-form").addEventListener("submit",async E=>{E.preventDefault();const T=document.getElementById("auth-submit"),P=document.getElementById("master-pw").value;if(P)if(e){const N=document.getElementById("master-pw-confirm").value,j=Gt(P,a);if(j){S(j);return}if(P!==N){S("Xác nhận mật khẩu / mã PIN không khớp.");return}T.disabled=!0,T.innerHTML="<span>Đang khởi tạo...</span>";try{const A=Ht(),q=await Tt(P,A),Q=await qt(),rt=await Vt(q,Q),at={salt:vt(A),iterations:6e5,lockType:a,wrappedDek:rt,biometricEnabled:!1,autoExitOnFail:!0,autoDeleteOriginal:!0,flipToLock:!1,createdAt:new Date().toISOString()};await st(at),n.meta=at,n.isDecoy=!1,n.key=Q,n.isLegacyKey=!1,n.currentSecret=P,n.settingsLockType=a,n.vault=_t(),await G(),n.unlocked=!0,Mt(),y()}catch(A){S("Lỗi khởi tạo: "+((A==null?void 0:A.message)||String(A)),6e3),T.disabled=!1,T.innerHTML=`${p("Lock",17)}<span>Tạo Zero</span>`}}else{T.disabled=!0,T.innerHTML="<span>Đang giải mã...</span>";try{await Ue(P,t)}catch{if(r&&$a())return;S(s?"Sai mã PIN.":"Sai Master Password."),T.disabled=!1,T.innerHTML=`${p("Lock",17)}<span>Mở Khóa</span>`}}}),(g=document.getElementById("biometric-unlock-btn"))==null||g.addEventListener("click",()=>{t&&Te(t)}),(m=document.getElementById("auth-check-update-btn"))==null||m.addEventListener("click",async()=>{const E=document.getElementById("auth-update-status"),T=await ie(!0,P=>{E&&(E.textContent=P)});E&&(T!=null&&T.message)&&(E.innerHTML=`${C(T.message)} · <a href="${C(T.apkUrl||se())}" target="_blank" rel="noopener" style="color:var(--gold);text-decoration:none;font-weight:600;">Tải APK</a>`)});const u=document.getElementById("auth-restore-input");u&&u.addEventListener("change",async E=>{const T=E.target.files[0];if(T)try{const P=await T.text();await Oe(P),n.biometricAutoTriggered=!1,S("Đã khôi phục file .vault! Hãy mở khóa Zero."),y()}catch(P){S("Lỗi khôi phục: "+((P==null?void 0:P.message)||String(P)),6e3)}}),i&&!n.biometricAutoTriggered&&(n.biometricAutoTriggered=!0,setTimeout(()=>{!n.unlocked&&!n.biometricInFlight&&Te(t)},450))}function Ot(t,e){const a=n.searchQuery[t]||"";return`
    <div class="search-bar">
      <span class="search-icon">${p("Search",16)}</span>
      <input
        type="search"
        class="search-input"
        id="search-input-${t}"
        data-search-tab="${t}"
        value="${C(a)}"
        placeholder="${C(e)}"
      />
    </div>
  `}function je(t){var s;const e=((s=n.vault.folders)==null?void 0:s[t])||[],a=n.currentFolder[t];return`
    <div class="folder-bar">
      <button class="folder-chip ${a===null?"active":""}" data-select-folder="${t}:">
        ${p("Folder",14)}<span>Tất cả</span>
      </button>
      ${e.map(i=>`
        <button class="folder-chip ${a===i.id?"active":""}" data-select-folder="${t}:${i.id}">
          ${p("Folder",14)}<span>${C(i.name)}</span>
        </button>
      `).join("")}
      <button class="folder-chip" id="create-folder-btn-${t}">
        ${p("FolderPlus",14)}<span>Tạo thư mục</span>
      </button>
      ${a?`
        <button class="folder-chip" id="rename-folder-btn-${t}" title="Đổi tên">${p("Edit3",14)}</button>
        <button class="folder-chip" id="delete-folder-btn-${t}" title="Xóa thư mục" style="color:#F87171;">${p("Trash2",14)}</button>
      `:""}
    </div>
  `}function Sa(){const t=(n.searchQuery.passwords||"").trim().toLowerCase(),e=n.vault.passwords,a=t?e.filter(r=>(r.title||"").toLowerCase().includes(t)||(r.username||"").toLowerCase().includes(t)):e,s=n.selectionMode.passwords,i=n.selectedIds.passwords;return`
    <div class="toolbar">
      <strong>Mật khẩu (${a.length})</strong>
      <div class="row">
        ${e.length>0?`
          <button class="btn btn-sm" id="toggle-select-passwords-btn">
            ${p("CheckSquare",16)}<span>${s?"Xong":"Chọn"}</span>
          </button>
        `:""}
        <button class="btn btn-primary btn-sm" id="add-pw-btn">${p("Plus",16)}<span>Thêm mới</span></button>
      </div>
    </div>
    ${Ot("passwords","Tìm tài khoản, dịch vụ...")}
    ${s?`
      <div class="batch-bar">
        <span style="font-size:0.82rem;font-weight:600;">Đã chọn ${i.size}</span>
        <div class="row">
          <button class="btn btn-sm" data-batch-all="passwords">${i.size===a.length&&a.length>0?"Bỏ chọn":"Tất cả"}</button>
          <button class="btn btn-danger btn-sm" data-batch-del="passwords" ${i.size===0?"disabled":""}>${p("Trash2",15)}<span>Xóa (${i.size})</span></button>
        </div>
      </div>
    `:""}
    ${a.length===0?'<div class="empty-state">Chưa có mật khẩu nào phù hợp.</div>':""}
    ${a.map(r=>{const u=n.revealedPasswordIds.has(r.id),l=i.has(r.id);return`
        <div class="card selectable ${l?"selected":""}" data-longpress="passwords:${r.id}">
          <div class="card-header">
            <div>
              <div class="card-title">${C(r.title)}</div>
              <div class="card-sub">${C(r.username)}</div>
            </div>
            ${s?`<span class="card-select-pill">${l?p("Check",13):""}</span>`:`<button class="btn btn-danger btn-sm btn-icon" data-del-pw="${r.id}" aria-label="Xóa">${p("Trash2",16)}</button>`}
          </div>
          ${s?"":`
            ${u?`<div class="pw-reveal-box"><span>${C(r.password)}</span></div>`:""}
            <div class="row-wrap">
              <button class="btn btn-sm" data-toggle-pw="${r.id}">${p(u?"EyeOff":"Eye",16)}<span>${u?"Ẩn":"Xem"}</span></button>
              <button class="btn btn-sm" data-copy-user="${r.id}">${p("Copy",16)}<span>Copy TK</span></button>
              <button class="btn btn-primary btn-sm" data-copy-pw="${r.id}">${p("Copy",16)}<span>Copy MK (30s)</span></button>
            </div>
          `}
        </div>
      `}).join("")}
  `}function xa(){const t=(n.searchQuery.notes||"").trim().toLowerCase(),e=n.vault.notes,a=t?e.filter(r=>(r.title||"").toLowerCase().includes(t)||(r.content||"").toLowerCase().includes(t)):e,s=n.selectionMode.notes,i=n.selectedIds.notes;return`
    <div class="toolbar">
      <strong>Ghi chú mật (${a.length})</strong>
      <div class="row">
        ${e.length>0?`
          <button class="btn btn-sm" id="toggle-select-notes-btn">
            ${p("CheckSquare",16)}<span>${s?"Xong":"Chọn"}</span>
          </button>
        `:""}
        <button class="btn btn-primary btn-sm" id="add-note-btn">${p("Plus",16)}<span>Thêm mới</span></button>
      </div>
    </div>
    ${Ot("notes","Tìm tiêu đề, nội dung ghi chú...")}
    ${s?`
      <div class="batch-bar">
        <span style="font-size:0.82rem;font-weight:600;">Đã chọn ${i.size}</span>
        <div class="row">
          <button class="btn btn-sm" data-batch-all="notes">${i.size===a.length&&a.length>0?"Bỏ chọn":"Tất cả"}</button>
          <button class="btn btn-danger btn-sm" data-batch-del="notes" ${i.size===0?"disabled":""}>${p("Trash2",15)}<span>Xóa (${i.size})</span></button>
        </div>
      </div>
    `:""}
    ${a.length===0?'<div class="empty-state">Chưa có ghi chú nào phù hợp.</div>':""}
    ${a.map(r=>{const u=i.has(r.id);return`
        <div class="card selectable ${u?"selected":""}" data-longpress="notes:${r.id}">
          <div class="card-header">
            <div class="card-title">${C(r.title)}</div>
            ${s?`<span class="card-select-pill">${u?p("Check",13):""}</span>`:`<button class="btn btn-danger btn-sm btn-icon" data-del-note="${r.id}" aria-label="Xóa">${p("Trash2",16)}</button>`}
          </div>
          <div class="card-sub" style="white-space: pre-wrap;">${C(r.content)}</div>
        </div>
      `}).join("")}
  `}function it(){const t=n.currentFolder.media,e=(n.searchQuery.media||"").trim().toLowerCase();return n.vault.media.filter(a=>!(t&&a.folderId!==t||e&&!(a.name||"").toLowerCase().includes(e)))}function He(t,e){const{mime:a}=Ft({name:t.name,type:t.mime},"media"),s=n.selectedIds.media.has(t.id),i=n.selectionMode.media?`<div class="media-select-check">${s?p("Check",14):""}</div>`:"";return e?a.startsWith("image/")?`<img class="media-thumb" src="${e.url}" alt="${C(t.name)}" loading="lazy" />${i}`:a.startsWith("video/")?`
      <video class="media-thumb" src="${e.url}#t=0.1" muted playsinline preload="metadata" data-video-thumb="${t.id}"></video>
      <div class="media-video-badge" data-video-badge="${t.id}">${p("Play",11)}${e.duration?"<span>"+e.duration+"</span>":""}</div>
      ${i}
    `:`
    <div class="media-thumb-placeholder">
      ${p("Music",24)}
      <span>${C(t.name)}</span>
    </div>
    ${i}
  `:`
      <div class="media-thumb-placeholder">
        ${a.startsWith("video/")?p("Film",22):a.startsWith("audio/")?p("Music",22):p("Image",22)}
        <span>Đang tải...</span>
      </div>
      ${i}
    `}async function Zt(t){if(Y.has(t.id))return Y.get(t.id);if(!n.unlocked||!n.key)throw new Error("Zero đang bị khóa.");const e=await pt(n.key,t.id),{mime:a}=Ft({name:t.name,type:t.mime},"media"),s=new Blob([e],{type:a}),r={url:URL.createObjectURL(s),mime:a,duration:""};return Y.set(t.id,r),r}function Ia(){if(!(!n.unlocked||n.activeTab!=="media"))for(const t of it())Y.has(t.id)||gt.has(t.id)||(gt.add(t.id),Zt(t).then(e=>{if(gt.delete(t.id),!n.unlocked||n.activeTab!=="media")return;const a=document.querySelector(`.media-cell[data-media-id="${t.id}"]`);if(a){a.innerHTML=He(t,e);const s=a.querySelector(`video[data-video-thumb="${t.id}"]`);s&&s.addEventListener("loadedmetadata",()=>{const i=Ta(s.duration);if(i){e.duration=i;const r=a.querySelector(`[data-video-badge="${t.id}"]`);r&&(r.innerHTML=`${p("Play",11)}<span>${i}</span>`)}},{once:!0})}}).catch(()=>{gt.delete(t.id)}))}function Pa(){const t=it(),e=n.selectionMode.media,a=n.selectedIds.media,s=a.size,i=K.isNativePlatform();return`
    <div class="toolbar">
      <strong>Media (${t.length})</strong>
      <div class="row">
        ${n.vault.media.length>0?`
          <button class="btn btn-sm" id="toggle-select-media-btn">
            ${p("CheckSquare",16)}
            <span>${e?"Xong":"Chọn"}</span>
          </button>
        `:""}
        ${i?`
          <button class="btn btn-primary btn-sm" id="native-add-media-btn">${p("Plus",16)}<span>Nhập Media</span></button>
        `:`
          <label class="btn btn-primary btn-sm" style="cursor:pointer;">
            ${p("Plus",16)}<span>Nhập Media</span>
            <input type="file" id="add-media-input" accept="image/*,video/*,audio/*,.jpg,.jpeg,.png,.webp,.heic,.heif,.gif,.mp4,.mov,.mkv,.mp3,.m4a,.wav" multiple style="display:none;" />
          </label>
        `}
      </div>
    </div>

    ${Ot("media","Tìm tên ảnh, video, âm thanh...")}
    ${je("media")}

    ${e?`
      <div class="batch-bar">
        <span style="font-size:0.8rem;font-weight:600;">Đã chọn ${s}</span>
        <div class="row-wrap">
          <button class="btn btn-sm" data-batch-all="media">${s===t.length&&t.length>0?"Bỏ chọn":"Tất cả"}</button>
          <button class="btn btn-sm" data-batch-move="media" ${s===0?"disabled":""}>${p("FolderInput",15)}<span>Chuyển</span></button>
          <button class="btn btn-primary btn-sm" id="batch-export-media-btn" ${s===0?"disabled":""}>${p("Download",15)}<span>Xuất</span></button>
          <button class="btn btn-danger btn-sm" data-batch-del="media" ${s===0?"disabled":""}>${p("Trash2",15)}<span>Xóa</span></button>
        </div>
      </div>
    `:""}

    ${t.length===0?'<div class="empty-state">Chưa có Ảnh, Video hoặc Âm thanh nào trong mục này.</div>':`
      <div class="media-grid">
        ${t.map(r=>{const u=Y.get(r.id);return`
            <div class="media-cell ${a.has(r.id)?"selected":""}" data-media-id="${r.id}">
              ${He(r,u)}
            </div>
          `}).join("")}
      </div>
    `}
  `}function Aa(){if(!n.lightbox)return"";const t=it(),e=n.lightbox.index,a=t[e];if(!a)return"";const s=Y.get(a.id),{mime:i}=Ft({name:a.name,type:a.mime},"media");let r='<div class="empty-state" style="color:#fff;">Đang giải mã...</div>';return s&&(i.startsWith("image/")?r=`<img class="lightbox-media" src="${s.url}" alt="${C(a.name)}" />`:i.startsWith("video/")?r=`<video class="lightbox-media" src="${s.url}" controls autoplay playsinline></video>`:i.startsWith("audio/")?r=`
        <div style="width:90%;max-width:420px;text-align:center;color:#fff;">
          <div style="margin-bottom:14px;color:var(--gold);">${p("Music",48)}</div>
          <audio style="width:100%;" src="${s.url}" controls autoplay></audio>
        </div>
      `:r=`<div class="empty-state" style="color:#fff;">Không hỗ trợ xem trực tiếp (${C(i)}).</div>`),`
    <div class="lightbox" id="lightbox-root">
      <div class="lightbox-top">
        <button class="btn btn-sm btn-icon" id="lb-close-btn" aria-label="Đóng">${p("X",18)}</button>
        <div class="lightbox-title">${C(a.name)}</div>
        <div class="lightbox-counter">${e+1} / ${t.length}</div>
      </div>
      <div class="lightbox-stage" id="lb-stage">
        ${e>0?`<button class="lightbox-nav prev" id="lb-prev-btn" aria-label="Trước">${p("ChevronLeft",22)}</button>`:""}
        ${r}
        ${e<t.length-1?`<button class="lightbox-nav next" id="lb-next-btn" aria-label="Tiếp">${p("ChevronRight",22)}</button>`:""}
      </div>
      <div class="lightbox-bottom">
        <button class="lightbox-action-btn" id="lb-export-btn">${p("Download",17)}<span>Xuất ra Download</span></button>
        <button class="lightbox-action-btn danger" id="lb-delete-btn">${p("Trash2",17)}<span>Xóa khỏi Zero</span></button>
      </div>
    </div>
  `}function qe(){const t=n.currentFolder.docs,e=(n.searchQuery.docs||"").trim().toLowerCase();return n.vault.docs.filter(a=>!(t&&a.folderId!==t||e&&!(a.name||"").toLowerCase().includes(e)))}function Ca(){const t=qe(),e=n.selectionMode.docs,a=n.selectedIds.docs,s=K.isNativePlatform();return`
    <div class="toolbar">
      <strong>Tài liệu (${t.length})</strong>
      <div class="row">
        ${n.vault.docs.length>0?`
          <button class="btn btn-sm" id="toggle-select-docs-btn">
            ${p("CheckSquare",16)}<span>${e?"Xong":"Chọn"}</span>
          </button>
        `:""}
        ${s?`
          <button class="btn btn-primary btn-sm" id="native-add-doc-btn">${p("Plus",16)}<span>Nhập Tài liệu</span></button>
        `:`
          <label class="btn btn-primary btn-sm" style="cursor:pointer;">
            ${p("Plus",16)}<span>Nhập Tài liệu</span>
            <input type="file" id="add-doc-input" multiple style="display:none;" />
          </label>
        `}
      </div>
    </div>
    ${Ot("docs","Tìm tên tài liệu (PDF, Word, ZIP...)...")}
    ${je("docs")}
    ${e?`
      <div class="batch-bar">
        <span style="font-size:0.8rem;font-weight:600;">Đã chọn ${a.size}</span>
        <div class="row-wrap">
          <button class="btn btn-sm" data-batch-all="docs">${a.size===t.length&&t.length>0?"Bỏ chọn":"Tất cả"}</button>
          <button class="btn btn-sm" data-batch-move="docs" ${a.size===0?"disabled":""}>${p("FolderInput",15)}<span>Chuyển</span></button>
          <button class="btn btn-primary btn-sm" id="batch-export-docs-btn" ${a.size===0?"disabled":""}>${p("Download",15)}<span>Xuất</span></button>
          <button class="btn btn-danger btn-sm" data-batch-del="docs" ${a.size===0?"disabled":""}>${p("Trash2",15)}<span>Xóa</span></button>
        </div>
      </div>
    `:""}
    ${t.length===0?'<div class="empty-state">Chưa có tài liệu nào trong mục này.</div>':""}
    ${t.map(i=>{const r=a.has(i.id);return`
        <div class="card selectable ${r?"selected":""}" data-longpress="docs:${i.id}">
          <div class="card-header">
            <div>
              <div class="card-title">${C(i.name)}</div>
              <div class="card-sub">${C(i.mime||"Tệp tin")} • ${Re(i.size)}</div>
            </div>
            ${e?`<span class="card-select-pill">${r?p("Check",13):""}</span>`:`<button class="btn btn-danger btn-sm btn-icon" data-del-file="docs:${i.id}" aria-label="Xóa">${p("Trash2",16)}</button>`}
          </div>
          ${e?"":`
            <div class="row-wrap">
              <button class="btn btn-primary btn-sm" data-export-file="docs:${i.id}">${p("Download",16)}<span>Xuất ra Download</span></button>
            </div>
          `}
        </div>
      `}).join("")}
  `}function Ma(){const t=(n.vault.media||[]).reduce((a,s)=>a+(s.size||0),0),e=(n.vault.docs||[]).reduce((a,s)=>a+(s.size||0),0);return t+e}function Na(){var t,e,a,s;if(!n.modal)return"";if(n.modal.type==="error")return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <span class="modal-title" style="color: #F87171;">${p("AlertTriangle",18)}<span>${C(n.modal.title)}</span></span>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${p("X",16)}</button>
          </div>
          <div class="card-sub" style="white-space: pre-wrap; margin-bottom: 14px; color: var(--text);">${C(n.modal.detail)}</div>
          <button class="btn btn-primary btn-block" id="close-modal-ok">Đóng</button>
        </div>
      </div>
    `;if(n.modal.type==="add-pw")return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>Thêm tài khoản</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${p("X",16)}</button>
          </div>
          <form id="pw-form">
            <input class="input" id="pw-title" placeholder="Tên dịch vụ (VD: Gmail, Facebook)" required />
            <input class="input" id="pw-user" placeholder="Tên đăng nhập / Email" required />
            <div class="row" style="margin-bottom: 10px;">
              <input class="input" id="pw-pass" style="margin-bottom:0;" placeholder="Mật khẩu" required />
              <button type="button" class="btn btn-sm" id="gen-pw-btn">${p("Dices",16)}<span>Tạo mạnh</span></button>
            </div>
            <button type="submit" class="btn btn-primary btn-block">${p("Check",16)}<span>Lưu vào Zero</span></button>
          </form>
        </div>
      </div>
    `;if(n.modal.type==="add-note")return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>Thêm ghi chú mật</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${p("X",16)}</button>
          </div>
          <form id="note-form">
            <input class="input" id="note-title" placeholder="Tiêu đề ghi chú" required />
            <textarea class="textarea" id="note-content" placeholder="Nội dung bí mật..." required></textarea>
            <button type="submit" class="btn btn-primary btn-block">${p("Check",16)}<span>Lưu ghi chú</span></button>
          </form>
        </div>
      </div>
    `;if(n.modal.type==="folder-name"){const i=!!n.modal.folderId;return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>${i?"Đổi tên thư mục":"Tạo thư mục mới"}</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${p("X",16)}</button>
          </div>
          <form id="folder-name-form">
            <input class="input" id="folder-name-input" value="${C(n.modal.initialName||"")}" placeholder="Tên thư mục / Album" required />
            <button type="submit" class="btn btn-primary btn-block">${p("Check",16)}<span>${i?"Lưu tên mới":"Tạo thư mục"}</span></button>
          </form>
        </div>
      </div>
    `}if(n.modal.type==="move-folder"){const i=n.modal.category,r=((t=n.vault.folders)==null?void 0:t[i])||[];return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>Di chuyển sang thư mục</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${p("X",16)}</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button class="btn btn-block" data-move-target="${i}:">${p("Folder",16)}<span>Thư mục gốc (Tất cả)</span></button>
            ${r.map(u=>`
              <button class="btn btn-block" data-move-target="${i}:${u.id}">${p("Folder",16)}<span>${C(u.name)}</span></button>
            `).join("")}
          </div>
        </div>
      </div>
    `}if(n.modal.type==="backup")return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>Sao lưu & Khôi phục (.vault)</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${p("X",16)}</button>
          </div>
          <p class="card-sub" style="margin-bottom: 14px;">
            Xuất toàn bộ mật khẩu, ghi chú và các file mã hóa (.enc) của Zero thành 1 file <code>.vault</code> duy nhất để dự phòng.
          </p>
          <button class="btn btn-primary btn-block" id="export-vault-btn" style="margin-bottom: 10px;">
            ${p("Download",17)}<span>Xuất toàn bộ dữ liệu Zero (.vault)</span>
          </button>
          <label class="btn btn-block" style="cursor:pointer;">
            ${p("Upload",17)}<span>Nhập file .vault dự phòng</span>
            <input type="file" id="import-vault-input" accept=".vault,application/json" style="display:none;" />
          </label>
        </div>
      </div>
    `;if(n.modal.type==="settings"){const i=!!((e=n.meta)!=null&&e.biometricEnabled),r=((a=n.meta)==null?void 0:a.autoExitOnFail)!==!1,u=zt(n.meta),l=!!((s=n.meta)!=null&&s.flipToLock),g=n.settingsLockType==="pin",m=K.isNativePlatform(),E=localStorage.getItem("zero_ota_version")||"Mặc định",T=Re(Ma());return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <span class="modal-title">${p("Settings",18)}<span>Cài đặt bảo mật Zero</span></span>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${p("X",16)}</button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Mở khóa bằng vân tay</div>
              <div class="setting-desc">Tự động quét vân tay khi mở Zero</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-biometric" ${i?"checked":""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Tự thoát ứng dụng khi nhập sai</div>
              <div class="setting-desc">Đóng hẳn Zero nếu sai mật khẩu hoặc mã PIN</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-auto-exit" ${r?"checked":""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Tự động xóa file gốc sau khi nhập</div>
              <div class="setting-desc">Xóa ảnh/video khỏi Bộ sưu tập sau khi mã hóa & xác minh lưu thành công.</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-auto-delete" ${u?"checked":""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label" style="display:flex;align-items:center;gap:6px;">${p("Smartphone",15)}<span>Úp điện thoại khóa ngay (Flip-to-Lock)</span></div>
              <div class="setting-desc">Tự khóa ngay khi úp sấp màn hình điện thoại xuống</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-flip-lock" ${l?"checked":""} />
              <span class="slider"></span>
            </label>
          </div>

          ${m?`
            <div class="setting-row">
              <div>
                <div class="setting-label">Quyền xóa ngầm (All Files Access)</div>
                <div class="setting-desc" style="color: ${n.allFilesAccessGranted?"var(--success)":"var(--gold)"}; font-weight: 600;">
                  ${n.allFilesAccessGranted?"Đã cấp quyền — Xóa ngầm tức thì":"Chưa cấp quyền — Sẽ hiện hộp thoại xác nhận"}
                </div>
              </div>
              <button type="button" class="btn btn-sm" id="open-all-files-btn">
                ${p("Settings",15)}<span>Cài đặt</span>
              </button>
            </div>
          `:""}

          <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border);">
            <button type="button" class="btn btn-block" id="check-ota-btn" style="margin-bottom: 8px;">
              ${p("RefreshCw",16)}<span>Kiểm tra cập nhật</span>
            </button>
            <div id="ota-status-text" class="card-sub" style="text-align: center; margin-bottom: 8px;"></div>
            <a class="btn btn-sm btn-block" href="${C(se())}" target="_blank" rel="noopener" style="text-decoration: none;">
              ${p("Download",15)}<span>Tải file app-debug.apk mới nhất</span>
            </a>
          </div>

          <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border);">
            <div class="setting-label" style="margin-bottom: 8px;">Phương thức khóa</div>
            <div class="segmented">
              <button type="button" class="segmented-btn ${g?"":"active"}" data-settings-lock="password">Mật khẩu chữ + số</button>
              <button type="button" class="segmented-btn ${g?"active":""}" data-settings-lock="pin">Mã PIN (4–6 số)</button>
            </div>
            <form id="change-lock-form">
              <input
                id="new-lock-secret"
                class="input ${g?"pin-input":""}"
                type="password"
                ${g?'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="Nhập mã PIN mới (4–6 số)"':'placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"'}
                required
              />
              <input
                id="confirm-lock-secret"
                class="input ${g?"pin-input":""}"
                type="password"
                ${g?'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="Xác nhận mã PIN mới"':'placeholder="Xác nhận mật khẩu mới"'}
                required
              />
              <button type="submit" class="btn btn-primary btn-block" id="save-lock-btn">
                ${p("Check",16)}<span>Lưu phương thức khóa</span>
              </button>
            </form>
          </div>

          ${n.isDecoy?"":`
            <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border);">
              <div class="setting-label" style="margin-bottom: 4px;">Mã PIN phụ (Két mồi)</div>
              <div class="setting-desc" style="margin-bottom: 8px;">Nhập mã PIN phụ khi mở khóa để vào không gian két mồi tách biệt, che giấu toàn bộ dữ liệu thật.</div>
              <form id="decoy-pin-form" class="row" style="align-items: stretch;">
                <input id="decoy-pin-input" class="input pin-input" style="margin-bottom:0;" type="password" inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="PIN mồi (4–6 số)" required />
                <button type="submit" class="btn btn-sm">${p("Check",15)}<span>Lưu</span></button>
              </form>
            </div>

            <div class="health-box">
              <div class="health-title">${p("Activity",16)}<span>Chẩn đoán bảo mật</span></div>
              <div class="health-item">
                <span class="health-label">Chống chụp màn hình (FLAG_SECURE)</span>
                <span class="health-val ${m?"health-ok":"health-warn"}">${m?"Đang bật":"Chỉ Android"}</span>
              </div>
              <div class="health-item">
                <span class="health-label">Quyền xóa ảnh gốc (All Files)</span>
                <span class="health-val ${n.allFilesAccessGranted?"health-ok":"health-warn"}">${n.allFilesAccessGranted?"Đã cấp quyền":"Cần cấp quyền"}</span>
              </div>
              <div class="health-item">
                <span class="health-label">Sinh trắc học (Biometric Keystore)</span>
                <span class="health-val ${n.biometricHardwareReady&&i?"health-ok":"health-warn"}">${n.biometricHardwareReady?i?"Sẵn sàng":"Chưa bật":"Không khả dụng"}</span>
              </div>
              <div class="health-item">
                <span class="health-label">Thuật toán mã hóa</span>
                <span class="health-val health-ok">AES-256-GCM</span>
              </div>
              <div class="health-item">
                <span class="health-label">Dung lượng két / Phiên bản OTA</span>
                <span class="health-val">${T} • v${C(E)}</span>
              </div>
              <button type="button" class="btn btn-sm btn-block" id="verify-integrity-btn" style="margin-top: 10px;">
                ${p("ShieldCheck",15)}<span>Kiểm tra toàn vẹn dữ liệu</span>
              </button>
              ${n.healthReport?`<div class="card-sub" style="margin-top:8px;color:var(--text);text-align:center;">${C(n.healthReport)}</div>`:""}
            </div>
          `}
        </div>
      </div>
    `}return""}function Se(t,{onLongPress:e,onTap:a}){let s=null,i=0,r=0,u=!1,l=!1;t.addEventListener("pointerdown",m=>{m.target.closest("button, input, label, a")||(u=!1,i=m.clientX,r=m.clientY,s=setTimeout(()=>{var E;u=!0,l=!0;try{(E=navigator.vibrate)==null||E.call(navigator,25)}catch{}e()},va))});const g=()=>clearTimeout(s);t.addEventListener("pointermove",m=>{(Math.abs(m.clientX-i)>8||Math.abs(m.clientY-r)>8)&&g()}),t.addEventListener("pointerup",g),t.addEventListener("pointercancel",g),t.addEventListener("click",m=>{if(l||u){m.preventDefault(),m.stopPropagation(),l=!1,u=!1;return}m.target.closest("button, input, label, a")||a()})}function y(){if(!n.unlocked){Ke();return}let t="";n.activeTab==="passwords"?t=Sa():n.activeTab==="notes"?t=xa():n.activeTab==="media"?t=Pa():n.activeTab==="docs"&&(t=Ca()),Be.innerHTML=`
    <div class="app-shell">
      <header class="header">
        <div class="header-title"><img src="./zero-logo.png" alt="Zero" class="header-logo-img" /> Zero</div>
        <div class="header-actions">
          <button class="btn btn-sm btn-icon" id="settings-btn" aria-label="Cài đặt">${p("Settings",17)}</button>
          <button class="btn btn-sm" id="backup-btn">${p("Download",16)}<span>Sao lưu</span></button>
          <button class="btn btn-danger btn-sm" id="lock-btn">${p("Lock",16)}<span>Khóa</span></button>
        </div>
      </header>
      <main class="main-content">${t}</main>
      <nav class="bottom-nav">
        <button class="nav-btn ${n.activeTab==="passwords"?"active":""}" data-tab="passwords">
          <span class="nav-icon">${p("KeyRound",20)}</span><span>Mật khẩu</span>
        </button>
        <button class="nav-btn ${n.activeTab==="notes"?"active":""}" data-tab="notes">
          <span class="nav-icon">${p("FileText",20)}</span><span>Ghi chú</span>
        </button>
        <button class="nav-btn ${n.activeTab==="media"?"active":""}" data-tab="media">
          <span class="nav-icon">${p("Image",20)}</span><span>Media</span>
        </button>
        <button class="nav-btn ${n.activeTab==="docs"?"active":""}" data-tab="docs">
          <span class="nav-icon">${p("Folder",20)}</span><span>Tài liệu</span>
        </button>
      </nav>
    </div>
    ${Aa()}
    ${Na()}
  `,Da(),n.activeTab==="media"&&Ia()}function Da(){var m,E,T,P,N,j,A,q,Q,rt,at,et,b,$,k,v,I,W,V,Z,xt,It,dt,kt,Et,Pt,ut,F;(m=document.getElementById("lock-btn"))==null||m.addEventListener("click",()=>wt("Đã khóa Zero.")),(E=document.getElementById("backup-btn"))==null||E.addEventListener("click",()=>{n.modal={type:"backup"},y()}),(T=document.getElementById("settings-btn"))==null||T.addEventListener("click",async()=>{var d;n.settingsLockType=((d=n.meta)==null?void 0:d.lockType)||"password";const[o,c]=await Promise.all([na(),Kt()]);n.allFilesAccessGranted=!!(o!=null&&o.granted),n.biometricHardwareReady=!!(c!=null&&c.available),n.modal={type:"settings"},y()}),document.querySelectorAll("[data-tab]").forEach(o=>{o.addEventListener("click",()=>{n.activeTab=o.dataset.tab,y()})}),document.querySelectorAll("[data-search-tab]").forEach(o=>{o.addEventListener("input",c=>{const d=o.dataset.searchTab,h=c.target.selectionStart;n.searchQuery[d]=c.target.value,y();const f=document.getElementById(`search-input-${d}`);f&&(f.focus(),typeof h=="number"&&f.setSelectionRange(h,h))})}),document.querySelectorAll("[data-select-folder]").forEach(o=>{o.addEventListener("click",()=>{const[c,d]=o.dataset.selectFolder.split(":");n.currentFolder[c]=d||null,y()})}),["media","docs"].forEach(o=>{var c,d,h;(c=document.getElementById(`create-folder-btn-${o}`))==null||c.addEventListener("click",()=>{n.modal={type:"folder-name",category:o,folderId:null,initialName:""},y()}),(d=document.getElementById(`rename-folder-btn-${o}`))==null||d.addEventListener("click",()=>{var w;const f=(((w=n.vault.folders)==null?void 0:w[o])||[]).find(L=>L.id===n.currentFolder[o]);f&&(n.modal={type:"folder-name",category:o,folderId:f.id,initialName:f.name},y())}),(h=document.getElementById(`delete-folder-btn-${o}`))==null||h.addEventListener("click",async()=>{const f=n.currentFolder[o];f&&(n.vault.folders[o]=(n.vault.folders[o]||[]).filter(w=>w.id!==f),n.vault[o]=n.vault[o].map(w=>w.folderId===f?{...w,folderId:null}:w),n.currentFolder[o]=null,await G(),S("Đã xóa thư mục (tệp bên trong được giữ lại ở mục Tất cả)."),y())})}),["passwords","notes","media","docs"].forEach(o=>{var c;(c=document.getElementById(`toggle-select-${o}-btn`))==null||c.addEventListener("click",()=>{n.selectionMode[o]=!n.selectionMode[o],n.selectionMode[o]||n.selectedIds[o].clear(),y()})}),document.querySelectorAll("[data-batch-all]").forEach(o=>{o.addEventListener("click",()=>{const c=o.dataset.batchAll;let d=[];c==="media"?d=it():c==="docs"?d=qe():d=n.vault[c]||[],n.selectedIds[c].size===d.length?n.selectedIds[c].clear():n.selectedIds[c]=new Set(d.map(h=>h.id)),y()})}),document.querySelectorAll("[data-batch-del]").forEach(o=>{o.addEventListener("click",async()=>{const c=o.dataset.batchDel,d=Array.from(n.selectedIds[c]);if(d.length)try{if(c==="media"||c==="docs")for(const h of d)await At(h),c==="media"&&Ee(h);n.vault[c]=n.vault[c].filter(h=>!n.selectedIds[c].has(h.id)),await G(),n.selectionMode[c]=!1,n.selectedIds[c].clear(),S(`Đã xóa ${d.length} mục khỏi Zero.`),y()}catch(h){M("Lỗi xóa hàng loạt",(h==null?void 0:h.message)||String(h))}})}),document.querySelectorAll("[data-batch-move]").forEach(o=>{o.addEventListener("click",()=>{n.modal={type:"move-folder",category:o.dataset.batchMove},y()})}),document.querySelectorAll("[data-move-target]").forEach(o=>{o.addEventListener("click",async()=>{const[c,d]=o.dataset.moveTarget.split(":"),h=n.selectedIds[c];n.vault[c]=n.vault[c].map(f=>h.has(f.id)?{...f,folderId:d||null}:f),await G(),n.selectionMode[c]=!1,h.clear(),n.modal=null,S("Đã di chuyển tệp sang thư mục mới."),y()})}),document.querySelectorAll("[data-longpress]").forEach(o=>{const[c,d]=o.dataset.longpress.split(":");Se(o,{onLongPress:()=>{n.selectionMode[c]=!0,n.selectedIds[c].add(d),y()},onTap:()=>{n.selectionMode[c]&&(n.selectedIds[c].has(d)?n.selectedIds[c].delete(d):n.selectedIds[c].add(d),y())}})}),document.querySelectorAll(".media-cell").forEach(o=>{const c=o.dataset.mediaId;Se(o,{onLongPress:()=>{n.selectionMode.media=!0,n.selectedIds.media.add(c),y()},onTap:async()=>{var w;if(n.selectionMode.media){n.selectedIds.media.has(c)?n.selectedIds.media.delete(c):n.selectedIds.media.add(c),y();return}const d=it(),h=d.findIndex(L=>L.id===c);if(h<0)return;n.lightbox={index:h},y();const f=d[h];if(f&&!Y.has(f.id))try{await Zt(f),((w=n.lightbox)==null?void 0:w.index)===h&&y()}catch(L){M("Lỗi mở Media",(L==null?void 0:L.message)||String(L))}}})}),["media","docs"].forEach(o=>{var c;(c=document.getElementById(`batch-export-${o}-btn`))==null||c.addEventListener("click",async()=>{const d=Array.from(n.selectedIds[o]);if(!d.length)return;S(`Đang xuất ${d.length} tệp ra Download...`,8e3);let h=0;for(const f of d){const w=n.vault[o].find(L=>L.id===f);if(w)try{const L=await pt(n.key,w.id);await Ct(w.name,L,w.mime),h++}catch(L){M("Lỗi xuất tệp hàng loạt",`${w.name}: ${(L==null?void 0:L.message)||String(L)}`);return}}n.selectionMode[o]=!1,n.selectedIds[o].clear(),S(`Đã xuất ${h} tệp ra thư mục Download!`),y()})}),(P=document.getElementById("add-pw-btn"))==null||P.addEventListener("click",()=>{n.modal={type:"add-pw"},y()}),document.querySelectorAll("[data-toggle-pw]").forEach(o=>{o.addEventListener("click",()=>{const c=o.dataset.togglePw;n.revealedPasswordIds.has(c)?n.revealedPasswordIds.delete(c):n.revealedPasswordIds.add(c),y()})}),document.querySelectorAll("[data-copy-user]").forEach(o=>{o.addEventListener("click",()=>{const c=n.vault.passwords.find(d=>d.id===o.dataset.copyUser);c&&Le(c.username)})}),document.querySelectorAll("[data-copy-pw]").forEach(o=>{o.addEventListener("click",()=>{const c=n.vault.passwords.find(d=>d.id===o.dataset.copyPw);c&&Le(c.password)})}),document.querySelectorAll("[data-del-pw]").forEach(o=>{o.addEventListener("click",async()=>{try{n.revealedPasswordIds.delete(o.dataset.delPw),n.vault.passwords=n.vault.passwords.filter(c=>c.id!==o.dataset.delPw),await G(),y()}catch(c){M("Lỗi xóa mật khẩu",(c==null?void 0:c.message)||String(c))}})}),(N=document.getElementById("add-note-btn"))==null||N.addEventListener("click",()=>{n.modal={type:"add-note"},y()}),document.querySelectorAll("[data-del-note]").forEach(o=>{o.addEventListener("click",async()=>{try{n.vault.notes=n.vault.notes.filter(c=>c.id!==o.dataset.delNote),await G(),y()}catch(c){M("Lỗi xóa ghi chú",(c==null?void 0:c.message)||String(c))}})});const t=async({name:o,mimeType:c,size:d,path:h,getData:f},w)=>{const L=Ft({name:o,type:c},w),D=crypto.randomUUID();let R=!1;const _=await f(),nt=(_==null?void 0:_.buffer)||_,x=(_==null?void 0:_.convertedMime)||L.mime,U=_!=null&&_.convertedExt?ka(o):o||`file-${D.slice(0,8)}`,X=L.category;if(!nt||nt.byteLength===0)throw new Error("Tệp rỗng (0 byte) hoặc không đọc được dữ liệu từ bộ nhớ.");await fe(n.key,D,nt),R=!0;const Bt={id:D,name:U,mime:x,size:nt.byteLength||d,folderId:n.currentFolder[X]||null,addedAt:new Date().toISOString()};n.vault[X].push(Bt);try{await G()}catch(oe){throw n.vault[X]=n.vault[X].filter(Ve=>Ve.id!==D),await At(D),oe}let re="";return zt(n.meta)&&h&&((await da(h)).deleted||(re=`Không thể tự xóa tệp gốc "${o}" (hãy cấp quyền Quản lý tất cả tệp cho Zero trong Cài đặt Android).`)),{category:X,fileSaved:R,deleteWarning:re}},e=async(o,c)=>{n.pickingFile=!1;const d=Array.from(o||[]);if(!d.length)return;if(!n.unlocked||!n.key){M("Zero đã bị khóa","Vui lòng mở khóa lại Zero trước khi nhập tệp.");return}S(`Đang mã hóa và lưu ${d.length} tệp...`,1e4);let h=0;const f=[],w=[];let L=c;for(const D of d)try{const R=await t({name:D.name,mimeType:D.type,size:D.size,path:D.path||null,getData:async()=>({buffer:await Ea(D)})},c);L=R.category,R.deleteWarning&&w.push(R.deleteWarning),h++}catch(R){f.push(`• ${D.name||"Tệp không tên"}: ${(R==null?void 0:R.message)||String(R)}`)}if(h>0&&n.activeTab!==L&&(n.activeTab=L),f.length>0){const D=h>0?`Đã lưu thành công ${h} tệp.

Các tệp bị lỗi:
`:"";M("Lỗi khi nhập tệp vào Zero",D+f.join(`
`))}else w.length>0?(S(`Đã lưu ${h} tệp. ${w[0]}`,5e3),y()):(h>0&&S(`Đã mã hóa và lưu thành công ${h} tệp vào Zero!`),y())},a=async o=>{if(!n.unlocked||!n.key){M("Zero đã bị khóa","Vui lòng mở khóa lại Zero trước khi nhập tệp.");return}n.pickingFile=!0;try{const c=o==="media",d=c?await Qn():await on.pickFiles({multiple:!0}),h=(d==null?void 0:d.files)||[];if(!h.length)return;S(`Đang mã hóa và lưu ${h.length} tệp...`,1e4);let f=0;const w=[],L=[],D=[];let R=o;for(const x of h)try{const U=await t({name:x.name,mimeType:x.mimeType,size:x.size,path:c?null:x.path,getData:async()=>{if(c&&x.uri)return ta(x.uri,x.name,x.mimeType);if(x.blob)return{buffer:await x.blob.arrayBuffer()};if(x.path)return{buffer:await la(x.path)};throw new Error("Không lấy được dữ liệu tệp từ trình chọn.")}},o);R=U.category,U.deleteWarning&&L.push(U.deleteWarning),c&&D.push({uri:x.uri||"",mediaStoreUri:x.mediaStoreUri||"",filePath:x.filePath||""}),f++}catch(U){w.push(`• ${x.name||"Tệp không tên"}: ${(U==null?void 0:U.message)||String(U)}`)}f>0&&n.activeTab!==R&&(n.activeTab=R);let _="";const nt=zt(n.meta);if(c&&nt&&D.length>0)try{const x=await ea(D),U=(x==null?void 0:x.deletedCount)||0,X=(x==null?void 0:x.failedCount)||0;U>0&&X===0?_=`Đã nhập ${f} tệp và xóa sạch ${U} bản gốc khỏi Bộ sưu tập!`:U>0&&X>0?_=`Đã nhập ${f} tệp; xóa ${U} bản gốc, còn ${X} tệp chưa xóa được.`:X>0&&(_=`Đã nhập ${f} tệp vào Zero (${(x==null?void 0:x.errorReason)||"chưa xóa được bản gốc"}).`)}catch(x){_=`Đã nhập ${f} tệp vào Zero (lỗi xóa bản gốc: ${(x==null?void 0:x.message)||String(x)}).`}if(w.length>0){const x=f>0?`Đã lưu thành công ${f} tệp.

Các tệp bị lỗi:
`:"";M("Lỗi khi nhập tệp vào Zero",x+w.join(`
`))}else _?(S(_,5e3),y()):L.length>0?(S(`Đã lưu ${f} tệp. ${L[0]}`,5e3),y()):f>0&&(S(`Đã mã hóa và lưu thành công ${f} tệp vào Zero!`),y())}catch(c){const d=(c==null?void 0:c.message)||String(c);/cancel/i.test(d)||M("Lỗi chọn tệp",d)}finally{n.pickingFile=!1}};(j=document.getElementById("native-add-media-btn"))==null||j.addEventListener("click",()=>a("media")),(A=document.getElementById("native-add-doc-btn"))==null||A.addEventListener("click",()=>a("docs"));const s=document.getElementById("add-media-input");s==null||s.addEventListener("click",()=>{n.pickingFile=!0}),s==null||s.addEventListener("change",async o=>{await e(o.target.files,"media"),o.target.value=""});const i=document.getElementById("add-doc-input");i==null||i.addEventListener("click",()=>{n.pickingFile=!0}),i==null||i.addEventListener("change",async o=>{await e(o.target.files,"docs"),o.target.value=""});const r=async o=>{var h;const c=it();if(o<0||o>=c.length)return;n.lightbox={index:o},y();const d=c[o];if(d&&!Y.has(d.id))try{await Zt(d),((h=n.lightbox)==null?void 0:h.index)===o&&y()}catch(f){M("Lỗi mở Media",(f==null?void 0:f.message)||String(f))}};(q=document.getElementById("lb-close-btn"))==null||q.addEventListener("click",()=>{n.lightbox=null,y()}),(Q=document.getElementById("lb-prev-btn"))==null||Q.addEventListener("click",()=>{n.lightbox&&r(n.lightbox.index-1)}),(rt=document.getElementById("lb-next-btn"))==null||rt.addEventListener("click",()=>{n.lightbox&&r(n.lightbox.index+1)});const u=document.getElementById("lb-stage");if(u){let o=0;u.addEventListener("touchstart",c=>{o=c.changedTouches[0].clientX},{passive:!0}),u.addEventListener("touchend",c=>{const d=c.changedTouches[0].clientX-o;Math.abs(d)>45&&n.lightbox&&(d<0?r(n.lightbox.index+1):r(n.lightbox.index-1))},{passive:!0})}(at=document.getElementById("lb-export-btn"))==null||at.addEventListener("click",async()=>{var c;const o=it()[(c=n.lightbox)==null?void 0:c.index];if(o)try{S("Đang xuất tệp ra Download...",4e3);const d=await pt(n.key,o.id),h=await Ct(o.name,d,o.mime);S(`Đã xuất ra: ${h}`)}catch(d){M("Lỗi xuất tệp",(d==null?void 0:d.message)||String(d))}}),(et=document.getElementById("lb-delete-btn"))==null||et.addEventListener("click",async()=>{var h;const o=it(),c=(h=n.lightbox)==null?void 0:h.index,d=o[c];if(d)try{n.vault.media=n.vault.media.filter(w=>w.id!==d.id),await At(d.id),Ee(d.id),await G();const f=it();f.length===0?n.lightbox=null:n.lightbox={index:Math.min(c,f.length-1)},S("Đã xóa khỏi Zero."),y()}catch(f){M("Lỗi xóa tệp",(f==null?void 0:f.message)||String(f))}}),document.querySelectorAll("[data-export-file]").forEach(o=>{o.addEventListener("click",async()=>{var f;const[c,d]=o.dataset.exportFile.split(":"),h=(f=n.vault[c])==null?void 0:f.find(w=>w.id===d);if(h)try{S("Đang giải mã và xuất tệp...",5e3);const w=await pt(n.key,h.id),L=await Ct(h.name,w,h.mime);S(`Đã xuất ra: ${L}`)}catch(w){M("Lỗi xuất tệp",(w==null?void 0:w.message)||String(w))}})}),document.querySelectorAll("[data-del-file]").forEach(o=>{o.addEventListener("click",async()=>{try{const[c,d]=o.dataset.delFile.split(":");n.vault[c]=n.vault[c].filter(h=>h.id!==d),await At(d),await G(),y()}catch(c){M("Lỗi xóa tệp",(c==null?void 0:c.message)||String(c))}})});const l=()=>{var o;(o=n.modal)!=null&&o.url&&URL.revokeObjectURL(n.modal.url),n.modal=null,y()};(b=document.getElementById("close-modal"))==null||b.addEventListener("click",l),($=document.getElementById("close-modal-ok"))==null||$.addEventListener("click",l),(k=document.getElementById("gen-pw-btn"))==null||k.addEventListener("click",()=>{document.getElementById("pw-pass").value=gn(16)}),(v=document.getElementById("pw-form"))==null||v.addEventListener("submit",async o=>{o.preventDefault();try{n.vault.passwords.push({id:crypto.randomUUID(),title:document.getElementById("pw-title").value.trim(),username:document.getElementById("pw-user").value.trim(),password:document.getElementById("pw-pass").value}),await G(),n.modal=null,y()}catch(c){M("Lỗi lưu mật khẩu",(c==null?void 0:c.message)||String(c))}}),(I=document.getElementById("note-form"))==null||I.addEventListener("submit",async o=>{o.preventDefault();try{n.vault.notes.push({id:crypto.randomUUID(),title:document.getElementById("note-title").value.trim(),content:document.getElementById("note-content").value}),await G(),n.modal=null,y()}catch(c){M("Lỗi lưu ghi chú",(c==null?void 0:c.message)||String(c))}}),(W=document.getElementById("folder-name-form"))==null||W.addEventListener("submit",async o=>{o.preventDefault();const c=document.getElementById("folder-name-input").value.trim();if(!c)return;const{category:d,folderId:h}=n.modal;if(n.vault.folders||(n.vault.folders={media:[],docs:[]}),h)n.vault.folders[d]=n.vault.folders[d].map(f=>f.id===h?{...f,name:c}:f);else{const f={id:crypto.randomUUID(),name:c};n.vault.folders[d].push(f),n.currentFolder[d]=f.id}await G(),n.modal=null,y()}),(V=document.getElementById("export-vault-btn"))==null||V.addEventListener("click",async()=>{try{S("Đang xuất toàn bộ dữ liệu Zero...",5e3);const o=await ua(n.vault);S(`Đã xuất file dự phòng: ${o}`)}catch(o){M("Lỗi xuất file (.vault)",(o==null?void 0:o.message)||String(o))}});const g=document.getElementById("import-vault-input");g==null||g.addEventListener("click",()=>{n.pickingFile=!0}),g==null||g.addEventListener("change",async o=>{n.pickingFile=!1;const c=o.target.files[0];if(c)try{const d=await c.text();await Oe(d),wt("Đã nhập file .vault! Vui lòng mở khóa lại Zero.")}catch(d){M("Lỗi nhập file .vault",(d==null?void 0:d.message)||String(d))}}),(Z=document.getElementById("toggle-biometric"))==null||Z.addEventListener("change",async o=>{if(o.target.checked){const d=await Kt();if(!d.available){o.target.checked=!1,S(d.reason||"Thiết bị không hỗ trợ mở khóa bằng vân tay.");return}try{await pe(n.currentSecret),n.meta.biometricEnabled=!0,await st(n.meta),S("Đã bật mở khóa bằng vân tay.")}catch(h){o.target.checked=!1,M("Không thể bật vân tay",(h==null?void 0:h.message)||String(h))}}else await ln(),n.meta.biometricEnabled=!1,await st(n.meta),S("Đã tắt mở khóa bằng vân tay.")}),(xt=document.getElementById("toggle-auto-exit"))==null||xt.addEventListener("change",async o=>{n.meta.autoExitOnFail=o.target.checked,await st(n.meta),S(o.target.checked?"Đã bật tự thoát khi nhập sai.":"Đã tắt tự thoát khi nhập sai.")}),(It=document.getElementById("toggle-auto-delete"))==null||It.addEventListener("change",async o=>{const c=o.target.checked;Yn(c),n.meta.autoDeleteOriginal=c,await st(n.meta),S(c?"Đã bật tự động xóa file gốc sau khi nhập.":"Đã tắt tự động xóa file gốc.")}),(dt=document.getElementById("toggle-flip-lock"))==null||dt.addEventListener("change",async o=>{n.meta.flipToLock=o.target.checked,await st(n.meta),S(o.target.checked?"Đã bật úp điện thoại khóa ngay.":"Đã tắt úp điện thoại khóa ngay.")}),(kt=document.getElementById("open-all-files-btn"))==null||kt.addEventListener("click",async()=>{try{await aa()}catch(o){M("Lỗi mở Cài đặt",(o==null?void 0:o.message)||String(o))}}),(Et=document.getElementById("check-ota-btn"))==null||Et.addEventListener("click",async()=>{const o=document.getElementById("ota-status-text"),c=await ie(!0,d=>{o&&(o.textContent=d)});o&&(c!=null&&c.message)&&(o.textContent=c.message),S((c==null?void 0:c.message)||"Hoàn tất kiểm tra cập nhật.")}),document.querySelectorAll("[data-settings-lock]").forEach(o=>{o.addEventListener("click",()=>{n.settingsLockType=o.dataset.settingsLock,y()})}),(Pt=document.getElementById("change-lock-form"))==null||Pt.addEventListener("submit",async o=>{o.preventDefault();const c=document.getElementById("new-lock-secret").value,d=document.getElementById("confirm-lock-secret").value,h=n.settingsLockType,f=Gt(c,h);if(f){S(f);return}if(c!==d){S("Xác nhận mật khẩu / mã PIN không khớp.");return}const w=document.getElementById("save-lock-btn");w.disabled=!0,w.textContent="Đang cập nhật...";try{const L=Ht(),D=await Tt(c,L);let R=n.key;if(n.isLegacyKey){const x=await qt(),U=[...n.vault.media||[],...n.vault.docs||[]];for(const X of U){const Bt=await pt(n.key,X.id);await fe(x,X.id,Bt)}n.key=x,n.isLegacyKey=!1,R=x,await G()}const _=await Vt(D,R),nt={...n.meta||{},salt:vt(L),iterations:6e5,lockType:h,wrappedDek:_};await st(nt),n.meta=nt,n.currentSecret=c,nt.biometricEnabled&&await pe(c),S(h==="pin"?"Đã chuyển sang Mã PIN nhanh!":"Đã chuyển sang Mật khẩu chữ + số!"),n.modal=null,y()}catch(L){M("Lỗi đổi phương thức khóa",(L==null?void 0:L.message)||String(L)),w.disabled=!1,w.textContent="Lưu phương thức khóa"}}),(ut=document.getElementById("decoy-pin-form"))==null||ut.addEventListener("submit",async o=>{o.preventDefault();const c=document.getElementById("decoy-pin-input").value.trim(),d=Gt(c,"pin");if(d){S(d);return}if(c===n.currentSecret){S("Mã PIN mồi phải khác với mật khẩu / PIN chính.");return}try{const h=Ht(),f=await Tt(c,h),w=await qt(),L=await Vt(f,w);await _e(w,_t()),n.meta.decoy={salt:vt(h),wrappedDek:L},await st(n.meta),S("Đã lưu Mã PIN phụ (Két mồi) thành công!"),document.getElementById("decoy-pin-input").value=""}catch(h){M("Lỗi thiết lập két mồi",(h==null?void 0:h.message)||String(h))}}),(F=document.getElementById("verify-integrity-btn"))==null||F.addEventListener("click",async()=>{const o=[...n.vault.media||[],...n.vault.docs||[]];if(o.length===0){n.healthReport="Két hiện chưa có tệp đính kèm. Dữ liệu văn bản an toàn 100%.",y();return}n.healthReport=`Đang kiểm tra 0/${o.length} tệp...`,y();let c=0;const d=[];for(let h=0;h<o.length;h++){const f=o[h];try{await pt(n.key,f.id),c++}catch{d.push(f.name)}}n.healthReport=d.length===0?`Toàn vẹn 100%: Đã xác minh ${c}/${o.length} tệp mã hóa an toàn.`:`Cảnh báo: ${c}/${o.length} tệp an toàn, ${d.length} tệp lỗi (${d.join(", ")}).`,y()})}fa().then(()=>{ie(!1)});y();export{be as A,z as E,Jt as W,an as b};
