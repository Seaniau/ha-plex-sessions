/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var j=globalThis,B=j.ShadowRoot&&(j.ShadyCSS===void 0||j.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Z=Symbol(),fe=new WeakMap,M=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==Z)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(B&&e===void 0){let s=t!==void 0&&t.length===1;s&&(e=fe.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&fe.set(t,e))}return e}toString(){return this.cssText}},$e=i=>new M(typeof i=="string"?i:i+"",void 0,Z),U=(i,...e)=>{let t=i.length===1?i[0]:e.reduce((s,n,r)=>s+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+i[r+1],i[0]);return new M(t,i,Z)},ve=(i,e)=>{if(B)i.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let s=document.createElement("style"),n=j.litNonce;n!==void 0&&s.setAttribute("nonce",n),s.textContent=t.cssText,i.appendChild(s)}},ee=B?i=>i:i=>i instanceof CSSStyleSheet?(e=>{let t="";for(let s of e.cssRules)t+=s.cssText;return $e(t)})(i):i;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var{is:Ke,defineProperty:Fe,getOwnPropertyDescriptor:Ge,getOwnPropertyNames:Je,getOwnPropertySymbols:Ye,getPrototypeOf:Qe}=Object,I=globalThis,ye=I.trustedTypes,Xe=ye?ye.emptyScript:"",Ze=I.reactiveElementPolyfillSupport,H=(i,e)=>i,te={toAttribute(i,e){switch(e){case Boolean:i=i?Xe:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,e){let t=i;switch(e){case Boolean:t=i!==null;break;case Number:t=i===null?null:Number(i);break;case Object:case Array:try{t=JSON.parse(i)}catch{t=null}}return t}},be=(i,e)=>!Ke(i,e),_e={attribute:!0,type:String,converter:te,reflect:!1,useDefault:!1,hasChanged:be};Symbol.metadata??=Symbol("metadata"),I.litPropertyMetadata??=new WeakMap;var _=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=_e){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let s=Symbol(),n=this.getPropertyDescriptor(e,s,t);n!==void 0&&Fe(this.prototype,e,n)}}static getPropertyDescriptor(e,t,s){let{get:n,set:r}=Ge(this.prototype,e)??{get(){return this[t]},set(o){this[t]=o}};return{get:n,set(o){let c=n?.call(this);r?.call(this,o),this.requestUpdate(e,c,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??_e}static _$Ei(){if(this.hasOwnProperty(H("elementProperties")))return;let e=Qe(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(H("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(H("properties"))){let t=this.properties,s=[...Je(t),...Ye(t)];for(let n of s)this.createProperty(n,t[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[s,n]of t)this.elementProperties.set(s,n)}this._$Eh=new Map;for(let[t,s]of this.elementProperties){let n=this._$Eu(t,s);n!==void 0&&this._$Eh.set(n,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let s=new Set(e.flat(1/0).reverse());for(let n of s)t.unshift(ee(n))}else e!==void 0&&t.push(ee(e));return t}static _$Eu(e,t){let s=t.attribute;return s===!1?void 0:typeof s=="string"?s:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ve(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){let s=this.constructor.elementProperties.get(e),n=this.constructor._$Eu(e,s);if(n!==void 0&&s.reflect===!0){let r=(s.converter?.toAttribute!==void 0?s.converter:te).toAttribute(t,s.type);this._$Em=e,r==null?this.removeAttribute(n):this.setAttribute(n,r),this._$Em=null}}_$AK(e,t){let s=this.constructor,n=s._$Eh.get(e);if(n!==void 0&&this._$Em!==n){let r=s.getPropertyOptions(n),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:te;this._$Em=n;let c=o.fromAttribute(t,r.type);this[n]=c??this._$Ej?.get(n)??c,this._$Em=null}}requestUpdate(e,t,s,n=!1,r){if(e!==void 0){let o=this.constructor;if(n===!1&&(r=this[e]),s??=o.getPropertyOptions(e),!((s.hasChanged??be)(r,t)||s.useDefault&&s.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(o._$Eu(e,s))))return;this.C(e,t,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:n,wrapped:r},o){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,o??t??this[e]),r!==!0||o!==void 0)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),n===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,r]of this._$Ep)this[n]=r;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[n,r]of s){let{wrapped:o}=r,c=this[n];o!==!0||this._$AL.has(n)||c===void 0||this.C(n,void 0,r,c)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(t)):this._$EM()}catch(s){throw e=!1,this._$EM(),s}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};_.elementStyles=[],_.shadowRootOptions={mode:"open"},_[H("elementProperties")]=new Map,_[H("finalized")]=new Map,Ze?.({ReactiveElement:_}),(I.reactiveElementVersions??=[]).push("2.1.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var se=globalThis,xe=i=>i,W=se.trustedTypes,we=W?W.createPolicy("lit-html",{createHTML:i=>i}):void 0,ne="$lit$",b=`lit$${Math.random().toFixed(9).slice(2)}$`,re="?"+b,et=`<${re}>`,E=document,L=()=>E.createComment(""),N=i=>i===null||typeof i!="object"&&typeof i!="function",oe=Array.isArray,Pe=i=>oe(i)||typeof i?.[Symbol.iterator]=="function",ie=`[ 	
\f\r]`,R=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ae=/-->/g,Se=/>/g,A=RegExp(`>|${ie}(?:([^\\s"'>=/]+)(${ie}*=${ie}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ee=/'/g,Ce=/"/g,Te=/^(?:script|style|textarea|title)$/i,ae=i=>(e,...t)=>({_$litType$:i,strings:e,values:t}),g=ae(1),gt=ae(2),ft=ae(3),x=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),ke=new WeakMap,S=E.createTreeWalker(E,129);function Me(i,e){if(!oe(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return we!==void 0?we.createHTML(e):e}var Ue=(i,e)=>{let t=i.length-1,s=[],n,r=e===2?"<svg>":e===3?"<math>":"",o=R;for(let c=0;c<t;c++){let a=i[c],h,m,l=-1,u=0;for(;u<a.length&&(o.lastIndex=u,m=o.exec(a),m!==null);)u=o.lastIndex,o===R?m[1]==="!--"?o=Ae:m[1]!==void 0?o=Se:m[2]!==void 0?(Te.test(m[2])&&(n=RegExp("</"+m[2],"g")),o=A):m[3]!==void 0&&(o=A):o===A?m[0]===">"?(o=n??R,l=-1):m[1]===void 0?l=-2:(l=o.lastIndex-m[2].length,h=m[1],o=m[3]===void 0?A:m[3]==='"'?Ce:Ee):o===Ce||o===Ee?o=A:o===Ae||o===Se?o=R:(o=A,n=void 0);let p=o===A&&i[c+1].startsWith("/>")?" ":"";r+=o===R?a+et:l>=0?(s.push(h),a.slice(0,l)+ne+a.slice(l)+b+p):a+b+(l===-2?c:p)}return[Me(i,r+(i[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]},O=class i{constructor({strings:e,_$litType$:t},s){let n;this.parts=[];let r=0,o=0,c=e.length-1,a=this.parts,[h,m]=Ue(e,t);if(this.el=i.createElement(h,s),S.currentNode=this.el.content,t===2||t===3){let l=this.el.content.firstChild;l.replaceWith(...l.childNodes)}for(;(n=S.nextNode())!==null&&a.length<c;){if(n.nodeType===1){if(n.hasAttributes())for(let l of n.getAttributeNames())if(l.endsWith(ne)){let u=m[o++],p=n.getAttribute(l).split(b),f=/([.?@])?(.*)/.exec(u);a.push({type:1,index:r,name:f[2],strings:p,ctor:f[1]==="."?q:f[1]==="?"?K:f[1]==="@"?F:k}),n.removeAttribute(l)}else l.startsWith(b)&&(a.push({type:6,index:r}),n.removeAttribute(l));if(Te.test(n.tagName)){let l=n.textContent.split(b),u=l.length-1;if(u>0){n.textContent=W?W.emptyScript:"";for(let p=0;p<u;p++)n.append(l[p],L()),S.nextNode(),a.push({type:2,index:++r});n.append(l[u],L())}}}else if(n.nodeType===8)if(n.data===re)a.push({type:2,index:r});else{let l=-1;for(;(l=n.data.indexOf(b,l+1))!==-1;)a.push({type:7,index:r}),l+=b.length-1}r++}}static createElement(e,t){let s=E.createElement("template");return s.innerHTML=e,s}};function C(i,e,t=i,s){if(e===x)return e;let n=s!==void 0?t._$Co?.[s]:t._$Cl,r=N(e)?void 0:e._$litDirective$;return n?.constructor!==r&&(n?._$AO?.(!1),r===void 0?n=void 0:(n=new r(i),n._$AT(i,t,s)),s!==void 0?(t._$Co??=[])[s]=n:t._$Cl=n),n!==void 0&&(e=C(i,n._$AS(i,e.values),n,s)),e}var V=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:s}=this._$AD,n=(e?.creationScope??E).importNode(t,!0);S.currentNode=n;let r=S.nextNode(),o=0,c=0,a=s[0];for(;a!==void 0;){if(o===a.index){let h;a.type===2?h=new P(r,r.nextSibling,this,e):a.type===1?h=new a.ctor(r,a.name,a.strings,this,e):a.type===6&&(h=new G(r,this,e)),this._$AV.push(h),a=s[++c]}o!==a?.index&&(r=S.nextNode(),o++)}return S.currentNode=E,n}p(e){let t=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}},P=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,n){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=C(this,e,t),N(e)?e===d||e==null||e===""?(this._$AH!==d&&this._$AR(),this._$AH=d):e!==this._$AH&&e!==x&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Pe(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==d&&N(this._$AH)?this._$AA.nextSibling.data=e:this.T(E.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:s}=e,n=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=O.createElement(Me(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===n)this._$AH.p(t);else{let r=new V(n,this),o=r.u(this.options);r.p(t),this.T(o),this._$AH=r}}_$AC(e){let t=ke.get(e.strings);return t===void 0&&ke.set(e.strings,t=new O(e)),t}k(e){oe(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,s,n=0;for(let r of e)n===t.length?t.push(s=new i(this.O(L()),this.O(L()),this,this.options)):s=t[n],s._$AI(r),n++;n<t.length&&(this._$AR(s&&s._$AB.nextSibling,n),t.length=n)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let s=xe(e).nextSibling;xe(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},k=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,n,r){this.type=1,this._$AH=d,this._$AN=void 0,this.element=e,this.name=t,this._$AM=n,this.options=r,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=d}_$AI(e,t=this,s,n){let r=this.strings,o=!1;if(r===void 0)e=C(this,e,t,0),o=!N(e)||e!==this._$AH&&e!==x,o&&(this._$AH=e);else{let c=e,a,h;for(e=r[0],a=0;a<r.length-1;a++)h=C(this,c[s+a],t,a),h===x&&(h=this._$AH[a]),o||=!N(h)||h!==this._$AH[a],h===d?e=d:e!==d&&(e+=(h??"")+r[a+1]),this._$AH[a]=h}o&&!n&&this.j(e)}j(e){e===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},q=class extends k{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===d?void 0:e}},K=class extends k{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==d)}},F=class extends k{constructor(e,t,s,n,r){super(e,t,s,n,r),this.type=5}_$AI(e,t=this){if((e=C(this,e,t,0)??d)===x)return;let s=this._$AH,n=e===d&&s!==d||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,r=e!==d&&(s===d||n);n&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},G=class{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){C(this,e)}},He={M:ne,P:b,A:re,C:1,L:Ue,R:V,D:Pe,V:C,I:P,H:k,N:K,U:F,B:q,F:G},tt=se.litHtmlPolyfillSupport;tt?.(O,P),(se.litHtmlVersions??=[]).push("3.3.3");var Re=(i,e,t)=>{let s=t?.renderBefore??e,n=s._$litPart$;if(n===void 0){let r=t?.renderBefore??null;s._$litPart$=n=new P(e.insertBefore(L(),r),r,void 0,t??{})}return n._$AI(i),n};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var ce=globalThis,v=class extends _{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Re(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return x}};v._$litElement$=!0,v.finalized=!0,ce.litElementHydrateSupport?.({LitElement:v});var it=ce.litElementPolyfillSupport;it?.({LitElement:v});(ce.litElementVersions??=[]).push("4.2.2");/**
 * @license
 * Copyright 2022 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 *//**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var Le={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Ne=i=>(...e)=>({_$litDirective$:i,values:e}),J=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,s){this._$Ct=e,this._$AM=t,this._$Ci=s}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var{I:st}=He,Oe=i=>i;var ze=()=>document.createComment(""),T=(i,e,t)=>{let s=i._$AA.parentNode,n=e===void 0?i._$AB:e._$AA;if(t===void 0){let r=s.insertBefore(ze(),n),o=s.insertBefore(ze(),n);t=new st(r,o,i,i.options)}else{let r=t._$AB.nextSibling,o=t._$AM,c=o!==i;if(c){let a;t._$AQ?.(i),t._$AM=i,t._$AP!==void 0&&(a=i._$AU)!==o._$AU&&t._$AP(a)}if(r!==n||c){let a=t._$AA;for(;a!==r;){let h=Oe(a).nextSibling;Oe(s).insertBefore(a,n),a=h}}}return t},w=(i,e,t=i)=>(i._$AI(e,t),i),nt={},De=(i,e=nt)=>i._$AH=e,je=i=>i._$AH,Y=i=>{i._$AR(),i._$AA.remove()};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var Be=(i,e,t)=>{let s=new Map;for(let n=e;n<=t;n++)s.set(i[n],n);return s},Ie=Ne(class extends J{constructor(i){if(super(i),i.type!==Le.CHILD)throw Error("repeat() can only be used in text expressions")}dt(i,e,t){let s;t===void 0?t=e:e!==void 0&&(s=e);let n=[],r=[],o=0;for(let c of i)n[o]=s?s(c,o):o,r[o]=t(c,o),o++;return{values:r,keys:n}}render(i,e,t){return this.dt(i,e,t).values}update(i,[e,t,s]){let n=je(i),{values:r,keys:o}=this.dt(e,t,s);if(!Array.isArray(n))return this.ut=o,r;let c=this.ut??=[],a=[],h,m,l=0,u=n.length-1,p=0,f=r.length-1;for(;l<=u&&p<=f;)if(n[l]===null)l++;else if(n[u]===null)u--;else if(c[l]===o[p])a[p]=w(n[l],r[p]),l++,p++;else if(c[u]===o[f])a[f]=w(n[u],r[f]),u--,f--;else if(c[l]===o[f])a[f]=w(n[l],r[f]),T(i,a[f+1],n[l]),l++,f--;else if(c[u]===o[p])a[p]=w(n[u],r[p]),T(i,n[l],n[u]),u--,p++;else if(h===void 0&&(h=Be(o,p,f),m=Be(c,l,u)),h.has(c[l]))if(h.has(c[u])){let y=m.get(o[p]),X=y!==void 0?n[y]:null;if(X===null){let ge=T(i,n[l]);w(ge,r[p]),a[p]=ge}else a[p]=w(X,r[p]),T(i,n[l],X),n[y]=null;p++}else Y(n[u]),u--;else Y(n[l]),l++;for(;p<=f;){let y=T(i,a[f+1]);w(y,r[p]),a[p++]=y}for(;l<=u;){let y=n[l++];y!==null&&Y(y)}return this.ut=o,De(i,a),x}});var We=U`
  :host {
    display: block;
    color: var(--primary-text-color);
    --muted: var(--secondary-text-color);
    --line: color-mix(in srgb, currentColor 11%, transparent);
    font-size: 14px;
  }
  :host([hidden]) {
    display: none;
  }
  ha-card {
    display: block;
    overflow: hidden;
    container-type: inline-size;
  }
  * {
    box-sizing: border-box;
  }
  header {
    padding: 19px 20px 16px;
  }
  .heading,
  .summary,
  .time,
  .main,
  .badges,
  .status,
  .status span,
  button {
    display: flex;
    align-items: center;
  }
  .heading,
  .time,
  .status,
  button {
    justify-content: space-between;
    gap: 10px;
  }
  h2,
  h3 {
    margin: 0;
    line-height: 1.22;
    letter-spacing: -0.03em;
    overflow-wrap: anywhere;
  }
  h2 {
    font-size: 21px;
    font-weight: 620;
  }
  h3 {
    font-size: 20px;
    font-weight: 660;
  }
  .count {
    font-size: 14px;
    min-width: 28px;
    text-align: center;
    border-radius: 20px;
    padding: 4px 8px;
    background: color-mix(in srgb, var(--ps-accent) 20%, transparent);
    font-weight: 650;
  }
  .summary,
  .time,
  .subtitle,
  dt,
  .badges,
  .status {
    color: var(--muted);
    font-size: 13px;
    line-height: 1.45;
  }
  .summary {
    margin-top: 6px;
  }
  section {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 360px), 1fr));
    gap: 1px;
    background: var(--line);
  }
  article {
    min-width: 0;
    isolation: isolate;
    position: relative;
    overflow: hidden;
    padding: 18px 20px 12px;
    background: var(--ha-card-background, var(--card-background-color, #fff));
    animation: enter 0.24s ease-out;
  }
  article.leaving {
    animation: enter 0.16s ease-in reverse forwards;
  }
  article:first-child {
    box-shadow: 0 -1px var(--line);
  }
  section:has(article) {
    border-top: 1px solid var(--line);
  }
  .backdrop {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: blur(28px);
    opacity: 0.15;
    z-index: -1;
  }
  .main {
    gap: 17px;
  }
  .poster {
    width: min(var(--ps-poster), 31%);
    aspect-ratio: 2/3;
    flex: none;
    display: grid;
    place-items: center;
    overflow: hidden;
    border-radius: 9px;
    background: var(--line);
    color: var(--muted);
    --mdc-icon-size: 32px;
    box-shadow: 0 3px 12px #0002;
  }
  .poster img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .square {
    aspect-ratio: 1;
  }
  .copy {
    min-width: 0;
    flex: 1;
    overflow-wrap: anywhere;
  }
  .status {
    font-size: 11px;
    letter-spacing: 0.05em;
    line-height: 1.3;
    margin-bottom: 6px;
    flex-wrap: wrap;
  }
  .status span {
    text-transform: uppercase;
    font-weight: 720;
    --mdc-icon-size: 16px;
    color: var(--warning-color, #bb7016);
    gap: 3px;
  }
  .status .playing {
    color: var(--success-color, #21946e);
  }
  .subtitle {
    margin-top: 3px;
  }
  .client {
    font-size: 14px;
    line-height: 1.35;
    font-weight: 520;
    margin-top: 13px;
  }
  .badges {
    flex-wrap: wrap;
    gap: 6px 9px;
    margin-top: 7px;
    font-size: 12px;
  }
  b {
    border-radius: 5px;
    background: color-mix(in srgb, var(--tint, #89939c) 15%, transparent);
    color: color-mix(
      in srgb,
      var(--tint, #89939c) 60%,
      var(--primary-text-color, #131a21)
    );
    padding: 3px 7px;
    font-weight: 650;
  }
  .direct_play {
    --tint: #11af77;
  }
  .direct_stream {
    --tint: #4795ec;
  }
  .hardware {
    --tint: #09b4d0;
  }
  .hw_encode,
  .hw_decode {
    --tint: #ad7fff;
  }
  .software,
  .transcode {
    --tint: #fa7929;
  }
  .bar,
  progress {
    display: block;
    background: var(--line);
    width: 100%;
    border-radius: 10px;
    overflow: hidden;
    border: 0;
    height: 5px;
    margin: 17px 0 7px;
    accent-color: var(--ps-accent);
  }
  .bar i {
    height: 100%;
    background: var(--ps-accent);
    display: block;
    transform-origin: left;
    transition: transform 1s linear;
    border-radius: inherit;
  }
  progress {
    margin: 4px 0 7px;
    height: 3px;
  }
  .time {
    font-variant-numeric: tabular-nums;
    font-size: 12px;
  }
  button {
    cursor: pointer;
    min-height: 38px;
    width: 100%;
    background: none;
    border: none;
    color: var(--muted);
    margin: 8px 0 -6px;
    border-top: 1px solid var(--line);
    padding: 5px 0 0;
    font: inherit;
    font-size: 13px;
    --mdc-icon-size: 18px;
  }
  button:hover {
    color: inherit;
  }
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 8px 16px;
    font-size: 13px;
    animation: enter 0.2s ease-out;
  }
  dd {
    margin: 0;
    text-align: right;
    overflow-wrap: anywhere;
  }
  .compact .poster {
    max-width: 65px;
  }
  .compact h3 {
    font-size: 17px;
  }
  .compact .client,
  .compact .badges {
    margin-top: 4px;
  }
  .compact .status {
    margin-bottom: 2px;
  }
  [role="status"] {
    padding: 15px 20px 24px;
    color: var(--muted);
    animation: enter 0.24s ease-out;
  }
  @container (max-width:350px) {
    .main {
      gap: 12px;
    }
    article,
    header {
      padding-inline: 14px;
    }
    h3 {
      font-size: 18px;
    }
    .badges,
    .summary {
      font-size: 12px;
    }
  }
  @container (max-width:220px) {
    .main {
      display: block;
    }
    .poster {
      margin-bottom: 12px;
      width: 54px;
    }
  }
  @keyframes enter {
    from {
      opacity: 0;
      transform: translateY(5px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    *,
    .bar i {
      animation: none;
      transition: none;
    }
  }
`;var le=class extends v{static styles=U`
    :host {
      display: grid;
      gap: 14px;
      padding: 8px 0;
    }
    label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    input,
    select {
      font: inherit;
      color: inherit;
      background: var(--card-background-color);
      border: 1px solid var(--divider-color, #888);
      padding: 8px;
      border-radius: 6px;
      max-width: 60%;
    }
    input[type="checkbox"] {
      width: 18px;
      height: 18px;
    }
  `;config;servers=[];ha;generation=0;unsub;setConfig(e){this.config=e,this.requestUpdate()}set hass(e){this.ha?.connection!==e.connection&&(this.ha=e,this.isConnected&&this.load())}connectedCallback(){super.connectedCallback(),this.load()}disconnectedCallback(){super.disconnectedCallback(),this.generation++,this.unsub?.()}load(){let e=++this.generation;this.unsub?.(),this.ha?.connection.subscribeMessage(t=>{e===this.generation&&(this.servers=t.servers,this.requestUpdate())},{type:"plex_sessions/subscribe"}).then(t=>{e===this.generation?this.unsub=t:t()}).catch(()=>{})}change(e){let t=e.target,s={...this.config};t.value?s[t.name]=t.type==="checkbox"?t.checked:t.type==="number"?Number(t.value):t.value:delete s[t.name],this.setConfig(s),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s},bubbles:!0,composed:!0}))}render(){if(!this.config)return;let e=(n,r,o="text")=>g`<label
        >${r}<input
          name=${n}
          type=${o}
          .value=${String(this.config[n]??"")}
          @change=${this.change}
      /></label>`,t=(n,r,o=!1)=>g`<label
        >${r}<input
          type="checkbox"
          name=${n}
          .checked=${this.config[n]??o}
          @change=${this.change}
      /></label>`,s=(n,r,o)=>g`<label
        >${r}<select name=${n} @change=${this.change}>
          ${o.map(([c,a])=>g`<option value=${c} ?selected=${this.config[n]===c}>${a}</option>`)}
        </select></label
      >`;return g`${e("title","Heading")}${s("server","Server",[["","All permitted servers"],...this.servers.map(n=>[n.id,n.name])])}
    ${s("layout","Layout",[["expandable","Expandable"],["compact","Compact"],["detailed","Detailed"]])}
    ${s("media_type","Media",[["","All media"],["movie","Movies"],["episode","Episodes"],["track","Music"]])}
    ${e("user","Plex user filter")}${e("accent","Accent colour")}${e("poster_width","Poster width (54\u2013160 px)","number")}
    ${t("show_summary","Summary",!0)}${t("show_art","Artwork",!0)}${t("backdrop","Blurred backdrop")}
    ${t("show_user","Viewer name",!0)}${t("show_transcode_progress","Transcode progress",!0)}
    ${t("hide_idle","Hide when idle")}${e("empty_text","Idle message")}`}};customElements.get("plex-sessions-editor")||customElements.define("plex-sessions-editor",le);var rt={direct_play:"Direct Play",direct_stream:"Direct Stream",transcode:"Transcode",unknown:"Unknown"},ot={hardware:"HW",hw_decode:"HW decode",hw_encode:"HW encode",software:"SW"},at={lan:"Local",wan:"Remote",relay:"Relay"},$=(...i)=>i.filter(e=>e!=null&&e!=="").join(" \xB7 "),Q=i=>String(i).padStart(2,"0"),he=i=>{let e=Math.max(0,Math.floor(i));return(e>=3600?Math.floor(e/3600)+":":"")+Q(Math.floor(e/60)%60)+":"+Q(e%60)},de=i=>g`<ha-icon icon=${"mdi:"+i}></ha-icon>`,pe=i=>i===void 0?"":(i/1e3).toFixed(1)+" Mbps",Ve=(i,e)=>e&&e!==i?[i,e].filter(Boolean).join(" \u2192 "):i,ue=i=>i==="4k"||i==="2160"?"4K":i&&/^\d+$/.test(i)?i+"p":i,qe=i=>i===2?"Stereo":i===6?"5.1":i===8?"7.1":i?i+" ch":"",D=(...i)=>i.filter(Boolean).join(" "),z=i=>i?.toUpperCase(),ct=i=>i.series?$(i.season!=null&&i.episode!=null?"S"+Q(i.season)+"E"+Q(i.episode):"",i.title):i.artist?$(i.artist,i.album):$(i.year,i.live?"Live TV":i.type==="movie"?"Movie":i.type),lt=i=>i.decision==="transcode"?D(ot[i.hardware||""],i.video_decision!=="transcode"&&i.audio_decision==="transcode"?"Audio transcode":"Transcode"):rt[i.decision],ht="plex_sessions/subscribe",me=class extends v{static styles=We;config={type:"custom:plex-sessions-card"};ha;connection;snapshot;error="";unsubscribe;generation=0;timer;anchor=0;pendingExit;connectionWarning;accept(e){window.clearTimeout(this.connectionWarning),window.clearTimeout(this.pendingExit);let t=()=>{this.error=e.version!==1?"Card update required. Refresh Home Assistant.":"",this.snapshot=this.error?void 0:e,this.anchor=performance.now(),this.sync()},s=this.servers(),n=e.version===1&&!document.hidden&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&s.every(c=>e.servers.some(a=>a.id===c.id&&a.available)),r=new Set(e.servers.flatMap(c=>c.sessions.map(a=>c.id+"/"+a.id))),o=!1;for(let c of this.renderRoot.querySelectorAll("article")){let a=n&&!r.has(c.dataset.key||"");c.classList.toggle("leaving",a),o||=a}o?this.pendingExit=window.setTimeout(t,160):t()}opened=new Set;art=new Map;order=new Map;next=0;static getConfigElement(){return document.createElement("plex-sessions-editor")}static getStubConfig(){return{layout:"expandable"}}getCardSize(){return Math.max(1,this.rows().length*(this.config.layout==="compact"?2:4))}getGridOptions(){return{columns:12,rows:"auto",min_columns:6}}setConfig(e){if(e.layout&&!["expandable","detailed","compact"].includes(e.layout))throw Error("Unsupported layout");this.config={...e},this.sync()}set hass(e){this.ha=e,this.connect()}connectedCallback(){super.connectedCallback(),this.connect(),document.addEventListener("visibilitychange",this.visibility)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this.visibility),this.reset()}offline=()=>{window.clearTimeout(this.pendingExit),this.snapshot=void 0,this.awaitSnapshot(),this.sync()};awaitSnapshot(){this.error="",window.clearTimeout(this.connectionWarning),this.connectionWarning=window.setTimeout(()=>{this.error="Waiting for Plex Sessions. Check the Home Assistant connection.",this.requestUpdate()},5e3)}reset(){window.clearTimeout(this.connectionWarning),this.error="",window.clearTimeout(this.pendingExit),this.generation++,this.connection?.removeEventListener?.("disconnected",this.offline),this.connection=void 0,this.unsubscribe?.(),this.unsubscribe=void 0,this.snapshot=void 0,this.sync()}connect(){if(!this.ha||!this.isConnected||this.connection===this.ha.connection)return;this.reset(),this.awaitSnapshot();let e=this.generation,t=this.connection=this.ha.connection;t.addEventListener?.("disconnected",this.offline),t.subscribeMessage(s=>{e===this.generation&&this.accept(s)},{type:ht}).then(s=>{e!==this.generation?s():this.unsubscribe=s}).catch(()=>{e===this.generation&&(window.clearTimeout(this.connectionWarning),this.error="Plex Sessions is unavailable. Check the integration and refresh.",this.sync())})}servers(){return this.snapshot?.servers.filter(e=>!this.config.server||e.id===this.config.server)||[]}rows(){return this.servers().flatMap(e=>e.sessions.filter(t=>(!this.config.user||this.config.user===t.user)&&(!this.config.media_type||this.config.media_type===t.type)).map(t=>({s:t,server:e,key:e.id+"/"+t.id})))}visibility=()=>{this.sync()};sync(){let e=this.rows(),t=new Set(e.map(r=>r.key));for(let r of this.order.keys())t.has(r)||(this.opened.delete(r),this.order.delete(r));let s=new Set;for(let{s:r,key:o,server:c}of e){if(this.order.has(o)||this.order.set(o,this.next++),!this.isConnected||!this.ha||!r.art||this.config.show_art===!1)continue;let a=c.id+"/"+r.art;if(s.add(a),this.art.has(a))continue;let h=new AbortController;this.art.set(a,{cancel:h}),this.ha.fetchWithAuth("/api/plex_sessions/art/"+encodeURIComponent(c.id)+"/"+encodeURIComponent(r.art),{signal:h.signal,redirect:"error",cache:"no-store"}).then(async m=>{if(!m.ok)throw Error("Unavailable");let l=await m.blob();!h.signal.aborted&&["image/jpeg","image/png","image/webp"].includes(l.type)&&(this.art.set(a,{src:URL.createObjectURL(l),cancel:h}),this.requestUpdate())}).catch(()=>{h.signal.aborted||this.art.delete(a)})}for(let[r,o]of this.art)s.has(r)||(o.cancel.abort(),o.src&&URL.revokeObjectURL(o.src),this.art.delete(r));let n=this.isConnected&&!document.hidden&&e.some(({s:r})=>r.state==="playing"&&r.duration);n||(window.clearInterval(this.timer),this.timer=void 0),n&&this.timer===void 0&&(this.timer=window.setInterval(()=>this.requestUpdate(),1e3)),this.requestUpdate()}details(e){let t=[["Client",$(e.app,e.platform,e.secure===void 0?"":e.secure?"Secure":"Insecure")],["Video",$(Ve(D(ue(e.resolution),z(e.video)),D(ue(e.height_out?.toString()),z(e.video_out))),e.video_decision,e.hdr)],["Audio",$(Ve(D(z(e.audio),qe(e.channels)),D(z(e.audio_out),qe(e.channels_out))),e.language,e.audio_decision)],["Subtitles",$(e.subtitle,z(e.subtitle_codec),e.subtitle_decision)],["Processing",$(e.decoder?"Decode "+e.decoder:"",e.encoder?"Encode "+e.encoder:"",e.hardware==="unknown"?"Acceleration unknown":e.hardware==="software"?"Software":"")],["Transcoder",$(e.speed!==void 0?e.speed.toFixed(1)+"\xD7":"",e.throttled?"Throttled":"")],["Bitrate",pe(e.bitrate)]];return g`<dl>
        ${t.map(([s,n])=>n?g`<dt>${s}</dt>
                <dd>${n}</dd>`:d)}
      </dl>
      ${e.progress!=null&&this.config.show_transcode_progress!==!1?g`<div class="time">
                Transcoded <span>${Math.round(e.progress)}%</span>
              </div>
              <progress
                aria-label="Transcoded"
                max="100"
                value=${e.progress}
              ></progress>`:d}`}timeline(e){if(e.live||!e.duration||e.position==null)return d;let t=Math.max(0,(this.snapshot?.now||0)-e.observed+(performance.now()-this.anchor)/1e3),s=Math.min(e.duration,e.position+(e.state==="playing"?t:0)),n=s/e.duration*100;return g`<div
        class="bar"
        role="progressbar"
        aria-label="Playback"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${Math.floor(n)}
      >
        <i style=${"transform:scaleX("+n/100+")"}></i>
      </div>
      <div class="time">
        <span>${he(s)} / ${he(e.duration)}</span
        ><span>−${he(e.duration-s)}</span>
      </div>`}session(e,t,s){let n=this.config,r=!n.layout||n.layout==="expandable",o=n.layout==="detailed"||r&&this.opened.has(s),c=this.art.get(t.id+"/"+e.art)?.src,a=c?g`<img src=${c} alt="" />`:de(e.type==="track"?"music-note":"movie-open-outline");return g`<article data-key=${s} class=${n.layout||"expandable"}>
      ${n.backdrop&&c?g`<img class="backdrop" src=${c} alt="" />`:d}
      <div class="main">
        ${n.show_art!==!1?g`<div class=${e.type==="track"?"poster square":"poster"}>${a}</div>`:d}
        <div class="copy">
          <div class="status">
            <span class=${e.state}
              >${de(e.state==="paused"?"pause":e.state==="playing"?"play":"loading")}
              ${e.live?"Live \xB7 ":""}${e.state}</span
            >${this.servers().length>1?t.name:""}
          </div>
          <h3>${e.series||e.title}</h3>
          <div class="subtitle">${ct(e)}</div>
          <div class="client">
            ${$(n.show_user!==!1?e.user:"",e.player||e.app)}
          </div>
          <div class="badges">
            <b class=${e.hardware||e.decision}>${lt(e)}</b
            >${$(ue(e.resolution),at[e.location||""],pe(e.bandwidth))}
          </div>
        </div>
      </div>
      ${this.timeline(e)}
      ${r?g`<button
              aria-expanded=${String(o)}
              @click=${()=>{o?this.opened.delete(s):this.opened.add(s),this.requestUpdate()}}
            >
              Stream details ${de(o?"chevron-up":"chevron-down")}
            </button>`:d}
      ${o?this.details(e):d}
    </article>`}render(){let e=this.rows().sort((c,a)=>this.order.get(c.key)-this.order.get(a.key)),t=this.config,s=this.servers().filter(c=>!c.available),n=this.error||(this.snapshot?this.servers().length?s.length?s.map(c=>c.name).join(", ")+" unavailable":"":"No accessible server. Check Plex Sessions access.":"Connecting\u2026"),r=!this.snapshot&&!this.error;if(this.hidden=!!(t.hide_idle&&!e.length&&(r||!n)),this.hidden)return d;this.style.setProperty("--ps-accent",t.accent&&CSS.supports("color",t.accent)?t.accent:"#eba920"),this.style.setProperty("--ps-poster",Math.min(160,Math.max(54,Number(t.poster_width)||106))+"px");let o=e.every(({s:c})=>c.bandwidth!=null)?pe(e.reduce((c,{s:a})=>c+a.bandwidth,0)):"";return g`<ha-card>
      <header>
        <div class="heading">
          <h2>${t.title||"Now Playing"}</h2>
          <span class="count">${e.length}</span>
        </div>
        ${t.show_summary!==!1&&e.length?g`<div class="summary">${$(e.filter(({s:c})=>c.state==="playing").length+" playing",e.filter(({s:c})=>c.state==="paused").length+" paused",e.filter(({s:c})=>c.decision==="transcode").length+" transcoding",o)}</div>`:d}
      </header>
      ${n||!e.length?g`<div role="status">${n||t.empty_text||"Nothing playing"}</div>`:d}
      <section>
        ${Ie(e,c=>c.key,c=>this.session(c.s,c.server,c.key))}
      </section>
    </ha-card>`}};if(!customElements.get("plex-sessions-card")){customElements.define("plex-sessions-card",me);let i=window;(i.customCards??=[]).push({type:"plex-sessions-card",name:"Plex Sessions",description:"Live playback on your Plex servers",preview:!0})}
