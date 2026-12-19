/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var j=globalThis,B=j.ShadowRoot&&(j.ShadyCSS===void 0||j.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Z=Symbol(),ge=new WeakMap,T=class{constructor(e,t,n){if(this._$cssResult$=!0,n!==Z)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(B&&e===void 0){let n=t!==void 0&&t.length===1;n&&(e=ge.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),n&&ge.set(t,e))}return e}toString(){return this.cssText}},$e=i=>new T(typeof i=="string"?i:i+"",void 0,Z),U=(i,...e)=>{let t=i.length===1?i[0]:e.reduce((n,s,o)=>n+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+i[o+1],i[0]);return new T(t,i,Z)},ve=(i,e)=>{if(B)i.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let n=document.createElement("style"),s=j.litNonce;s!==void 0&&n.setAttribute("nonce",s),n.textContent=t.cssText,i.appendChild(n)}},ee=B?i=>i:i=>i instanceof CSSStyleSheet?(e=>{let t="";for(let n of e.cssRules)t+=n.cssText;return $e(t)})(i):i;/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var{is:Ke,defineProperty:Fe,getOwnPropertyDescriptor:Ge,getOwnPropertyNames:Je,getOwnPropertySymbols:Ye,getPrototypeOf:Qe}=Object,I=globalThis,ye=I.trustedTypes,Xe=ye?ye.emptyScript:"",Ze=I.reactiveElementPolyfillSupport,R=(i,e)=>i,te={toAttribute(i,e){switch(e){case Boolean:i=i?Xe:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,e){let t=i;switch(e){case Boolean:t=i!==null;break;case Number:t=i===null?null:Number(i);break;case Object:case Array:try{t=JSON.parse(i)}catch{t=null}}return t}},be=(i,e)=>!Ke(i,e),_e={attribute:!0,type:String,converter:te,reflect:!1,useDefault:!1,hasChanged:be};Symbol.metadata??=Symbol("metadata"),I.litPropertyMetadata??=new WeakMap;var _=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=_e){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),s=this.getPropertyDescriptor(e,n,t);s!==void 0&&Fe(this.prototype,e,s)}}static getPropertyDescriptor(e,t,n){let{get:s,set:o}=Ge(this.prototype,e)??{get(){return this[t]},set(r){this[t]=r}};return{get:s,set(r){let c=s?.call(this);o?.call(this,r),this.requestUpdate(e,c,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??_e}static _$Ei(){if(this.hasOwnProperty(R("elementProperties")))return;let e=Qe(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(R("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(R("properties"))){let t=this.properties,n=[...Je(t),...Ye(t)];for(let s of n)this.createProperty(s,t[s])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[n,s]of t)this.elementProperties.set(n,s)}this._$Eh=new Map;for(let[t,n]of this.elementProperties){let s=this._$Eu(t,n);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let s of n)t.unshift(ee(s))}else e!==void 0&&t.push(ee(e));return t}static _$Eu(e,t){let n=t.attribute;return n===!1?void 0:typeof n=="string"?n:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ve(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,n);if(s!==void 0&&n.reflect===!0){let o=(n.converter?.toAttribute!==void 0?n.converter:te).toAttribute(t,n.type);this._$Em=e,o==null?this.removeAttribute(s):this.setAttribute(s,o),this._$Em=null}}_$AK(e,t){let n=this.constructor,s=n._$Eh.get(e);if(s!==void 0&&this._$Em!==s){let o=n.getPropertyOptions(s),r=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:te;this._$Em=s;let c=r.fromAttribute(t,o.type);this[s]=c??this._$Ej?.get(s)??c,this._$Em=null}}requestUpdate(e,t,n,s=!1,o){if(e!==void 0){let r=this.constructor;if(s===!1&&(o=this[e]),n??=r.getPropertyOptions(e),!((n.hasChanged??be)(o,t)||n.useDefault&&n.reflect&&o===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,n))))return;this.C(e,t,n)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:s,wrapped:o},r){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,r??t??this[e]),o!==!0||r!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,o]of this._$Ep)this[s]=o;this._$Ep=void 0}let n=this.constructor.elementProperties;if(n.size>0)for(let[s,o]of n){let{wrapped:r}=o,c=this[s];r!==!0||this._$AL.has(s)||c===void 0||this.C(s,void 0,o,c)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(n=>n.hostUpdate?.()),this.update(t)):this._$EM()}catch(n){throw e=!1,this._$EM(),n}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};_.elementStyles=[],_.shadowRootOptions={mode:"open"},_[R("elementProperties")]=new Map,_[R("finalized")]=new Map,Ze?.({ReactiveElement:_}),(I.reactiveElementVersions??=[]).push("2.1.2");/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var ie=globalThis,xe=i=>i,V=ie.trustedTypes,Ae=V?V.createPolicy("lit-html",{createHTML:i=>i}):void 0,ne="$lit$",b=`lit$${Math.random().toFixed(9).slice(2)}$`,re="?"+b,et=`<${re}>`,C=document,L=()=>C.createComment(""),N=i=>i===null||typeof i!="object"&&typeof i!="function",oe=Array.isArray,Pe=i=>oe(i)||typeof i?.[Symbol.iterator]=="function",se=`[ 	
\f\r]`,H=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,we=/-->/g,Se=/>/g,w=RegExp(`>|${se}(?:([^\\s"'>=/]+)(${se}*=${se}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ce=/'/g,Ee=/"/g,Me=/^(?:script|style|textarea|title)$/i,ae=i=>(e,...t)=>({_$litType$:i,strings:e,values:t}),f=ae(1),ft=ae(2),gt=ae(3),x=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),ke=new WeakMap,S=C.createTreeWalker(C,129);function Te(i,e){if(!oe(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ae!==void 0?Ae.createHTML(e):e}var Ue=(i,e)=>{let t=i.length-1,n=[],s,o=e===2?"<svg>":e===3?"<math>":"",r=H;for(let c=0;c<t;c++){let a=i[c],h,m,l=-1,u=0;for(;u<a.length&&(r.lastIndex=u,m=r.exec(a),m!==null);)u=r.lastIndex,r===H?m[1]==="!--"?r=we:m[1]!==void 0?r=Se:m[2]!==void 0?(Me.test(m[2])&&(s=RegExp("</"+m[2],"g")),r=w):m[3]!==void 0&&(r=w):r===w?m[0]===">"?(r=s??H,l=-1):m[1]===void 0?l=-2:(l=r.lastIndex-m[2].length,h=m[1],r=m[3]===void 0?w:m[3]==='"'?Ee:Ce):r===Ee||r===Ce?r=w:r===we||r===Se?r=H:(r=w,s=void 0);let d=r===w&&i[c+1].startsWith("/>")?" ":"";o+=r===H?a+et:l>=0?(n.push(h),a.slice(0,l)+ne+a.slice(l)+b+d):a+b+(l===-2?c:d)}return[Te(i,o+(i[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),n]},O=class i{constructor({strings:e,_$litType$:t},n){let s;this.parts=[];let o=0,r=0,c=e.length-1,a=this.parts,[h,m]=Ue(e,t);if(this.el=i.createElement(h,n),S.currentNode=this.el.content,t===2||t===3){let l=this.el.content.firstChild;l.replaceWith(...l.childNodes)}for(;(s=S.nextNode())!==null&&a.length<c;){if(s.nodeType===1){if(s.hasAttributes())for(let l of s.getAttributeNames())if(l.endsWith(ne)){let u=m[r++],d=s.getAttribute(l).split(b),g=/([.?@])?(.*)/.exec(u);a.push({type:1,index:o,name:g[2],strings:d,ctor:g[1]==="."?W:g[1]==="?"?K:g[1]==="@"?F:k}),s.removeAttribute(l)}else l.startsWith(b)&&(a.push({type:6,index:o}),s.removeAttribute(l));if(Me.test(s.tagName)){let l=s.textContent.split(b),u=l.length-1;if(u>0){s.textContent=V?V.emptyScript:"";for(let d=0;d<u;d++)s.append(l[d],L()),S.nextNode(),a.push({type:2,index:++o});s.append(l[u],L())}}}else if(s.nodeType===8)if(s.data===re)a.push({type:2,index:o});else{let l=-1;for(;(l=s.data.indexOf(b,l+1))!==-1;)a.push({type:7,index:o}),l+=b.length-1}o++}}static createElement(e,t){let n=C.createElement("template");return n.innerHTML=e,n}};function E(i,e,t=i,n){if(e===x)return e;let s=n!==void 0?t._$Co?.[n]:t._$Cl,o=N(e)?void 0:e._$litDirective$;return s?.constructor!==o&&(s?._$AO?.(!1),o===void 0?s=void 0:(s=new o(i),s._$AT(i,t,n)),n!==void 0?(t._$Co??=[])[n]=s:t._$Cl=s),s!==void 0&&(e=E(i,s._$AS(i,e.values),s,n)),e}var q=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,s=(e?.creationScope??C).importNode(t,!0);S.currentNode=s;let o=S.nextNode(),r=0,c=0,a=n[0];for(;a!==void 0;){if(r===a.index){let h;a.type===2?h=new P(o,o.nextSibling,this,e):a.type===1?h=new a.ctor(o,a.name,a.strings,this,e):a.type===6&&(h=new G(o,this,e)),this._$AV.push(h),a=n[++c]}r!==a?.index&&(o=S.nextNode(),r++)}return S.currentNode=C,s}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings!==void 0?(n._$AI(e,n,t),t+=n.strings.length-2):n._$AI(e[t])),t++}},P=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,s){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=E(this,e,t),N(e)?e===p||e==null||e===""?(this._$AH!==p&&this._$AR(),this._$AH=p):e!==this._$AH&&e!==x&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Pe(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==p&&N(this._$AH)?this._$AA.nextSibling.data=e:this.T(C.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,s=typeof n=="number"?this._$AC(e):(n.el===void 0&&(n.el=O.createElement(Te(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===s)this._$AH.p(t);else{let o=new q(s,this),r=o.u(this.options);o.p(t),this.T(r),this._$AH=o}}_$AC(e){let t=ke.get(e.strings);return t===void 0&&ke.set(e.strings,t=new O(e)),t}k(e){oe(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,n,s=0;for(let o of e)s===t.length?t.push(n=new i(this.O(L()),this.O(L()),this,this.options)):n=t[s],n._$AI(o),s++;s<t.length&&(this._$AR(n&&n._$AB.nextSibling,s),t.length=s)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let n=xe(e).nextSibling;xe(e).remove(),e=n}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},k=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,s,o){this.type=1,this._$AH=p,this._$AN=void 0,this.element=e,this.name=t,this._$AM=s,this.options=o,n.length>2||n[0]!==""||n[1]!==""?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=p}_$AI(e,t=this,n,s){let o=this.strings,r=!1;if(o===void 0)e=E(this,e,t,0),r=!N(e)||e!==this._$AH&&e!==x,r&&(this._$AH=e);else{let c=e,a,h;for(e=o[0],a=0;a<o.length-1;a++)h=E(this,c[n+a],t,a),h===x&&(h=this._$AH[a]),r||=!N(h)||h!==this._$AH[a],h===p?e=p:e!==p&&(e+=(h??"")+o[a+1]),this._$AH[a]=h}r&&!s&&this.j(e)}j(e){e===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},W=class extends k{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===p?void 0:e}},K=class extends k{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==p)}},F=class extends k{constructor(e,t,n,s,o){super(e,t,n,s,o),this.type=5}_$AI(e,t=this){if((e=E(this,e,t,0)??p)===x)return;let n=this._$AH,s=e===p&&n!==p||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,o=e!==p&&(n===p||s);s&&this.element.removeEventListener(this.name,this,n),o&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},G=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){E(this,e)}},Re={M:ne,P:b,A:re,C:1,L:Ue,R:q,D:Pe,V:E,I:P,H:k,N:K,U:F,B:W,F:G},tt=ie.litHtmlPolyfillSupport;tt?.(O,P),(ie.litHtmlVersions??=[]).push("3.3.3");var He=(i,e,t)=>{let n=t?.renderBefore??e,s=n._$litPart$;if(s===void 0){let o=t?.renderBefore??null;n._$litPart$=s=new P(e.insertBefore(L(),o),o,void 0,t??{})}return s._$AI(i),s};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var ce=globalThis,v=class extends _{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=He(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return x}};v._$litElement$=!0,v.finalized=!0,ce.litElementHydrateSupport?.({LitElement:v});var st=ce.litElementPolyfillSupport;st?.({LitElement:v});(ce.litElementVersions??=[]).push("4.2.2");/**
 * @license
 * Copyright 2022 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 *//**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var Le={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Ne=i=>(...e)=>({_$litDirective$:i,values:e}),J=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var{I:it}=Re,Oe=i=>i;var ze=()=>document.createComment(""),M=(i,e,t)=>{let n=i._$AA.parentNode,s=e===void 0?i._$AB:e._$AA;if(t===void 0){let o=n.insertBefore(ze(),s),r=n.insertBefore(ze(),s);t=new it(o,r,i,i.options)}else{let o=t._$AB.nextSibling,r=t._$AM,c=r!==i;if(c){let a;t._$AQ?.(i),t._$AM=i,t._$AP!==void 0&&(a=i._$AU)!==r._$AU&&t._$AP(a)}if(o!==s||c){let a=t._$AA;for(;a!==o;){let h=Oe(a).nextSibling;Oe(n).insertBefore(a,s),a=h}}}return t},A=(i,e,t=i)=>(i._$AI(e,t),i),nt={},De=(i,e=nt)=>i._$AH=e,je=i=>i._$AH,Y=i=>{i._$AR(),i._$AA.remove()};/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */var Be=(i,e,t)=>{let n=new Map;for(let s=e;s<=t;s++)n.set(i[s],s);return n},Ie=Ne(class extends J{constructor(i){if(super(i),i.type!==Le.CHILD)throw Error("repeat() can only be used in text expressions")}dt(i,e,t){let n;t===void 0?t=e:e!==void 0&&(n=e);let s=[],o=[],r=0;for(let c of i)s[r]=n?n(c,r):r,o[r]=t(c,r),r++;return{values:o,keys:s}}render(i,e,t){return this.dt(i,e,t).values}update(i,[e,t,n]){let s=je(i),{values:o,keys:r}=this.dt(e,t,n);if(!Array.isArray(s))return this.ut=r,o;let c=this.ut??=[],a=[],h,m,l=0,u=s.length-1,d=0,g=o.length-1;for(;l<=u&&d<=g;)if(s[l]===null)l++;else if(s[u]===null)u--;else if(c[l]===r[d])a[d]=A(s[l],o[d]),l++,d++;else if(c[u]===r[g])a[g]=A(s[u],o[g]),u--,g--;else if(c[l]===r[g])a[g]=A(s[l],o[g]),M(i,a[g+1],s[l]),l++,g--;else if(c[u]===r[d])a[d]=A(s[u],o[d]),M(i,s[l],s[u]),u--,d++;else if(h===void 0&&(h=Be(r,d,g),m=Be(c,l,u)),h.has(c[l]))if(h.has(c[u])){let y=m.get(r[d]),X=y!==void 0?s[y]:null;if(X===null){let fe=M(i,s[l]);A(fe,o[d]),a[d]=fe}else a[d]=A(X,o[d]),M(i,s[l],X),s[y]=null;d++}else Y(s[u]),u--;else Y(s[l]),l++;for(;d<=g;){let y=M(i,a[g+1]);A(y,o[d]),a[d++]=y}for(;l<=u;){let y=s[l++];y!==null&&Y(y)}return this.ut=r,De(i,a),x}});var Ve=U`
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
  `;config;servers=[];ha;generation=0;unsub;setConfig(e){this.config=e,this.requestUpdate()}set hass(e){this.ha?.connection!==e.connection&&(this.ha=e,this.isConnected&&this.load())}connectedCallback(){super.connectedCallback(),this.load()}disconnectedCallback(){super.disconnectedCallback(),this.generation++,this.unsub?.()}load(){let e=++this.generation;this.unsub?.(),this.ha?.connection.subscribeMessage(t=>{e===this.generation&&(this.servers=t.servers,this.requestUpdate())},{type:"plex_sessions/subscribe"}).then(t=>{e===this.generation?this.unsub=t:t()}).catch(()=>{})}change(e){let t=e.target,n={...this.config};t.value?n[t.name]=t.type==="checkbox"?t.checked:t.type==="number"?Number(t.value):t.value:delete n[t.name],this.setConfig(n),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:n},bubbles:!0,composed:!0}))}render(){if(!this.config)return;let e=(s,o,r="text")=>f`<label
        >${o}<input
          name=${s}
          type=${r}
          .value=${String(this.config[s]??"")}
          @change=${this.change}
      /></label>`,t=(s,o,r=!1)=>f`<label
        >${o}<input
          type="checkbox"
          name=${s}
          .checked=${this.config[s]??r}
          @change=${this.change}
      /></label>`,n=(s,o,r)=>f`<label
        >${o}<select name=${s} @change=${this.change}>
          ${r.map(([c,a])=>f`<option value=${c} ?selected=${this.config[s]===c}>${a}</option>`)}
        </select></label
      >`;return f`${e("title","Heading")}${n("server","Server",[["","All permitted servers"],...this.servers.map(s=>[s.id,s.name])])}
    ${n("layout","Layout",[["expandable","Expandable"],["compact","Compact"],["detailed","Detailed"]])}
    ${n("media_type","Media",[["","All media"],["movie","Movies"],["episode","Episodes"],["track","Music"]])}
    ${e("user","Plex user filter")}${e("accent","Accent colour")}${e("poster_width","Poster width (54\u2013160 px)","number")}
    ${t("show_summary","Summary",!0)}${t("show_art","Artwork",!0)}${t("backdrop","Blurred backdrop")}
    ${t("show_user","Viewer name",!0)}${t("show_transcode_progress","Transcode progress",!0)}
    ${t("hide_idle","Hide when idle")}${e("empty_text","Idle message")}`}};customElements.get("plex-sessions-editor")||customElements.define("plex-sessions-editor",le);var rt={direct_play:"Direct Play",direct_stream:"Direct Stream",transcode:"Transcode",unknown:"Unknown"},ot={hardware:"HW",hw_decode:"HW decode",hw_encode:"HW encode",software:"SW"},at={lan:"Local",wan:"Remote",relay:"Relay"},$=(...i)=>i.filter(e=>e!=null&&e!=="").join(" \xB7 "),Q=i=>String(i).padStart(2,"0"),he=i=>{let e=Math.max(0,Math.floor(i));return(e>=3600?Math.floor(e/3600)+":":"")+Q(Math.floor(e/60)%60)+":"+Q(e%60)},de=i=>f`<ha-icon icon=${"mdi:"+i}></ha-icon>`,pe=i=>i===void 0?"":(i/1e3).toFixed(1)+" Mbps",qe=(i,e)=>e&&e!==i?[i,e].filter(Boolean).join(" \u2192 "):i,ue=i=>i==="4k"||i==="2160"?"4K":i&&/^\d+$/.test(i)?i+"p":i,We=i=>i===2?"Stereo":i===6?"5.1":i===8?"7.1":i?i+" ch":"",D=(...i)=>i.filter(Boolean).join(" "),z=i=>i?.toUpperCase(),ct=i=>i.series?$(i.season!=null&&i.episode!=null?"S"+Q(i.season)+"E"+Q(i.episode):"",i.title):i.artist?$(i.artist,i.album):$(i.year,i.live?"Live TV":i.type==="movie"?"Movie":i.type),lt=i=>i.decision==="transcode"?D(ot[i.hardware||""],i.video_decision!=="transcode"&&i.audio_decision==="transcode"?"Audio transcode":"Transcode"):rt[i.decision],ht="plex_sessions/subscribe",me=class extends v{static styles=Ve;config={type:"custom:plex-sessions-card"};ha;connection;snapshot;error="";unsubscribe;generation=0;timer;anchor=0;opened=new Set;art=new Map;order=new Map;next=0;static getConfigElement(){return document.createElement("plex-sessions-editor")}static getStubConfig(){return{layout:"expandable"}}getCardSize(){return Math.max(1,this.rows().length*(this.config.layout==="compact"?2:4))}getGridOptions(){return{columns:12,rows:"auto",min_columns:6}}setConfig(e){if(e.layout&&!["expandable","detailed","compact"].includes(e.layout))throw Error("Unsupported layout");this.config={...e},this.sync()}set hass(e){this.ha=e,this.connect()}connectedCallback(){super.connectedCallback(),this.connect(),document.addEventListener("visibilitychange",this.visibility)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this.visibility),this.reset()}offline=()=>{this.error="Reconnecting to Home Assistant\u2026",this.snapshot=void 0,this.sync()};reset(){this.generation++,this.connection?.removeEventListener?.("disconnected",this.offline),this.connection=void 0,this.unsubscribe?.(),this.unsubscribe=void 0,this.snapshot=void 0,this.sync()}connect(){if(!this.ha||!this.isConnected||this.connection===this.ha.connection)return;this.reset();let e=this.generation,t=this.connection=this.ha.connection;t.addEventListener?.("disconnected",this.offline),t.subscribeMessage(n=>{e===this.generation&&(this.error=n.version!==1?"Card update required. Refresh Home Assistant.":"",this.snapshot=this.error?void 0:n,this.anchor=performance.now(),this.sync())},{type:ht}).then(n=>{e!==this.generation?n():this.unsubscribe=n}).catch(()=>{e===this.generation&&(this.error="Plex Sessions is unavailable. Check the integration and refresh.",this.sync())})}servers(){return this.snapshot?.servers.filter(e=>!this.config.server||e.id===this.config.server)||[]}rows(){return this.servers().flatMap(e=>e.sessions.filter(t=>(!this.config.user||this.config.user===t.user)&&(!this.config.media_type||this.config.media_type===t.type)).map(t=>({s:t,server:e,key:e.id+"/"+t.id})))}visibility=()=>{this.sync()};sync(){let e=this.rows(),t=new Set(e.map(s=>s.key));for(let s of this.order.keys())t.has(s)||(this.opened.delete(s),this.order.delete(s));let n=new Set;for(let{s,key:o,server:r}of e){if(this.order.has(o)||this.order.set(o,this.next++),!this.isConnected||!this.ha||!s.art||this.config.show_art===!1)continue;let c=r.id+"/"+s.art;if(n.add(c),this.art.has(c))continue;let a=new AbortController;this.art.set(c,{cancel:a}),this.ha.fetchWithAuth("/api/plex_sessions/art/"+encodeURIComponent(r.id)+"/"+encodeURIComponent(s.art),{signal:a.signal,redirect:"error",cache:"no-store"}).then(async h=>{if(!h.ok)throw Error("Unavailable");let m=await h.blob();!a.signal.aborted&&["image/jpeg","image/png","image/webp"].includes(m.type)&&(this.art.set(c,{src:URL.createObjectURL(m),cancel:a}),this.requestUpdate())}).catch(()=>{a.signal.aborted||this.art.delete(c)})}for(let[s,o]of this.art)n.has(s)||(o.cancel.abort(),o.src&&URL.revokeObjectURL(o.src),this.art.delete(s));window.clearInterval(this.timer),this.isConnected&&!document.hidden&&e.some(({s})=>s.state==="playing"&&s.duration)&&(this.timer=window.setInterval(()=>this.requestUpdate(),1e3)),this.requestUpdate()}details(e){let t=[["Client",$(e.app,e.platform,e.secure===void 0?"":e.secure?"Secure":"Insecure")],["Video",$(qe(D(ue(e.resolution),z(e.video)),D(ue(e.height_out?.toString()),z(e.video_out))),e.video_decision,e.hdr)],["Audio",$(qe(D(z(e.audio),We(e.channels)),D(z(e.audio_out),We(e.channels_out))),e.language,e.audio_decision)],["Subtitles",$(e.subtitle,z(e.subtitle_codec),e.subtitle_decision)],["Processing",$(e.decoder?"Decode "+e.decoder:"",e.encoder?"Encode "+e.encoder:"",e.hardware==="unknown"?"Acceleration unknown":e.hardware==="software"?"Software":"")],["Transcoder",$(e.speed!==void 0?e.speed.toFixed(1)+"\xD7":"",e.throttled?"Throttled":"")],["Bitrate",pe(e.bitrate)]];return f`<dl>
        ${t.map(([n,s])=>s?f`<dt>${n}</dt>
                <dd>${s}</dd>`:p)}
      </dl>
      ${e.progress!=null&&this.config.show_transcode_progress!==!1?f`<div class="time">
                Transcoded <span>${Math.round(e.progress)}%</span>
              </div>
              <progress
                aria-label="Transcoded"
                max="100"
                value=${e.progress}
              ></progress>`:p}`}timeline(e){if(e.live||!e.duration||e.position==null)return p;let t=Math.max(0,(this.snapshot?.now||0)-e.observed+(performance.now()-this.anchor)/1e3),n=Math.min(e.duration,e.position+(e.state==="playing"?t:0)),s=n/e.duration*100;return f`<div
        class="bar"
        role="progressbar"
        aria-label="Playback"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${Math.floor(s)}
      >
        <i style=${"transform:scaleX("+s/100+")"}></i>
      </div>
      <div class="time">
        <span>${he(n)} / ${he(e.duration)}</span
        ><span>−${he(e.duration-n)}</span>
      </div>`}session(e,t,n){let s=this.config,o=!s.layout||s.layout==="expandable",r=s.layout==="detailed"||o&&this.opened.has(n),c=this.art.get(t.id+"/"+e.art)?.src,a=c?f`<img src=${c} alt="" />`:de(e.type==="track"?"music-note":"movie-open-outline");return f`<article class=${s.layout||"expandable"}>
      ${s.backdrop&&c?f`<img class="backdrop" src=${c} alt="" />`:p}
      <div class="main">
        ${s.show_art!==!1?f`<div class=${e.type==="track"?"poster square":"poster"}>${a}</div>`:p}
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
            ${$(s.show_user!==!1?e.user:"",e.player||e.app)}
          </div>
          <div class="badges">
            <b class=${e.hardware||e.decision}>${lt(e)}</b
            >${$(ue(e.resolution),at[e.location||""],pe(e.bandwidth))}
          </div>
        </div>
      </div>
      ${this.timeline(e)}
      ${o?f`<button
              aria-expanded=${String(r)}
              @click=${()=>{r?this.opened.delete(n):this.opened.add(n),this.requestUpdate()}}
            >
              Stream details ${de(r?"chevron-up":"chevron-down")}
            </button>`:p}
      ${r?this.details(e):p}
    </article>`}render(){let e=this.rows().sort((r,c)=>this.order.get(r.key)-this.order.get(c.key)),t=this.config,n=this.servers().filter(r=>!r.available),s=this.error||(this.snapshot?this.servers().length?n.length?n.map(r=>r.name).join(", ")+" unavailable":"":"No accessible server. Check Plex Sessions access.":"Connecting\u2026");this.hidden=!!(t.hide_idle&&!e.length&&!s),this.style.setProperty("--ps-accent",t.accent&&CSS.supports("color",t.accent)?t.accent:"#eba920"),this.style.setProperty("--ps-poster",Math.min(160,Math.max(54,Number(t.poster_width)||106))+"px");let o=e.every(({s:r})=>r.bandwidth!=null)?pe(e.reduce((r,{s:c})=>r+c.bandwidth,0)):"";return f`<ha-card>
      <header>
        <div class="heading">
          <h2>${t.title||"Now Playing"}</h2>
          <span class="count">${e.length}</span>
        </div>
        ${t.show_summary!==!1&&e.length?f`<div class="summary">${$(e.filter(({s:r})=>r.state==="playing").length+" playing",e.filter(({s:r})=>r.state==="paused").length+" paused",e.filter(({s:r})=>r.decision==="transcode").length+" transcoding",o)}</div>`:p}
      </header>
      ${s||!e.length?f`<div role="status">${s||t.empty_text||"Nothing playing"}</div>`:p}
      <section>
        ${Ie(e,r=>r.key,r=>this.session(r.s,r.server,r.key))}
      </section>
    </ha-card>`}};if(!customElements.get("plex-sessions-card")){customElements.define("plex-sessions-card",me);let i=window;(i.customCards??=[]).push({type:"plex-sessions-card",name:"Plex Sessions",description:"Live playback on your Plex servers",preview:!0})}
