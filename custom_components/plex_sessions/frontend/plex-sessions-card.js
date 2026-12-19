var v=(s,e,t)=>()=>{if(t)throw t[0];try{return s&&(e=s(s=0)),e}catch(i){throw t=[i],i}};var W,V,re,Se,H,Ce,L,Ee,oe,ae=v(()=>{/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */W=globalThis,V=W.ShadowRoot&&(W.ShadyCSS===void 0||W.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,re=Symbol(),Se=new WeakMap,H=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==re)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(V&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=Se.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&Se.set(t,e))}return e}toString(){return this.cssText}},Ce=s=>new H(typeof s=="string"?s:s+"",void 0,re),L=(s,...e)=>{let t=s.length===1?s[0]:e.reduce((i,n,r)=>i+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[r+1],s[0]);return new H(t,s,re)},Ee=(s,e)=>{if(V)s.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),n=W.litNonce;n!==void 0&&i.setAttribute("nonce",n),i.textContent=t.cssText,s.appendChild(i)}},oe=V?s=>s:s=>s instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return Ce(t)})(s):s});var dt,pt,ut,mt,ft,gt,F,ke,vt,$t,O,le,Te,Pe,b,K=v(()=>{ae();ae();/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */({is:dt,defineProperty:pt,getOwnPropertyDescriptor:ut,getOwnPropertyNames:mt,getOwnPropertySymbols:ft,getPrototypeOf:gt}=Object),F=globalThis,ke=F.trustedTypes,vt=ke?ke.emptyScript:"",$t=F.reactiveElementPolyfillSupport,O=(s,e)=>s,le={toAttribute(s,e){switch(e){case Boolean:s=s?vt:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,e){let t=s;switch(e){case Boolean:t=s!==null;break;case Number:t=s===null?null:Number(s);break;case Object:case Array:try{t=JSON.parse(s)}catch{t=null}}return t}},Te=(s,e)=>!dt(s,e),Pe={attribute:!0,type:String,converter:le,reflect:!1,useDefault:!1,hasChanged:Te};Symbol.metadata??=Symbol("metadata"),F.litPropertyMetadata??=new WeakMap;b=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=Pe){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),n=this.getPropertyDescriptor(e,i,t);n!==void 0&&pt(this.prototype,e,n)}}static getPropertyDescriptor(e,t,i){let{get:n,set:r}=ut(this.prototype,e)??{get(){return this[t]},set(o){this[t]=o}};return{get:n,set(o){let a=n?.call(this);r?.call(this,o),this.requestUpdate(e,a,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??Pe}static _$Ei(){if(this.hasOwnProperty(O("elementProperties")))return;let e=gt(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(O("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(O("properties"))){let t=this.properties,i=[...mt(t),...ft(t)];for(let n of i)this.createProperty(n,t[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,n]of t)this.elementProperties.set(i,n)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let n=this._$Eu(t,i);n!==void 0&&this._$Eh.set(n,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let n of i)t.unshift(oe(n))}else e!==void 0&&t.push(oe(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ee(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),n=this.constructor._$Eu(e,i);if(n!==void 0&&i.reflect===!0){let r=(i.converter?.toAttribute!==void 0?i.converter:le).toAttribute(t,i.type);this._$Em=e,r==null?this.removeAttribute(n):this.setAttribute(n,r),this._$Em=null}}_$AK(e,t){let i=this.constructor,n=i._$Eh.get(e);if(n!==void 0&&this._$Em!==n){let r=i.getPropertyOptions(n),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:le;this._$Em=n;let a=o.fromAttribute(t,r.type);this[n]=a??this._$Ej?.get(n)??a,this._$Em=null}}requestUpdate(e,t,i,n=!1,r){if(e!==void 0){let o=this.constructor;if(n===!1&&(r=this[e]),i??=o.getPropertyOptions(e),!((i.hasChanged??Te)(r,t)||i.useDefault&&i.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(o._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:n,wrapped:r},o){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,o??t??this[e]),r!==!0||o!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),n===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[n,r]of this._$Ep)this[n]=r;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[n,r]of i){let{wrapped:o}=r,a=this[n];o!==!0||this._$AL.has(n)||a===void 0||this.C(n,void 0,r,a)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};b.elementStyles=[],b.shadowRootOptions={mode:"open"},b[O("elementProperties")]=new Map,b[O("finalized")]=new Map,$t?.({ReactiveElement:b}),(F.reactiveElementVersions??=[]).push("2.1.2")});function je(s,e){if(!ue(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ue!==void 0?Ue.createHTML(e):e}function k(s,e,t=s,i){if(e===x)return e;let n=i!==void 0?t._$Co?.[i]:t._$Cl,r=D(e)?void 0:e._$litDirective$;return n?.constructor!==r&&(n?._$AO?.(!1),r===void 0?n=void 0:(n=new r(s),n._$AT(s,t,i)),i!==void 0?(t._$Co??=[])[i]=n:t._$Cl=n),n!==void 0&&(e=k(s,n._$AS(s,e.values),n,i)),e}var he,Me,G,Ue,de,w,pe,yt,E,z,D,ue,ze,ce,N,Re,He,S,Le,Oe,De,me,g,Nt,zt,x,d,Ne,C,Be,j,J,T,P,Y,Q,X,Z,Ie,_t,qe,M=v(()=>{/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */he=globalThis,Me=s=>s,G=he.trustedTypes,Ue=G?G.createPolicy("lit-html",{createHTML:s=>s}):void 0,de="$lit$",w=`lit$${Math.random().toFixed(9).slice(2)}$`,pe="?"+w,yt=`<${pe}>`,E=document,z=()=>E.createComment(""),D=s=>s===null||typeof s!="object"&&typeof s!="function",ue=Array.isArray,ze=s=>ue(s)||typeof s?.[Symbol.iterator]=="function",ce=`[ 	
\f\r]`,N=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Re=/-->/g,He=/>/g,S=RegExp(`>|${ce}(?:([^\\s"'>=/]+)(${ce}*=${ce}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Le=/'/g,Oe=/"/g,De=/^(?:script|style|textarea|title)$/i,me=s=>(e,...t)=>({_$litType$:s,strings:e,values:t}),g=me(1),Nt=me(2),zt=me(3),x=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),Ne=new WeakMap,C=E.createTreeWalker(E,129);Be=(s,e)=>{let t=s.length-1,i=[],n,r=e===2?"<svg>":e===3?"<math>":"",o=N;for(let a=0;a<t;a++){let l=s[a],h,m,c=-1,u=0;for(;u<l.length&&(o.lastIndex=u,m=o.exec(l),m!==null);)u=o.lastIndex,o===N?m[1]==="!--"?o=Re:m[1]!==void 0?o=He:m[2]!==void 0?(De.test(m[2])&&(n=RegExp("</"+m[2],"g")),o=S):m[3]!==void 0&&(o=S):o===S?m[0]===">"?(o=n??N,c=-1):m[1]===void 0?c=-2:(c=o.lastIndex-m[2].length,h=m[1],o=m[3]===void 0?S:m[3]==='"'?Oe:Le):o===Oe||o===Le?o=S:o===Re||o===He?o=N:(o=S,n=void 0);let p=o===S&&s[a+1].startsWith("/>")?" ":"";r+=o===N?l+yt:c>=0?(i.push(h),l.slice(0,c)+de+l.slice(c)+w+p):l+w+(c===-2?a:p)}return[je(s,r+(s[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},j=class s{constructor({strings:e,_$litType$:t},i){let n;this.parts=[];let r=0,o=0,a=e.length-1,l=this.parts,[h,m]=Be(e,t);if(this.el=s.createElement(h,i),C.currentNode=this.el.content,t===2||t===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(n=C.nextNode())!==null&&l.length<a;){if(n.nodeType===1){if(n.hasAttributes())for(let c of n.getAttributeNames())if(c.endsWith(de)){let u=m[o++],p=n.getAttribute(c).split(w),f=/([.?@])?(.*)/.exec(u);l.push({type:1,index:r,name:f[2],strings:p,ctor:f[1]==="."?Y:f[1]==="?"?Q:f[1]==="@"?X:P}),n.removeAttribute(c)}else c.startsWith(w)&&(l.push({type:6,index:r}),n.removeAttribute(c));if(De.test(n.tagName)){let c=n.textContent.split(w),u=c.length-1;if(u>0){n.textContent=G?G.emptyScript:"";for(let p=0;p<u;p++)n.append(c[p],z()),C.nextNode(),l.push({type:2,index:++r});n.append(c[u],z())}}}else if(n.nodeType===8)if(n.data===pe)l.push({type:2,index:r});else{let c=-1;for(;(c=n.data.indexOf(w,c+1))!==-1;)l.push({type:7,index:r}),c+=w.length-1}r++}}static createElement(e,t){let i=E.createElement("template");return i.innerHTML=e,i}};J=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,n=(e?.creationScope??E).importNode(t,!0);C.currentNode=n;let r=C.nextNode(),o=0,a=0,l=i[0];for(;l!==void 0;){if(o===l.index){let h;l.type===2?h=new T(r,r.nextSibling,this,e):l.type===1?h=new l.ctor(r,l.name,l.strings,this,e):l.type===6&&(h=new Z(r,this,e)),this._$AV.push(h),l=i[++a]}o!==l?.index&&(r=C.nextNode(),o++)}return C.currentNode=E,n}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},T=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,n){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=k(this,e,t),D(e)?e===d||e==null||e===""?(this._$AH!==d&&this._$AR(),this._$AH=d):e!==this._$AH&&e!==x&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):ze(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==d&&D(this._$AH)?this._$AA.nextSibling.data=e:this.T(E.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,n=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=j.createElement(je(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===n)this._$AH.p(t);else{let r=new J(n,this),o=r.u(this.options);r.p(t),this.T(o),this._$AH=r}}_$AC(e){let t=Ne.get(e.strings);return t===void 0&&Ne.set(e.strings,t=new j(e)),t}k(e){ue(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,n=0;for(let r of e)n===t.length?t.push(i=new s(this.O(z()),this.O(z()),this,this.options)):i=t[n],i._$AI(r),n++;n<t.length&&(this._$AR(i&&i._$AB.nextSibling,n),t.length=n)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=Me(e).nextSibling;Me(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},P=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,n,r){this.type=1,this._$AH=d,this._$AN=void 0,this.element=e,this.name=t,this._$AM=n,this.options=r,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=d}_$AI(e,t=this,i,n){let r=this.strings,o=!1;if(r===void 0)e=k(this,e,t,0),o=!D(e)||e!==this._$AH&&e!==x,o&&(this._$AH=e);else{let a=e,l,h;for(e=r[0],l=0;l<r.length-1;l++)h=k(this,a[i+l],t,l),h===x&&(h=this._$AH[l]),o||=!D(h)||h!==this._$AH[l],h===d?e=d:e!==d&&(e+=(h??"")+r[l+1]),this._$AH[l]=h}o&&!n&&this.j(e)}j(e){e===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},Y=class extends P{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===d?void 0:e}},Q=class extends P{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==d)}},X=class extends P{constructor(e,t,i,n,r){super(e,t,i,n,r),this.type=5}_$AI(e,t=this){if((e=k(this,e,t,0)??d)===x)return;let i=this._$AH,n=e===d&&i!==d||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,r=e!==d&&(i===d||n);n&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Z=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){k(this,e)}},Ie={M:de,P:w,A:pe,C:1,L:Be,R:J,D:ze,V:k,I:T,H:P,N:Q,U:X,B:Y,F:Z},_t=he.litHtmlPolyfillSupport;_t?.(j,T),(he.litHtmlVersions??=[]).push("3.3.3");qe=(s,e,t)=>{let i=t?.renderBefore??e,n=i._$litPart$;if(n===void 0){let r=t?.renderBefore??null;i._$litPart$=n=new T(e.insertBefore(z(),r),r,void 0,t??{})}return n._$AI(s),n}});var fe,y,bt,We=v(()=>{K();K();M();M();/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */fe=globalThis,y=class extends b{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=qe(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return x}};y._$litElement$=!0,y.finalized=!0,fe.litElementHydrateSupport?.({LitElement:y});bt=fe.litElementPolyfillSupport;bt?.({LitElement:y});(fe.litElementVersions??=[]).push("4.2.2")});var Ve=v(()=>{/**
 * @license
 * Copyright 2022 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */});var ee=v(()=>{K();M();We();Ve()});var Fe,Ke,te,Ge=v(()=>{/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */Fe={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Ke=s=>(...e)=>({_$litDirective$:s,values:e}),te=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,i){this._$Ct=e,this._$AM=t,this._$Ci=i}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}}});var wt,Je,Ye,U,A,xt,Qe,Xe,se,Ze=v(()=>{M();/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */({I:wt}=Ie),Je=s=>s,Ye=()=>document.createComment(""),U=(s,e,t)=>{let i=s._$AA.parentNode,n=e===void 0?s._$AB:e._$AA;if(t===void 0){let r=i.insertBefore(Ye(),n),o=i.insertBefore(Ye(),n);t=new wt(r,o,s,s.options)}else{let r=t._$AB.nextSibling,o=t._$AM,a=o!==s;if(a){let l;t._$AQ?.(s),t._$AM=s,t._$AP!==void 0&&(l=s._$AU)!==o._$AU&&t._$AP(l)}if(r!==n||a){let l=t._$AA;for(;l!==r;){let h=Je(l).nextSibling;Je(i).insertBefore(l,n),l=h}}}return t},A=(s,e,t=s)=>(s._$AI(e,t),s),xt={},Qe=(s,e=xt)=>s._$AH=e,Xe=s=>s._$AH,se=s=>{s._$AR(),s._$AA.remove()}});var et,tt,st=v(()=>{M();Ge();Ze();/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */et=(s,e,t)=>{let i=new Map;for(let n=e;n<=t;n++)i.set(s[n],n);return i},tt=Ke(class extends te{constructor(s){if(super(s),s.type!==Fe.CHILD)throw Error("repeat() can only be used in text expressions")}dt(s,e,t){let i;t===void 0?t=e:e!==void 0&&(i=e);let n=[],r=[],o=0;for(let a of s)n[o]=i?i(a,o):o,r[o]=t(a,o),o++;return{values:r,keys:n}}render(s,e,t){return this.dt(s,e,t).values}update(s,[e,t,i]){let n=Xe(s),{values:r,keys:o}=this.dt(e,t,i);if(!Array.isArray(n))return this.ut=o,r;let a=this.ut??=[],l=[],h,m,c=0,u=n.length-1,p=0,f=r.length-1;for(;c<=u&&p<=f;)if(n[c]===null)c++;else if(n[u]===null)u--;else if(a[c]===o[p])l[p]=A(n[c],r[p]),c++,p++;else if(a[u]===o[f])l[f]=A(n[u],r[f]),u--,f--;else if(a[c]===o[f])l[f]=A(n[c],r[f]),U(s,l[f+1],n[c]),c++,f--;else if(a[u]===o[p])l[p]=A(n[u],r[p]),U(s,n[c],n[u]),u--,p++;else if(h===void 0&&(h=et(o,p,f),m=et(a,c,u)),h.has(a[c]))if(h.has(a[u])){let _=m.get(o[p]),ne=_!==void 0?n[_]:null;if(ne===null){let Ae=U(s,n[c]);A(Ae,r[p]),l[p]=Ae}else l[p]=A(ne,r[p]),U(s,n[c],ne),n[_]=null;p++}else se(n[u]),u--;else se(n[c]),c++;for(;p<=f;){let _=U(s,l[f+1]);A(_,r[p]),l[p++]=_}for(;c<=u;){let _=n[c++];_!==null&&se(_)}return this.ut=o,Qe(s,l),x}})});var it=v(()=>{st()});var nt,rt=v(()=>{"use strict";ee();nt=L`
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
`});function ot(s){let e=s.accent||"#eba920",t=/^#([a-f\d]{3}|[a-f\d]{6})$/i.test(e)?e.slice(1).match(e.length===4?/./g:/../g).map(i=>parseInt(i.length===1?i+i:i,16)):e;return{...At,...s,accent:t}}var B,At,R,ge,ve,$e,at=v(()=>{"use strict";ee();B="*",At={layout:"expandable",show_art:!0,show_user:!0,show_summary:!0,show_transcode_progress:!0,hide_idle:!1,backdrop:!1,poster_width:106,server:B,media_type:B},R=(s,e)=>({name:s,label:e,selector:{boolean:{}}}),ge=(s,e,t)=>({name:s,label:e,required:!0,selector:{select:{mode:"dropdown",options:t}}}),ve=(s,e,t,i)=>({type:"expandable",name:s,title:e,icon:t,flatten:!0,schema:i});$e=class extends y{static styles=L`
    :host {
      display: block;
      padding: 4px 0;
    }
    ha-form {
      display: block;
    }
  `;config;servers=[];ha;generation=0;unsub;setConfig(e){this.config=e,this.requestUpdate()}set hass(e){let t=this.ha?.connection!==e.connection;this.ha=e,t&&this.isConnected&&this.load()}connectedCallback(){super.connectedCallback(),this.load()}disconnectedCallback(){super.disconnectedCallback(),this.reset()}reset(){++this.generation,this.unsub?.(),this.unsub=void 0,this.servers=[]}load(){this.reset(),this.requestUpdate();let e=this.generation;this.ha?.connection.subscribeMessage(({servers:t})=>{e===this.generation&&(t.length===this.servers.length&&t.every(({id:i,name:n},r)=>this.servers[r].value===i&&this.servers[r].label===n)||(this.servers=t.map(({id:i,name:n})=>({value:i,label:n})),this.requestUpdate()))},{type:"plex_sessions/subscribe"}).then(t=>{e===this.generation?this.unsub=t:t()}).catch(()=>{})}change(e){e.stopPropagation();let t=ot(this.config),i={...this.config};for(let[n,r]of Object.entries(e.detail.value))if(r!==t[n])if(n==="accent"&&Array.isArray(r)){if(String(r)===String(t.accent))continue;i.accent="#"+r.map(o=>o.toString(16).padStart(2,"0")).join("")}else r==null||r===""||r===B&&(n==="server"||n==="media_type")?delete i[n]:i[n]=r;this.setConfig(i),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:i},bubbles:!0,composed:!0}))}schema(e,t){let i=[{value:B,label:"All permitted servers"},...this.servers];e.server&&!i.some(a=>a.value===e.server)&&i.push({value:e.server,label:"Configured server (unavailable)"});let n=[{value:B,label:"All media"},{value:"movie",label:"Movies"},{value:"episode",label:"Episodes"},{value:"track",label:"Music"}];e.media_type&&!n.some(a=>a.value===e.media_type)&&n.push({value:e.media_type,label:e.media_type});let r=[R("show_summary","Show summary"),R("show_user","Show viewer name"),R("show_art","Show artwork")];e.show_art!==!1&&(r.push(R("backdrop","Blur artwork in the background")),e.layout!=="compact"&&r.push({name:"poster_width",label:"Artwork width",selector:{number:{min:54,max:160,step:1,mode:"slider",unit_of_measurement:"px"}}})),r.push({name:"accent",label:"Accent colour",selector:Array.isArray(t.accent)?{color_rgb:{}}:{text:{}},helper:Array.isArray(t.accent)?void 0:"Clear the CSS colour to use the colour picker."});let o=[R("hide_idle","Hide when idle")];return e.hide_idle||o.push({name:"empty_text",label:"Idle message",default:"Nothing playing",selector:{text:{}}}),e.layout!=="compact"&&o.push(R("show_transcode_progress","Show transcoding progress")),[{name:"title",label:"Heading",default:"Now Playing",selector:{text:{}}},ge("layout","Layout",[{value:"expandable",label:"Expandable"},{value:"compact",label:"Compact"},{value:"detailed",label:"Detailed"}]),ve("appearance","Appearance","mdi:palette-outline",r),ve("filters","Filters","mdi:filter-variant",[ge("server","Plex server",i),ge("media_type","Media type",n),{name:"user",label:"Plex user",helper:"Enter the exact display name. Leave blank for all viewers.",selector:{text:{}}}]),ve("advanced","Advanced","mdi:tune",o)]}render(){if(!this.config||!this.ha)return d;let e=ot(this.config);return g`<ha-form
      .hass=${this.ha}
      .data=${e}
      .schema=${this.schema(this.config,e)}
      .computeLabel=${t=>t.label}
      .computeHelper=${t=>t.helper}
      @value-changed=${this.change}
    ></ha-form>`}};customElements.get("plex-sessions-editor")||customElements.define("plex-sessions-editor",$e)});var Mt={};var St,Ct,Et,$,ie,ye,_e,be,lt,we,ct,q,I,kt,Pt,Tt,xe,ht=v(()=>{"use strict";ee();it();rt();at();St={direct_play:"Direct Play",direct_stream:"Direct Stream",transcode:"Transcode",unknown:"Unknown"},Ct={hardware:"HW",hw_decode:"HW decode",hw_encode:"HW encode",software:"SW"},Et={lan:"Local",wan:"Remote",relay:"Relay"},$=(...s)=>s.filter(e=>e!=null&&e!=="").join(" \xB7 "),ie=s=>String(s).padStart(2,"0"),ye=s=>{let e=Math.max(0,Math.floor(s));return(e>=3600?Math.floor(e/3600)+":":"")+ie(Math.floor(e/60)%60)+":"+ie(e%60)},_e=s=>g`<ha-icon icon=${"mdi:"+s}></ha-icon>`,be=s=>s===void 0?"":(s/1e3).toFixed(1)+" Mbps",lt=(s,e)=>e&&e!==s?[s,e].filter(Boolean).join(" \u2192 "):s,we=s=>s==="4k"||s==="2160"?"4K":s&&/^\d+$/.test(s)?s+"p":s,ct=s=>s===2?"Stereo":s===6?"5.1":s===8?"7.1":s?s+" ch":"",q=(...s)=>s.filter(Boolean).join(" "),I=s=>s?.toUpperCase(),kt=s=>s.series?$(s.season!=null&&s.episode!=null?"S"+ie(s.season)+"E"+ie(s.episode):"",s.title):s.artist?$(s.artist,s.album):$(s.year,s.live?"Live TV":s.type==="movie"?"Movie":s.type),Pt=s=>s.decision==="transcode"?q(Ct[s.hardware||""],s.video_decision!=="transcode"&&s.audio_decision==="transcode"?"Audio transcode":"Transcode"):St[s.decision],Tt="plex_sessions/subscribe",xe=class extends y{static styles=nt;config={type:"custom:plex-sessions-card"};ha;connection;snapshot;error="";unsubscribe;generation=0;timer;anchor=0;pendingExit;connectionWarning;accept(e){window.clearTimeout(this.connectionWarning),window.clearTimeout(this.pendingExit);let t=()=>{this.error=e.version!==1?"Card update required. Refresh Home Assistant.":"",this.snapshot=this.error?void 0:e,this.anchor=performance.now(),this.sync()},i=this.servers(),n=e.version===1&&!document.hidden&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&i.every(a=>e.servers.some(l=>l.id===a.id&&l.available)),r=new Set(e.servers.flatMap(a=>a.sessions.map(l=>a.id+"/"+l.id))),o=!1;for(let a of this.renderRoot.querySelectorAll("article")){let l=n&&!r.has(a.dataset.key||"");a.classList.toggle("leaving",l),o||=l}o?this.pendingExit=window.setTimeout(t,160):t()}opened=new Set;art=new Map;order=new Map;next=0;static getConfigElement(){return document.createElement("plex-sessions-editor")}static getStubConfig(){return{layout:"expandable"}}getCardSize(){return Math.max(1,this.rows().length*(this.config.layout==="compact"?2:4))}getGridOptions(){return{columns:12,rows:"auto",min_columns:6}}setConfig(e){if(e.layout&&!["expandable","detailed","compact"].includes(e.layout))throw Error("Unsupported layout");this.config={...e},this.sync()}set hass(e){this.ha=e,this.connect()}connectedCallback(){super.connectedCallback(),this.connect(),document.addEventListener("visibilitychange",this.visibility)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this.visibility),this.reset()}offline=()=>{window.clearTimeout(this.pendingExit),this.snapshot=void 0,this.awaitSnapshot(),this.sync()};awaitSnapshot(){this.error="",window.clearTimeout(this.connectionWarning),this.connectionWarning=window.setTimeout(()=>{this.error="Waiting for Plex Sessions. Check the Home Assistant connection.",this.requestUpdate()},5e3)}reset(){window.clearTimeout(this.connectionWarning),this.error="",window.clearTimeout(this.pendingExit),this.generation++,this.connection?.removeEventListener?.("disconnected",this.offline),this.connection=void 0,this.unsubscribe?.(),this.unsubscribe=void 0,this.snapshot=void 0,this.sync()}connect(){if(!this.ha||!this.isConnected||this.connection===this.ha.connection)return;this.reset(),this.awaitSnapshot();let e=this.generation,t=this.connection=this.ha.connection;t.addEventListener?.("disconnected",this.offline),t.subscribeMessage(i=>{e===this.generation&&this.accept(i)},{type:Tt}).then(i=>{e!==this.generation?i():this.unsubscribe=i}).catch(()=>{e===this.generation&&(window.clearTimeout(this.connectionWarning),this.error="Plex Sessions is unavailable. Check the integration and refresh.",this.sync())})}servers(){return this.snapshot?.servers.filter(e=>!this.config.server||e.id===this.config.server)||[]}rows(){return this.servers().flatMap(e=>e.sessions.filter(t=>(!this.config.user||this.config.user===t.user)&&(!this.config.media_type||this.config.media_type===t.type)).map(t=>({s:t,server:e,key:e.id+"/"+t.id})))}visibility=()=>{this.sync()};sync(){let e=this.rows(),t=new Set(e.map(r=>r.key));for(let r of this.order.keys())t.has(r)||(this.opened.delete(r),this.order.delete(r));let i=new Set;for(let{s:r,key:o,server:a}of e){if(this.order.has(o)||this.order.set(o,this.next++),!this.isConnected||!this.ha||!r.art||this.config.show_art===!1)continue;let l=a.id+"/"+r.art;if(i.add(l),this.art.has(l))continue;let h=new AbortController;this.art.set(l,{cancel:h}),this.ha.fetchWithAuth("/api/plex_sessions/art/"+encodeURIComponent(a.id)+"/"+encodeURIComponent(r.art),{signal:h.signal,redirect:"error",cache:"no-store"}).then(async m=>{if(!m.ok)throw Error("Unavailable");let c=await m.blob();!h.signal.aborted&&["image/jpeg","image/png","image/webp"].includes(c.type)&&(this.art.set(l,{src:URL.createObjectURL(c),cancel:h}),this.requestUpdate())}).catch(()=>{h.signal.aborted||this.art.delete(l)})}for(let[r,o]of this.art)i.has(r)||(o.cancel.abort(),o.src&&URL.revokeObjectURL(o.src),this.art.delete(r));let n=this.isConnected&&!document.hidden&&e.some(({s:r})=>r.state==="playing"&&r.duration);n||(window.clearInterval(this.timer),this.timer=void 0),n&&this.timer===void 0&&(this.timer=window.setInterval(()=>this.requestUpdate(),1e3)),this.requestUpdate()}details(e){let t=[["Client",$(e.app,e.platform,e.secure===void 0?"":e.secure?"Secure":"Insecure")],["Video",$(lt(q(we(e.resolution),I(e.video)),q(we(e.height_out?.toString()),I(e.video_out))),e.video_decision,e.hdr)],["Audio",$(lt(q(I(e.audio),ct(e.channels)),q(I(e.audio_out),ct(e.channels_out))),e.language,e.audio_decision)],["Subtitles",$(e.subtitle,I(e.subtitle_codec),e.subtitle_decision)],["Processing",$(e.decoder?"Decode "+e.decoder:"",e.encoder?"Encode "+e.encoder:"",e.hardware==="unknown"?"Acceleration unknown":e.hardware==="software"?"Software":"")],["Transcoder",$(e.speed!==void 0?e.speed.toFixed(1)+"\xD7":"",e.throttled?"Throttled":"")],["Bitrate",be(e.bitrate)]];return g`<dl>
        ${t.map(([i,n])=>n?g`<dt>${i}</dt>
                <dd>${n}</dd>`:d)}
      </dl>
      ${e.progress!=null&&this.config.show_transcode_progress!==!1?g`<div class="time">
                Transcoded <span>${Math.round(e.progress)}%</span>
              </div>
              <progress
                aria-label="Transcoded"
                max="100"
                value=${e.progress}
              ></progress>`:d}`}timeline(e){if(e.live||!e.duration||e.position==null)return d;let t=Math.max(0,(this.snapshot?.now||0)-e.observed+(performance.now()-this.anchor)/1e3),i=Math.min(e.duration,e.position+(e.state==="playing"?t:0)),n=i/e.duration*100;return g`<div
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
        <span>${ye(i)} / ${ye(e.duration)}</span
        ><span>−${ye(e.duration-i)}</span>
      </div>`}session(e,t,i){let n=this.config,r=!n.layout||n.layout==="expandable",o=n.layout==="detailed"||r&&this.opened.has(i),a=this.art.get(t.id+"/"+e.art)?.src,l=a?g`<img src=${a} alt="" />`:_e(e.type==="track"?"music-note":"movie-open-outline");return g`<article data-key=${i} class=${n.layout||"expandable"}>
      ${n.backdrop&&a?g`<img class="backdrop" src=${a} alt="" />`:d}
      <div class="main">
        ${n.show_art!==!1?g`<div class=${e.type==="track"?"poster square":"poster"}>${l}</div>`:d}
        <div class="copy">
          <div class="status">
            <span class=${e.state}
              >${_e(e.state==="paused"?"pause":e.state==="playing"?"play":"loading")}
              ${e.live?"Live \xB7 ":""}${e.state}</span
            >${this.servers().length>1?t.name:""}
          </div>
          <h3>${e.series||e.title}</h3>
          <div class="subtitle">${kt(e)}</div>
          <div class="client">
            ${$(n.show_user!==!1?e.user:"",e.player||e.app)}
          </div>
          <div class="badges">
            <b class=${e.hardware||e.decision}>${Pt(e)}</b
            >${$(we(e.resolution),Et[e.location||""],be(e.bandwidth))}
          </div>
        </div>
      </div>
      ${this.timeline(e)}
      ${r?g`<button
              aria-expanded=${String(o)}
              @click=${()=>{o?this.opened.delete(i):this.opened.add(i),this.requestUpdate()}}
            >
              Stream details ${_e(o?"chevron-up":"chevron-down")}
            </button>`:d}
      ${o?this.details(e):d}
    </article>`}render(){let e=this.rows().sort((a,l)=>this.order.get(a.key)-this.order.get(l.key)),t=this.config,i=this.servers().filter(a=>!a.available),n=this.error||(this.snapshot?this.servers().length?i.length?i.map(a=>a.name).join(", ")+" unavailable":"":"No accessible server. Check Plex Sessions access.":"Connecting\u2026"),r=!this.snapshot&&!this.error;if(this.hidden=!!(t.hide_idle&&!e.length&&(r||!n)),this.hidden)return d;this.style.setProperty("--ps-accent",t.accent&&CSS.supports("color",t.accent)?t.accent:"#eba920"),this.style.setProperty("--ps-poster",Math.min(160,Math.max(54,Number(t.poster_width)||106))+"px");let o=e.every(({s:a})=>a.bandwidth!=null)?be(e.reduce((a,{s:l})=>a+l.bandwidth,0)):"";return g`<ha-card>
      <header>
        <div class="heading">
          <h2>${t.title||"Now Playing"}</h2>
          <span class="count">${e.length}</span>
        </div>
        ${t.show_summary!==!1&&e.length?g`<div class="summary">${$(e.filter(({s:a})=>a.state==="playing").length+" playing",e.filter(({s:a})=>a.state==="paused").length+" paused",e.filter(({s:a})=>a.decision==="transcode").length+" transcoding",o)}</div>`:d}
      </header>
      ${n||!e.length?g`<div role="status">${n||t.empty_text||"Nothing playing"}</div>`:d}
      <section>
        ${tt(e,a=>a.key,a=>this.session(a.s,a.server,a.key))}
      </section>
    </ha-card>`}};if(!customElements.get("plex-sessions-card")){customElements.define("plex-sessions-card",xe);let s=window;(s.customCards??=[]).push({type:"plex-sessions-card",name:"Plex Sessions",description:"Live playback on your Plex servers",preview:!0})}});customElements.whenDefined("home-assistant").then(()=>Promise.resolve().then(()=>(ht(),Mt)));
