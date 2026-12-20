(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))s(r);new MutationObserver(r=>{for(const i of r)if(i.type==="childList")for(const u of i.addedNodes)u.tagName==="LINK"&&u.rel==="modulepreload"&&s(u)}).observe(document,{childList:!0,subtree:!0});function a(r){const i={};return r.integrity&&(i.integrity=r.integrity),r.referrerPolicy&&(i.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?i.credentials="include":r.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function s(r){if(r.ep)return;r.ep=!0;const i=a(r);fetch(r.href,i)}})();const hn="modulepreload",pn=function(t,n){return new URL(t,n).href},Ee={},Xt=function(n,a,s){let r=Promise.resolve();if(a&&a.length>0){const u=document.getElementsByTagName("link"),l=document.querySelector("meta[property=csp-nonce]"),p=(l==null?void 0:l.nonce)||(l==null?void 0:l.getAttribute("nonce"));r=Promise.allSettled(a.map(d=>{if(d=pn(d,s),d in Ee)return;Ee[d]=!0;const b=d.endsWith(".css"),L=b?'[rel="stylesheet"]':"";if(!!s)for(let A=u.length-1;A>=0;A--){const M=u[A];if(M.href===d&&(!b||M.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${d}"]${L}`))return;const I=document.createElement("link");if(I.rel=b?"stylesheet":hn,b||(I.as="script"),I.crossOrigin="",I.href=d,p&&I.setAttribute("nonce",p),document.head.appendChild(I),b)return new Promise((A,M)=>{I.addEventListener("load",A),I.addEventListener("error",()=>M(new Error(`Unable to preload CSS for ${d}`)))})}))}function i(u){const l=new Event("vite:preloadError",{cancelable:!0});if(l.payload=u,window.dispatchEvent(l),!l.defaultPrevented)throw u}return r.then(u=>{for(const l of u||[])l.status==="rejected"&&i(l.reason);return n().catch(i)})};/*! Capacitor: https://capacitorjs.com/ - MIT License */const mn=t=>{const n=new Map;n.set("web",{name:"web"});const a=t.CapacitorPlatforms||{currentPlatform:{name:"web"},platforms:n},s=(i,u)=>{a.platforms.set(i,u)},r=i=>{a.platforms.has(i)&&(a.currentPlatform=a.platforms.get(i))};return a.addPlatform=s,a.setPlatform=r,a},fn=t=>t.CapacitorPlatforms=mn(t),He=fn(typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{});He.addPlatform;He.setPlatform;var St;(function(t){t.Unimplemented="UNIMPLEMENTED",t.Unavailable="UNAVAILABLE"})(St||(St={}));class Qt extends Error{constructor(n,a,s){super(n),this.message=n,this.code=a,this.data=s}}const gn=t=>{var n,a;return t!=null&&t.androidBridge?"android":!((a=(n=t==null?void 0:t.webkit)===null||n===void 0?void 0:n.messageHandlers)===null||a===void 0)&&a.bridge?"ios":"web"},bn=t=>{var n,a,s,r,i;const u=t.CapacitorCustomPlatform||null,l=t.Capacitor||{},p=l.Plugins=l.Plugins||{},d=t.CapacitorPlatforms,b=()=>u!==null?u.name:gn(t),L=((n=d==null?void 0:d.currentPlatform)===null||n===void 0?void 0:n.getPlatform)||b,P=()=>L()!=="web",I=((a=d==null?void 0:d.currentPlatform)===null||a===void 0?void 0:a.isNativePlatform)||P,A=$=>{const k=it.get($);return!!(k!=null&&k.platforms.has(L())||z($))},M=((s=d==null?void 0:d.currentPlatform)===null||s===void 0?void 0:s.isPluginAvailable)||A,C=$=>{var k;return(k=l.PluginHeaders)===null||k===void 0?void 0:k.find(N=>N.name===$)},z=((r=d==null?void 0:d.currentPlatform)===null||r===void 0?void 0:r.getPluginHeader)||C,V=$=>t.console.error($),G=($,k,N)=>Promise.reject(`${N} does not have an implementation of "${k}".`),it=new Map,w=($,k={})=>{const N=it.get($);if(N)return console.warn(`Capacitor plugin "${$}" already registered. Cannot register plugins twice.`),N.proxy;const Q=L(),Z=z($);let nt;const Dt=async()=>(!nt&&Q in k?nt=typeof k[Q]=="function"?nt=await k[Q]():nt=k[Q]:u!==null&&!nt&&"web"in k&&(nt=typeof k.web=="function"?nt=await k.web():nt=k.web),nt),_t=(U,q)=>{var Y,rt;if(Z){const ot=Z==null?void 0:Z.methods.find(J=>q===J.name);if(ot)return ot.rtype==="promise"?J=>l.nativePromise($,q.toString(),J):(J,o)=>l.nativeCallback($,q.toString(),J,o);if(U)return(Y=U[q])===null||Y===void 0?void 0:Y.bind(U)}else{if(U)return(rt=U[q])===null||rt===void 0?void 0:rt.bind(U);throw new Qt(`"${$}" plugin is not implemented on ${Q}`,St.Unimplemented)}},kt=U=>{let q;const Y=(...rt)=>{const ot=Dt().then(J=>{const o=_t(J,U);if(o){const c=o(...rt);return q=c==null?void 0:c.remove,c}else throw new Qt(`"${$}.${U}()" is not implemented on ${Q}`,St.Unimplemented)});return U==="addListener"&&(ot.remove=async()=>q()),ot};return Y.toString=()=>`${U.toString()}() { [capacitor code] }`,Object.defineProperty(Y,"name",{value:U,writable:!1,configurable:!1}),Y},At=kt("addListener"),Ct=kt("removeListener"),Bt=(U,q)=>{const Y=At({eventName:U},q),rt=async()=>{const J=await Y;Ct({eventName:U,callbackId:J},q)},ot=new Promise(J=>Y.then(()=>J({remove:rt})));return ot.remove=async()=>{console.warn("Using addListener() without 'await' is deprecated."),await rt()},ot},Et=new Proxy({},{get(U,q){switch(q){case"$$typeof":return;case"toJSON":return()=>({});case"addListener":return Z?Bt:At;case"removeListener":return Ct;default:return kt(q)}}});return p[$]=Et,it.set($,{name:$,proxy:Et,platforms:new Set([...Object.keys(k),...Z?[Q]:[]])}),Et},S=((i=d==null?void 0:d.currentPlatform)===null||i===void 0?void 0:i.registerPlugin)||w;return l.convertFileSrc||(l.convertFileSrc=$=>$),l.getPlatform=L,l.handleError=V,l.isNativePlatform=I,l.isPluginAvailable=M,l.pluginMethodNoop=G,l.registerPlugin=S,l.Exception=Qt,l.DEBUG=!!l.DEBUG,l.isLoggingEnabled=!!l.isLoggingEnabled,l.platform=l.getPlatform(),l.isNative=l.isNativePlatform(),l},vn=t=>t.Capacitor=bn(t),R=vn(typeof globalThis<"u"?globalThis:typeof self<"u"?self:typeof window<"u"?window:typeof global<"u"?global:{}),ht=R.registerPlugin;R.Plugins;class ce{constructor(n){this.listeners={},this.retainedEventArguments={},this.windowListeners={},n&&(console.warn(`Capacitor WebPlugin "${n.name}" config object was deprecated in v3 and will be removed in v4.`),this.config=n)}addListener(n,a){let s=!1;this.listeners[n]||(this.listeners[n]=[],s=!0),this.listeners[n].push(a);const i=this.windowListeners[n];i&&!i.registered&&this.addWindowListener(i),s&&this.sendRetainedArgumentsForEvent(n);const u=async()=>this.removeListener(n,a);return Promise.resolve({remove:u})}async removeAllListeners(){this.listeners={};for(const n in this.windowListeners)this.removeWindowListener(this.windowListeners[n]);this.windowListeners={}}notifyListeners(n,a,s){const r=this.listeners[n];if(!r){if(s){let i=this.retainedEventArguments[n];i||(i=[]),i.push(a),this.retainedEventArguments[n]=i}return}r.forEach(i=>i(a))}hasListeners(n){return!!this.listeners[n].length}registerWindowListener(n,a){this.windowListeners[a]={registered:!1,windowEventName:n,pluginEventName:a,handler:s=>{this.notifyListeners(a,s)}}}unimplemented(n="not implemented"){return new R.Exception(n,St.Unimplemented)}unavailable(n="not available"){return new R.Exception(n,St.Unavailable)}async removeListener(n,a){const s=this.listeners[n];if(!s)return;const r=s.indexOf(a);this.listeners[n].splice(r,1),this.listeners[n].length||this.removeWindowListener(this.windowListeners[n])}addWindowListener(n){window.addEventListener(n.windowEventName,n.handler),n.registered=!0}removeWindowListener(n){n&&(window.removeEventListener(n.windowEventName,n.handler),n.registered=!1)}sendRetainedArgumentsForEvent(n){const a=this.retainedEventArguments[n];a&&(delete this.retainedEventArguments[n],a.forEach(s=>{this.notifyListeners(n,s)}))}}const $e=t=>encodeURIComponent(t).replace(/%(2[346B]|5E|60|7C)/g,decodeURIComponent).replace(/[()]/g,escape),Le=t=>t.replace(/(%[\dA-F]{2})+/gi,decodeURIComponent);class yn extends ce{async getCookies(){const n=document.cookie,a={};return n.split(";").forEach(s=>{if(s.length<=0)return;let[r,i]=s.replace(/=/,"CAP_COOKIE").split("CAP_COOKIE");r=Le(r).trim(),i=Le(i).trim(),a[r]=i}),a}async setCookie(n){try{const a=$e(n.key),s=$e(n.value),r=`; expires=${(n.expires||"").replace("expires=","")}`,i=(n.path||"/").replace("path=",""),u=n.url!=null&&n.url.length>0?`domain=${n.url}`:"";document.cookie=`${a}=${s||""}${r}; path=${i}; ${u};`}catch(a){return Promise.reject(a)}}async deleteCookie(n){try{document.cookie=`${n.key}=; Max-Age=0`}catch(a){return Promise.reject(a)}}async clearCookies(){try{const n=document.cookie.split(";")||[];for(const a of n)document.cookie=a.replace(/^ +/,"").replace(/=.*/,`=;expires=${new Date().toUTCString()};path=/`)}catch(n){return Promise.reject(n)}}async clearAllCookies(){try{await this.clearCookies()}catch(n){return Promise.reject(n)}}}ht("CapacitorCookies",{web:()=>new yn});const wn=async t=>new Promise((n,a)=>{const s=new FileReader;s.onload=()=>{const r=s.result;n(r.indexOf(",")>=0?r.split(",")[1]:r)},s.onerror=r=>a(r),s.readAsDataURL(t)}),kn=(t={})=>{const n=Object.keys(t);return Object.keys(t).map(r=>r.toLocaleLowerCase()).reduce((r,i,u)=>(r[i]=t[n[u]],r),{})},En=(t,n=!0)=>t?Object.entries(t).reduce((s,r)=>{const[i,u]=r;let l,p;return Array.isArray(u)?(p="",u.forEach(d=>{l=n?encodeURIComponent(d):d,p+=`${i}=${l}&`}),p.slice(0,-1)):(l=n?encodeURIComponent(u):u,p=`${i}=${l}`),`${s}&${p}`},"").substr(1):null,$n=(t,n={})=>{const a=Object.assign({method:t.method||"GET",headers:t.headers},n),r=kn(t.headers)["content-type"]||"";if(typeof t.data=="string")a.body=t.data;else if(r.includes("application/x-www-form-urlencoded")){const i=new URLSearchParams;for(const[u,l]of Object.entries(t.data||{}))i.set(u,l);a.body=i.toString()}else if(r.includes("multipart/form-data")||t.data instanceof FormData){const i=new FormData;if(t.data instanceof FormData)t.data.forEach((l,p)=>{i.append(p,l)});else for(const l of Object.keys(t.data))i.append(l,t.data[l]);a.body=i;const u=new Headers(a.headers);u.delete("content-type"),a.headers=u}else(r.includes("application/json")||typeof t.data=="object")&&(a.body=JSON.stringify(t.data));return a};class Ln extends ce{async request(n){const a=$n(n,n.webFetchExtra),s=En(n.params,n.shouldEncodeUrlParams),r=s?`${n.url}?${s}`:n.url,i=await fetch(r,a),u=i.headers.get("content-type")||"";let{responseType:l="text"}=i.ok?n:{};u.includes("application/json")&&(l="json");let p,d;switch(l){case"arraybuffer":case"blob":d=await i.blob(),p=await wn(d);break;case"json":p=await i.json();break;case"document":case"text":default:p=await i.text()}const b={};return i.headers.forEach((L,P)=>{b[P]=L}),{data:p,headers:b,status:i.status,url:i.url}}async get(n){return this.request(Object.assign(Object.assign({},n),{method:"GET"}))}async post(n){return this.request(Object.assign(Object.assign({},n),{method:"POST"}))}async put(n){return this.request(Object.assign(Object.assign({},n),{method:"PUT"}))}async patch(n){return this.request(Object.assign(Object.assign({},n),{method:"PATCH"}))}async delete(n){return this.request(Object.assign(Object.assign({},n),{method:"DELETE"}))}}const Tn=ht("CapacitorHttp",{web:()=>new Ln}),Sn=ht("App",{web:()=>Xt(()=>import("./web-D_dSjncY.js"),[],import.meta.url).then(t=>new t.AppWeb)});class xn extends ce{constructor(){super(...arguments),this.ERROR_PICK_FILE_CANCELED="pickFiles canceled."}async checkPermissions(){throw this.unimplemented("Not implemented on web.")}async convertHeicToJpeg(n){throw this.unimplemented("Not implemented on web.")}async pickFiles(n){const a=await this.openFilePicker(n);if(!a)throw new Error(this.ERROR_PICK_FILE_CANCELED);const s={files:[]};for(const r of a){const i={blob:r,modifiedAt:r.lastModified,mimeType:this.getMimeTypeFromUrl(r),name:this.getNameFromUrl(r),path:void 0,size:this.getSizeFromUrl(r)};n!=null&&n.readData&&(i.data=await this.getDataFromFile(r)),s.files.push(i)}return s}async pickDirectory(){throw this.unimplemented("Not implemented on web.")}async pickImages(n){return this.pickFiles(Object.assign({types:["image/*"]},n))}async pickMedia(n){return this.pickFiles(Object.assign({types:["image/*","video/*"]},n))}async pickVideos(n){return this.pickFiles(Object.assign({types:["video/*"]},n))}async requestPermissions(n){throw this.unimplemented("Not implemented on web.")}async openFilePicker(n){var a;const s=((a=n==null?void 0:n.types)===null||a===void 0?void 0:a.join(","))||"",r=(n==null?void 0:n.limit)===void 0?0:n.limit;return new Promise(i=>{let u=!1;const l=document.createElement("input");l.type="file",l.accept=s,l.multiple=r===0,l.addEventListener("change",()=>{u=!0;const p=Array.from(l.files||[]);i(p)},{once:!0}),window.addEventListener("focus",async()=>{await this.wait(1e3),!u&&i(void 0)},{once:!0}),l.click()})}async getDataFromFile(n){return new Promise((a,s)=>{const r=new FileReader;r.readAsDataURL(n),r.onload=()=>{const l=(typeof r.result=="string"?r.result:"").split("base64,")[1]||"";a(l)},r.onerror=i=>{s(i)}})}getNameFromUrl(n){return n.name}getMimeTypeFromUrl(n){return n.type}getSizeFromUrl(n){return n.size}async wait(n){return new Promise(a=>setTimeout(a,n))}}const In=ht("FilePicker",{web:()=>new xn}),Mn=13;function je(t=Mn){return Array.from({length:t},()=>Array(t).fill(null))}const Ve=[[0,1],[1,0],[1,1],[1,-1]];function Ht(t,n,a,s){const r=t.length;for(const[i,u]of Ve){const l=[[n,a]];for(let p=1;p<5;p++){const d=n+i*p,b=a+u*p;if(d<0||d>=r||b<0||b>=r||t[d][b]!==s)break;l.push([d,b])}for(let p=1;p<5;p++){const d=n-i*p,b=a-u*p;if(d<0||d>=r||b<0||b>=r||t[d][b]!==s)break;l.unshift([d,b])}if(l.length>=5)return l}return null}function Te(t){return t.every(n=>n.every(a=>a!==null))}function Se(t,n,a,s,r,i){const u=t.length;let l=1,p=0,d=1;for(;;){const b=n+s*d,L=a+r*d;if(b<0||b>=u||L<0||L>=u)break;if(t[b][L]===i)l++,d++;else{t[b][L]===null&&p++;break}}for(d=1;;){const b=n-s*d,L=a-r*d;if(b<0||b>=u||L<0||L>=u)break;if(t[b][L]===i)l++,d++;else{t[b][L]===null&&p++;break}}return l>=5?1e5:l===4?p===2?2e4:p===1?4500:0:l===3?p===2?2200:p===1?350:0:l===2?p===2?220:p===1?40:0:p===2?12:2}function An(t,n,a,s,r){let i=0,u=0;for(const[d,b]of Ve)i+=Se(t,n,a,d,b,s),u+=Se(t,n,a,d,b,r);const l=(t.length-1)/2,p=Math.abs(n-l)+Math.abs(a-l);return i*1.08+u+Math.max(0,12-p)}function Cn(t,n="O",a="X"){const s=t.length,r=Math.floor(s/2);let i=!1;for(let d=0;d<s&&!i;d++)for(let b=0;b<s;b++)if(t[d][b]!==null){i=!0;break}if(!i)return{r,c:r};const u=[];for(let d=0;d<s;d++)for(let b=0;b<s;b++){if(t[d][b]!==null)continue;let L=!1;for(let P=-2;P<=2&&!L;P++)for(let I=-2;I<=2;I++){const A=d+P,M=b+I;if(A>=0&&A<s&&M>=0&&M<s&&t[A][M]!==null){L=!0;break}}L&&u.push({r:d,c:b})}let l=u[0]||{r,c:r},p=-1;for(const{r:d,c:b}of u){if(t[d][b]=n,Ht(t,d,b,n))return t[d][b]=null,{r:d,c:b};if(t[d][b]=null,t[d][b]=a,Ht(t,d,b,a))return t[d][b]=null,{r:d,c:b};t[d][b]=null;const L=An(t,d,b,n,a);L>p&&(p=L,l={r:d,c:b})}return l}var xe;(function(t){t[t.NONE=0]="NONE",t[t.TOUCH_ID=1]="TOUCH_ID",t[t.FACE_ID=2]="FACE_ID",t[t.FINGERPRINT=3]="FINGERPRINT",t[t.FACE_AUTHENTICATION=4]="FACE_AUTHENTICATION",t[t.IRIS_AUTHENTICATION=5]="IRIS_AUTHENTICATION",t[t.MULTIPLE=6]="MULTIPLE"})(xe||(xe={}));var Ie;(function(t){t[t.UNKNOWN_ERROR=0]="UNKNOWN_ERROR",t[t.BIOMETRICS_UNAVAILABLE=1]="BIOMETRICS_UNAVAILABLE",t[t.USER_LOCKOUT=2]="USER_LOCKOUT",t[t.BIOMETRICS_NOT_ENROLLED=3]="BIOMETRICS_NOT_ENROLLED",t[t.USER_TEMPORARY_LOCKOUT=4]="USER_TEMPORARY_LOCKOUT",t[t.AUTHENTICATION_FAILED=10]="AUTHENTICATION_FAILED",t[t.APP_CANCEL=11]="APP_CANCEL",t[t.INVALID_CONTEXT=12]="INVALID_CONTEXT",t[t.NOT_INTERACTIVE=13]="NOT_INTERACTIVE",t[t.PASSCODE_NOT_SET=14]="PASSCODE_NOT_SET",t[t.SYSTEM_CANCEL=15]="SYSTEM_CANCEL",t[t.USER_CANCEL=16]="USER_CANCEL",t[t.USER_FALLBACK=17]="USER_FALLBACK"})(Ie||(Ie={}));const Ft=ht("NativeBiometric",{web:()=>Xt(()=>import("./web-BEDdsAcQ.js"),[],import.meta.url).then(t=>new t.NativeBiometricWeb)}),le="com.ketsat.baomat.zero",Pn="zero_vault_user";async function ne(){if(!R.isNativePlatform())return{available:!1,reason:"Chỉ hỗ trợ trên thiết bị Android/iOS."};try{const t=await Ft.isAvailable();return{available:!!(t!=null&&t.isAvailable),biometryType:t==null?void 0:t.biometryType,errorCode:t==null?void 0:t.errorCode}}catch(t){return{available:!1,reason:(t==null?void 0:t.message)||"Thiết bị không hỗ trợ sinh trắc học."}}}async function Me(t){if(!t)throw new Error("Không có mật khẩu/PIN để lưu.");await Ft.setCredentials({username:Pn,password:String(t),server:le})}async function Nn(){if(R.isNativePlatform())try{await Ft.deleteCredentials({server:le})}catch{}}async function On(){if(!R.isNativePlatform())return{ok:!1,cancelled:!0,reason:"Chỉ hỗ trợ trên thiết bị Android."};try{const t=await ne();if(!t.available)return{ok:!1,cancelled:!1,reason:t.reason||`Sinh trắc học chưa sẵn sàng (mã ${t.errorCode??"N/A"}).`};await Ft.verifyIdentity({reason:"Xác thực vân tay để mở khóa Zero",title:"Mở khóa Zero",subtitle:"Chạm cảm biến vân tay",negativeButtonText:"Dùng PIN / Mật khẩu",maxAttempts:5});const n=await Ft.getCredentials({server:le});return n!=null&&n.password?{ok:!0,secret:n.password}:{ok:!1,cancelled:!1,reason:"Chưa có dữ liệu vân tay. Hãy mở khóa bằng PIN/Mật khẩu rồi bật lại vân tay trong Cài đặt."}}catch(t){const n=(t==null?void 0:t.code)!=null?String(t.code):"",a=String((t==null?void 0:t.message)||t||"");return n==="16"||/cancel|negative|user|dismiss|abort/i.test(a)?{ok:!1,cancelled:!0,reason:"Đã chuyển sang nhập PIN / Mật khẩu."}:/no credentials|failed to get credentials/i.test(a)?{ok:!1,cancelled:!1,reason:"Dữ liệu vân tay chưa được lưu hoặc đã thay đổi. Hãy nhập PIN/Mật khẩu và bật lại vân tay trong Cài đặt."}:{ok:!1,cancelled:!1,reason:`Lỗi vân tay${n?" ("+n+")":""}: ${a||"Vui lòng nhập PIN / Mật khẩu."}`}}}const Fn=6e5,Dn=16,ae=12;function xt(t){const n=new Uint8Array(t),a=16384,s=[];for(let r=0;r<n.length;r+=a){const i=n.subarray(r,Math.min(r+a,n.length));let u="";for(let l=0;l<i.length;l++)u+=String.fromCharCode(i[l]);s.push(u)}return btoa(s.join(""))}function de(t){if(typeof FileReader<"u"&&typeof Blob<"u")return new Promise((r,i)=>{const u=new FileReader;u.onload=()=>{const l=u.result;if(typeof l!="string"){i(new Error("FileReader trả về dữ liệu không hợp lệ."));return}const p=l.indexOf(",");r(p>=0?l.slice(p+1):l)},u.onerror=()=>{var l;i(new Error("Lỗi FileReader khi chuyển đổi Base64: "+(((l=u.error)==null?void 0:l.message)||"Không rõ")))},u.readAsDataURL(new Blob([t],{type:"application/octet-stream"}))});const n=new Uint8Array(t),a=3*8192,s=[];for(let r=0;r<n.length;r+=a){const i=Math.min(r+a,n.length);let u="";for(let l=r;l<i;l++)u+=String.fromCharCode(n[l]);s.push(btoa(u))}return Promise.resolve(s.join(""))}function jt(t){const n=t.replace(/\s+/g,""),a=atob(n),s=a.length,r=new Uint8Array(s);for(let i=0;i<s;i++)r[i]=a.charCodeAt(i);return r.buffer}async function zt(t){const n=t.replace(/\s+/g,"");if(!n.length)return new ArrayBuffer(0);const a=n.endsWith("==")?2:n.endsWith("=")?1:0,s=Math.floor(n.length*3/4)-a,r=new Uint8Array(s),i=4*16384;let u=0;for(let l=0;l<n.length;l+=i){const p=n.slice(l,l+i),d=atob(p);for(let b=0;b<d.length;b++)r[u++]=d.charCodeAt(b)}return r.buffer}function qe(){return crypto.getRandomValues(new Uint8Array(Dn))}function _n(){return crypto.getRandomValues(new Uint8Array(ae))}async function ue(t,n){const a=new TextEncoder,s=await crypto.subtle.importKey("raw",a.encode(t),{name:"PBKDF2"},!1,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:n,iterations:Fn,hash:"SHA-256"},s,{name:"AES-GCM",length:256},!1,["encrypt","decrypt"])}async function he(t,n){const a=_n(),s=await crypto.subtle.encrypt({name:"AES-GCM",iv:a},t,n);return{iv:a,ciphertext:s}}async function pe(t,n,a){return crypto.subtle.decrypt({name:"AES-GCM",iv:n},t,a)}async function Xe(t,n){const a=new TextEncoder,{iv:s,ciphertext:r}=await he(t,a.encode(n));return{iv:xt(s),data:await de(r)}}async function Bn(t,n){const a=new Uint8Array(jt(n.iv)),s=await zt(n.data),r=await pe(t,a,s);return new TextDecoder().decode(r)}async function Rn(t,n){const{iv:a,ciphertext:s}=await he(t,n),r=new Uint8Array(a.byteLength+s.byteLength);return r.set(a,0),r.set(new Uint8Array(s),a.byteLength),de(r.buffer)}async function Un(t,n){const a=new Uint8Array(await zt(n)),s=a.slice(0,ae),r=a.slice(ae);return pe(t,s,r.buffer)}async function ze(){return crypto.subtle.generateKey({name:"AES-GCM",length:256},!0,["encrypt","decrypt"])}async function We(t,n){const a=await crypto.subtle.exportKey("raw",n),{iv:s,ciphertext:r}=await he(t,a);return{iv:xt(s),data:xt(r)}}async function Kn(t,n){const a=new Uint8Array(jt(n.iv)),s=jt(n.data),r=await pe(t,a,s);return crypto.subtle.importKey("raw",r,{name:"AES-GCM",length:256},!0,["encrypt","decrypt"])}function Hn(t=16){const n="ABCDEFGHIJKLMNOPQRSTUVWXYZ",a="abcdefghijklmnopqrstuvwxyz",s="0123456789",r="!@#$%^&*()-_=+[]{}|;:,.<>?",i=n+a+s+r,u=new Uint32Array(t);crypto.getRandomValues(u);let l=[n[u[0]%n.length],a[u[1]%a.length],s[u[2]%s.length],r[u[3]%r.length]];for(let d=4;d<t;d++)l.push(i[u[d]%i.length]);const p=new Uint32Array(l.length);crypto.getRandomValues(p);for(let d=l.length-1;d>0;d--){const b=p[d]%(d+1);[l[d],l[b]]=[l[b],l[d]]}return l.join("")}/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jn=[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vn=[["path",{d:"m12 19-7-7 7-7"}],["path",{d:"M19 12H5"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qn=[["path",{d:"M20 6 9 17l-5-5"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xn=[["path",{d:"m15 18-6-6 6-6"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zn=[["path",{d:"m9 18 6-6-6-6"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wn=[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gn=[["rect",{width:"12",height:"12",x:"2",y:"10",rx:"2",ry:"2"}],["path",{d:"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"}],["path",{d:"M6 18h.01"}],["path",{d:"M10 14h.01"}],["path",{d:"M15 6h.01"}],["path",{d:"M18 9h.01"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zn=[["path",{d:"M12 15V3"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["path",{d:"m7 10 5 5 5-5"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jn=[["path",{d:"M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"}],["circle",{cx:"18",cy:"16",r:"3"}],["circle",{cx:"6",cy:"19",r:"3"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qn=[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"}],["path",{d:"m2 2 20 20"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yn=[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{cx:"12",cy:"12",r:"3"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ta=[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{d:"M10 9H8"}],["path",{d:"M16 13H8"}],["path",{d:"M16 17H8"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ea=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 3v18"}],["path",{d:"M3 7.5h4"}],["path",{d:"M3 12h18"}],["path",{d:"M3 16.5h4"}],["path",{d:"M17 3v18"}],["path",{d:"M17 7.5h4"}],["path",{d:"M17 16.5h4"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const na=[["path",{d:"M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"}],["path",{d:"M14 13.12c0 2.38 0 6.38-1 8.88"}],["path",{d:"M17.29 21.02c.12-.6.43-2.3.5-3.02"}],["path",{d:"M2 12a10 10 0 0 1 18-6"}],["path",{d:"M2 16h.01"}],["path",{d:"M21.8 16c.2-2 .131-5.354 0-6"}],["path",{d:"M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"}],["path",{d:"M8.65 22c.21-.66.45-1.32.57-2"}],["path",{d:"M9 6.8a6 6 0 0 1 9 5.2v2"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aa=[["path",{d:"M2 13h8"}],["path",{d:"M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1"}],["path",{d:"m7 16 3-3-3-3"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sa=[["path",{d:"M12 10v6"}],["path",{d:"M9 13h6"}],["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ia=[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ra=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"M3 15h18"}],["path",{d:"M9 3v18"}],["path",{d:"M15 3v18"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oa=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["circle",{cx:"9",cy:"9",r:"2"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ca=[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const la=[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const da=[["path",{d:"M13 21h8"}],["path",{d:"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ua=[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ha=[["path",{d:"M5 12h14"}],["path",{d:"M12 5v14"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pa=[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],["path",{d:"M8 16H3v5"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ma=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fa=[["path",{d:"m21 21-4.34-4.34"}],["circle",{cx:"11",cy:"11",r:"8"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ga=[["path",{d:"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"}],["circle",{cx:"12",cy:"12",r:"3"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ba=[["circle",{cx:"18",cy:"5",r:"3"}],["circle",{cx:"6",cy:"12",r:"3"}],["circle",{cx:"18",cy:"19",r:"3"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const va=[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m9 12 2 2 4-4"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ya=[["rect",{x:"6",y:"2",width:"12",height:"20",rx:"2",ry:"2"}],["path",{d:"M12 18h.01"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wa=[["path",{d:"M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344"}],["path",{d:"m9 11 3 3L22 4"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ka=[["path",{d:"M10 11v6"}],["path",{d:"M14 11v6"}],["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"}],["path",{d:"M3 6h18"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ea=[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"}],["path",{d:"M12 9v4"}],["path",{d:"M12 17h.01"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $a=[["path",{d:"M9 14 4 9l5-5"}],["path",{d:"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const La=[["path",{d:"M12 3v12"}],["path",{d:"m17 8-5-5-5 5"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}]];/**
 * @license lucide v1.94.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ta=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]],Sa={Activity:jn,KeyRound:ca,FileText:ta,Image:oa,Film:ea,Folder:ia,FolderInput:aa,FolderPlus:sa,Grid3X3:ra,Settings:ga,Download:Zn,Edit3:da,Lock:la,Plus:ha,CheckSquare:wa,Trash2:ka,Share2:ba,ShieldCheck:va,Smartphone:ya,Search:fa,Eye:Yn,EyeOff:Qn,Copy:Wn,Fingerprint:na,ArrowLeft:Vn,X:Ta,ChevronLeft:Xn,ChevronRight:zn,Play:ua,Music:Jn,Check:qn,AlertTriangle:Ea,RefreshCw:pa,RotateCcw:ma,Undo2:$a,Upload:La,Dices:Gn};function Ge([t,n={},a=[]]){const s=Object.entries(n).filter(([i])=>i!=="key").map(([i,u])=>`${i}="${String(u).replace(/"/g,"&quot;")}"`).join(" "),r=Array.isArray(a)?a.map(Ge).join(""):"";return`<${t}${s?" "+s:""}>${r}</${t}>`}function g(t,n=18,a=""){const s=Sa[t];if(!s)return"";const r=s.map(Ge).join("");return`<svg class="lucide-icon${a?" "+a:""}" xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${r}</svg>`}const pt=ht("MediaVault"),Ze="zero_auto_delete_original";function se(t=null){const n=localStorage.getItem(Ze);return n!==null?n!=="false":t&&typeof t.autoDeleteOriginal=="boolean"?t.autoDeleteOriginal:!0}function xa(t){localStorage.setItem(Ze,t?"true":"false")}async function Ia(){return pt.pickMedia()}async function Ma(t,n="",a=""){const s=await pt.readMediaBase64({uri:t,name:n,mimeType:a});if(!(s!=null&&s.data))throw new Error("Không đọc được dữ liệu từ tệp gốc.");return{buffer:await zt(s.data),convertedMime:s.convertedMime||"",convertedExt:s.convertedExt||""}}async function Aa({id:t,uri:n,filePath:a,name:s}){if(!R.isNativePlatform())return null;try{return await pt.backupHiddenOriginal({id:t,uri:n,filePath:a,name:s})}catch{return null}}async function Ca(t){return!R.isNativePlatform()||!t||!t.length?{deletedCount:0,failedCount:0,errorReason:"",mode:"none"}:pt.deleteMediaBatch({items:t})}async function Ae({hiddenFileName:t,originalPath:n,name:a,mimeType:s}){return!R.isNativePlatform()||!t?{restored:!1}:pt.restoreOriginalToGallery({hiddenFileName:t,originalPath:n,name:a,mimeType:s})}async function Ut(t){if(!(!R.isNativePlatform()||!t))try{await pt.purgeHiddenOriginal({hiddenFileName:t})}catch{}}async function Pa(){if(!R.isNativePlatform())return{granted:!1,sdkInt:0,unsupported:!0};try{return await pt.hasAllFilesAccess()}catch{return{granted:!1,sdkInt:0}}}async function Na(){return R.isNativePlatform()?pt.openAllFilesAccessSettings():{opened:!1}}var H;(function(t){t.Documents="DOCUMENTS",t.Data="DATA",t.Library="LIBRARY",t.Cache="CACHE",t.External="EXTERNAL",t.ExternalStorage="EXTERNAL_STORAGE"})(H||(H={}));var et;(function(t){t.UTF8="utf8",t.ASCII="ascii",t.UTF16="utf16"})(et||(et={}));const j=ht("Filesystem",{web:()=>Xt(()=>import("./web-Dode1yMm.js"),[],import.meta.url).then(t=>new t.FilesystemWeb)}),Lt="vault_meta.json",st="vault_data.enc",Rt="decoy_data.enc",wt="vault_files",W=()=>R.isNativePlatform();function ct(t){return t?typeof t=="string"?t:t.message||t.errorMessage||JSON.stringify(t):"Lỗi không xác định"}const Oa="KetSatVaultDB",ut="files";function me(){return new Promise((t,n)=>{const a=indexedDB.open(Oa,1);a.onupgradeneeded=()=>{a.result.objectStoreNames.contains(ut)||a.result.createObjectStore(ut)},a.onsuccess=()=>t(a.result),a.onerror=()=>n(a.error)})}async function Je(t,n){const a=await me();return new Promise((s,r)=>{const i=a.transaction(ut,"readwrite");i.objectStore(ut).put(n,t),i.oncomplete=()=>s(),i.onerror=()=>r(i.error)})}async function fe(t){const n=await me();return new Promise((a,s)=>{const i=n.transaction(ut,"readonly").objectStore(ut).get(t);i.onsuccess=()=>a(i.result??null),i.onerror=()=>s(i.error)})}async function Fa(t){const n=await me();return new Promise((a,s)=>{const r=n.transaction(ut,"readwrite");r.objectStore(ut).delete(t),r.oncomplete=()=>a(),r.onerror=()=>s(r.error)})}async function Qe(){if(W())try{await j.mkdir({path:wt,directory:H.Data,recursive:!0})}catch{}}async function It(t,n=!0){if(W())try{const a=await j.stat({path:t,directory:H.Data});if(!a||typeof a.size=="number"&&a.size<=0)throw new Error(`Tệp "${t}" rỗng hoặc chưa được ghi xuống bộ nhớ.`);return a}catch(a){throw new Error(`Xác minh tệp "${t}" thất bại: ${ct(a)}`)}else if(n){const a=await fe(t);if(!a||a.length===0)throw new Error(`Tệp "${t}" không tồn tại trong IndexedDB sau khi ghi.`)}else{const a=localStorage.getItem(t);if(!a||a.length===0)throw new Error(`Dữ liệu "${t}" không tồn tại trong localStorage sau khi ghi.`)}}async function Ye(){if(W())try{const t=await j.readFile({path:Lt,directory:H.Data,encoding:et.UTF8});return JSON.parse(t.data)}catch{return null}else{const t=localStorage.getItem(Lt);return t?JSON.parse(t):null}}async function lt(t){const n=JSON.stringify(t);try{W()?(await j.writeFile({path:Lt,data:n,directory:H.Data,encoding:et.UTF8,recursive:!0}),await It(Lt,!1)):localStorage.setItem(Lt,n)}catch(a){throw new Error(`Không thể lưu thông tin Zero (${Lt}): ${ct(a)}`)}}async function Da(t,n){try{const a=await Xe(t,JSON.stringify(n)),s=JSON.stringify(a);W()?(await j.writeFile({path:st,data:s,directory:H.Data,encoding:et.UTF8,recursive:!0}),await It(st,!1)):localStorage.setItem(st,s)}catch(a){throw new Error(`Không thể lưu danh sách dữ liệu Zero (${st}): ${ct(a)}`)}}async function _a(t){let n=null;try{W()?n=(await j.readFile({path:st,directory:H.Data,encoding:et.UTF8})).data:n=localStorage.getItem(st)}catch(r){throw new Error(`Không thể đọc dữ liệu Zero (${st}): ${ct(r)}`)}if(!n)return null;const a=JSON.parse(n),s=await Bn(t,a);return JSON.parse(s)}async function Ba(t,n){try{const a=await Xe(t,JSON.stringify(n)),s=JSON.stringify(a);W()?(await j.writeFile({path:Rt,data:s,directory:H.Data,encoding:et.UTF8,recursive:!0}),await It(Rt,!1)):localStorage.setItem(Rt,s)}catch(a){throw new Error(`Không thể lưu dữ liệu phụ (${Rt}): ${ct(a)}`)}}async function Ce(t,n,a){const s=`${wt}/${n}.enc`;let r;try{r=await Rn(t,a)}catch(i){throw new Error(`Lỗi mã hóa tệp: ${ct(i)}`)}try{W()?(await Qe(),await j.writeFile({path:s,data:r,directory:H.Data,encoding:et.UTF8,recursive:!0})):await Je(s,r)}catch(i){throw new Error(`Lỗi ghi tệp mã hóa (${s}): ${ct(i)}`)}await It(s,!0)}async function bt(t,n){const a=`${wt}/${n}.enc`;let s=null;try{W()?s=(await j.readFile({path:a,directory:H.Data,encoding:et.UTF8})).data:s=await fe(a)}catch(r){throw new Error(`Không thể đọc tệp mã hóa (${a}): ${ct(r)}`)}if(!s)throw new Error(`Không tìm thấy tệp mã hóa (${a}).`);try{return await Un(t,s)}catch(r){throw new Error(`Không thể giải mã tệp (${a}): ${ct(r)}`)}}async function vt(t){const n=`${wt}/${t}.enc`;if(W())try{await j.deleteFile({path:n,directory:H.Data})}catch{}else await Fa(n)}async function Ra(t){const n=await j.readFile({path:t});if(!(n!=null&&n.data))throw new Error("Không đọc được dữ liệu từ tệp gốc trên thiết bị.");return zt(n.data)}async function Ua(t){if(!W()||!t)return{deleted:!1};try{return await j.deleteFile({path:t}),{deleted:!0}}catch(n){return{deleted:!1,error:ct(n)}}}async function Nt(t,n,a="application/octet-stream"){try{if(W()){const s=await de(n),r=`Download/KetSatBaoMat/${t}`;try{await j.mkdir({path:"Download/KetSatBaoMat",directory:H.ExternalStorage,recursive:!0})}catch{}return await j.writeFile({path:r,data:s,directory:H.ExternalStorage,recursive:!0}),r}else{const s=new Blob([n],{type:a}),r=URL.createObjectURL(s),i=document.createElement("a");return i.href=r,i.download=t,document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(r),t}}catch(s){throw new Error(`Lỗi xuất tệp "${t}": ${ct(s)}`)}}async function Pe(t){const n=await Ye();let a=null;W()?a=(await j.readFile({path:st,directory:H.Data,encoding:et.UTF8})).data:a=localStorage.getItem(st);const s={},r=[...t.media||[],...t.docs||[]];for(const d of r){const b=`${wt}/${d.id}.enc`;if(W())try{const L=await j.readFile({path:b,directory:H.Data,encoding:et.UTF8});s[d.id]=L.data}catch{}else{const L=await fe(b);L&&(s[d.id]=L)}}const i={version:1,exportedAt:new Date().toISOString(),meta:n,dataEnc:a,files:s},u=JSON.stringify(i),l=new TextEncoder,p=`zero-backup-${new Date().toISOString().slice(0,10)}.vault`;return Nt(p,l.encode(u).buffer,"application/json")}async function Ne(t){const n=JSON.parse(t);if(!n||!n.meta||!n.dataEnc)throw new Error("File .vault không hợp lệ.");if(await lt(n.meta),W()){await j.writeFile({path:st,data:n.dataEnc,directory:H.Data,encoding:et.UTF8,recursive:!0}),await It(st,!1),await Qe();for(const[a,s]of Object.entries(n.files||{})){const r=`${wt}/${a}.enc`;await j.writeFile({path:r,data:s,directory:H.Data,encoding:et.UTF8,recursive:!0}),await It(r,!0)}}else{localStorage.setItem(st,n.dataEnc);for(const[a,s]of Object.entries(n.files||{}))await Je(`${wt}/${a}.enc`,s)}}const Ka="__capgo_keep_url_path_after_reload",Yt="__capgo_history_stack__",Oe=100,Ha=typeof window<"u"&&typeof document<"u"&&typeof history<"u";if(Ha){const t=window;if(!t.__capgoHistoryPatched){t.__capgoHistoryPatched=!0;const n=()=>{try{if(t.__capgoKeepUrlPathAfterReload)return!0}catch{}try{return window.localStorage.getItem(Ka)==="1"}catch{return!1}},a=()=>{try{const w=window.sessionStorage.getItem(Yt);if(!w)return{stack:[],index:-1};const S=JSON.parse(w);return!S||!Array.isArray(S.stack)||typeof S.index!="number"?{stack:[],index:-1}:S}catch{return{stack:[],index:-1}}},s=(w,S)=>{try{window.sessionStorage.setItem(Yt,JSON.stringify({stack:w,index:S}))}catch{}},r=()=>{try{window.sessionStorage.removeItem(Yt)}catch{}},i=w=>{try{const S=w??window.location.href,$=new URL(S instanceof URL?S.toString():S,window.location.href);return`${$.pathname}${$.search}${$.hash}`}catch{return null}},u=(w,S)=>{if(w.length<=Oe)return{stack:w,index:S};const $=w.length-Oe,k=w.slice($),N=Math.max(0,S-$);return{stack:k,index:N}},l=w=>{document.readyState==="complete"||document.readyState==="interactive"?w():window.addEventListener("DOMContentLoaded",w,{once:!0})};let p=!1,d=!1,b=!1;const L=()=>{if(!p)return;const w=a(),S=i();if(S){if(w.stack.length===0){w.stack.push(S),w.index=0,s(w.stack,w.index);return}(w.index<0||w.index>=w.stack.length)&&(w.index=w.stack.length-1),w.stack[w.index]!==S&&(w.stack[w.index]=S,s(w.stack,w.index))}},P=(w,S)=>{if(!p||d)return;const $=i(w);if(!$)return;let{stack:k,index:N}=a();k.length===0?(k.push($),N=k.length-1):S?((N<0||N>=k.length)&&(N=k.length-1),k[N]=$):N>=k.length-1?(k.push($),N=k.length-1):(k=k.slice(0,N+1),k.push($),N=k.length-1),{stack:k,index:N}=u(k,N),s(k,N)},I=()=>{if(!p||d)return;const w=a();if(w.stack.length===0){L();return}const S=w.index>=0&&w.index<w.stack.length?w.index:w.stack.length-1,$=i();if(w.stack.length===1&&$===w.stack[0])return;const k=w.stack[0];if(!k)return;d=!0;try{history.replaceState(history.state,document.title,k);for(let Z=1;Z<w.stack.length;Z+=1)history.pushState(history.state,document.title,w.stack[Z])}catch{d=!1;return}d=!1;const N=w.stack.length-1,Q=S-N;Q!==0?history.go(Q):(history.replaceState(history.state,document.title,w.stack[S]),window.dispatchEvent(new PopStateEvent("popstate")))},A=()=>{!p||b||(b=!0,l(()=>{b=!1,I()}))};let M=null,C=null;const z=()=>{if(!p||d)return;const w=i();if(!w)return;const S=a(),$=S.stack.lastIndexOf(w);$>=0?S.index=$:(S.stack.push(w),S.index=S.stack.length-1);const k=u(S.stack,S.index);s(k.stack,k.index)},V=()=>{M&&C||(M=history.pushState,C=history.replaceState,history.pushState=function(S,$,k){const N=M==null?void 0:M.call(history,S,$,k);return P(k,!1),N},history.replaceState=function(S,$,k){const N=C==null?void 0:C.call(history,S,$,k);return P(k,!0),N},window.addEventListener("popstate",z))},G=()=>{M&&(history.pushState=M,M=null),C&&(history.replaceState=C,C=null),window.removeEventListener("popstate",z)},it=w=>{if(p===w){p&&(L(),A());return}p=w,p?(V(),L(),A()):(G(),r())};window.addEventListener("CapacitorUpdaterKeepUrlPathAfterReload",w=>{var S;const $=w,k=(S=$==null?void 0:$.detail)===null||S===void 0?void 0:S.enabled;typeof k=="boolean"?(t.__capgoKeepUrlPathAfterReload=k,it(k)):(t.__capgoKeepUrlPathAfterReload=!0,it(!0))}),it(n())}}var Fe;(function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.UPDATE_NOT_AVAILABLE=1]="UPDATE_NOT_AVAILABLE",t[t.UPDATE_AVAILABLE=2]="UPDATE_AVAILABLE",t[t.UPDATE_IN_PROGRESS=3]="UPDATE_IN_PROGRESS"})(Fe||(Fe={}));var De;(function(t){t[t.UNKNOWN=0]="UNKNOWN",t[t.PENDING=1]="PENDING",t[t.DOWNLOADING=2]="DOWNLOADING",t[t.INSTALLING=3]="INSTALLING",t[t.INSTALLED=4]="INSTALLED",t[t.FAILED=5]="FAILED",t[t.CANCELED=6]="CANCELED",t[t.DOWNLOADED=11]="DOWNLOADED"})(De||(De={}));var _e;(function(t){t[t.OK=0]="OK",t[t.CANCELED=1]="CANCELED",t[t.FAILED=2]="FAILED",t[t.NOT_AVAILABLE=3]="NOT_AVAILABLE",t[t.NOT_ALLOWED=4]="NOT_ALLOWED",t[t.INFO_MISSING=5]="INFO_MISSING"})(_e||(_e={}));const Ot=ht("CapacitorUpdater",{web:()=>Xt(()=>import("./web-g39CQGr4.js"),[],import.meta.url).then(t=>new t.CapacitorUpdaterWeb)}),tn="zero_ota_version",Kt="https://github.com/NgThien52/Zero/releases/latest/download/app-debug.apk",ja="https://ngthien52.github.io/Zero/version.json";let te=!1;async function Va(){if(R.isNativePlatform())try{await Ot.notifyAppReady()}catch{}}function en(t=null){return(t==null?void 0:t.apkUrl)||Kt}async function qa(){const t=`${ja}?t=${Date.now()}`;if(R.isNativePlatform()){const a=await Tn.get({url:t});if(a.status<200||a.status>=300)throw new Error(`HTTP ${a.status}`);return typeof a.data=="string"?JSON.parse(a.data):a.data}const n=await fetch(t);if(!n.ok)throw new Error(`HTTP ${n.status}`);return n.json()}async function Xa(){var n,a;let t=Number(localStorage.getItem(tn)||"0");try{const s=await Ot.current(),r=Number(((n=s==null?void 0:s.bundle)==null?void 0:n.versionName)||((a=s==null?void 0:s.bundle)==null?void 0:a.version)||0);Number.isFinite(r)&&r>t&&(t=r)}catch{}return t}async function ge(t=!1,n=null,a=null){const s=i=>{typeof n=="function"&&n(i)},r=i=>{typeof a=="function"&&a(i)};if(!R.isNativePlatform()){const i="Bạn đang dùng bản Web Preview (OTA chỉ chạy trên Android).";return t&&s(i),{updated:!1,message:i,apkUrl:Kt}}if(te)return{updated:!1,message:"Đang kiểm tra cập nhật...",apkUrl:Kt};te=!0;try{t&&s("Đang kiểm tra...");const i=await qa(),u=en(i),l=Number((i==null?void 0:i.version)||0),p=await Xa();if(!(i!=null&&i.url)||!(i!=null&&i.checksum)||!l||l<=p){const P="Bạn đang dùng bản mới nhất";return t&&s(P),{updated:!1,message:P,apkUrl:u,version:String(l||p)}}const d=`Đang tải bản cập nhật mới (v${l})...`;s(d),r(d);const b=await Ot.download({url:i.url,version:String(l),checksum:i.checksum});localStorage.setItem(tn,String(l));const L="Đang áp dụng bản cập nhật mới...";s(L),r(L),await Ot.set(b);try{await Ot.reload()}catch{window.location.reload()}return{updated:!0,message:`Đã cập nhật bản mới (v${l})!`,apkUrl:u,version:String(l)}}catch(i){const u="Lỗi kiểm tra cập nhật: "+((i==null?void 0:i.message)||String(i));return t&&s(u),{updated:!1,message:u,apkUrl:Kt}}finally{te=!1}}const za=30*1e3,Wa=400,nn=7*24*60*60*1e3,Ga={".jpg":"image/jpeg",".jpeg":"image/jpeg",".png":"image/png",".webp":"image/webp",".heic":"image/heic",".heif":"image/heif",".gif":"image/gif",".mp4":"video/mp4",".mov":"video/quicktime",".mkv":"video/x-matroska",".mp3":"audio/mpeg",".m4a":"audio/mp4",".wav":"audio/wav"};function Za(t=""){const n=t.lastIndexOf(".");return n>=0?t.slice(n).toLowerCase():""}function Ja(t=""){return/\.(heic|heif)$/i.test(t)?t.replace(/\.(heic|heif)$/i,".jpg"):t?`${t}.jpg`:"image.jpg"}function Wt(t,n){const a=Za(t.name),s=Ga[a]||"";let i=(t.type||"").trim().toLowerCase();(!i||i==="application/octet-stream")&&(i=s||"application/octet-stream");const l=i.startsWith("image/")||i.startsWith("video/")||i.startsWith("audio/")||!!s?"media":n||"docs";return{mime:i,category:l}}function Qa(t){return typeof t.arrayBuffer=="function"?t.arrayBuffer():new Promise((n,a)=>{const s=new FileReader;s.onload=()=>n(s.result),s.onerror=()=>{var r;return a(new Error("Không thể đọc tệp từ thiết bị: "+(((r=s.error)==null?void 0:r.message)||"Không rõ")))},s.readAsArrayBuffer(t)})}function an(t,n){return n==="pin"?/^\d{4,6}$/.test(t)?null:"Mã PIN phải gồm 4 đến 6 chữ số.":!t||t.length<6?"Mật khẩu phải có ít nhất 6 ký tự.":null}function be(){return{passwords:[],notes:[],media:[],docs:[],folders:{media:[],docs:[]},trash:{passwords:[],notes:[],media:[],docs:[]}}}function Ya(t){var n,a,s,r,i,u;return{passwords:(t==null?void 0:t.passwords)||[],notes:(t==null?void 0:t.notes)||[],media:(t==null?void 0:t.media)||[],docs:(t==null?void 0:t.docs)||[],folders:{media:((n=t==null?void 0:t.folders)==null?void 0:n.media)||[],docs:((a=t==null?void 0:t.folders)==null?void 0:a.docs)||[]},trash:{passwords:((s=t==null?void 0:t.trash)==null?void 0:s.passwords)||[],notes:((r=t==null?void 0:t.trash)==null?void 0:r.notes)||[],media:((i=t==null?void 0:t.trash)==null?void 0:i.media)||[],docs:((u=t==null?void 0:t.trash)==null?void 0:u.docs)||[]}}}const e={unlocked:!1,isDecoy:!1,key:null,isLegacyKey:!1,currentSecret:null,meta:null,activeTab:"passwords",vault:be(),clipboardTimer:null,pickingFile:!1,biometricAutoTriggered:!1,biometricInFlight:!1,allFilesAccessGranted:!1,biometricHardwareReady:!1,setupLockType:"password",settingsLockType:"password",revealedPasswordIds:new Set,selectionMode:{passwords:!1,notes:!1,media:!1,docs:!1},selectedIds:{passwords:new Set,notes:new Set,media:new Set,docs:new Set},trashView:{passwords:!1,notes:!1,media:!1,docs:!1},trashSelectedMedia:new Set,currentFolder:{media:null,docs:null},searchQuery:{passwords:"",notes:"",media:"",docs:""},healthReport:"",authError:"",caro:{board:je(),mode:"ai",turn:"X",winner:null,winLine:null,history:[],scores:{X:0,O:0}},lightbox:null,modal:null,toastMsg:"",toastTimer:null},tt=new Map,Tt=new Set;function ts(){for(const t of tt.values())t!=null&&t.url&&URL.revokeObjectURL(t.url);tt.clear(),Tt.clear()}function Vt(t){const n=tt.get(t);n!=null&&n.url&&URL.revokeObjectURL(n.url),tt.delete(t),Tt.delete(t)}function es(t){if(!Number.isFinite(t)||t<=0)return"";const n=Math.floor(t/60),a=Math.floor(t%60);return`${n}:${a.toString().padStart(2,"0")}`}const ve=document.getElementById("app");function E(t,n=3500){e.toastMsg=t,Be(),clearTimeout(e.toastTimer),e.toastTimer=setTimeout(()=>{e.toastMsg===t&&(e.toastMsg="",Be())},n)}function O(t,n){e.modal={type:"error",title:t,detail:n},y()}function Be(){let t=document.querySelector(".toast");if(!e.toastMsg){t&&t.remove();return}t||(t=document.createElement("div"),t.className="toast",document.body.appendChild(t)),t.textContent=e.toastMsg}function yt(t=""){e.unlocked=!1,e.isDecoy=!1,e.key=null,e.isLegacyKey=!1,e.currentSecret=null,e.vault=be(),e.revealedPasswordIds.clear(),e.selectionMode={passwords:!1,notes:!1,media:!1,docs:!1},e.selectedIds={passwords:new Set,notes:new Set,media:new Set,docs:new Set},e.trashView={passwords:!1,notes:!1,media:!1,docs:!1},e.trashSelectedMedia.clear(),e.currentFolder={media:null,docs:null},e.searchQuery={passwords:"",notes:"",media:"",docs:""},e.healthReport="",e.lightbox=null,e.modal=null,e.pickingFile=!1,e.biometricAutoTriggered=!1,ts(),y(),t&&E(t)}window.addEventListener("focus",()=>{e.pickingFile&&setTimeout(()=>{e.pickingFile=!1},1500)});document.addEventListener("visibilitychange",()=>{document.hidden&&e.unlocked&&!e.pickingFile&&yt("Đã tự động khóa khi thoát ra màn hình chính.")});let Re=!0;try{Sn.addListener("appStateChange",({isActive:t})=>{!t&&e.unlocked&&!e.pickingFile&&yt("Đã tự động khóa khi thoát ứng dụng."),t&&!Re&&ge(!1,null,n=>E(n,4e3)),Re=t})}catch{}let $t=0;window.addEventListener("devicemotion",t=>{var a,s;if(!e.unlocked||!((a=e.meta)!=null&&a.flipToLock)||e.pickingFile){$t=0;return}const n=(s=t==null?void 0:t.accelerationIncludingGravity)==null?void 0:s.z;if(typeof n=="number")if(n<-7.5){const r=Date.now();$t?r-$t>=300&&($t=0,yt("Đã khóa tức thì khi úp điện thoại.")):$t=r}else $t=0},{passive:!0});function F(t=""){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function ye(t){return t<1024?`${t} B`:t<1024*1024?`${(t/1024).toFixed(1)} KB`:`${(t/(1024*1024)).toFixed(1)} MB`}async function Ue(t){try{await navigator.clipboard.writeText(t),E("Đã sao chép! Tự động xóa clipboard sau 30 giây."),clearTimeout(e.clipboardTimer),e.clipboardTimer=setTimeout(async()=>{try{await navigator.clipboard.writeText("")}catch{}},za)}catch{E("Không thể truy cập clipboard.")}}async function ns(){var a;const t=Date.now();let n=!1;for(const s of["passwords","notes","media","docs"]){const r=[];for(const i of((a=e.vault.trash)==null?void 0:a[s])||[]){const u=i.deletedAt?new Date(i.deletedAt).getTime():t;t-u>=nn?((s==="media"||s==="docs")&&(await vt(i.id),i.hiddenFileName&&await Ut(i.hiddenFileName),s==="media"&&Vt(i.id)),n=!0):r.push(i)}e.vault.trash&&(e.vault.trash[s]=r)}n&&await X()}async function Pt(t,n){const a=new Set(n);e.vault.trash||(e.vault.trash={passwords:[],notes:[],media:[],docs:[]}),e.vault.trash[t]||(e.vault.trash[t]=[]);const s=new Date().toISOString(),r=[],i=[];for(const u of e.vault[t]||[])a.has(u.id)?(r.push({...u,deletedAt:s}),t==="media"&&Vt(u.id)):i.push(u);return e.vault[t]=i,e.vault.trash[t].unshift(...r),await X(),r.length}function ie(t){const n=Date.now()-new Date(t||Date.now()).getTime();return Math.max(1,Math.ceil((nn-n)/(24*60*60*1e3)))}async function X(){if(!e.key)throw new Error("Zero đang bị khóa (thiếu khóa mã hóa).");await(e.isDecoy?Ba(e.key,e.vault):Da(e.key,e.vault))}function re(t=!0){var n,a;e.caro={board:je(),mode:((n=e.caro)==null?void 0:n.mode)||"ai",turn:"X",winner:null,winLine:null,history:[],scores:t&&((a=e.caro)!=null&&a.scores)?e.caro.scores:{X:0,O:0}}}async function sn(t,n){const a=new TextEncoder,s=await crypto.subtle.digest("SHA-256",a.encode(`${t}:${n}`));return xt(s)}async function rn(t,n){const a=n.decoyHashes||[];if(a.length>0){const p=await sn(n.salt,t);if(a.some(d=>d.hash===p)){e.isDecoy=!0,e.key=null,e.isLegacyKey=!1,e.currentSecret=null,e.meta=n,e.authError="",re(!1),e.unlocked=!0,y();return}}const s=new Uint8Array(jt(n.salt)),r=await ue(t,s);let i=r,u=!0;n.wrappedDek&&(i=await Kn(r,n.wrappedDek),u=!1);const l=await _a(i);e.isDecoy=!1,e.key=i,e.isLegacyKey=u,e.currentSecret=t,e.meta=n,e.authError="",e.settingsLockType=n.lockType||"password",e.vault=Ya(l),e.unlocked=!0,await ns(),y()}async function Ke(t){if(!(!t||e.biometricInFlight||e.unlocked)){e.biometricInFlight=!0;try{const n=await On();if(n!=null&&n.ok&&n.secret){await rn(n.secret,t);return}const a=document.getElementById("master-pw");a&&a.focus(),n!=null&&n.reason&&!n.cancelled&&E(n.reason,5e3)}catch{const n=document.getElementById("master-pw");n&&n.focus(),E("Vui lòng nhập PIN / Mật khẩu để mở khóa.")}finally{e.biometricInFlight=!1}}}async function on(){var i,u;const t=await Ye();e.meta=t;const n=!t,a=n?e.setupLockType:t.lockType||"password",s=a==="pin",r=!!(!n&&t.biometricEnabled);ve.innerHTML=`
    <div class="auth-screen">
      <div class="auth-box">
        <div class="auth-logo"><img src="./zero-logo.png" alt="Zero" class="zero-logo-img" /></div>
        <h1 class="auth-title">Zero</h1>
        <p class="auth-desc">
          ${n?"Thiết lập khóa bảo vệ lần đầu. Dữ liệu được mã hóa AES-GCM 256-bit (PBKDF2 600.000 vòng).":"Nhập mã PIN 4 số"}
        </p>

        ${n?`
          <div class="segmented">
            <button type="button" class="segmented-btn ${s?"":"active"}" data-setup-type="password">Mật khẩu chữ + số</button>
            <button type="button" class="segmented-btn ${s?"active":""}" data-setup-type="pin">Mã PIN (4–6 số)</button>
          </div>
        `:""}

        <form id="auth-form">
          <div class="input-wrap">
            <input
              id="master-pw"
              class="input"
              type="password"
              ${n&&s?'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="••••"':'placeholder="••••"'}
              required
              autocomplete="current-password"
            />
            <button type="button" class="input-eye-btn" id="toggle-master-pw-eye" aria-label="Hiện/Ẩn">
              ${g("Eye",17)}
            </button>
          </div>
          ${n?`
            <input
              id="master-pw-confirm"
              class="input ${s?"pin-input":""}"
              type="password"
              ${s?'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="Nhập lại mã PIN"':'placeholder="Nhập lại Master Password"'}
              required
            />
          `:""}
          <div id="auth-error-msg" class="auth-error">${F(e.authError||"")}</div>
          <button type="submit" class="btn btn-primary btn-block" id="auth-submit">
            ${g("Lock",17)}
            <span>${n?"Tạo Zero":"Mở khóa"}</span>
          </button>
        </form>

        ${r?`
          <button type="button" class="btn btn-block" id="biometric-unlock-btn" style="margin-top: 10px;">
            ${g("Fingerprint",18)}
            <span>Quét vân tay để mở khóa</span>
          </button>
        `:""}
      </div>
    </div>
  `,(i=document.getElementById("toggle-master-pw-eye"))==null||i.addEventListener("click",l=>{const p=document.getElementById("master-pw"),d=l.currentTarget;if(!p)return;const b=p.type==="password";p.type=b?"text":"password",d.innerHTML=g(b?"EyeOff":"Eye",17)}),n&&document.querySelectorAll("[data-setup-type]").forEach(l=>{l.addEventListener("click",()=>{e.setupLockType=l.dataset.setupType,on()})}),document.getElementById("auth-form").addEventListener("submit",async l=>{l.preventDefault();const p=document.getElementById("auth-submit"),d=document.getElementById("master-pw").value;if(d)if(n){const b=document.getElementById("master-pw-confirm").value,L=an(d,a);if(L){E(L);return}if(d!==b){E("Xác nhận mật khẩu / mã PIN không khớp.");return}p.disabled=!0,p.innerHTML="<span>Đang khởi tạo...</span>";try{const P=qe(),I=await ue(d,P),A=await ze(),M=await We(I,A),C={salt:xt(P),iterations:6e5,lockType:a,wrappedDek:M,biometricEnabled:!1,autoExitOnFail:!0,autoDeleteOriginal:!0,flipToLock:!1,createdAt:new Date().toISOString()};await lt(C),e.meta=C,e.isDecoy=!1,e.key=A,e.isLegacyKey=!1,e.currentSecret=d,e.settingsLockType=a,e.vault=be(),await X(),e.unlocked=!0,y()}catch(P){E("Lỗi khởi tạo: "+((P==null?void 0:P.message)||String(P)),6e3),p.disabled=!1,p.innerHTML=`${g("Lock",17)}<span>Tạo Zero</span>`}}else{e.authError="",p.disabled=!0,p.innerHTML="<span>Đang giải mã...</span>";try{await rn(d,t)}catch{e.authError="Mã PIN không chính xác, vui lòng thử lại";const b=document.getElementById("auth-error-msg");b&&(b.textContent=e.authError),p.disabled=!1,p.innerHTML=`${g("Lock",17)}<span>Mở khóa</span>`}}}),(u=document.getElementById("biometric-unlock-btn"))==null||u.addEventListener("click",()=>{t&&Ke(t)}),r&&!e.biometricAutoTriggered&&(e.biometricAutoTriggered=!0,setTimeout(()=>{!e.unlocked&&!e.biometricInFlight&&Ke(t)},450))}function Mt(t,n){const a=e.searchQuery[t]||"";return`
    <div class="search-bar">
      <span class="search-icon">${g("Search",16)}</span>
      <input
        type="search"
        class="search-input"
        id="search-input-${t}"
        data-search-tab="${t}"
        value="${F(a)}"
        placeholder="${F(n)}"
      />
    </div>
  `}function Gt(t){var a;const n=(((a=e.vault.trash)==null?void 0:a[t])||[]).length;return`
    <button type="button" class="btn-trash-square" data-open-trash="${t}" aria-label="Thùng rác">
      ${g("Trash2",17)}
      ${n>0?`<span class="trash-badge">${n}</span>`:""}
    </button>
  `}function cn(t){var s;const n=((s=e.vault.folders)==null?void 0:s[t])||[],a=e.currentFolder[t];return`
    <div class="folder-bar">
      <button class="folder-chip ${a===null?"active":""}" data-select-folder="${t}:">
        ${g("Folder",14)}<span>Tất cả</span>
      </button>
      ${n.map(r=>`
        <button class="folder-chip ${a===r.id?"active":""}" data-select-folder="${t}:${r.id}">
          ${g("Folder",14)}<span>${F(r.name)}</span>
        </button>
      `).join("")}
      <button class="folder-chip" id="create-folder-btn-${t}">
        ${g("FolderPlus",14)}<span>Tạo thư mục</span>
      </button>
      ${a?`
        <button class="folder-chip" id="rename-folder-btn-${t}" title="Đổi tên">${g("Edit3",14)}</button>
        <button class="folder-chip" id="delete-folder-btn-${t}" title="Xóa thư mục" style="color:#F87171;">${g("Trash2",14)}</button>
      `:""}
    </div>
  `}function Zt(t){var r;const n=((r=e.vault.trash)==null?void 0:r[t])||[],a=(e.searchQuery[t]||"").trim().toLowerCase(),s=a?n.filter(i=>((i.name||i.title||"")+" "+(i.username||"")).toLowerCase().includes(a)):n;if(t==="media"){const i=e.trashSelectedMedia.size;return`
      <div class="toolbar">
        <div class="row">
          <button class="btn btn-sm btn-icon" data-close-trash="media" aria-label="Quay lại">${g("ArrowLeft",16)}</button>
          <strong>Thùng rác Media (${s.length})</strong>
        </div>
        ${s.length>0?`
          <button class="btn btn-sm" id="trash-media-select-all">
            ${g("CheckSquare",15)}<span>${i===s.length?"Bỏ chọn":"Chọn tất cả"}</span>
          </button>
        `:""}
      </div>
      ${Mt("media","Tìm trong thùng rác...")}
      ${i>0?`
        <div class="batch-bar" style="flex-direction:column;align-items:stretch;">
          <div style="font-size:0.8rem;font-weight:600;">Đã chọn ${i} mục</div>
          <div class="row-wrap">
            <button class="btn btn-sm" id="trash-media-restore-sel">${g("RotateCcw",15)}<span>Khôi phục</span></button>
            <button class="btn btn-primary btn-sm" id="trash-media-gallery-sel">${g("Eye",15)}<span>Xóa &amp; Hiện lại ở Bộ sưu tập</span></button>
            <button class="btn btn-danger btn-sm" id="trash-media-purge-sel">${g("Trash2",15)}<span>Xóa vĩnh viễn</span></button>
          </div>
        </div>
      `:""}
      ${s.length===0?'<div class="empty-state">Thùng rác Media đang trống.</div>':`
        <div class="trash-media-grid">
          ${s.map(u=>{const l=tt.get(u.id),p=e.trashSelectedMedia.has(u.id),d=ie(u.deletedAt);return`
              <div class="trash-media-cell ${p?"selected":""}" data-trash-media-id="${u.id}">
                ${qt(u,l,p,!0)}
                <span class="trash-days-badge">${d}d</span>
              </div>
            `}).join("")}
        </div>
      `}
    `}return`
    <div class="toolbar">
      <div class="row">
        <button class="btn btn-sm btn-icon" data-close-trash="${t}" aria-label="Quay lại">${g("ArrowLeft",16)}</button>
        <strong>Thùng rác (${s.length})</strong>
      </div>
      ${n.length>0?`
        <button class="btn btn-danger btn-sm" id="empty-trash-btn" data-empty-trash="${t}">
          ${g("Trash2",15)}<span>Dọn sạch</span>
        </button>
      `:""}
    </div>
    ${Mt(t,"Tìm trong thùng rác...")}
    <p class="card-sub" style="margin-bottom:10px;">Mục trong thùng rác sẽ tự động xóa vĩnh viễn sau 7 ngày.</p>
    ${s.length===0?'<div class="empty-state">Thùng rác đang trống.</div>':""}
    ${s.map(i=>`
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">${F(i.name||i.title)}</div>
            <div class="card-sub">${i.username?F(i.username)+" • ":i.size?ye(i.size)+" • ":""}Còn ${ie(i.deletedAt)} ngày</div>
          </div>
        </div>
        <div class="row-wrap">
          <button class="btn btn-sm" data-trash-restore="${t}:${i.id}">
            ${g("RotateCcw",15)}<span>Khôi phục</span>
          </button>
          ${t==="docs"?`
            <button class="btn btn-primary btn-sm" data-trash-gallery="${t}:${i.id}">
              ${g("Eye",15)}<span>Xóa &amp; Xuất ra máy</span>
            </button>
          `:""}
          <button class="btn btn-danger btn-sm" data-trash-purge="${t}:${i.id}">
            ${g("Trash2",15)}<span>Xóa vĩnh viễn</span>
          </button>
        </div>
      </div>
    `).join("")}
  `}function as(){if(e.trashView.passwords)return Zt("passwords");const t=(e.searchQuery.passwords||"").trim().toLowerCase(),n=e.vault.passwords,a=t?n.filter(i=>(i.title||"").toLowerCase().includes(t)||(i.username||"").toLowerCase().includes(t)):n,s=e.selectionMode.passwords,r=e.selectedIds.passwords;return`
    <div class="toolbar">
      <strong>Mật khẩu (${a.length})</strong>
      <div class="row">
        ${n.length>0?`
          <button class="btn btn-sm" id="toggle-select-passwords-btn">
            ${g("CheckSquare",16)}<span>${s?"Xong":"Chọn"}</span>
          </button>
        `:""}
        ${Gt("passwords")}
        <button class="btn btn-primary btn-sm" id="add-pw-btn">${g("Plus",16)}<span>Thêm mới</span></button>
      </div>
    </div>
    ${Mt("passwords","Tìm tài khoản, dịch vụ...")}
    ${s?`
      <div class="batch-bar">
        <span style="font-size:0.82rem;font-weight:600;">Đã chọn ${r.size}</span>
        <div class="row">
          <button class="btn btn-sm" data-batch-all="passwords">${r.size===a.length&&a.length>0?"Bỏ chọn":"Tất cả"}</button>
          <button class="btn btn-danger btn-sm" data-batch-del="passwords" ${r.size===0?"disabled":""}>${g("Trash2",15)}<span>Xóa (${r.size})</span></button>
        </div>
      </div>
    `:""}
    ${a.length===0?'<div class="empty-state">Chưa có mật khẩu nào phù hợp.</div>':""}
    ${a.map(i=>{const u=e.revealedPasswordIds.has(i.id),l=r.has(i.id);return`
        <div class="card selectable ${l?"selected":""}" data-longpress="passwords:${i.id}">
          <div class="card-header">
            <div>
              <div class="card-title">${F(i.title)}</div>
              <div class="card-sub">${F(i.username)}</div>
            </div>
            ${s?`<span class="card-select-pill">${l?g("Check",13):""}</span>`:`<button class="btn btn-danger btn-sm btn-icon" data-del-pw="${i.id}" aria-label="Xóa">${g("Trash2",16)}</button>`}
          </div>
          ${s?"":`
            ${u?`<div class="pw-reveal-box"><span>${F(i.password)}</span></div>`:""}
            <div class="row-wrap">
              <button class="btn btn-sm" data-toggle-pw="${i.id}">${g(u?"EyeOff":"Eye",16)}<span>${u?"Ẩn":"Xem"}</span></button>
              <button class="btn btn-sm" data-copy-user="${i.id}">${g("Copy",16)}<span>Copy TK</span></button>
              <button class="btn btn-primary btn-sm" data-copy-pw="${i.id}">${g("Copy",16)}<span>Copy MK (30s)</span></button>
            </div>
          `}
        </div>
      `}).join("")}
  `}function ss(){if(e.trashView.notes)return Zt("notes");const t=(e.searchQuery.notes||"").trim().toLowerCase(),n=e.vault.notes,a=t?n.filter(i=>(i.title||"").toLowerCase().includes(t)||(i.content||"").toLowerCase().includes(t)):n,s=e.selectionMode.notes,r=e.selectedIds.notes;return`
    <div class="toolbar">
      <strong>Ghi chú mật (${a.length})</strong>
      <div class="row">
        ${n.length>0?`
          <button class="btn btn-sm" id="toggle-select-notes-btn">
            ${g("CheckSquare",16)}<span>${s?"Xong":"Chọn"}</span>
          </button>
        `:""}
        ${Gt("notes")}
        <button class="btn btn-primary btn-sm" id="add-note-btn">${g("Plus",16)}<span>Thêm mới</span></button>
      </div>
    </div>
    ${Mt("notes","Tìm tiêu đề, nội dung ghi chú...")}
    ${s?`
      <div class="batch-bar">
        <span style="font-size:0.82rem;font-weight:600;">Đã chọn ${r.size}</span>
        <div class="row">
          <button class="btn btn-sm" data-batch-all="notes">${r.size===a.length&&a.length>0?"Bỏ chọn":"Tất cả"}</button>
          <button class="btn btn-danger btn-sm" data-batch-del="notes" ${r.size===0?"disabled":""}>${g("Trash2",15)}<span>Xóa (${r.size})</span></button>
        </div>
      </div>
    `:""}
    ${a.length===0?'<div class="empty-state">Chưa có ghi chú nào phù hợp.</div>':""}
    ${a.map(i=>{const u=r.has(i.id);return`
        <div class="card selectable ${u?"selected":""}" data-longpress="notes:${i.id}">
          <div class="card-header">
            <div class="card-title">${F(i.title)}</div>
            ${s?`<span class="card-select-pill">${u?g("Check",13):""}</span>`:`<button class="btn btn-danger btn-sm btn-icon" data-del-note="${i.id}" aria-label="Xóa">${g("Trash2",16)}</button>`}
          </div>
          <div class="card-sub" style="white-space: pre-wrap;">${F(i.content)}</div>
        </div>
      `}).join("")}
  `}function dt(){const t=e.currentFolder.media,n=(e.searchQuery.media||"").trim().toLowerCase();return e.vault.media.filter(a=>!(t&&a.folderId!==t||n&&!(a.name||"").toLowerCase().includes(n)))}function qt(t,n,a=null,s=!1){const{mime:r}=Wt({name:t.name,type:t.mime},"media"),i=a!==null?a:e.selectedIds.media.has(t.id),l=s||e.selectionMode.media?`<div class="media-select-check">${i?g("Check",14):""}</div>`:"";return n?r.startsWith("image/")?`<img class="media-thumb" src="${n.url}" alt="${F(t.name)}" loading="lazy" />${l}`:r.startsWith("video/")?`
      <video class="media-thumb" src="${n.url}#t=0.1" muted playsinline preload="metadata" data-video-thumb="${t.id}"></video>
      <div class="media-video-badge" data-video-badge="${t.id}">${g("Play",11)}${n.duration?"<span>"+n.duration+"</span>":""}</div>
      ${l}
    `:`
    <div class="media-thumb-placeholder">
      ${g("Music",24)}
      <span>${F(t.name)}</span>
    </div>
    ${l}
  `:`
      <div class="media-thumb-placeholder">
        ${r.startsWith("video/")?g("Film",22):r.startsWith("audio/")?g("Music",22):g("Image",22)}
        <span>Đang tải...</span>
      </div>
      ${l}
    `}async function oe(t){if(tt.has(t.id))return tt.get(t.id);if(!e.unlocked||!e.key)throw new Error("Zero đang bị khóa.");const n=await bt(e.key,t.id),{mime:a}=Wt({name:t.name,type:t.mime},"media"),s=new Blob([n],{type:a}),i={url:URL.createObjectURL(s),mime:a,duration:""};return tt.set(t.id,i),i}function is(){var a;if(!e.unlocked||e.activeTab!=="media")return;const t=e.trashView.media,n=t?((a=e.vault.trash)==null?void 0:a.media)||[]:dt();for(const s of n)tt.has(s.id)||Tt.has(s.id)||(Tt.add(s.id),oe(s).then(r=>{if(Tt.delete(s.id),!e.unlocked||e.activeTab!=="media")return;const i=t?`.trash-media-cell[data-trash-media-id="${s.id}"]`:`.media-cell[data-media-id="${s.id}"]`,u=document.querySelector(i);if(u){if(t){const p=ie(s.deletedAt),d=e.trashSelectedMedia.has(s.id);u.innerHTML=`${qt(s,r,d,!0)}<span class="trash-days-badge">${p}d</span>`}else u.innerHTML=qt(s,r);const l=u.querySelector(`video[data-video-thumb="${s.id}"]`);l&&l.addEventListener("loadedmetadata",()=>{const p=es(l.duration);if(p){r.duration=p;const d=u.querySelector(`[data-video-badge="${s.id}"]`);d&&(d.innerHTML=`${g("Play",11)}<span>${p}</span>`)}},{once:!0})}}).catch(()=>{Tt.delete(s.id)}))}function rs(){if(e.trashView.media)return Zt("media");const t=dt(),n=e.selectionMode.media,a=e.selectedIds.media,s=a.size,r=R.isNativePlatform();return`
    <div class="toolbar">
      <strong>Media (${t.length})</strong>
      <div class="row">
        ${e.vault.media.length>0?`
          <button class="btn btn-sm" id="toggle-select-media-btn">
            ${g("CheckSquare",16)}
            <span>${n?"Xong":"Chọn"}</span>
          </button>
        `:""}
        ${Gt("media")}
        ${r?`
          <button class="btn btn-primary btn-sm" id="native-add-media-btn">${g("Plus",16)}<span>Thêm mới</span></button>
        `:`
          <label class="btn btn-primary btn-sm" style="cursor:pointer;">
            ${g("Plus",16)}<span>Thêm mới</span>
            <input type="file" id="add-media-input" accept="image/*,video/*,audio/*,.jpg,.jpeg,.png,.webp,.heic,.heif,.gif,.mp4,.mov,.mkv,.mp3,.m4a,.wav" multiple style="display:none;" />
          </label>
        `}
      </div>
    </div>

    ${Mt("media","Tìm tên ảnh, video, âm thanh...")}
    ${cn("media")}

    ${n?`
      <div class="batch-bar">
        <span style="font-size:0.8rem;font-weight:600;">Đã chọn ${s}</span>
        <div class="row-wrap">
          <button class="btn btn-sm" data-batch-all="media">${s===t.length&&t.length>0?"Bỏ chọn":"Tất cả"}</button>
          <button class="btn btn-sm" data-batch-move="media" ${s===0?"disabled":""}>${g("FolderInput",15)}<span>Chuyển</span></button>
          <button class="btn btn-danger btn-sm" data-batch-del="media" ${s===0?"disabled":""}>${g("Trash2",15)}<span>Xóa</span></button>
        </div>
      </div>
    `:""}

    ${t.length===0?'<div class="empty-state">Chưa có Ảnh, Video hoặc Âm thanh nào trong mục này.</div>':`
      <div class="media-grid">
        ${t.map(i=>{const u=tt.get(i.id);return`
            <div class="media-cell ${a.has(i.id)?"selected":""}" data-media-id="${i.id}">
              ${qt(i,u)}
            </div>
          `}).join("")}
      </div>
    `}
  `}function os(){if(!e.lightbox)return"";const t=dt(),n=e.lightbox.index,a=t[n];if(!a)return"";const s=tt.get(a.id),{mime:r}=Wt({name:a.name,type:a.mime},"media");let i='<div class="empty-state" style="color:#fff;">Đang giải mã...</div>';return s&&(r.startsWith("image/")?i=`<img class="lightbox-media" src="${s.url}" alt="${F(a.name)}" />`:r.startsWith("video/")?i=`<video class="lightbox-media" src="${s.url}" controls autoplay playsinline></video>`:r.startsWith("audio/")?i=`
        <div style="width:90%;max-width:420px;text-align:center;color:#fff;">
          <div style="margin-bottom:14px;color:var(--gold);">${g("Music",48)}</div>
          <audio style="width:100%;" src="${s.url}" controls autoplay></audio>
        </div>
      `:i=`<div class="empty-state" style="color:#fff;">Không hỗ trợ xem trực tiếp (${F(r)}).</div>`),`
    <div class="lightbox" id="lightbox-root">
      <div class="lightbox-top">
        <button class="btn btn-sm btn-icon" id="lb-close-btn" aria-label="Đóng">${g("X",18)}</button>
        <div class="lightbox-title">${F(a.name)}</div>
        <div class="lightbox-counter">${n+1} / ${t.length}</div>
      </div>
      <div class="lightbox-stage" id="lb-stage">
        ${n>0?`<button class="lightbox-nav prev" id="lb-prev-btn" aria-label="Trước">${g("ChevronLeft",22)}</button>`:""}
        ${i}
        ${n<t.length-1?`<button class="lightbox-nav next" id="lb-next-btn" aria-label="Tiếp">${g("ChevronRight",22)}</button>`:""}
      </div>
      <div class="lightbox-bottom">
        <button class="lightbox-action-btn danger" id="lb-delete-btn">${g("Trash2",17)}<span>Xóa khỏi Zero</span></button>
      </div>
    </div>
  `}function ln(){const t=e.currentFolder.docs,n=(e.searchQuery.docs||"").trim().toLowerCase();return e.vault.docs.filter(a=>!(t&&a.folderId!==t||n&&!(a.name||"").toLowerCase().includes(n)))}function cs(){if(e.trashView.docs)return Zt("docs");const t=ln(),n=e.selectionMode.docs,a=e.selectedIds.docs,s=R.isNativePlatform();return`
    <div class="toolbar">
      <strong>Tài liệu (${t.length})</strong>
      <div class="row">
        ${e.vault.docs.length>0?`
          <button class="btn btn-sm" id="toggle-select-docs-btn">
            ${g("CheckSquare",16)}<span>${n?"Xong":"Chọn"}</span>
          </button>
        `:""}
        ${Gt("docs")}
        ${s?`
          <button class="btn btn-primary btn-sm" id="native-add-doc-btn">${g("Plus",16)}<span>Thêm mới</span></button>
        `:`
          <label class="btn btn-primary btn-sm" style="cursor:pointer;">
            ${g("Plus",16)}<span>Thêm mới</span>
            <input type="file" id="add-doc-input" multiple style="display:none;" />
          </label>
        `}
      </div>
    </div>
    ${Mt("docs","Tìm tên tài liệu (PDF, Word, ZIP...)...")}
    ${cn("docs")}
    ${n?`
      <div class="batch-bar">
        <span style="font-size:0.8rem;font-weight:600;">Đã chọn ${a.size}</span>
        <div class="row-wrap">
          <button class="btn btn-sm" data-batch-all="docs">${a.size===t.length&&t.length>0?"Bỏ chọn":"Tất cả"}</button>
          <button class="btn btn-sm" data-batch-move="docs" ${a.size===0?"disabled":""}>${g("FolderInput",15)}<span>Chuyển</span></button>
          <button class="btn btn-primary btn-sm" id="batch-export-docs-btn" ${a.size===0?"disabled":""}>${g("Download",15)}<span>Xuất</span></button>
          <button class="btn btn-danger btn-sm" data-batch-del="docs" ${a.size===0?"disabled":""}>${g("Trash2",15)}<span>Xóa</span></button>
        </div>
      </div>
    `:""}
    ${t.length===0?'<div class="empty-state">Chưa có tài liệu nào trong mục này.</div>':""}
    ${t.map(r=>{const i=a.has(r.id);return`
        <div class="card selectable ${i?"selected":""}" data-longpress="docs:${r.id}">
          <div class="card-header">
            <div>
              <div class="card-title">${F(r.name)}</div>
              <div class="card-sub">${F(r.mime||"Tệp tin")} • ${ye(r.size)}</div>
            </div>
            ${n?`<span class="card-select-pill">${i?g("Check",13):""}</span>`:`<button class="btn btn-danger btn-sm btn-icon" data-del-file="docs:${r.id}" aria-label="Xóa">${g("Trash2",16)}</button>`}
          </div>
          ${n?"":`
            <div class="row-wrap">
              <button class="btn btn-primary btn-sm" data-export-file="docs:${r.id}">${g("Download",16)}<span>Xuất ra Download</span></button>
            </div>
          `}
        </div>
      `}).join("")}
  `}function ls(){const t=(e.vault.media||[]).reduce((a,s)=>a+(s.size||0),0),n=(e.vault.docs||[]).reduce((a,s)=>a+(s.size||0),0);return t+n}function ds(){var t,n,a,s,r,i;if(!e.modal)return"";if(e.modal.type==="error")return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <span class="modal-title" style="color: #F87171;">${g("AlertTriangle",18)}<span>${F(e.modal.title)}</span></span>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${g("X",16)}</button>
          </div>
          <div class="card-sub" style="white-space: pre-wrap; margin-bottom: 14px; color: var(--text);">${F(e.modal.detail)}</div>
          <button class="btn btn-primary btn-block" id="close-modal-ok">Đóng</button>
        </div>
      </div>
    `;if(e.modal.type==="add-pw")return`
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
    `;if(e.modal.type==="add-note")return`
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
    `;if(e.modal.type==="folder-name"){const u=!!e.modal.folderId;return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>${u?"Đổi tên thư mục":"Tạo thư mục mới"}</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${g("X",16)}</button>
          </div>
          <form id="folder-name-form">
            <input class="input" id="folder-name-input" value="${F(e.modal.initialName||"")}" placeholder="Tên thư mục / Album" required />
            <button type="submit" class="btn btn-primary btn-block">${g("Check",16)}<span>${u?"Lưu tên mới":"Tạo thư mục"}</span></button>
          </form>
        </div>
      </div>
    `}if(e.modal.type==="move-folder"){const u=e.modal.category,l=((t=e.vault.folders)==null?void 0:t[u])||[];return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <strong>Di chuyển sang thư mục</strong>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${g("X",16)}</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button class="btn btn-block" data-move-target="${u}:">${g("Folder",16)}<span>Thư mục gốc (Tất cả)</span></button>
            ${l.map(p=>`
              <button class="btn btn-block" data-move-target="${u}:${p.id}">${g("Folder",16)}<span>${F(p.name)}</span></button>
            `).join("")}
          </div>
        </div>
      </div>
    `}if(e.modal.type==="backup")return`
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
    `;if(e.modal.type==="settings"){const u=!!((n=e.meta)!=null&&n.biometricEnabled);(a=e.meta)==null||a.autoExitOnFail;const l=se(e.meta),p=!!((s=e.meta)!=null&&s.flipToLock),d=e.settingsLockType==="pin",b=R.isNativePlatform(),L=localStorage.getItem("zero_ota_version")||"Mặc định",P=ye(ls());return`
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-header">
            <span class="modal-title">${g("Settings",18)}<span>Cài đặt</span></span>
            <button class="btn btn-sm btn-icon" id="close-modal" aria-label="Đóng">${g("X",16)}</button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Mở khóa bằng vân tay</div>
              <div class="setting-desc">Tự động quét vân tay khi mở Zero</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-biometric" ${u?"checked":""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Tự động ẩn ảnh gốc khỏi Bộ sưu tập khi nhập</div>
              <div class="setting-desc">Ảnh sẽ biến mất khỏi Bộ sưu tập và tự động hiện lại khi bạn xóa khỏi Zero</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-auto-delete" ${l?"checked":""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label" style="display:flex;align-items:center;gap:6px;">${g("Smartphone",15)}<span>Úp điện thoại khóa ngay (Flip-to-Lock)</span></div>
              <div class="setting-desc">Tự khóa ngay khi úp sấp màn hình điện thoại xuống</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="toggle-flip-lock" ${p?"checked":""} />
              <span class="slider"></span>
            </label>
          </div>

          ${b?`
            <div class="setting-row">
              <div>
                <div class="setting-label">Quyền ẩn ảnh gốc khỏi Bộ sưu tập</div>
                <div class="setting-desc">Cho phép Zero tự động ẩn tệp gốc vào vùng riêng tư khi nhập và khôi phục lại vị trí cũ khi xóa khỏi Zero</div>
                <div class="setting-desc" style="color: ${e.allFilesAccessGranted?"var(--success)":"var(--gold)"}; font-weight: 600; margin-top: 3px;">
                  ${e.allFilesAccessGranted?"Đã cấp quyền — Ẩn tức thì không cần hỏi lại":"Chưa cấp quyền — Sẽ hiện hộp thoại xác nhận của Android"}
                </div>
              </div>
              <button type="button" class="btn btn-sm" id="open-all-files-btn">
                ${g("Settings",15)}<span>Cài đặt</span>
              </button>
            </div>
          `:""}

          <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border);">
            <button type="button" class="btn btn-block" id="check-ota-btn" style="margin-bottom: 8px;">
              ${g("RefreshCw",16)}<span>Kiểm tra cập nhật</span>
            </button>
            <div id="ota-status-text" class="card-sub" style="text-align: center; margin-bottom: 8px;"></div>
            <a class="btn btn-sm btn-block" href="${F(en())}" target="_blank" rel="noopener" style="text-decoration: none;">
              ${g("Download",15)}<span>Tải file app-debug.apk mới nhất</span>
            </a>
          </div>

          <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border);">
            <div class="setting-label" style="margin-bottom: 8px;">Phương thức khóa</div>
            <div class="segmented">
              <button type="button" class="segmented-btn ${d?"":"active"}" data-settings-lock="password">Mật khẩu chữ + số</button>
              <button type="button" class="segmented-btn ${d?"active":""}" data-settings-lock="pin">Mã PIN (4–6 số)</button>
            </div>
            <form id="change-lock-form">
              <input
                id="new-lock-secret"
                class="input ${d?"pin-input":""}"
                type="password"
                ${d?'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="Nhập mã PIN mới (4–6 số)"':'placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"'}
                required
              />
              <input
                id="confirm-lock-secret"
                class="input ${d?"pin-input":""}"
                type="password"
                ${d?'inputmode="numeric" pattern="\\d{4,6}" maxlength="6" placeholder="Xác nhận mã PIN mới"':'placeholder="Xác nhận mật khẩu mới"'}
                required
              />
              <button type="submit" class="btn btn-primary btn-block" id="save-lock-btn">
                ${g("Check",16)}<span>Lưu phương thức khóa</span>
              </button>
            </form>
          </div>

          ${e.isDecoy?"":`
            <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border);">
              <div class="setting-label" style="margin-bottom: 4px;">Danh sách mã PIN mồi (Cờ Caro)</div>
              <div class="setting-desc" style="margin-bottom: 8px;">Nhập bất kỳ mã nào bên dưới ở màn hình khóa để mở ngay game Zero Caro ngụy trang.</div>
              <form id="decoy-pin-form" class="row" style="align-items: stretch;">
                <input id="decoy-pin-input" class="input" style="margin-bottom:0;" type="text" placeholder="VD: 1234, 0000..." required />
                <button type="submit" class="btn btn-primary btn-sm" style="flex-shrink:0;">${g("Plus",15)}<span>Thêm mã mồi</span></button>
              </form>
              <div class="decoy-list">
                ${(((r=e.meta)==null?void 0:r.decoyHashes)||[]).length===0?'<div class="card-sub">Chưa có mã mồi nào.</div>':(((i=e.meta)==null?void 0:i.decoyHashes)||[]).map(I=>`
                    <div class="decoy-chip-row">
                      <span>${F(I.label)}</span>
                      <button type="button" class="btn btn-danger btn-sm btn-icon" data-del-decoy="${I.id}" aria-label="Xóa mã mồi">${g("Trash2",14)}</button>
                    </div>
                  `).join("")}
              </div>
            </div>

            <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border);">
              <div class="setting-label" style="margin-bottom: 4px;">Sao lưu &amp; Khôi phục</div>
              <div class="setting-desc" style="margin-bottom: 8px;">Xuất toàn bộ dữ liệu hoặc khôi phục từ file .vault dự phòng.</div>
              <div style="display:flex;flex-direction:column;gap:8px;">
                <button type="button" class="btn btn-sm btn-block" id="settings-export-vault-btn">
                  ${g("Download",15)}<span>Xuất toàn bộ dữ liệu (.vault)</span>
                </button>
                <label class="btn btn-primary btn-sm btn-block" style="cursor:pointer;">
                  ${g("Upload",15)}<span>Khôi phục từ file .vault</span>
                  <input type="file" id="settings-import-vault-input" accept=".vault,application/json" style="display:none;" />
                </label>
              </div>
            </div>

            <div class="health-box">
              <div class="health-title">${g("Activity",16)}<span>Trạng thái hệ thống</span></div>
              <div class="health-item">
                <span class="health-label">Chống chụp màn hình (FLAG_SECURE)</span>
                <span class="health-val ${b?"health-ok":"health-warn"}">${b?"Đang bật":"Chỉ Android"}</span>
              </div>
              <div class="health-item">
                <span class="health-label">Quyền ẩn ảnh gốc (All Files)</span>
                <span class="health-val ${b&&e.allFilesAccessGranted?"health-ok":"health-warn"}">${b?e.allFilesAccessGranted?"Đã cấp quyền":"Cần cấp quyền":"Chỉ Android"}</span>
              </div>
              <div class="health-item">
                <span class="health-label">Sinh trắc học (Biometric Keystore)</span>
                <span class="health-val ${e.biometricHardwareReady&&u?"health-ok":"health-warn"}">${e.biometricHardwareReady?u?"Sẵn sàng":"Chưa bật":"Không khả dụng"}</span>
              </div>
              <div class="health-item">
                <span class="health-label">Thuật toán mã hóa</span>
                <span class="health-val health-ok">AES-256-GCM</span>
              </div>
              <div class="health-item">
                <span class="health-label">Dung lượng lưu trữ / Phiên bản OTA</span>
                <span class="health-val">${P} • v${F(L)}</span>
              </div>
              <button type="button" class="btn btn-sm btn-block" id="verify-integrity-btn" style="margin-top: 10px;">
                ${g("ShieldCheck",15)}<span>Kiểm tra toàn vẹn dữ liệu</span>
              </button>
              ${e.healthReport?`<div class="card-sub" style="margin-top:8px;color:var(--text);text-align:center;">${F(e.healthReport)}</div>`:""}
            </div>
          `}
        </div>
      </div>
    `}return""}function ee(t,{onLongPress:n,onTap:a}){let s=null,r=0,i=0,u=!1,l=!1;t.addEventListener("pointerdown",d=>{d.target.closest("button, input, label, a")||(u=!1,r=d.clientX,i=d.clientY,s=setTimeout(()=>{var b;u=!0,l=!0;try{(b=navigator.vibrate)==null||b.call(navigator,25)}catch{}n()},Wa))});const p=()=>clearTimeout(s);t.addEventListener("pointermove",d=>{(Math.abs(d.clientX-r)>8||Math.abs(d.clientY-i)>8)&&p()}),t.addEventListener("pointerup",p),t.addEventListener("pointercancel",p),t.addEventListener("click",d=>{if(l||u){d.preventDefault(),d.stopPropagation(),l=!1,u=!1;return}d.target.closest("button, input, label, a")||a()})}function us(){var b,L,P;const{board:t,mode:n,turn:a,winner:s,winLine:r,history:i,scores:u}=e.caro,l=i.length?i[i.length-1]:null,p=new Set((r||[]).map(([I,A])=>`${I},${A}`));let d="";s==="DRAW"?d="Hòa nhau!":s?d=s==="X"?"Người chơi X thắng!":n==="ai"?"Máy (O) thắng!":"Người chơi O thắng!":d=a==="X"?"Lượt của X":n==="ai"?"Máy (O) đang suy nghĩ...":"Lượt của O",ve.innerHTML=`
    <div class="caro-shell">
      <header class="header">
        <div class="header-title">${g("Grid3X3",20)}<span>Zero Caro</span></div>
        <div class="caro-score">
          <span class="caro-x">X: ${u.X}</span>
          <span style="color:var(--text-muted);">|</span>
          <span class="caro-o">O: ${u.O}</span>
        </div>
        <button class="btn btn-danger btn-sm" id="caro-lock-btn">${g("Lock",16)}<span>Khóa</span></button>
      </header>
      <main class="caro-main">
        <div class="segmented" style="width:100%;max-width:440px;margin-bottom:0;">
          <button type="button" class="segmented-btn ${n==="ai"?"active":""}" data-caro-mode="ai">Đấu với Máy (AI)</button>
          <button type="button" class="segmented-btn ${n==="pvp"?"active":""}" data-caro-mode="pvp">2 Người chơi</button>
        </div>
        <div class="caro-status">${d}</div>
        <div class="caro-board">
          ${t.map((I,A)=>I.map((M,C)=>{const z=p.has(`${A},${C}`);return`<button type="button" class="${`caro-cell${l&&l.r===A&&l.c===C?" last-move":""}${z?" win-cell":""}`}" data-caro-cell="${A}:${C}">${M==="X"?'<span class="caro-x">X</span>':M==="O"?'<span class="caro-o">O</span>':""}</button>`}).join("")).join("")}
        </div>
        <div class="caro-controls">
          <button type="button" class="btn" id="caro-undo-btn" ${i.length===0?"disabled":""}>
            ${g("Undo2",16)}<span>Đi lại 1 bước</span>
          </button>
          <button type="button" class="btn btn-primary" id="caro-new-btn">
            ${g("RotateCcw",16)}<span>Ván mới</span>
          </button>
        </div>
      </main>
    </div>
  `,(b=document.getElementById("caro-lock-btn"))==null||b.addEventListener("click",()=>yt()),document.querySelectorAll("[data-caro-mode]").forEach(I=>{I.addEventListener("click",()=>{e.caro.mode=I.dataset.caroMode,re(!1),y()})}),(L=document.getElementById("caro-new-btn"))==null||L.addEventListener("click",()=>{re(!0),y()}),(P=document.getElementById("caro-undo-btn"))==null||P.addEventListener("click",()=>{const{history:I,board:A,mode:M,winner:C}=e.caro;if(I.length===0)return;C&&C!=="DRAW"&&e.caro.scores[C]>0&&e.caro.scores[C]--;const z=M==="ai"&&I.length>=2&&e.caro.turn==="X"&&!C?2:1;for(let V=0;V<z&&I.length>0;V++){const G=I.pop();A[G.r][G.c]=null,e.caro.turn=G.player}e.caro.winner=null,e.caro.winLine=null,y()}),document.querySelectorAll("[data-caro-cell]").forEach(I=>{I.addEventListener("click",()=>{if(e.caro.winner||e.caro.mode==="ai"&&e.caro.turn==="O")return;const[A,M]=I.dataset.caroCell.split(":").map(Number);if(e.caro.board[A][M]!==null)return;const C=e.caro.turn;e.caro.board[A][M]=C,e.caro.history.push({r:A,c:M,player:C});const z=Ht(e.caro.board,A,M,C);if(z){e.caro.winner=C,e.caro.winLine=z,e.caro.scores[C]++,y();return}if(Te(e.caro.board)){e.caro.winner="DRAW",y();return}e.caro.turn=C==="X"?"O":"X",y(),e.caro.mode==="ai"&&e.caro.turn==="O"&&!e.caro.winner&&setTimeout(()=>{if(!e.unlocked||!e.isDecoy||e.caro.winner||e.caro.turn!=="O")return;const V=Cn(e.caro.board,"O","X");e.caro.board[V.r][V.c]="O",e.caro.history.push({r:V.r,c:V.c,player:"O"});const G=Ht(e.caro.board,V.r,V.c,"O");G?(e.caro.winner="O",e.caro.winLine=G,e.caro.scores.O++):Te(e.caro.board)?e.caro.winner="DRAW":e.caro.turn="X",y()},160)})})}function y(){if(!e.unlocked){on();return}if(e.isDecoy){us();return}let t="";e.activeTab==="passwords"?t=as():e.activeTab==="notes"?t=ss():e.activeTab==="media"?t=rs():e.activeTab==="docs"&&(t=cs()),ve.innerHTML=`
    <div class="app-shell">
      <header class="header">
        <div class="header-title"><img src="./zero-logo.png" alt="Zero" class="header-logo-img" /> Zero</div>
        <div class="header-actions">
          <button class="btn btn-sm btn-icon" id="settings-btn" aria-label="Cài đặt">${g("Settings",17)}</button>
          <button class="btn btn-danger btn-sm" id="lock-btn">${g("Lock",16)}<span>Khóa</span></button>
        </div>
      </header>
      <main class="main-content">${t}</main>
      <nav class="bottom-nav">
        <button class="nav-btn ${e.activeTab==="passwords"?"active":""}" data-tab="passwords">
          <span class="nav-icon">${g("KeyRound",20)}</span><span>Mật khẩu</span>
        </button>
        <button class="nav-btn ${e.activeTab==="notes"?"active":""}" data-tab="notes">
          <span class="nav-icon">${g("FileText",20)}</span><span>Ghi chú</span>
        </button>
        <button class="nav-btn ${e.activeTab==="media"?"active":""}" data-tab="media">
          <span class="nav-icon">${g("Image",20)}</span><span>Media</span>
        </button>
        <button class="nav-btn ${e.activeTab==="docs"?"active":""}" data-tab="docs">
          <span class="nav-icon">${g("Folder",20)}</span><span>Tài liệu</span>
        </button>
      </nav>
    </div>
    ${os()}
    ${ds()}
  `,hs(),e.activeTab==="media"&&is()}function hs(){var b,L,P,I,A,M,C,z,V,G,it,w,S,$,k,N,Q,Z,nt,Dt,_t,kt,At,Ct,Bt,Et,U,q,Y,rt,ot,J;(b=document.getElementById("lock-btn"))==null||b.addEventListener("click",()=>yt("Đã khóa Zero.")),(L=document.getElementById("settings-btn"))==null||L.addEventListener("click",async()=>{var h;e.settingsLockType=((h=e.meta)==null?void 0:h.lockType)||"password";const[o,c]=await Promise.all([Pa(),ne()]);e.allFilesAccessGranted=!!(o!=null&&o.granted),e.biometricHardwareReady=!!(c!=null&&c.available),e.modal={type:"settings"},y()}),document.querySelectorAll("[data-tab]").forEach(o=>{o.addEventListener("click",()=>{e.activeTab=o.dataset.tab,y()})}),document.querySelectorAll("[data-search-tab]").forEach(o=>{o.addEventListener("input",c=>{const h=o.dataset.searchTab,m=c.target.selectionStart;e.searchQuery[h]=c.target.value,y();const f=document.getElementById(`search-input-${h}`);f&&(f.focus(),typeof m=="number"&&f.setSelectionRange(m,m))})}),document.querySelectorAll("[data-select-folder]").forEach(o=>{o.addEventListener("click",()=>{const[c,h]=o.dataset.selectFolder.split(":");e.currentFolder[c]=h||null,y()})}),["media","docs"].forEach(o=>{var c,h,m;(c=document.getElementById(`create-folder-btn-${o}`))==null||c.addEventListener("click",()=>{e.modal={type:"folder-name",category:o,folderId:null,initialName:""},y()}),(h=document.getElementById(`rename-folder-btn-${o}`))==null||h.addEventListener("click",()=>{var v;const f=(((v=e.vault.folders)==null?void 0:v[o])||[]).find(T=>T.id===e.currentFolder[o]);f&&(e.modal={type:"folder-name",category:o,folderId:f.id,initialName:f.name},y())}),(m=document.getElementById(`delete-folder-btn-${o}`))==null||m.addEventListener("click",async()=>{const f=e.currentFolder[o];f&&(e.vault.folders[o]=(e.vault.folders[o]||[]).filter(v=>v.id!==f),e.vault[o]=e.vault[o].map(v=>v.folderId===f?{...v,folderId:null}:v),e.currentFolder[o]=null,await X(),E("Đã xóa thư mục (tệp bên trong được giữ lại ở mục Tất cả)."),y())})}),["passwords","notes","media","docs"].forEach(o=>{var c;(c=document.getElementById(`toggle-select-${o}-btn`))==null||c.addEventListener("click",()=>{e.selectionMode[o]=!e.selectionMode[o],e.selectionMode[o]||e.selectedIds[o].clear(),y()})}),document.querySelectorAll("[data-batch-all]").forEach(o=>{o.addEventListener("click",()=>{const c=o.dataset.batchAll;let h=[];c==="media"?h=dt():c==="docs"?h=ln():h=e.vault[c]||[],e.selectedIds[c].size===h.length?e.selectedIds[c].clear():e.selectedIds[c]=new Set(h.map(m=>m.id)),y()})}),document.querySelectorAll("[data-open-trash]").forEach(o=>{o.addEventListener("click",()=>{const c=o.dataset.openTrash;e.trashView[c]=!0,e.trashSelectedMedia.clear(),y()})}),document.querySelectorAll("[data-close-trash]").forEach(o=>{o.addEventListener("click",()=>{const c=o.dataset.closeTrash;e.trashView[c]=!1,e.trashSelectedMedia.clear(),y()})}),document.querySelectorAll("[data-batch-del]").forEach(o=>{o.addEventListener("click",async()=>{const c=o.dataset.batchDel,h=Array.from(e.selectedIds[c]);if(h.length)try{const m=await Pt(c,h);e.selectionMode[c]=!1,e.selectedIds[c].clear(),E(`Đã chuyển ${m} mục vào Thùng rác (tự động dọn sau 7 ngày).`),y()}catch(m){O("Lỗi xóa hàng loạt",(m==null?void 0:m.message)||String(m))}})}),document.querySelectorAll("[data-batch-move]").forEach(o=>{o.addEventListener("click",()=>{e.modal={type:"move-folder",category:o.dataset.batchMove},y()})}),document.querySelectorAll("[data-move-target]").forEach(o=>{o.addEventListener("click",async()=>{const[c,h]=o.dataset.moveTarget.split(":"),m=e.selectedIds[c];e.vault[c]=e.vault[c].map(f=>m.has(f.id)?{...f,folderId:h||null}:f),await X(),e.selectionMode[c]=!1,m.clear(),e.modal=null,E("Đã di chuyển tệp sang thư mục mới."),y()})}),document.querySelectorAll("[data-longpress]").forEach(o=>{const[c,h]=o.dataset.longpress.split(":");ee(o,{onLongPress:()=>{e.selectionMode[c]=!0,e.selectedIds[c].add(h),y()},onTap:()=>{e.selectionMode[c]&&(e.selectedIds[c].has(h)?e.selectedIds[c].delete(h):e.selectedIds[c].add(h),y())}})}),document.querySelectorAll(".media-cell").forEach(o=>{const c=o.dataset.mediaId;ee(o,{onLongPress:()=>{e.selectionMode.media=!0,e.selectedIds.media.add(c),y()},onTap:async()=>{var v;if(e.selectionMode.media){e.selectedIds.media.has(c)?e.selectedIds.media.delete(c):e.selectedIds.media.add(c),y();return}const h=dt(),m=h.findIndex(T=>T.id===c);if(m<0)return;e.lightbox={index:m},y();const f=h[m];if(f&&!tt.has(f.id))try{await oe(f),((v=e.lightbox)==null?void 0:v.index)===m&&y()}catch(T){O("Lỗi mở Media",(T==null?void 0:T.message)||String(T))}}})}),["media","docs"].forEach(o=>{var c;(c=document.getElementById(`batch-export-${o}-btn`))==null||c.addEventListener("click",async()=>{const h=Array.from(e.selectedIds[o]);if(!h.length)return;E(`Đang xuất ${h.length} tệp ra Download...`,8e3);let m=0;for(const f of h){const v=e.vault[o].find(T=>T.id===f);if(v)try{const T=await bt(e.key,v.id);await Nt(v.name,T,v.mime),m++}catch(T){O("Lỗi xuất tệp hàng loạt",`${v.name}: ${(T==null?void 0:T.message)||String(T)}`);return}}e.selectionMode[o]=!1,e.selectedIds[o].clear(),E(`Đã xuất ${m} tệp ra thư mục Download!`),y()})}),(P=document.getElementById("add-pw-btn"))==null||P.addEventListener("click",()=>{e.modal={type:"add-pw"},y()}),document.querySelectorAll("[data-toggle-pw]").forEach(o=>{o.addEventListener("click",()=>{const c=o.dataset.togglePw;e.revealedPasswordIds.has(c)?e.revealedPasswordIds.delete(c):e.revealedPasswordIds.add(c),y()})}),document.querySelectorAll("[data-copy-user]").forEach(o=>{o.addEventListener("click",()=>{const c=e.vault.passwords.find(h=>h.id===o.dataset.copyUser);c&&Ue(c.username)})}),document.querySelectorAll("[data-copy-pw]").forEach(o=>{o.addEventListener("click",()=>{const c=e.vault.passwords.find(h=>h.id===o.dataset.copyPw);c&&Ue(c.password)})}),document.querySelectorAll("[data-del-pw]").forEach(o=>{o.addEventListener("click",async()=>{try{e.revealedPasswordIds.delete(o.dataset.delPw),await Pt("passwords",[o.dataset.delPw]),E("Đã chuyển vào Thùng rác."),y()}catch(c){O("Lỗi xóa mật khẩu",(c==null?void 0:c.message)||String(c))}})}),(I=document.getElementById("add-note-btn"))==null||I.addEventListener("click",()=>{e.modal={type:"add-note"},y()}),document.querySelectorAll("[data-del-note]").forEach(o=>{o.addEventListener("click",async()=>{try{await Pt("notes",[o.dataset.delNote]),E("Đã chuyển vào Thùng rác."),y()}catch(c){O("Lỗi xóa ghi chú",(c==null?void 0:c.message)||String(c))}})});const t=async({name:o,mimeType:c,size:h,path:m,hiddenBackup:f,getData:v},T)=>{const _=Wt({name:o,type:c},T),D=crypto.randomUUID();let mt=!1;const B=await v(),x=(B==null?void 0:B.buffer)||B,K=(B==null?void 0:B.convertedMime)||_.mime,at=B!=null&&B.convertedExt?Ja(o):o||`file-${D.slice(0,8)}`,ft=_.category;if(!x||x.byteLength===0)throw new Error("Tệp rỗng (0 byte) hoặc không đọc được dữ liệu từ bộ nhớ.");await Ce(e.key,D,x),mt=!0;let gt=null;typeof f=="function"&&(gt=await f(D));const Jt=e.currentFolder[ft],dn={id:D,name:at,mime:K,size:x.byteLength||h,folderId:Jt&&Jt!=="__trash__"?Jt:null,hiddenFileName:(gt==null?void 0:gt.hiddenFileName)||"",originalPath:(gt==null?void 0:gt.originalPath)||"",originalName:o||at,originalMime:c||K,addedAt:new Date().toISOString()};e.vault[ft].push(dn);try{await X()}catch(ke){throw e.vault[ft]=e.vault[ft].filter(un=>un.id!==D),await vt(D),ke}let we="";return se(e.meta)&&m&&((await Ua(m)).deleted||(we=`Không thể tự xóa tệp gốc "${o}" (hãy cấp quyền Quản lý tất cả tệp cho Zero trong Cài đặt Android).`)),{category:ft,fileSaved:mt,deleteWarning:we}},n=async(o,c)=>{e.pickingFile=!1;const h=Array.from(o||[]);if(!h.length)return;if(!e.unlocked||!e.key){O("Zero đã bị khóa","Vui lòng mở khóa lại Zero trước khi nhập tệp.");return}E(`Đang mã hóa và lưu ${h.length} tệp...`,1e4);let m=0;const f=[],v=[];let T=c;for(const _ of h)try{const D=await t({name:_.name,mimeType:_.type,size:_.size,path:_.path||null,getData:async()=>({buffer:await Qa(_)})},c);T=D.category,D.deleteWarning&&v.push(D.deleteWarning),m++}catch(D){f.push(`• ${_.name||"Tệp không tên"}: ${(D==null?void 0:D.message)||String(D)}`)}if(m>0&&e.activeTab!==T&&(e.activeTab=T),f.length>0){const _=m>0?`Đã lưu thành công ${m} tệp.

Các tệp bị lỗi:
`:"";O("Lỗi khi nhập tệp vào Zero",_+f.join(`
`))}else v.length>0?(E(`Đã lưu ${m} tệp. ${v[0]}`,5e3),y()):(m>0&&E(`Đã mã hóa và lưu thành công ${m} tệp vào Zero!`),y())},a=async o=>{if(!e.unlocked||!e.key){O("Zero đã bị khóa","Vui lòng mở khóa lại Zero trước khi nhập tệp.");return}e.pickingFile=!0;try{const c=o==="media",h=c?await Ia():await In.pickFiles({multiple:!0}),m=(h==null?void 0:h.files)||[];if(!m.length)return;E(`Đang mã hóa và lưu ${m.length} tệp...`,1e4);let f=0;const v=[],T=[],_=[];let D=o;const mt=se(e.meta);for(const x of m)try{const K=await t({name:x.name,mimeType:x.mimeType,size:x.size,path:c?null:x.path,hiddenBackup:c&&mt?at=>Aa({id:at,uri:x.uri,filePath:x.filePath,name:x.name}):null,getData:async()=>{if(c&&x.uri)return Ma(x.uri,x.name,x.mimeType);if(x.blob)return{buffer:await x.blob.arrayBuffer()};if(x.path)return{buffer:await Ra(x.path)};throw new Error("Không lấy được dữ liệu tệp từ trình chọn.")}},o);D=K.category,K.deleteWarning&&T.push(K.deleteWarning),c&&_.push({uri:x.uri||"",mediaStoreUri:x.mediaStoreUri||"",filePath:x.filePath||""}),f++}catch(K){v.push(`• ${x.name||"Tệp không tên"}: ${(K==null?void 0:K.message)||String(K)}`)}f>0&&e.activeTab!==D&&(e.activeTab=D);let B="";if(c&&mt&&_.length>0)try{const x=await Ca(_),K=(x==null?void 0:x.deletedCount)||0,at=(x==null?void 0:x.failedCount)||0;K>0&&at===0?B=`Đã nhập ${f} tệp và ẩn ${K} bản gốc khỏi Bộ sưu tập!`:K>0&&at>0?B=`Đã nhập ${f} tệp; ẩn ${K} bản gốc, còn ${at} tệp chưa ẩn được.`:at>0&&(B=`Đã nhập ${f} tệp vào Zero (${(x==null?void 0:x.errorReason)||"chưa ẩn được bản gốc"}).`)}catch(x){B=`Đã nhập ${f} tệp vào Zero (lỗi ẩn bản gốc: ${(x==null?void 0:x.message)||String(x)}).`}if(v.length>0){const x=f>0?`Đã lưu thành công ${f} tệp.

Các tệp bị lỗi:
`:"";O("Lỗi khi nhập tệp vào Zero",x+v.join(`
`))}else B?(E(B,5e3),y()):T.length>0?(E(`Đã lưu ${f} tệp. ${T[0]}`,5e3),y()):f>0&&(E(`Đã mã hóa và lưu thành công ${f} tệp vào Zero!`),y())}catch(c){const h=(c==null?void 0:c.message)||String(c);/cancel/i.test(h)||O("Lỗi chọn tệp",h)}finally{e.pickingFile=!1}};(A=document.getElementById("native-add-media-btn"))==null||A.addEventListener("click",()=>a("media")),(M=document.getElementById("native-add-doc-btn"))==null||M.addEventListener("click",()=>a("docs"));const s=document.getElementById("add-media-input");s==null||s.addEventListener("click",()=>{e.pickingFile=!0}),s==null||s.addEventListener("change",async o=>{await n(o.target.files,"media"),o.target.value=""});const r=document.getElementById("add-doc-input");r==null||r.addEventListener("click",()=>{e.pickingFile=!0}),r==null||r.addEventListener("change",async o=>{await n(o.target.files,"docs"),o.target.value=""});const i=async o=>{var m;const c=dt();if(o<0||o>=c.length)return;e.lightbox={index:o},y();const h=c[o];if(h&&!tt.has(h.id))try{await oe(h),((m=e.lightbox)==null?void 0:m.index)===o&&y()}catch(f){O("Lỗi mở Media",(f==null?void 0:f.message)||String(f))}};(C=document.getElementById("lb-close-btn"))==null||C.addEventListener("click",()=>{e.lightbox=null,y()}),(z=document.getElementById("lb-prev-btn"))==null||z.addEventListener("click",()=>{e.lightbox&&i(e.lightbox.index-1)}),(V=document.getElementById("lb-next-btn"))==null||V.addEventListener("click",()=>{e.lightbox&&i(e.lightbox.index+1)});const u=document.getElementById("lb-stage");if(u){let o=0;u.addEventListener("touchstart",c=>{o=c.changedTouches[0].clientX},{passive:!0}),u.addEventListener("touchend",c=>{const h=c.changedTouches[0].clientX-o;Math.abs(h)>45&&e.lightbox&&(h<0?i(e.lightbox.index+1):i(e.lightbox.index-1))},{passive:!0})}(G=document.getElementById("lb-delete-btn"))==null||G.addEventListener("click",async()=>{var m;const o=dt(),c=(m=e.lightbox)==null?void 0:m.index,h=o[c];if(h)try{await Pt("media",[h.id]);const f=dt();f.length===0?e.lightbox=null:e.lightbox={index:Math.min(c,f.length-1)},E("Đã chuyển vào Thùng rác."),y()}catch(f){O("Lỗi xóa tệp",(f==null?void 0:f.message)||String(f))}}),document.querySelectorAll(".trash-media-cell").forEach(o=>{const c=o.dataset.trashMediaId;ee(o,{onLongPress:()=>{e.trashSelectedMedia.add(c),y()},onTap:()=>{e.trashSelectedMedia.has(c)?e.trashSelectedMedia.delete(c):e.trashSelectedMedia.add(c),y()}})}),(it=document.getElementById("trash-media-select-all"))==null||it.addEventListener("click",()=>{var c;const o=((c=e.vault.trash)==null?void 0:c.media)||[];e.trashSelectedMedia.size===o.length?e.trashSelectedMedia.clear():e.trashSelectedMedia=new Set(o.map(h=>h.id)),y()}),(w=document.getElementById("trash-media-restore-sel"))==null||w.addEventListener("click",async()=>{var m;const o=e.trashSelectedMedia;if(!o.size)return;const c=[],h=[];for(const f of((m=e.vault.trash)==null?void 0:m.media)||[])if(o.has(f.id)){const{deletedAt:v,...T}=f;c.push(T)}else h.push(f);e.vault.trash.media=h,e.vault.media.push(...c),e.trashSelectedMedia.clear(),await X(),E(`Đã khôi phục ${c.length} mục.`),y()}),(S=document.getElementById("trash-media-gallery-sel"))==null||S.addEventListener("click",async()=>{var h,m;const o=Array.from(e.trashSelectedMedia);if(!o.length)return;let c=0;try{for(const f of o){const v=(((h=e.vault.trash)==null?void 0:h.media)||[]).find(T=>T.id===f);if(v){if(v.hiddenFileName)await Ae({hiddenFileName:v.hiddenFileName,originalPath:v.originalPath||"",name:v.originalName||v.name,mimeType:v.originalMime||v.mime});else{const T=await bt(e.key,v.id);await Nt(v.name,T,v.mime)}await vt(v.id),Vt(v.id),c++}}e.vault.trash.media=(((m=e.vault.trash)==null?void 0:m.media)||[]).filter(f=>!e.trashSelectedMedia.has(f.id)),e.trashSelectedMedia.clear(),await X(),E(`Đã xóa ${c} mục khỏi Zero và hiện lại trong Bộ sưu tập!`),y()}catch(f){O("Lỗi khôi phục về Bộ sưu tập",(f==null?void 0:f.message)||String(f))}}),($=document.getElementById("trash-media-purge-sel"))==null||$.addEventListener("click",async()=>{var c,h;const o=Array.from(e.trashSelectedMedia);if(o.length){for(const m of o){const f=(((c=e.vault.trash)==null?void 0:c.media)||[]).find(v=>v.id===m);f&&(await vt(f.id),f.hiddenFileName&&await Ut(f.hiddenFileName),Vt(f.id))}e.vault.trash.media=(((h=e.vault.trash)==null?void 0:h.media)||[]).filter(m=>!e.trashSelectedMedia.has(m.id)),e.trashSelectedMedia.clear(),await X(),E(`Đã xóa vĩnh viễn ${o.length} mục khỏi thiết bị.`),y()}}),document.querySelectorAll("[data-trash-restore]").forEach(o=>{o.addEventListener("click",async()=>{var T;const[c,h]=o.dataset.trashRestore.split(":"),m=(((T=e.vault.trash)==null?void 0:T[c])||[]).find(_=>_.id===h);if(!m)return;const{deletedAt:f,...v}=m;e.vault.trash[c]=e.vault.trash[c].filter(_=>_.id!==h),e.vault[c].push(v),await X(),E("Đã khôi phục tệp."),y()})}),document.querySelectorAll("[data-trash-gallery]").forEach(o=>{o.addEventListener("click",async()=>{var f;const[c,h]=o.dataset.trashGallery.split(":"),m=(((f=e.vault.trash)==null?void 0:f[c])||[]).find(v=>v.id===h);if(m)try{if(m.hiddenFileName)await Ae({hiddenFileName:m.hiddenFileName,originalPath:m.originalPath||"",name:m.originalName||m.name,mimeType:m.originalMime||m.mime});else{const v=await bt(e.key,m.id);await Nt(m.name,v,m.mime)}await vt(m.id),e.vault.trash[c]=e.vault.trash[c].filter(v=>v.id!==h),await X(),E("Đã xóa khỏi Zero và hiện lại ảnh trong Bộ sưu tập!"),y()}catch(v){O("Lỗi khôi phục về Bộ sưu tập",(v==null?void 0:v.message)||String(v))}})}),document.querySelectorAll("[data-trash-purge]").forEach(o=>{o.addEventListener("click",async()=>{var f;const[c,h]=o.dataset.trashPurge.split(":"),m=(((f=e.vault.trash)==null?void 0:f[c])||[]).find(v=>v.id===h);m&&(await vt(m.id),m.hiddenFileName&&await Ut(m.hiddenFileName),e.vault.trash[c]=e.vault.trash[c].filter(v=>v.id!==h),await X(),E("Đã xóa vĩnh viễn khỏi thiết bị."),y())})}),(k=document.getElementById("empty-trash-btn"))==null||k.addEventListener("click",async o=>{var m;const c=o.currentTarget.dataset.emptyTrash,h=((m=e.vault.trash)==null?void 0:m[c])||[];for(const f of h)await vt(f.id),f.hiddenFileName&&await Ut(f.hiddenFileName);e.vault.trash[c]=[],await X(),E("Đã dọn sạch Thùng rác."),y()}),document.querySelectorAll("[data-export-file]").forEach(o=>{o.addEventListener("click",async()=>{var f;const[c,h]=o.dataset.exportFile.split(":"),m=(f=e.vault[c])==null?void 0:f.find(v=>v.id===h);if(m)try{E("Đang giải mã và xuất tệp...",5e3);const v=await bt(e.key,m.id),T=await Nt(m.name,v,m.mime);E(`Đã xuất ra: ${T}`)}catch(v){O("Lỗi xuất tệp",(v==null?void 0:v.message)||String(v))}})}),document.querySelectorAll("[data-del-file]").forEach(o=>{o.addEventListener("click",async()=>{try{const[c,h]=o.dataset.delFile.split(":");await Pt(c,[h]),E("Đã chuyển vào Thùng rác."),y()}catch(c){O("Lỗi xóa tệp",(c==null?void 0:c.message)||String(c))}})});const l=()=>{var o;(o=e.modal)!=null&&o.url&&URL.revokeObjectURL(e.modal.url),e.modal=null,y()};(N=document.getElementById("close-modal"))==null||N.addEventListener("click",l),(Q=document.getElementById("close-modal-ok"))==null||Q.addEventListener("click",l),(Z=document.getElementById("gen-pw-btn"))==null||Z.addEventListener("click",()=>{document.getElementById("pw-pass").value=Hn(16)}),(nt=document.getElementById("pw-form"))==null||nt.addEventListener("submit",async o=>{o.preventDefault();try{e.vault.passwords.push({id:crypto.randomUUID(),title:document.getElementById("pw-title").value.trim(),username:document.getElementById("pw-user").value.trim(),password:document.getElementById("pw-pass").value}),await X(),e.modal=null,y()}catch(c){O("Lỗi lưu mật khẩu",(c==null?void 0:c.message)||String(c))}}),(Dt=document.getElementById("note-form"))==null||Dt.addEventListener("submit",async o=>{o.preventDefault();try{e.vault.notes.push({id:crypto.randomUUID(),title:document.getElementById("note-title").value.trim(),content:document.getElementById("note-content").value}),await X(),e.modal=null,y()}catch(c){O("Lỗi lưu ghi chú",(c==null?void 0:c.message)||String(c))}}),(_t=document.getElementById("folder-name-form"))==null||_t.addEventListener("submit",async o=>{o.preventDefault();const c=document.getElementById("folder-name-input").value.trim();if(!c)return;const{category:h,folderId:m}=e.modal;if(e.vault.folders||(e.vault.folders={media:[],docs:[]}),m)e.vault.folders[h]=e.vault.folders[h].map(f=>f.id===m?{...f,name:c}:f);else{const f={id:crypto.randomUUID(),name:c};e.vault.folders[h].push(f),e.currentFolder[h]=f.id}await X(),e.modal=null,y()}),(kt=document.getElementById("export-vault-btn"))==null||kt.addEventListener("click",async()=>{try{E("Đang xuất toàn bộ dữ liệu Zero...",5e3);const o=await Pe(e.vault);E(`Đã xuất file dự phòng: ${o}`)}catch(o){O("Lỗi xuất file (.vault)",(o==null?void 0:o.message)||String(o))}});const p=document.getElementById("import-vault-input");p==null||p.addEventListener("click",()=>{e.pickingFile=!0}),p==null||p.addEventListener("change",async o=>{e.pickingFile=!1;const c=o.target.files[0];if(c)try{const h=await c.text();await Ne(h),yt("Đã nhập file .vault! Vui lòng mở khóa lại Zero.")}catch(h){O("Lỗi nhập file .vault",(h==null?void 0:h.message)||String(h))}}),(At=document.getElementById("toggle-biometric"))==null||At.addEventListener("change",async o=>{if(o.target.checked){const h=await ne();if(!h.available){o.target.checked=!1,E(h.reason||"Thiết bị không hỗ trợ mở khóa bằng vân tay.");return}try{await Me(e.currentSecret),e.meta.biometricEnabled=!0,await lt(e.meta),E("Đã bật mở khóa bằng vân tay.")}catch(m){o.target.checked=!1,O("Không thể bật vân tay",(m==null?void 0:m.message)||String(m))}}else await Nn(),e.meta.biometricEnabled=!1,await lt(e.meta),E("Đã tắt mở khóa bằng vân tay.")}),(Ct=document.getElementById("toggle-auto-exit"))==null||Ct.addEventListener("change",async o=>{e.meta.autoExitOnFail=o.target.checked,await lt(e.meta),E(o.target.checked?"Đã bật tự thoát khi nhập sai.":"Đã tắt tự thoát khi nhập sai.")}),(Bt=document.getElementById("toggle-auto-delete"))==null||Bt.addEventListener("change",async o=>{const c=o.target.checked;xa(c),e.meta.autoDeleteOriginal=c,await lt(e.meta),E(c?"Đã bật tự động xóa file gốc sau khi nhập.":"Đã tắt tự động xóa file gốc.")}),(Et=document.getElementById("toggle-flip-lock"))==null||Et.addEventListener("change",async o=>{e.meta.flipToLock=o.target.checked,await lt(e.meta),E(o.target.checked?"Đã bật úp điện thoại khóa ngay.":"Đã tắt úp điện thoại khóa ngay.")}),(U=document.getElementById("open-all-files-btn"))==null||U.addEventListener("click",async()=>{try{await Na()}catch(o){O("Lỗi mở Cài đặt",(o==null?void 0:o.message)||String(o))}}),(q=document.getElementById("check-ota-btn"))==null||q.addEventListener("click",async()=>{const o=document.getElementById("ota-status-text"),c=await ge(!0,h=>{o&&(o.textContent=h)},h=>E(h,4e3));o&&(c!=null&&c.message)&&(o.textContent=c.message),E((c==null?void 0:c.message)||"Hoàn tất kiểm tra cập nhật.")}),document.querySelectorAll("[data-settings-lock]").forEach(o=>{o.addEventListener("click",()=>{e.settingsLockType=o.dataset.settingsLock,y()})}),(Y=document.getElementById("change-lock-form"))==null||Y.addEventListener("submit",async o=>{o.preventDefault();const c=document.getElementById("new-lock-secret").value,h=document.getElementById("confirm-lock-secret").value,m=e.settingsLockType,f=an(c,m);if(f){E(f);return}if(c!==h){E("Xác nhận mật khẩu / mã PIN không khớp.");return}const v=document.getElementById("save-lock-btn");v.disabled=!0,v.textContent="Đang cập nhật...";try{const T=qe(),_=await ue(c,T);let D=e.key;if(e.isLegacyKey){const x=await ze(),K=[...e.vault.media||[],...e.vault.docs||[]];for(const at of K){const ft=await bt(e.key,at.id);await Ce(x,at.id,ft)}e.key=x,e.isLegacyKey=!1,D=x,await X()}const mt=await We(_,D),B={...e.meta||{},salt:xt(T),iterations:6e5,lockType:m,wrappedDek:mt};await lt(B),e.meta=B,e.currentSecret=c,B.biometricEnabled&&await Me(c),E(m==="pin"?"Đã chuyển sang Mã PIN nhanh!":"Đã chuyển sang Mật khẩu chữ + số!"),e.modal=null,y()}catch(T){O("Lỗi đổi phương thức khóa",(T==null?void 0:T.message)||String(T)),v.disabled=!1,v.textContent="Lưu phương thức khóa"}}),(rt=document.getElementById("decoy-pin-form"))==null||rt.addEventListener("submit",async o=>{o.preventDefault();const c=document.getElementById("decoy-pin-input").value.trim();if(c){if(c===e.currentSecret){E("Mã mồi phải khác với mật khẩu / PIN chính.");return}try{const h=await sn(e.meta.salt,c),m=e.meta.decoyHashes||[];if(m.some(f=>f.hash===h)){E("Mã mồi này đã tồn tại.");return}m.push({id:crypto.randomUUID(),label:c,hash:h}),e.meta.decoyHashes=m,await lt(e.meta),E("Đã thêm mã PIN mồi!"),y()}catch(h){O("Lỗi thêm mã mồi",(h==null?void 0:h.message)||String(h))}}}),document.querySelectorAll("[data-del-decoy]").forEach(o=>{o.addEventListener("click",async()=>{const c=o.dataset.delDecoy;e.meta.decoyHashes=(e.meta.decoyHashes||[]).filter(h=>h.id!==c),await lt(e.meta),E("Đã xóa mã mồi."),y()})}),(ot=document.getElementById("settings-export-vault-btn"))==null||ot.addEventListener("click",async()=>{try{E("Đang xuất toàn bộ dữ liệu Zero...",5e3);const o=await Pe(e.vault);E(`Đã xuất file dự phòng: ${o}`)}catch(o){O("Lỗi xuất file (.vault)",(o==null?void 0:o.message)||String(o))}});const d=document.getElementById("settings-import-vault-input");d==null||d.addEventListener("click",()=>{e.pickingFile=!0}),d==null||d.addEventListener("change",async o=>{e.pickingFile=!1;const c=o.target.files[0];if(c)try{const h=await c.text();await Ne(h),yt("Đã khôi phục file .vault! Vui lòng nhập mật khẩu của bản sao lưu.")}catch(h){O("Lỗi khôi phục file .vault",(h==null?void 0:h.message)||String(h))}}),(J=document.getElementById("verify-integrity-btn"))==null||J.addEventListener("click",async()=>{const o=[...e.vault.media||[],...e.vault.docs||[]];if(o.length===0){e.healthReport="Hiện chưa có tệp đính kèm. Dữ liệu văn bản an toàn 100%.",y();return}e.healthReport=`Đang kiểm tra 0/${o.length} tệp...`,y();let c=0;const h=[];for(let m=0;m<o.length;m++){const f=o[m];try{await bt(e.key,f.id),c++}catch{h.push(f.name)}}e.healthReport=h.length===0?`Toàn vẹn 100%: Đã xác minh ${c}/${o.length} tệp mã hóa an toàn.`:`Cảnh báo: ${c}/${o.length} tệp an toàn, ${h.length} tệp lỗi (${h.join(", ")}).`,y()})}Va().then(()=>{ge(!1,null,t=>E(t,4e3))});y();export{Fe as A,et as E,ce as W,$n as b};
