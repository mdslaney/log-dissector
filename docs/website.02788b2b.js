let e=new class{constructor(){this._listeners=new Map}on(e,t){this._listeners.has(e)||this._listeners.set(e,new Set),this._listeners.get(e).add(t)}off(e,t){let o=this._listeners.get(e);o&&(o.delete(t),0===o.size&&this._listeners.delete(e))}emit(e,t){let o=this._listeners.get(e);if(o)for(let r of o)try{r(t)}catch(t){console.error(`EventBus error on "${e}":`,t)}}},t="logview:theme",o=new class{constructor(){this._explicit=!1,this._mql=window.matchMedia("(prefers-color-scheme: dark)")}init(){let e=localStorage.getItem(t);e?(this._explicit=!0,this._apply(e)):(this._apply(this._mql.matches?"dark":"light"),this._mql.addEventListener("change",e=>{this._explicit||this._apply(e.matches?"dark":"light")}))}getTheme(){return document.documentElement.dataset.theme||"light"}setTheme(e){this._explicit=!0,localStorage.setItem(t,e),this._apply(e)}toggle(){this.setTheme("dark"===this.getTheme()?"light":"dark")}_apply(t){document.documentElement.dataset.theme=t,e.emit("theme-changed",t)}},r=new class{constructor(){this.rows=[],this.headers=[],this.visibleColumns=[],this.filteredRowIndices=[],this.highlightRules=[],this.watchConfigs=[],this.columnWidths={},this.fileName="",this.searchQuery="",this.highlightOnlyMode=!1,this.sortOrder=null,this.filterRules=[],this.bookmarks=new Set}setFileData(t,o,r){if(this.headers=t,this.rows=o,this.fileName=r,this.filteredRowIndices=o.map((e,t)=>t),0===this.visibleColumns.length)this.visibleColumns=t.includes("_time")&&t.includes("_raw")?["_time","_raw"]:t.slice(0,2);else{let e=new Set(t);this.visibleColumns=this.visibleColumns.filter(t=>e.has(t)),0===this.visibleColumns.length&&(this.visibleColumns=t.includes("_time")&&t.includes("_raw")?["_time","_raw"]:t.slice(0,2))}e.emit("file-loaded",{headers:t,rows:o,fileName:r})}setVisibleColumns(t){this.visibleColumns=[...t],e.emit("columns-changed",this.visibleColumns)}setFilteredRows(t){this.filteredRowIndices=t,e.emit("search-changed",t)}setHighlightRules(t){this.highlightRules=[...t],e.emit("highlights-changed",this.highlightRules),this.highlightOnlyMode&&e.emit("filter-mode-changed")}addHighlightRule(t){this.highlightRules.push(t),e.emit("highlights-changed",this.highlightRules),this.highlightOnlyMode&&e.emit("filter-mode-changed")}removeHighlightRule(t){this.highlightRules=this.highlightRules.filter(e=>e.id!==t),e.emit("highlights-changed",this.highlightRules),this.highlightOnlyMode&&e.emit("filter-mode-changed")}setHighlightOnlyMode(t){this.highlightOnlyMode=t,e.emit("filter-mode-changed")}setWatchConfigs(t){this.watchConfigs=[...t],e.emit("watches-changed",this.watchConfigs)}addWatchConfig(t){this.watchConfigs.push(t),e.emit("watches-changed",this.watchConfigs)}removeWatchConfig(t){this.watchConfigs=this.watchConfigs.filter(e=>e.id!==t),e.emit("watches-changed",this.watchConfigs)}updateWatchConfig(t,o){this.watchConfigs=this.watchConfigs.map(e=>e.id===t?{...e,...o}:e),e.emit("watches-changed",this.watchConfigs)}setColumnWidths(e){this.columnWidths={...e}}setColumnWidth(e,t){this.columnWidths[e]=t}setSearchQuery(e){this.searchQuery=e}setSortOrder(t){this.sortOrder=t,e.emit("sort-changed")}setFilterRules(t){this.filterRules=[...t],e.emit("filters-changed",this.filterRules)}addFilterRule(t){this.filterRules.push(t),e.emit("filters-changed",this.filterRules)}removeFilterRule(t){this.filterRules=this.filterRules.filter(e=>e.id!==t),e.emit("filters-changed",this.filterRules)}updateFilterRule(t,o){this.filterRules=this.filterRules.map(e=>e.id===t?{...e,...o}:e),e.emit("filters-changed",this.filterRules)}toggleBookmark(t){this.bookmarks.has(t)?this.bookmarks.delete(t):this.bookmarks.add(t),e.emit("bookmarks-changed",this.bookmarks)}removeBookmark(t){this.bookmarks.delete(t),e.emit("bookmarks-changed",this.bookmarks)}setBookmarks(t){this.bookmarks=new Set(t),e.emit("bookmarks-changed",this.bookmarks)}clearBookmarks(){this.bookmarks.clear(),e.emit("bookmarks-changed",this.bookmarks)}isBookmarked(e){return this.bookmarks.has(e)}reset(){this.rows=[],this.headers=[],this.visibleColumns=[],this.filteredRowIndices=[],this.highlightRules=[],this.watchConfigs=[],this.columnWidths={},this.fileName="",this.searchQuery="",this.highlightOnlyMode=!1,this.sortOrder=null,this.filterRules=[],this.bookmarks=new Set,e.emit("state-cleared")}},i=new class{constructor(){this._notes=new Map}_key(e,t){return`${e}:${t}`}getNote(e,t){return this._notes.get(this._key(e,t))||null}setNote(t,o,r){r&&""!==r.trim()?(this._notes.set(this._key(t,o),r),e.emit("notes-changed")):this.deleteNote(t,o)}deleteNote(t,o){this._notes.delete(this._key(t,o)),e.emit("notes-changed")}hasNote(e,t){return this._notes.has(this._key(e,t))}getAllNotes(){let e={};for(let[t,o]of this._notes)e[t]=o;return e}loadFromObject(t){for(let[e,o]of(this._notes.clear(),Object.entries(t)))this._notes.set(e,o);e.emit("notes-changed")}getNotedRows(){let e=new Set;for(let t of this._notes.keys()){let o=parseInt(t.split(":")[0],10);isNaN(o)||e.add(o)}return e}clear(){this._notes.clear(),e.emit("notes-changed")}},n="logview:",s={highlights:n+"highlights",columns:n+"columns",notes:n+"notes",fileName:n+"fileName",watches:n+"watches",columnWidths:n+"columnWidths",filters:n+"filters",bookmarks:n+"bookmarks"};function l(e,t){try{return e?JSON.parse(e):t}catch{return t}}let a={saveHighlights(e){localStorage.setItem(s.highlights,JSON.stringify(e))},loadHighlights:()=>l(localStorage.getItem(s.highlights),[]),saveColumns(e){localStorage.setItem(s.columns,JSON.stringify(e))},loadColumns:()=>l(localStorage.getItem(s.columns),[]),saveNotes(e){localStorage.setItem(s.notes,JSON.stringify(e))},loadNotes:()=>l(localStorage.getItem(s.notes),{}),saveFileName(e){localStorage.setItem(s.fileName,e)},loadFileName:()=>localStorage.getItem(s.fileName)||"",saveWatches(e){localStorage.setItem(s.watches,JSON.stringify(e))},loadWatches:()=>l(localStorage.getItem(s.watches),[]),saveColumnWidths(e){localStorage.setItem(s.columnWidths,JSON.stringify(e))},loadColumnWidths:()=>l(localStorage.getItem(s.columnWidths),{}),saveFilters(e){localStorage.setItem(s.filters,JSON.stringify(e))},loadFilters:()=>l(localStorage.getItem(s.filters),[]),saveBookmarks(e){localStorage.setItem(s.bookmarks,JSON.stringify([...e]))},loadBookmarks:()=>l(localStorage.getItem(s.bookmarks),[]),exportConfig(e,t){let o=new Blob([JSON.stringify({version:1,fileName:e.fileName,exportDate:new Date().toISOString(),highlights:e.highlightRules,visibleColumns:e.visibleColumns,columnWidths:e.columnWidths,notes:t.getAllNotes(),watches:e.watchConfigs.map(e=>({column:e.column,keyPath:e.keyPath,label:e.label,color:e.color})),filters:e.filterRules,bookmarks:[...e.bookmarks]},null,2)],{type:"application/json"}),r=URL.createObjectURL(o),i=document.createElement("a");i.href=r,i.download=(e.fileName||"logview")+".logview.json",document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(r)},importConfig(e,t,o){if(e.highlights&&(t.setHighlightRules(e.highlights),this.saveHighlights(e.highlights)),e.visibleColumns&&(t.visibleColumns=e.visibleColumns,this.saveColumns(e.visibleColumns)),e.columnWidths&&(t.setColumnWidths(e.columnWidths),this.saveColumnWidths(e.columnWidths)),e.notes&&(o.loadFromObject(e.notes),this.saveNotes(e.notes)),e.watches){let o=e.watches.map(e=>({id:crypto.randomUUID(),column:e.column,keyPath:e.keyPath,label:e.label||`${e.column}.${e.keyPath}`,color:e.color||"#00bcd4"}));t.setWatchConfigs(o),this.saveWatches(o)}return e.filters&&(t.setFilterRules(e.filters),this.saveFilters(e.filters)),e.bookmarks&&(t.setBookmarks(e.bookmarks),this.saveBookmarks(e.bookmarks)),e.fileName||""},clearAll(){Object.values(s).forEach(e=>localStorage.removeItem(e))}};var d,c={};d=function e(){var t,o="u">typeof self?self:"u">typeof window?window:void 0!==o?o:{},r=!o.document&&!!o.postMessage,i=o.IS_PAPA_WORKER||!1,n={},s=0,l={};function a(e){this._handle=null,this._finished=!1,this._completed=!1,this._halted=!1,this._input=null,this._baseIndex=0,this._partialLine="",this._rowCount=0,this._start=0,this._nextChunk=null,this.isFirstChunk=!0,this._completeResults={data:[],errors:[],meta:{}},(function(e){var t=x(e);t.chunkSize=parseInt(t.chunkSize),e.step||e.chunk||(t.chunkSize=null),this._handle=new u(t),(this._handle.streamer=this)._config=t}).call(this,e),this.parseChunk=function(e,t){var r=parseInt(this._config.skipFirstNLines)||0;if(this.isFirstChunk&&0<r){let t=this._config.newline;t||(n=this._config.quoteChar||'"',t=this._handle.guessLineEndings(e,n)),e=[...e.split(t).slice(r)].join(t)}this.isFirstChunk&&_(this._config.beforeFirstChunk)&&void 0!==(n=this._config.beforeFirstChunk(e))&&(e=n),this.isFirstChunk=!1,this._halted=!1;var r=this._partialLine+e,n=(this._partialLine="",this._handle.parse(r,this._baseIndex,!this._finished));if(!this._handle.paused()&&!this._handle.aborted()){if(e=n.meta.cursor,this._finished||(this._partialLine=r.substring(e-this._baseIndex),this._baseIndex=e),n&&n.data&&(this._rowCount+=n.data.length),r=this._finished||this._config.preview&&this._rowCount>=this._config.preview,i)o.postMessage({results:n,workerId:l.WORKER_ID,finished:r});else if(_(this._config.chunk)&&!t){if(this._config.chunk(n,this._handle),this._handle.paused()||this._handle.aborted())return void(this._halted=!0);this._completeResults=n=void 0}return this._config.step||this._config.chunk||(this._completeResults.data=this._completeResults.data.concat(n.data),this._completeResults.errors=this._completeResults.errors.concat(n.errors),this._completeResults.meta=n.meta),this._completed||!r||!_(this._config.complete)||n&&n.meta.aborted||(this._config.complete(this._completeResults,this._input),this._completed=!0),r||n&&n.meta.paused||this._nextChunk(),n}this._halted=!0},this._sendError=function(e){_(this._config.error)?this._config.error(e):i&&this._config.error&&o.postMessage({workerId:l.WORKER_ID,error:e,finished:!1})}}function d(e){var t;(e=e||{}).chunkSize||(e.chunkSize=l.RemoteChunkSize),a.call(this,e),this._nextChunk=r?function(){this._readChunk(),this._chunkLoaded()}:function(){this._readChunk()},this.stream=function(e){this._input=e,this._nextChunk()},this._readChunk=function(){if(this._finished)this._chunkLoaded();else{if(t=new XMLHttpRequest,this._config.withCredentials&&(t.withCredentials=this._config.withCredentials),r||(t.onload=w(this._chunkLoaded,this),t.onerror=w(this._chunkError,this)),t.open(this._config.downloadRequestBody?"POST":"GET",this._input,!r),this._config.downloadRequestHeaders){var e,o,i=this._config.downloadRequestHeaders;for(o in i)t.setRequestHeader(o,i[o])}this._config.chunkSize&&(e=this._start+this._config.chunkSize-1,t.setRequestHeader("Range","bytes="+this._start+"-"+e));try{t.send(this._config.downloadRequestBody)}catch(e){this._chunkError(e.message)}r&&0===t.status&&this._chunkError()}},this._chunkLoaded=function(){let e;4===t.readyState&&(t.status<200||400<=t.status?this._chunkError():(this._start+=this._config.chunkSize||t.responseText.length,this._finished=!this._config.chunkSize||this._start>=(null!==(e=(e=t).getResponseHeader("Content-Range"))?parseInt(e.substring(e.lastIndexOf("/")+1)):-1),this.parseChunk(t.responseText)))},this._chunkError=function(e){e=t.statusText||e,this._sendError(Error(e))}}function c(e){(e=e||{}).chunkSize||(e.chunkSize=l.LocalChunkSize),a.call(this,e);var t,o,r="u">typeof FileReader;this.stream=function(e){this._input=e,o=e.slice||e.webkitSlice||e.mozSlice,r?((t=new FileReader).onload=w(this._chunkLoaded,this),t.onerror=w(this._chunkError,this)):t=new FileReaderSync,this._nextChunk()},this._nextChunk=function(){this._finished||this._config.preview&&!(this._rowCount<this._config.preview)||this._readChunk()},this._readChunk=function(){var e=this._input,i=(this._config.chunkSize&&(i=Math.min(this._start+this._config.chunkSize,this._input.size),e=o.call(e,this._start,i)),t.readAsText(e,this._config.encoding));r||this._chunkLoaded({target:{result:i}})},this._chunkLoaded=function(e){this._start+=this._config.chunkSize,this._finished=!this._config.chunkSize||this._start>=this._input.size,this.parseChunk(e.target.result)},this._chunkError=function(){this._sendError(t.error)}}function h(e){var t;a.call(this,e=e||{}),this.stream=function(e){return t=e,this._nextChunk()},this._nextChunk=function(){var e,o;if(!this._finished)return t=(e=this._config.chunkSize)?(o=t.substring(0,e),t.substring(e)):(o=t,""),this._finished=!t,this.parseChunk(o)}}function p(e){a.call(this,e=e||{});var t=[],o=!0,r=!1;this.pause=function(){a.prototype.pause.apply(this,arguments),this._input.pause()},this.resume=function(){a.prototype.resume.apply(this,arguments),this._input.resume()},this.stream=function(e){this._input=e,this._input.on("data",this._streamData),this._input.on("end",this._streamEnd),this._input.on("error",this._streamError)},this._checkIsFinished=function(){r&&1===t.length&&(this._finished=!0)},this._nextChunk=function(){this._checkIsFinished(),t.length?this.parseChunk(t.shift()):o=!0},this._streamData=w(function(e){try{t.push("string"==typeof e?e:e.toString(this._config.encoding)),o&&(o=!1,this._checkIsFinished(),this.parseChunk(t.shift()))}catch(e){this._streamError(e)}},this),this._streamError=w(function(e){this._streamCleanUp(),this._sendError(e)},this),this._streamEnd=w(function(){this._streamCleanUp(),r=!0,this._streamData("")},this),this._streamCleanUp=w(function(){this._input.removeListener("data",this._streamData),this._input.removeListener("end",this._streamEnd),this._input.removeListener("error",this._streamError)},this)}function u(e){var t,o,r,i,n=/^\s*-?(\d+\.?|\.\d+|\d+\.\d+)([eE][-+]?\d+)?\s*$/,s=/^((\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d\.\d+([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z)))$/,a=this,d=0,c=0,h=!1,p=!1,u=[],f={data:[],errors:[],meta:{}};function v(t){return"greedy"===e.skipEmptyLines?""===t.join("").trim():1===t.length&&0===t[0].length}function b(){if(f&&r&&(y("Delimiter","UndetectableDelimiter","Unable to auto-detect delimiting character; defaulted to '"+l.DefaultDelimiter+"'"),r=!1),e.skipEmptyLines&&(f.data=f.data.filter(function(e){return!v(e)})),w()){if(f)if(Array.isArray(f.data[0])){for(var t,o=0;w()&&o<f.data.length;o++)f.data[o].forEach(i);f.data.splice(0,1)}else f.data.forEach(i);function i(t,o){_(e.transformHeader)&&(t=e.transformHeader(t,o)),u.push(t)}}function a(t,o){for(var r=e.header?{}:[],i=0;i<t.length;i++){var l=i,a=t[i],a=((t,o)=>(e.dynamicTypingFunction&&void 0===e.dynamicTyping[t]&&(e.dynamicTyping[t]=e.dynamicTypingFunction(t)),!0===(e.dynamicTyping[t]||e.dynamicTyping))?"true"===o||"TRUE"===o||"false"!==o&&"FALSE"!==o&&((e=>{if(n.test(e)&&-0x20000000000000<(e=parseFloat(e))&&e<0x20000000000000)return 1})(o)?parseFloat(o):s.test(o)?new Date(o):""===o?null:o):o)(l=e.header?i>=u.length?"__parsed_extra":u[i]:l,a=e.transform?e.transform(a,l):a);"__parsed_extra"===l?(r[l]=r[l]||[],r[l].push(a)):r[l]=a}return e.header&&(i>u.length?y("FieldMismatch","TooManyFields","Too many fields: expected "+u.length+" fields but parsed "+i,c+o):i<u.length&&y("FieldMismatch","TooFewFields","Too few fields: expected "+u.length+" fields but parsed "+i,c+o)),r}f&&(e.header||e.dynamicTyping||e.transform)&&(t=1,!f.data.length||Array.isArray(f.data[0])?(f.data=f.data.map(a),t=f.data.length):f.data=a(f.data,0),e.header&&f.meta&&(f.meta.fields=u),c+=t)}function w(){return e.header&&0===u.length}function y(e,t,o,r){e={type:e,code:t,message:o},void 0!==r&&(e.row=r),f.errors.push(e)}_(e.step)&&(i=e.step,e.step=function(t){f=t,w()?b():(b(),0!==f.data.length&&(d+=t.data.length,e.preview&&d>e.preview?o.abort():(f.data=f.data[0],i(f,a))))}),this.parse=function(i,n,s){var a=e.quoteChar||'"',a=(e.newline||(e.newline=this.guessLineEndings(i,a)),r=!1,e.delimiter?_(e.delimiter)&&(e.delimiter=e.delimiter(i),f.meta.delimiter=e.delimiter):((a=((t,o,r,i,n)=>{var s,a,d,c;n=n||[",","	","|",";",l.RECORD_SEP,l.UNIT_SEP];for(var h=0;h<n.length;h++){for(var p,u=n[h],g=0,f=0,b=0,x=(d=void 0,new m({comments:i,delimiter:u,newline:o,preview:10}).parse(t)),w=0;w<x.data.length;w++)r&&v(x.data[w])?b++:(f+=p=x.data[w].length,void 0===d?d=p:0<p&&(g+=Math.abs(p-d),d=p));0<x.data.length&&(f/=x.data.length-b),(void 0===a||g<=a)&&(void 0===c||c<f)&&1.99<f&&(a=g,s=u,c=f)}return{successful:!!(e.delimiter=s),bestDelimiter:s}})(i,e.newline,e.skipEmptyLines,e.comments,e.delimitersToGuess)).successful?e.delimiter=a.bestDelimiter:(r=!0,e.delimiter=l.DefaultDelimiter),f.meta.delimiter=e.delimiter),x(e));return e.preview&&e.header&&a.preview++,t=i,f=(o=new m(a)).parse(t,n,s),b(),h?{meta:{paused:!0}}:f||{meta:{paused:!1}}},this.paused=function(){return h},this.pause=function(){h=!0,o.abort(),t=_(e.chunk)?"":t.substring(o.getCharIndex())},this.resume=function(){a.streamer._halted?(h=!1,a.streamer.parseChunk(t,!0)):setTimeout(a.resume,3)},this.aborted=function(){return p},this.abort=function(){p=!0,o.abort(),f.meta.aborted=!0,_(e.complete)&&e.complete(f),t=""},this.guessLineEndings=function(e,t){e=e.substring(0,1048576);var t=RegExp(g(t)+"([^]*?)"+g(t),"gm"),o=(e=e.replace(t,"")).split("\r"),t=e.split("\n"),e=1<t.length&&t[0].length<o[0].length;if(1===o.length||e)return"\n";for(var r=0,i=0;i<o.length;i++)"\n"===o[i][0]&&r++;return r>=o.length/2?"\r\n":"\r"}}function g(e){return e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function m(e){var t=(e=e||{}).delimiter,o=e.newline,r=e.comments,i=e.step,n=e.preview,s=e.fastMode,a=null,d=!1,c=null==e.quoteChar?'"':e.quoteChar,h=c;if(void 0!==e.escapeChar&&(h=e.escapeChar),("string"!=typeof t||-1<l.BAD_DELIMITERS.indexOf(t))&&(t=","),r===t)throw Error("Comment character same as delimiter");!0===r?r="#":("string"!=typeof r||-1<l.BAD_DELIMITERS.indexOf(r))&&(r=!1),"\n"!==o&&"\r"!==o&&"\r\n"!==o&&(o="\n");var p=0,u=!1;this.parse=function(l,m,f){if("string"!=typeof l)throw Error("Input must be a string");var v=l.length,b=t.length,x=o.length,w=r.length,y=_(i),k=[],C=[],E=[],R=p=0;if(!l)return F();if(s||!1!==s&&-1===l.indexOf(c)){for(var L=l.split(o),S=0;S<L.length;S++){if(E=L[S],p+=E.length,S!==L.length-1)p+=o.length;else if(f)break;if(!r||E.substring(0,w)!==r){if(y){if(k=[],O(E.split(t)),q(),u)return F()}else O(E.split(t));if(n&&n<=S)return k=k.slice(0,n),F(!0)}}return F()}for(var I=l.indexOf(t,p),z=l.indexOf(o,p),M=RegExp(g(h)+g(c),"g"),N=l.indexOf(c,p);;)if(l[p]===c)for(N=p,p++;;){if(-1===(N=l.indexOf(c,N+1)))return f||C.push({type:"Quotes",code:"MissingQuotes",message:"Quoted field unterminated",row:k.length,index:p}),j();if(N===v-1)return j(l.substring(p,N).replace(M,c));if(c===h&&l[N+1]===h)N++;else if(c===h||0===N||l[N-1]!==h){-1!==I&&I<N+1&&(I=l.indexOf(t,N+1));var T=$(-1===(z=-1!==z&&z<N+1?l.indexOf(o,N+1):z)?I:Math.min(I,z));if(l.substr(N+1+T,b)===t){E.push(l.substring(p,N).replace(M,c)),l[p=N+1+T+b]!==c&&(N=l.indexOf(c,p)),I=l.indexOf(t,p),z=l.indexOf(o,p);break}if(T=$(z),l.substring(N+1+T,N+1+T+x)===o){if(E.push(l.substring(p,N).replace(M,c)),H(N+1+T+x),I=l.indexOf(t,p),N=l.indexOf(c,p),y&&(q(),u))return F();if(n&&k.length>=n)return F(!0);break}C.push({type:"Quotes",code:"InvalidQuotes",message:"Trailing quote on quoted field is malformed",row:k.length,index:p}),N++}}else if(r&&0===E.length&&l.substring(p,p+w)===r){if(-1===z)return F();p=z+x,z=l.indexOf(o,p),I=l.indexOf(t,p)}else if(-1!==I&&(I<z||-1===z))E.push(l.substring(p,I)),p=I+b,I=l.indexOf(t,p);else{if(-1===z)break;if(E.push(l.substring(p,z)),H(z+x),y&&(q(),u))return F();if(n&&k.length>=n)return F(!0)}return j();function O(e){k.push(e),R=p}function $(e){return -1!==e&&(e=l.substring(N+1,e))&&""===e.trim()?e.length:0}function j(e){return f||(void 0===e&&(e=l.substring(p)),E.push(e),p=v,O(E),y&&q()),F()}function H(e){p=e,O(E),E=[],z=l.indexOf(o,p)}function F(r){if(e.header&&!m&&k.length&&!d){var i=k[0],n=Object.create(null),s=new Set(i);let t=!1;for(let o=0;o<i.length;o++){let r=i[o];if(n[r=_(e.transformHeader)?e.transformHeader(r,o):r]){let e,l=n[r];for(;e=r+"_"+l,l++,s.has(e););s.add(e),i[o]=e,n[r]++,t=!0,(a=null===a?{}:a)[e]=r}else n[r]=1,i[o]=r;s.add(r)}t&&console.warn("Duplicate headers found and renamed."),d=!0}return{data:k,errors:C,meta:{delimiter:t,linebreak:o,aborted:u,truncated:!!r,cursor:R+(m||0),renamedHeaders:a}}}function q(){i(F()),k=[],C=[]}},this.abort=function(){u=!0},this.getCharIndex=function(){return p}}function f(e){var t=e.data,o=n[t.workerId],r=!1;if(t.error)o.userError(t.error,t.file);else if(t.results&&t.results.data){var i={abort:function(){r=!0,v(t.workerId,{data:[],errors:[],meta:{aborted:!0}})},pause:b,resume:b};if(_(o.userStep)){for(var s=0;s<t.results.data.length&&(o.userStep({data:t.results.data[s],errors:t.results.errors,meta:t.results.meta},i),!r);s++);delete t.results}else _(o.userChunk)&&(o.userChunk(t.results,i,t.file),delete t.results)}t.finished&&!r&&v(t.workerId,t.results)}function v(e,t){var o=n[e];_(o.userComplete)&&o.userComplete(t),o.terminate(),delete n[e]}function b(){throw Error("Not implemented.")}function x(e){if("object"!=typeof e||null===e)return e;var t,o=Array.isArray(e)?[]:{};for(t in e)o[t]=x(e[t]);return o}function w(e,t){return function(){e.apply(t,arguments)}}function _(e){return"function"==typeof e}return l.parse=function(t,r){var i,a,u,g=(r=r||{}).dynamicTyping||!1;if(_(g)&&(r.dynamicTypingFunction=g,g={}),r.dynamicTyping=g,r.transform=!!_(r.transform)&&r.transform,!r.worker||!l.WORKERS_SUPPORTED){let e;return g=null,l.NODE_STREAM_INPUT,"string"==typeof t?(t=65279!==(e=t).charCodeAt(0)?e:e.slice(1),g=new(r.download?d:h)(r)):!0===t.readable&&_(t.read)&&_(t.on)?g=new p(r):(o.File&&t instanceof File||t instanceof Object)&&(g=new c(r)),g.stream(t)}(g=!!l.WORKERS_SUPPORTED&&(a=o.URL||o.webkitURL||null,u=e.toString(),i=l.BLOB_URL||(l.BLOB_URL=a.createObjectURL(new Blob(["var global = (function() { if (typeof self !== 'undefined') { return self; } if (typeof window !== 'undefined') { return window; } if (typeof global !== 'undefined') { return global; } return {}; })(); global.IS_PAPA_WORKER=true; ","(",u,")();"],{type:"text/javascript"}))),(i=new o.Worker(i)).onmessage=f,i.id=s++,n[i.id]=i)).userStep=r.step,g.userChunk=r.chunk,g.userComplete=r.complete,g.userError=r.error,r.step=_(r.step),r.chunk=_(r.chunk),r.complete=_(r.complete),r.error=_(r.error),delete r.worker,g.postMessage({input:t,config:r,workerId:g.id})},l.unparse=function(e,t){var o=!1,r=!0,i=",",n="\r\n",s='"',a=s+s,d=!1,c=null,h=!1,p=((()=>{if("object"==typeof t){if("string"!=typeof t.delimiter||l.BAD_DELIMITERS.filter(function(e){return -1!==t.delimiter.indexOf(e)}).length||(i=t.delimiter),("boolean"==typeof t.quotes||"function"==typeof t.quotes||Array.isArray(t.quotes))&&(o=t.quotes),"boolean"!=typeof t.skipEmptyLines&&"string"!=typeof t.skipEmptyLines||(d=t.skipEmptyLines),"string"==typeof t.newline&&(n=t.newline),"string"==typeof t.quoteChar&&(s=t.quoteChar),"boolean"==typeof t.header&&(r=t.header),Array.isArray(t.columns)){if(0===t.columns.length)throw Error("Option columns is empty");c=t.columns}void 0!==t.escapeChar&&(a=t.escapeChar+s),t.escapeFormulae instanceof RegExp?h=t.escapeFormulae:"boolean"==typeof t.escapeFormulae&&t.escapeFormulae&&(h=/^[=+\-@\t\r].*$/)}})(),RegExp(g(s),"g"));if("string"==typeof e&&(e=JSON.parse(e)),Array.isArray(e)){if(!e.length||Array.isArray(e[0]))return u(null,e,d);if("object"==typeof e[0])return u(c||Object.keys(e[0]),e,d)}else if("object"==typeof e)return"string"==typeof e.data&&(e.data=JSON.parse(e.data)),Array.isArray(e.data)&&(e.fields||(e.fields=e.meta&&e.meta.fields||c),e.fields||(e.fields=Array.isArray(e.data[0])?e.fields:"object"==typeof e.data[0]?Object.keys(e.data[0]):[]),Array.isArray(e.data[0])||"object"==typeof e.data[0]||(e.data=[e.data])),u(e.fields||[],e.data||[],d);throw Error("Unable to serialize unrecognized input");function u(e,t,o){var s="",l=("string"==typeof e&&(e=JSON.parse(e)),"string"==typeof t&&(t=JSON.parse(t)),Array.isArray(e)&&0<e.length),a=!Array.isArray(t[0]);if(l&&r){for(var d=0;d<e.length;d++)0<d&&(s+=i),s+=m(e[d],d);0<t.length&&(s+=n)}for(var c=0;c<t.length;c++){var h=(l?e:t[c]).length,p=!1,u=l?0===Object.keys(t[c]).length:0===t[c].length;if(o&&!l&&(p="greedy"===o?""===t[c].join("").trim():1===t[c].length&&0===t[c][0].length),"greedy"===o&&l){for(var g=[],f=0;f<h;f++){var v=a?e[f]:f;g.push(t[c][v])}p=""===g.join("").trim()}if(!p){for(var b=0;b<h;b++){0<b&&!u&&(s+=i);var x=l&&a?e[b]:b;s+=m(t[c][x],b)}c<t.length-1&&(!o||0<h&&!u)&&(s+=n)}}return s}function m(e,t){var r,n;return null==e?"":e.constructor===Date?JSON.stringify(e).slice(1,25):(n=!1,h&&"string"==typeof e&&h.test(e)&&(e="'"+e,n=!0),r=e.toString().replace(p,a),(n=n||!0===o||"function"==typeof o&&o(e,t)||Array.isArray(o)&&o[t]||((e,t)=>{for(var o=0;o<t.length;o++)if(-1<e.indexOf(t[o]))return!0;return!1})(r,l.BAD_DELIMITERS)||-1<r.indexOf(i)||" "===r.charAt(0)||" "===r.charAt(r.length-1))?s+r+s:r)}},l.RECORD_SEP="\x1e",l.UNIT_SEP="\x1f",l.BYTE_ORDER_MARK="\uFEFF",l.BAD_DELIMITERS=["\r","\n",'"',l.BYTE_ORDER_MARK],l.WORKERS_SUPPORTED=!r&&!!o.Worker,l.NODE_STREAM_INPUT=1,l.LocalChunkSize=0xa00000,l.RemoteChunkSize=5242880,l.DefaultDelimiter=",",l.Parser=m,l.ParserHandle=u,l.NetworkStreamer=d,l.FileStreamer=c,l.StringStreamer=h,l.ReadableStreamStreamer=p,o.jQuery&&((t=o.jQuery).fn.parse=function(e){var r=e.config||{},i=[];return this.each(function(e){if(!("INPUT"===t(this).prop("tagName").toUpperCase()&&"file"===t(this).attr("type").toLowerCase()&&o.FileReader)||!this.files||0===this.files.length)return!0;for(var n=0;n<this.files.length;n++)i.push({file:this.files[n],inputElem:this,instanceConfig:t.extend({},r)})}),n(),this;function n(){if(0===i.length)_(e.complete)&&e.complete();else{var o,r,n,a=i[0];if(_(e.before)){var d=e.before(a.file,a.inputElem);if("object"==typeof d){if("abort"===d.action)return o=a.file,r=a.inputElem,n=d.reason,void(_(e.error)&&e.error({name:"AbortError"},o,r,n));if("skip"===d.action)return void s();"object"==typeof d.config&&(a.instanceConfig=t.extend(a.instanceConfig,d.config))}else if("skip"===d)return void s()}var c=a.instanceConfig.complete;a.instanceConfig.complete=function(e){_(c)&&c(e,a.file,a.inputElem),s()},l.parse(a.file,a.instanceConfig)}}function s(){i.splice(0,1),n()}}),i&&(o.onmessage=function(e){e=e.data,void 0===l.WORKER_ID&&e&&(l.WORKER_ID=e.workerId),"string"==typeof e.input?o.postMessage({workerId:l.WORKER_ID,results:l.parse(e.input,e.config),finished:!0}):(o.File&&e.input instanceof File||e.input instanceof Object)&&(e=l.parse(e.input,e.config))&&o.postMessage({workerId:l.WORKER_ID,results:e,finished:!0})}),(d.prototype=Object.create(a.prototype)).constructor=d,(c.prototype=Object.create(a.prototype)).constructor=c,(h.prototype=Object.create(h.prototype)).constructor=h,(p.prototype=Object.create(a.prototype)).constructor=p,l},"function"==typeof define&&define.amd?define([],d):c=d();let h={_parseQuery(e){let t=e.match(/^\/(.+)\/([gimsuy]*)$/);if(t)try{return{regex:new RegExp(t[1],t[2]||"i"),literal:""}}catch{}return{regex:null,literal:e.toLowerCase()}},filter(e,t){if(!e||""===e.trim())return t.map((e,t)=>t);let{regex:o,literal:i}=this._parseQuery(e.trim()),n=[],s=r.headers;for(let e=0;e<t.length;e++){let r=t[e],l=!1;for(let e of s){let t=r[e];if(t){if(o){if(o.lastIndex=0,o.test(t)){l=!0;break}}else if(t.toLowerCase().includes(i)){l=!0;break}}}l&&n.push(e)}return n}},p={getHighlights(e,t){if(!e||!t||0===t.length)return[];let o=[];for(let r of t)if(r.pattern)if("regex"===r.type)try{let t,i=RegExp(r.pattern,"gi");for(;null!==(t=i.exec(e));){if(0===t[0].length){i.lastIndex++;continue}o.push({start:t.index,end:t.index+t[0].length,color:r.color})}}catch{}else{let t=e.toLowerCase(),i=r.pattern.toLowerCase();if(!i)continue;let n=0;for(;-1!==(n=t.indexOf(i,n));)o.push({start:n,end:n+i.length,color:r.color}),n+=i.length}return o.sort((e,t)=>e.start-t.start||e.end-t.end),o},applyHighlights(e,t){if(!t||0===t.length)return this._escapeHtml(e);let o=this._mergeRanges(t,e.length),r="",i=0;for(let t of o)t.start>i&&(r+=this._escapeHtml(e.substring(i,t.start))),r+=`<mark style="background:${t.color};color:inherit;border-radius:2px;padding:0 1px">${this._escapeHtml(e.substring(t.start,t.end))}</mark>`,i=t.end;return i<e.length&&(r+=this._escapeHtml(e.substring(i))),r},hasMatch(e,t){return this.getHighlights(e,t).length>0},_mergeRanges(e,t){if(0===e.length)return[];let o=Array(t).fill(null);for(let r of e)for(let e=r.start;e<r.end&&e<t;e++)o[e]=r.color;let r=[],i=0;for(;i<t;)if(o[i]){let e=i,n=o[i];for(;i<t&&o[i]===n;)i++;r.push({start:e,end:i,color:n})}else i++;return r},_escapeHtml:e=>e?e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"):""};function u(e){if(!e||"string"!=typeof e)return null;let t=e.trim();if(!t.startsWith("{")||!t.endsWith("}"))return null;let o=t.slice(1,-1).trim();if(!o||!/[A-Za-z][A-Za-z0-9_.-]*=/.test(o))return null;let r={},i=o.split(/,\s+(?=[A-Za-z][A-Za-z0-9_.-]*=)/),n=0;for(let e of i){let t=e.indexOf("=");if(t<0)continue;let o=e.substring(0,t).trim(),i=e.substring(t+1);/^[A-Za-z][A-Za-z0-9_.-]*$/.test(o)&&(r[o]=i,n++)}return n>=2?r:null}function g(e){if(!e||"string"!=typeof e||!e.includes("{"))return[{type:"text",content:e}];let t=[],o=0,r=0;for(;o<e.length;){if("{"===e[o]){let i=1,n=o+1;for(;n<e.length&&i>0;)"{"===e[n]?i++:"}"===e[n]&&i--,n++;if(0===i){let i=e.substring(o,n),s=u(i);if(s){if(r<o){let i=e.substring(r,o);i.trim()&&t.push({type:"text",content:i})}t.push({type:"map",content:i,parsed:s}),r=n,o=n;continue}}}o++}if(r<e.length){let o=e.substring(r);o.trim()&&t.push({type:"text",content:o})}return t.length>0?t:[{type:"text",content:e}]}function m(e){if(!e||"string"!=typeof e)return[{type:"text",content:e||""}];let t=[],o=0,r=0;for(;o<e.length;)if("{"===e[o]||"["===e[o]){e[o];let i=o,n=0,s=!1,l=!1,a=o;for(;a<e.length;){let d=e[a];if(l){l=!1,a++;continue}if("\\"===d&&s){l=!0,a++;continue}if('"'===d){s=!s,a++;continue}if(!s){if("{"===d||"["===d)n++;else if(("}"===d||"]"===d)&&0==--n){let n=e.substring(i,a+1);try{let s=JSON.parse(n);if(r<i){let o=e.substring(r,i);o.trim()&&t.push({type:"text",content:o})}t.push({type:"json",content:n,parsed:s}),r=a+1,o=a+1;break}catch{let s=u(n);if(s){if(r<i){let o=e.substring(r,i);o.trim()&&t.push({type:"text",content:o})}t.push({type:"map",content:n,parsed:s}),r=a+1,o=a+1;break}o=i+1;break}}}a++}a>=e.length&&0!==n&&(o=i+1)}else o++;if(r<e.length){let o=e.substring(r);o.trim()&&t.push({type:"text",content:o})}if(0===t.length)return g(e);let i=[];for(let e of t)"text"===e.type?i.push(...g(e.content)):i.push(e);return i}function f(e){return!!e&&"string"==typeof e&&e.includes("{")&&e.includes("}")}function v(e){return e?e.replace(/("(?:[^"\\]|\\.)*")\s*:/g,'<span class="json-key">$1</span>:').replace(/:\s*("(?:[^"\\]|\\.)*")/g,(e,t)=>': <span class="json-string">'+t+"</span>").replace(/:\s*(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,': <span class="json-number">$1</span>').replace(/:\s*(true|false)/g,': <span class="json-bool">$1</span>').replace(/:\s*(null)/g,': <span class="json-null">$1</span>').replace(/([{}[\]])/g,'<span class="json-bracket">$1</span>'):""}let b=["#00bcd4","#ff9800","#9c27b0","#4caf50","#e91e63","#3f51b5","#ff5722","#009688","#673ab7","#2196f3"];function x(){return b[r.watchConfigs.length%b.length]}let w=new Map,_={timelines:new Map,rebuild(){this.timelines.clear();let t=r.watchConfigs,o=r.rows,i=r.filteredRowIndices;for(let e of t){let t,r={keyPath:e.keyPath,column:e.column,entries:[]};for(let n of i){let i,s=o[n];if(!s)continue;let l=s[e.column];if(l){for(let t of this._getJsonObjects(n,e.column,l)){let o=function(e,t){if(!e||"object"!=typeof e)return;let o=t.split("."),r=e;for(let e of o){if(null==r||"object"!=typeof r)return;r=r[e]}return r}(t,e.keyPath);if(void 0!==o){i=o;break}}if(void 0!==i){let e=void 0===t||String(i)!==String(t);r.entries.push({rowIndex:n,value:i,changed:e}),t=i}}}this.timelines.set(e.id,r)}e.emit("watch-timelines-updated",this.timelines)},_getJsonObjects(e,t,o){let r=`${e}:${t}`;if(w.has(r))return w.get(r);let i=m(String(o)).filter(e=>("json"===e.type||"map"===e.type)&&e.parsed&&"object"==typeof e.parsed).map(e=>e.parsed);return w.set(r,i),i},discoverKeysForColumn(e,t=100){let o=r.rows,i=new Set,n=Math.max(1,Math.floor(o.length/t));for(let t=0;t<o.length&&i.size<500;t+=n){let r=o[t][e];if(r){for(let e of m(String(r)))if(("json"===e.type||"map"===e.type)&&e.parsed&&"object"==typeof e.parsed)for(let t of function e(t,o="",r=4){if(!t||"object"!=typeof t||r<=0)return[];let i=[];for(let[n,s]of Object.entries(t)){let t=o?`${o}.${n}`:n;i.push(t),s&&"object"==typeof s&&!Array.isArray(s)&&i.push(...e(s,t,r-1))}return i}(e.parsed))i.add(t)}}return[...i].sort()},clearCache(){w.clear(),this.timelines.clear()},getChangeRows(){let e=new Map;for(let t of r.watchConfigs){let o=this.timelines.get(t.id);if(!o)continue;let r=t.color||"#00bcd4";for(let t of o.entries)t.changed&&(e.has(t.rowIndex)||e.set(t.rowIndex,[]),e.get(t.rowIndex).push(r))}return e},getChangesForCell(e,t){let o=[];for(let i of r.watchConfigs){if(i.column!==t)continue;let r=this.timelines.get(i.id);if(!r)continue;let n=i.color||"#00bcd4";for(let t of r.entries)if(t.rowIndex===e&&t.changed){o.push({color:n,keyPath:i.keyPath});break}}return o}};e.on("file-loaded",()=>{_.clearCache(),_.rebuild()}),e.on("search-changed",()=>_.rebuild()),e.on("watches-changed",()=>_.rebuild());let y={OPERATORS:[{value:"equals",label:"Equals"},{value:"not-equals",label:"Does Not Equal"},{value:"contains",label:"Contains"},{value:"not-contains",label:"Does Not Contain"},{value:"starts-with",label:"Starts With"},{value:"ends-with",label:"Ends With"},{value:"is-empty",label:"Is Empty"},{value:"not-empty",label:"Is Not Empty"},{value:"regex",label:"Regex Match"}],_test(e,t,o){let r=e||"",i=o||"",n=r.toLowerCase(),s=i.toLowerCase();switch(t){case"equals":return n===s;case"not-equals":return n!==s;case"contains":return n.includes(s);case"not-contains":return!n.includes(s);case"starts-with":return n.startsWith(s);case"ends-with":return n.endsWith(s);case"is-empty":return""===r.trim();case"not-empty":return""!==r.trim();case"regex":try{return RegExp(i,"i").test(r)}catch{return!1}default:return!1}},applyFilters(e,t,o){if(!o||0===o.length)return e;let r=o.filter(e=>!1!==e.enabled);if(0===r.length)return e;let i=r.filter(e=>"include"===e.mode),n=r.filter(e=>"exclude"===e.mode);return e.filter(e=>{let o=t[e];if(!o)return!1;for(let e of n){let t=o[e.column]||"";if(this._test(t,e.operator,e.value))return!1}if(i.length>0){let e=!1;for(let t of i){let r=o[t.column]||"";if(this._test(r,t.operator,t.value)){e=!0;break}}if(!e)return!1}return!0})}};function k(e){return e?e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;"):""}function C(){return crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2,10)}let E=document.createElement("template");E.innerHTML=`
<style>
  :host {
    display: flex;
    flex-direction: column;
    height: 100vh;
    width: 100vw;
    overflow: hidden;
    background: var(--color-bg);
    color: var(--color-text);
  }
  .dropzone-view {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
  }
  .main-view {
    display: none;
    flex-direction: column;
    flex: 1;
    overflow: hidden;
  }
  .main-view.active {
    display: flex;
  }
  .content-area {
    display: flex;
    flex: 1;
    overflow: hidden;
    position: relative;
  }
  .table-area {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    position: relative;
  }
  .side-panels {
    display: flex;
    flex-shrink: 0;
  }
</style>
<div class="dropzone-view">
  <file-dropzone></file-dropzone>
</div>
<div class="main-view">
  <app-toolbar></app-toolbar>
  <div class="content-area">
    <div class="table-area">
      <log-table></log-table>
    </div>
    <div class="side-panels">
      <ladder-panel></ladder-panel>
      <bookmark-panel></bookmark-panel>
      <watch-panel></watch-panel>
      <mini-map></mini-map>
    </div>
  </div>
</div>
<cell-dialog></cell-dialog>
<row-filter-dialog></row-filter-dialog>
<note-editor></note-editor>
<confirm-dialog></confirm-dialog>
`;class R extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(E.content.cloneNode(!0))}connectedCallback(){this._dropzoneView=this.shadowRoot.querySelector(".dropzone-view"),this._mainView=this.shadowRoot.querySelector(".main-view"),e.on("file-loaded",()=>this._showMainView()),e.on("state-cleared",()=>this._showDropzone()),e.on("show-dropzone",()=>this._showDropzone()),r.rows.length>0&&this._showMainView()}_showMainView(){this._dropzoneView.style.display="none",this._mainView.classList.add("active")}_showDropzone(){this._mainView.classList.remove("active"),this._dropzoneView.style.display="flex"}}customElements.define("app-shell",R);let L=document.createElement("template");L.innerHTML=`
<style>
  :host {
    display: block;
  }
  .dropzone {
    width: 500px;
    max-width: 90vw;
    padding: 60px 40px;
    border: 2.5px dashed var(--color-border);
    border-radius: var(--radius);
    background: var(--color-surface);
    text-align: center;
    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
    cursor: pointer;
    position: relative;
  }
  .dropzone.drag-over {
    border-color: var(--color-accent);
    background: var(--color-row-hover);
    box-shadow: var(--shadow);
  }
  .icon {
    font-size: 48px;
    margin-bottom: 16px;
    opacity: 0.6;
  }
  h2 {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 8px;
    color: var(--color-text);
  }
  p {
    color: var(--color-text-secondary);
    font-size: 13px;
    margin-bottom: 20px;
  }
  .btn {
    display: inline-block;
    padding: 8px 24px;
    background: var(--color-accent);
    color: #fff;
    border: none;
    border-radius: var(--radius-sm);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.15s;
  }
  .btn:hover {
    background: var(--color-accent-hover);
  }
  input[type="file"] {
    display: none;
  }
  .supported {
    margin-top: 16px;
    font-size: 11px;
    color: var(--color-text-muted);
  }
  .reload-note {
    margin-top: 14px;
    padding: 10px 16px;
    background: var(--color-surface-alt);
    border: 1px solid var(--color-border-light);
    border-radius: var(--radius-sm);
    font-size: 11px;
    color: var(--color-text-secondary);
    line-height: 1.5;
    text-align: left;
  }
  .reload-note .last-file {
    font-family: var(--font-mono);
    color: var(--color-accent);
    font-weight: 600;
    word-break: break-all;
  }
  .spinner-overlay {
    display: none;
    position: absolute;
    inset: 0;
    background: var(--color-surface);
    border-radius: var(--radius);
    z-index: 10;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }
  .spinner-overlay.active {
    display: flex;
  }
  .spinner {
    width: 36px;
    height: 36px;
    border: 3px solid var(--color-border);
    border-top-color: var(--color-accent);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  .spinner-text {
    font-size: 13px;
    color: var(--color-text-secondary);
  }
</style>
<div class="dropzone">
  <div class="spinner-overlay">
    <div class="spinner"></div>
    <div class="spinner-text">Loading log file...</div>
  </div>
  <div class="icon">\u{1F4C1}</div>
  <h2>Drop your log file here</h2>
  <p>or click to browse</p>
  <button class="btn">Browse Files</button>
  <input type="file" accept=".csv,.logview.json">
  <div class="supported">Supports .csv and .logview.json files</div>
  <div class="reload-note" style="display:none"></div>
</div>
`;class S extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(L.content.cloneNode(!0))}connectedCallback(){this._zone=this.shadowRoot.querySelector(".dropzone"),this._input=this.shadowRoot.querySelector('input[type="file"]'),this._btn=this.shadowRoot.querySelector(".btn"),this._spinnerOverlay=this.shadowRoot.querySelector(".spinner-overlay"),this._reloadNote=this.shadowRoot.querySelector(".reload-note"),this._zone.addEventListener("dragenter",e=>this._onDragEnter(e)),this._zone.addEventListener("dragover",e=>this._onDragOver(e)),this._zone.addEventListener("dragleave",e=>this._onDragLeave(e)),this._zone.addEventListener("drop",e=>this._onDrop(e)),this._zone.addEventListener("click",()=>this._input.click()),this._btn.addEventListener("click",e=>{e.stopPropagation(),this._input.click()}),this._input.addEventListener("change",e=>this._onFileSelect(e)),this._showReloadNote()}_showReloadNote(){let e=a.loadFileName();e&&(this._reloadNote.innerHTML=`<strong>Note:</strong> Log data is not stored in browser memory due to its large size and will need to be reopened.<br>Last opened: <span class="last-file">${e}</span>`,this._reloadNote.style.display="block")}_onDragEnter(e){e.preventDefault(),this._zone.classList.add("drag-over")}_onDragOver(e){e.preventDefault(),e.dataTransfer.dropEffect="copy"}_onDragLeave(e){e.preventDefault(),this._zone.contains(e.relatedTarget)||this._zone.classList.remove("drag-over")}async _onDrop(e){e.preventDefault(),this._zone.classList.remove("drag-over");let t=e.dataTransfer.files[0];t&&await this._handleFile(t)}async _onFileSelect(e){let t=e.target.files[0];t&&await this._handleFile(t),this._input.value=""}async _handleFile(e){if(r.rows.length>0){let e=document.querySelector("app-shell")?.shadowRoot?.querySelector("confirm-dialog");if(e){let t=await e.show("Load New File","Download current session config before loading a new file?",["Download & Continue","Continue Without Saving","Cancel"]);if("Cancel"===t)return;"Download & Continue"===t&&a.exportConfig(r,i)}i.clear()}if(e.name.endsWith(".logview.json"))await this._handleConfigFile(e);else{this._spinnerOverlay.classList.add("active"),this.shadowRoot.querySelector(".spinner-text").textContent=`Loading ${e.name}...`,await new Promise(e=>requestAnimationFrame(()=>setTimeout(e,50)));try{let t;await (t=e,new Promise((e,o)=>{var i;((i=c)&&i.__esModule?i.default:i).parse(t,{header:!0,skipEmptyLines:!0,dynamicTyping:!1,complete(o){let i=o.meta.fields||[],n=o.data||[];r.setFileData(i,n,t.name),e({headers:i,rows:n})},error(e){o(e)}})})),a.saveFileName(e.name)}finally{this._spinnerOverlay.classList.remove("active")}}}async _handleConfigFile(e){let t=await e.text();try{let e=JSON.parse(t),o=a.importConfig(e,r,i);this.shadowRoot.querySelector("h2").textContent=`Config loaded! Now drop: ${o}`}catch(e){console.error("Invalid config file:",e)}}}customElements.define("file-dropzone",S);let I=document.createElement("template");I.innerHTML=`
<style>
  :host {
    display: block;
    height: var(--toolbar-height);
    flex-shrink: 0;
  }
  .toolbar {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 100%;
    padding: 0 12px;
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
    overflow: visible;
  }
  .separator {
    width: 1px;
    height: 24px;
    background: var(--color-border-light);
    flex-shrink: 0;
  }
  .spacer { flex: 1; }
  .file-name {
    font-size: 12px;
    color: var(--color-text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 200px;
    font-family: var(--font-mono);
  }
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 5px 10px;
    background: var(--color-surface-alt);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    font-size: 12px;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.15s;
  }
  .btn:hover {
    background: var(--color-row-hover);
    border-color: var(--color-accent);
  }
  .btn.danger:hover {
    border-color: var(--color-danger);
    color: var(--color-danger);
  }
  .btn.active {
    background: var(--color-accent);
    color: #fff;
    border-color: var(--color-accent);
  }
  .row-count {
    font-size: 11px;
    color: var(--color-text-muted);
    white-space: nowrap;
  }
</style>
<div class="toolbar">
  <span class="file-name"></span>
  <div class="separator"></div>
  <search-bar></search-bar>
  <span class="row-count"></span>
  <div class="separator"></div>
  <column-selector></column-selector>
  <filter-manager></filter-manager>
  <highlight-manager></highlight-manager>
  <button class="btn" id="toggle-hl-only" title="Show Only Highlighted Rows">\u{1F526} Highlighted Only</button>
  <button class="btn" id="toggle-watches" title="Toggle Watch Panel">\u{1F441} Watches</button>
  <button class="btn" id="toggle-ladder" title="Toggle Ladder Panel">\u{1FA9C} Ladder</button>
  <button class="btn" id="toggle-bookmarks" title="Toggle Bookmarks Panel">\u{1F516} Bookmarks</button>
  <div class="spacer"></div>
  <button class="btn" id="export-btn" title="Export Config">\u{2B07} Export</button>
  <button class="btn" id="import-btn" title="Import Config">\u{2B06} Import</button>
  <button class="btn" id="new-file-btn" title="Open New File">\u{1F4C2} New File</button>
  <button class="btn danger" id="clear-btn" title="Clear All Data">\u{1F5D1} Clear</button>
  <div class="separator"></div>
  <theme-toggle></theme-toggle>
</div>
`;class z extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(I.content.cloneNode(!0))}connectedCallback(){this._fileName=this.shadowRoot.querySelector(".file-name"),this._rowCount=this.shadowRoot.querySelector(".row-count"),this._importInput=document.createElement("input"),this._importInput.type="file",this._importInput.accept=".logview.json",this._importInput.style.display="none",this.shadowRoot.appendChild(this._importInput),this.shadowRoot.getElementById("export-btn").addEventListener("click",()=>{a.exportConfig(r,i)}),this._importInput.addEventListener("change",async e=>{let t=e.target.files[0];if(t){let e=await t.text();try{let t=JSON.parse(e);a.importConfig(t,r,i)}catch(e){console.error("Invalid config:",e)}}this._importInput.value=""}),this.shadowRoot.getElementById("import-btn").addEventListener("click",()=>{this._importInput.click()}),this.shadowRoot.getElementById("new-file-btn").addEventListener("click",async()=>{let t=this._getConfirmDialog();if(t&&r.rows.length>0){let e=await t.show("Open New File","Download current session config before loading a new file?",["Download & Continue","Continue","Cancel"]);if("Cancel"===e)return;"Download & Continue"===e&&a.exportConfig(r,i)}i.clear(),r.reset(),a.clearAll(),e.emit("show-dropzone")}),this.shadowRoot.getElementById("clear-btn").addEventListener("click",async()=>{let t=this._getConfirmDialog();if(t){let e=await t.show("Clear All Data","Download session config before clearing everything?",["Download & Clear","Clear Without Saving","Cancel"]);if("Cancel"===e)return;"Download & Clear"===e&&a.exportConfig(r,i)}i.clear(),r.reset(),a.clearAll(),e.emit("show-dropzone")}),this.shadowRoot.getElementById("toggle-watches").addEventListener("click",()=>{e.emit("toggle-watch-panel")}),this.shadowRoot.getElementById("toggle-ladder").addEventListener("click",()=>{e.emit("toggle-ladder-panel")}),this.shadowRoot.getElementById("toggle-bookmarks").addEventListener("click",()=>{e.emit("toggle-bookmark-panel")}),this._hlOnlyBtn=this.shadowRoot.getElementById("toggle-hl-only"),this._hlOnlyBtn.addEventListener("click",()=>{r.setHighlightOnlyMode(!r.highlightOnlyMode)}),e.on("filter-mode-changed",()=>{this._hlOnlyBtn.classList.toggle("active",r.highlightOnlyMode)}),e.on("file-loaded",e=>this._onFileLoaded(e)),e.on("search-changed",e=>this._updateRowCount(e))}_onFileLoaded(e){this._fileName.textContent=e.fileName||"",this._fileName.title=e.fileName||"",this._updateRowCount(r.filteredRowIndices)}_updateRowCount(e){let t=r.rows.length,o=e?e.length:t;this._rowCount.textContent=o===t?`${t} rows`:`${o} / ${t} rows`}_getConfirmDialog(){return document.querySelector("app-shell")?.shadowRoot?.querySelector("confirm-dialog")}}customElements.define("app-toolbar",z);let M=document.createElement("template");M.innerHTML=`
<style>
  :host {
    display: inline-block;
    position: relative;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 5px 10px;
    background: var(--color-surface-alt);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    font-size: 12px;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.15s;
  }
  .btn:hover {
    background: var(--color-row-hover);
    border-color: var(--color-accent);
  }
  .dropdown {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    z-index: 100;
    width: 280px;
    max-height: 400px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    overflow: hidden;
  }
  .dropdown.open {
    display: block;
  }
  .controls {
    display: flex;
    gap: 4px;
    padding: 8px;
    border-bottom: 1px solid var(--color-border-light);
  }
  .controls button {
    flex: 1;
    padding: 4px 8px;
    font-size: 11px;
    background: var(--color-surface-alt);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    color: var(--color-text);
    cursor: pointer;
  }
  .controls button:hover {
    border-color: var(--color-accent);
  }
  .filter-input {
    display: block;
    width: 100%;
    padding: 6px 8px;
    border: none;
    border-bottom: 1px solid var(--color-border-light);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: 12px;
    outline: none;
  }
  .filter-input::placeholder {
    color: var(--color-text-muted);
  }
  .list {
    max-height: 320px;
    overflow-y: auto;
    padding: 4px 0;
  }
  .item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 10px;
    font-size: 12px;
    cursor: pointer;
    color: var(--color-text);
  }
  .item:hover {
    background: var(--color-row-hover);
  }
  .item input[type="checkbox"] {
    flex-shrink: 0;
    accent-color: var(--color-accent);
  }
  .item label {
    cursor: pointer;
    font-family: var(--font-mono);
    font-size: 11px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
<button class="btn" id="toggle">\u{229E} Columns</button>
<div class="dropdown">
  <div class="controls">
    <button id="select-all">Select All</button>
    <button id="deselect-all">Deselect All</button>
  </div>
  <input type="text" class="filter-input" placeholder="Filter columns...">
  <div class="list"></div>
</div>
`;class N extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(M.content.cloneNode(!0)),this._isOpen=!1}connectedCallback(){this._toggle=this.shadowRoot.getElementById("toggle"),this._dropdown=this.shadowRoot.querySelector(".dropdown"),this._list=this.shadowRoot.querySelector(".list"),this._filterInput=this.shadowRoot.querySelector(".filter-input"),this._toggle.addEventListener("click",e=>{e.stopPropagation(),this._isOpen=!this._isOpen,this._dropdown.classList.toggle("open",this._isOpen)}),document.addEventListener("click",e=>{!this._isOpen||this.contains(e.target)||this.shadowRoot.contains(e.composedPath()[0])||(this._isOpen=!1,this._dropdown.classList.remove("open"))}),this.shadowRoot.getElementById("select-all").addEventListener("click",()=>{r.setVisibleColumns([...r.headers]),a.saveColumns(r.visibleColumns),this._buildList()}),this.shadowRoot.getElementById("deselect-all").addEventListener("click",()=>{r.setVisibleColumns([]),a.saveColumns(r.visibleColumns),this._buildList()}),this._filterInput.addEventListener("input",()=>this._buildList()),e.on("file-loaded",()=>this._buildList())}_buildList(){this._list.innerHTML="";let e=(this._filterInput.value||"").toLowerCase(),t=new Set(r.visibleColumns);for(let o of r.headers){if(e&&!o.toLowerCase().includes(e))continue;let i=document.createElement("div");i.className="item";let n=document.createElement("input");n.type="checkbox",n.checked=t.has(o),n.id=`col-${o}`;let s=document.createElement("label");s.textContent=o,s.setAttribute("for",n.id),n.addEventListener("change",()=>{if(n.checked){if(!r.visibleColumns.includes(o)){let e=[...r.visibleColumns,o];r.setVisibleColumns(e)}}else r.setVisibleColumns(r.visibleColumns.filter(e=>e!==o));a.saveColumns(r.visibleColumns)}),i.appendChild(n),i.appendChild(s),this._list.appendChild(i)}}}customElements.define("column-selector",N);let T=document.createElement("template");T.innerHTML=`
<style>
  :host {
    display: inline-flex;
    align-items: center;
  }
  .search-wrapper {
    display: flex;
    align-items: center;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: 0 8px;
    gap: 6px;
    transition: border-color 0.15s;
  }
  .search-wrapper:focus-within {
    border-color: var(--color-accent);
  }
  .icon {
    font-size: 13px;
    opacity: 0.5;
    flex-shrink: 0;
  }
  input {
    border: none;
    outline: none;
    background: transparent;
    color: var(--color-text);
    font-size: 12px;
    padding: 5px 0;
    width: 200px;
    font-family: inherit;
  }
  input::placeholder {
    color: var(--color-text-muted);
  }
  .clear {
    cursor: pointer;
    font-size: 14px;
    opacity: 0.4;
    flex-shrink: 0;
    display: none;
    background: none;
    border: none;
    color: var(--color-text);
    padding: 0;
    line-height: 1;
  }
  .clear.visible {
    display: block;
  }
  .clear:hover {
    opacity: 0.8;
  }
</style>
<div class="search-wrapper">
  <span class="icon">\u{1F50D}</span>
  <input type="text" placeholder="Search logs... (use /regex/flags for regex)" spellcheck="false">
  <button class="clear" title="Clear search">\u{2715}</button>
</div>
`;class O extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(T.content.cloneNode(!0))}connectedCallback(){var t;let o;this._input=this.shadowRoot.querySelector("input"),this._clearBtn=this.shadowRoot.querySelector(".clear");let r=(t=()=>this._performSearch(),function(...e){clearTimeout(o),o=setTimeout(()=>t.apply(this,e),300)});this._input.addEventListener("input",()=>{this._clearBtn.classList.toggle("visible",this._input.value.length>0),r()}),this._clearBtn.addEventListener("click",()=>{this._input.value="",this._clearBtn.classList.remove("visible"),this._performSearch()}),e.on("state-cleared",()=>{this._input.value="",this._clearBtn.classList.remove("visible")}),e.on("filter-mode-changed",()=>this._performSearch()),e.on("sort-changed",()=>this._performSearch()),e.on("filters-changed",()=>this._performSearch()),e.on("file-loaded",()=>this._performSearch())}_performSearch(){let e,t=this._input.value.trim();if(r.setSearchQuery(t),e=t?h.filter(t,r.rows):r.rows.map((e,t)=>t),r.highlightOnlyMode&&r.highlightRules.length>0){let t=r.highlightRules,o=r.rows,i=r.visibleColumns.length>0?r.visibleColumns:r.headers;e=e.filter(e=>{let r=o[e];for(let e of i){let o=r[e]||"";if(p.hasMatch(o,t))return!0}return!1})}e=y.applyFilters(e,r.rows,r.filterRules),"desc"===r.sortOrder&&(e=[...e].reverse()),r.setFilteredRows(e)}}customElements.define("search-bar",O);let $=document.createElement("template");$.innerHTML=`
<style>
  :host {
    display: inline-flex;
  }
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: var(--color-surface-alt);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    cursor: pointer;
    font-size: 16px;
    transition: background 0.15s;
    color: var(--color-text);
    padding: 0;
  }
  button:hover {
    background: var(--color-row-hover);
    border-color: var(--color-accent);
  }
</style>
<button title="Toggle theme">\u{2600}\u{FE0F}</button>
`;class j extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild($.content.cloneNode(!0))}connectedCallback(){this._btn=this.shadowRoot.querySelector("button"),this._btn.addEventListener("click",()=>o.toggle()),e.on("theme-changed",e=>this._updateIcon(e)),this._updateIcon(o.getTheme())}_updateIcon(e){this._btn.textContent="dark"===e?"☀️":"🌙",this._btn.title=`Switch to ${"dark"===e?"light":"dark"} mode`}}customElements.define("theme-toggle",j);let H=document.createElement("template");H.innerHTML=`
<style>
  :host {
    display: flex;
    flex-direction: column;
    flex: 1;
    overflow: hidden;
    position: relative;
  }
  .header-container {
    flex-shrink: 0;
    overflow: hidden;
    background: var(--color-header-bg);
    z-index: 10;
    border-bottom: 2px solid var(--color-border);
  }
  .header-container table {
    table-layout: fixed;
    border-collapse: collapse;
    width: max-content;
    min-width: 100%;
  }
  .scroll-container {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    position: relative;
  }
  .table-wrapper {
    position: relative;
    overflow: hidden;
  }
  table {
    table-layout: fixed;
    border-collapse: collapse;
    width: max-content;
    min-width: 100%;
  }
  colgroup col {
    /* widths set dynamically */
  }
  th {
    position: relative;
    padding: 6px 10px;
    font-size: 11px;
    font-weight: 600;
    text-align: left;
    color: var(--color-text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    user-select: none;
    font-family: var(--font-mono);
    cursor: grab;
  }
  th.dragging {
    opacity: 0.4;
  }
  th.drag-over {
    border-left: 2px solid var(--color-accent);
  }
  th .resize-handle {
    position: absolute;
    right: 0;
    top: 0;
    bottom: 0;
    width: 5px;
    cursor: col-resize;
    background: transparent;
    z-index: 1;
  }
  th .resize-handle:hover,
  th .resize-handle.active {
    background: var(--color-accent);
    opacity: 0.4;
  }
  .spacer {
    /* height set dynamically to create scrollbar */
  }
  .rows-container {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
  }
  tr.data-row {
    height: 66px;
    cursor: pointer;
    transition: background 0.1s;
  }
  tr.data-row:hover {
    background: var(--color-row-hover) !important;
  }
  tr.data-row.selected {
    background: var(--color-row-selected, rgba(33,150,243,0.10)) !important;
    box-shadow: inset 3px 0 0 var(--color-accent);
  }
  tr.data-row.bookmarked {
    box-shadow: inset 4px 0 0 #ff9800;
  }
  tr.data-row.selected.bookmarked {
    box-shadow: inset 4px 0 0 #ff9800, inset 7px 0 0 var(--color-accent);
  }
  tr.data-row:nth-child(even) {
    background: var(--color-row-alt);
  }
  td {
    padding: 0;
    font-size: 12px;
    font-family: var(--font-mono);
    line-height: 1.45;
    height: 66px;
    border-bottom: 1px solid var(--color-border-light);
    vertical-align: top;
    position: relative;
    overflow: hidden;
  }
  td .cell-wrap {
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
    padding: 4px 10px;
    word-break: break-all;
    max-height: 58px;
    box-sizing: border-box;
  }
  td .highlight-bar {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 3px;
    display: flex;
    gap: 0;
  }
  td .highlight-bar .hl-seg {
    flex: 1;
    min-width: 4px;
  }
  td .watch-dots {
    position: absolute;
    top: 3px;
    left: 3px;
    display: flex;
    gap: 3px;
    pointer-events: none;
  }
  td .watch-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    border: 1px solid rgba(0,0,0,0.2);
    flex-shrink: 0;
  }
  td .cell-exclude-btn {
    position: absolute;
    top: 2px;
    right: 2px;
    width: 16px;
    height: 16px;
    border: none;
    border-radius: 3px;
    background: var(--color-surface, #23272e);
    color: var(--color-text-muted, #888);
    font-size: 12px;
    line-height: 16px;
    text-align: center;
    padding: 0;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.15s, background 0.15s, color 0.15s;
    z-index: 2;
    pointer-events: none;
  }
  td:hover .cell-exclude-btn {
    opacity: 0.7;
    pointer-events: auto;
  }
  td .cell-exclude-btn:hover {
    opacity: 1;
    background: var(--color-danger, #e53935);
    color: #fff;
  }
  td.has-note .cell-exclude-btn {
    right: 12px;
  }
  td.has-note::after {
    content: '';
    position: absolute;
    top: 2px;
    right: 2px;
    width: 0;
    height: 0;
    border-left: 6px solid transparent;
    border-top: 6px solid var(--color-note-indicator);
  }
  td mark {
    border-radius: 2px;
    padding: 0 1px;
    color: inherit;
  }
  .json-key { color: var(--json-key); }
  .json-string { color: var(--json-string); }
  .json-number { color: var(--json-number); }
  .json-bool { color: var(--json-bool); }
  .json-null { color: var(--json-null); }
  .json-bracket { color: var(--json-bracket); }

  .row-num {
    padding: 4px 6px;
    font-size: 10px;
    color: var(--color-text-muted);
    text-align: right;
    width: 70px;
    min-width: 70px;
    border-bottom: 1px solid var(--color-border-light);
    vertical-align: top;
    font-family: var(--font-mono);
    position: relative;
  }
  .row-num .rel-time {
    display: block;
    font-size: 9px;
    color: var(--color-text-muted);
    opacity: 0.55;
    margin-top: 1px;
    white-space: nowrap;
  }
  .row-num .bookmark-btn {
    position: absolute;
    left: 2px;
    top: 50%;
    transform: translateY(-50%);
    width: 16px;
    height: 16px;
    padding: 0;
    border: none;
    background: none;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.12s;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .row-num .bookmark-btn svg {
    width: 14px;
    height: 14px;
  }
  tr.data-row:hover .row-num .bookmark-btn {
    opacity: 0.5;
  }
  tr.data-row:hover .row-num .bookmark-btn:hover {
    opacity: 1;
  }
  .row-num .bookmark-btn.active {
    opacity: 1;
  }
  th.row-num {
    cursor: pointer !important;
    user-select: none;
  }
  th.row-num:hover {
    color: var(--color-accent);
  }
  .sort-indicator {
    font-size: 9px;
    margin-left: 2px;
    opacity: 0.7;
  }

  .floating-hscroll {
    position: sticky;
    bottom: 0;
    height: 14px;
    overflow-x: auto;
    overflow-y: hidden;
    background: var(--color-surface-alt);
    border-top: 1px solid var(--color-border-light);
    z-index: 11;
    flex-shrink: 0;
  }
  .floating-hscroll.hidden {
    display: none;
  }
  .floating-hscroll-inner {
    height: 1px;
  }
  .empty-state {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--color-text-muted);
    font-size: 14px;
  }
</style>
<div class="header-container">
  <table class="header-table">
    <colgroup class="header-colgroup"></colgroup>
    <thead><tr></tr></thead>
  </table>
</div>
<div class="scroll-container">
  <div class="table-wrapper">
    <div class="spacer"></div>
    <div class="rows-container">
      <table class="body-table">
        <colgroup class="body-colgroup"></colgroup>
        <tbody></tbody>
      </table>
    </div>
  </div>
</div>
<div class="floating-hscroll hidden">
  <div class="floating-hscroll-inner"></div>
</div>
`;class F extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(H.content.cloneNode(!0)),this._columnWidths={},this._resizing=!1,this._lastRenderStart=-1,this._hscrollSyncing=!1,this._firstTimestamp=null,this._rowTimestamps=null}connectedCallback(){this._headerContainer=this.shadowRoot.querySelector(".header-container"),this._headerColgroup=this.shadowRoot.querySelector(".header-colgroup"),this._thead=this.shadowRoot.querySelector("thead tr"),this._scrollContainer=this.shadowRoot.querySelector(".scroll-container"),this._tableWrapper=this.shadowRoot.querySelector(".table-wrapper"),this._spacer=this.shadowRoot.querySelector(".spacer"),this._rowsContainer=this.shadowRoot.querySelector(".rows-container"),this._bodyColgroup=this.shadowRoot.querySelector(".body-colgroup"),this._tbody=this.shadowRoot.querySelector("tbody"),this._hscroll=this.shadowRoot.querySelector(".floating-hscroll"),this._hscrollInner=this.shadowRoot.querySelector(".floating-hscroll-inner"),this._scrollContainer.addEventListener("scroll",()=>this._onScroll()),this._scrollContainer.addEventListener("scroll",()=>{this._hscrollSyncing||(this._hscrollSyncing=!0,this._hscroll.scrollLeft=this._scrollContainer.scrollLeft,this._hscrollSyncing=!1)}),this._hscroll.addEventListener("scroll",()=>{this._hscrollSyncing||(this._hscrollSyncing=!0,this._tableWrapper.style.transform=`translateX(-${this._hscroll.scrollLeft}px)`,this._headerContainer.scrollLeft=this._hscroll.scrollLeft,this._hscrollSyncing=!1)}),e.on("file-loaded",()=>{this._computeTimestamps(),this._onDataChanged()}),e.on("columns-changed",()=>this._onColumnsChanged()),e.on("search-changed",()=>this._onDataChanged()),e.on("highlights-changed",()=>{this._lastRenderStart=-1,this._renderVisibleRows()}),e.on("notes-changed",()=>{this._lastRenderStart=-1,this._renderVisibleRows()}),e.on("bookmarks-changed",()=>{this._lastRenderStart=-1,this._renderVisibleRows()}),e.on("scroll-to-row",e=>this._scrollToRow(e)),e.on("filter-mode-changed",()=>this._onDataChanged()),e.on("sort-changed",()=>{this._buildHeader()}),window.addEventListener("resize",()=>this._onResize())}_onDataChanged(){this._computeColumnWidths(),this._buildHeader(),this._updateLayout(),this._lastRenderStart=-1,this._scrollContainer.scrollTop=0,this._renderVisibleRows(),e.emit("table-scroll",{scrollTop:0,clientHeight:this._scrollContainer.clientHeight,scrollHeight:this._scrollContainer.scrollHeight})}_onColumnsChanged(){this._computeColumnWidths(),this._buildHeader(),this._updateLayout(),this._lastRenderStart=-1,this._renderVisibleRows()}_computeColumnWidths(){let e=r.visibleColumns,t=r.rows,o=r.columnWidths,i=this._scrollContainer?.clientWidth||800,n={},s=Math.min(200,t.length),l=Math.max(1,Math.floor(t.length/s));for(let r of e){if(o[r]){n[r]=o[r];continue}let e=[];for(let o=0;o<t.length;o+=l){let i=t[o][r];i&&e.push(i.length)}e.sort((e,t)=>e-t);let i=Math.round(7.2*(e.length>0?e[Math.floor(e.length/2)]:10));"_time"===r&&(i=Math.max(i,190)),i=Math.max(60,Math.min(600,i)),n[r]=i}let a=70+Object.values(n).reduce((e,t)=>e+t,0);if(a<i&&e.length>0){let t=(i-70)/(a-70);for(let o of e)n[o]=Math.round(n[o]*t)}this._columnWidths=n,r.setColumnWidths(n)}_buildHeader(){let e=r.visibleColumns;for(let t of(this._headerColgroup.innerHTML='<col style="width:70px">',this._bodyColgroup.innerHTML='<col style="width:70px">',e)){let e=this._columnWidths[t]||150;this._headerColgroup.innerHTML+=`<col style="width:${e}px">`,this._bodyColgroup.innerHTML+=`<col style="width:${e}px">`}let t="asc"===r.sortOrder?' <span class="sort-indicator">▲</span>':"desc"===r.sortOrder?' <span class="sort-indicator">▼</span>':"",o=document.createElement("th");for(let i of(o.className="row-num",o.innerHTML=`#${t}`,o.title="Click to sort",o.addEventListener("click",()=>{let e=r.sortOrder;r.setSortOrder(null===e?"desc":"desc"===e?"asc":null)}),this._thead.innerHTML="",this._thead.appendChild(o),e)){let e=document.createElement("th");e.textContent=i,e.title=i,e.draggable=!0,e.dataset.col=i,e.addEventListener("dragstart",t=>{this._dragCol=i,e.classList.add("dragging"),t.dataTransfer.effectAllowed="move"}),e.addEventListener("dragend",()=>{e.classList.remove("dragging"),this._thead.querySelectorAll("th").forEach(e=>e.classList.remove("drag-over"))}),e.addEventListener("dragover",t=>{t.preventDefault(),t.dataTransfer.dropEffect="move",e.classList.add("drag-over")}),e.addEventListener("dragleave",()=>{e.classList.remove("drag-over")}),e.addEventListener("drop",t=>{if(t.preventDefault(),e.classList.remove("drag-over"),this._dragCol&&this._dragCol!==i){let e=[...r.visibleColumns],t=e.indexOf(this._dragCol),o=e.indexOf(i);t>=0&&o>=0&&(e.splice(t,1),e.splice(o,0,this._dragCol),r.setVisibleColumns(e),a.saveColumns(e))}this._dragCol=null});let t=document.createElement("div");t.className="resize-handle",t.addEventListener("mousedown",e=>this._startResize(e,i)),t.addEventListener("dblclick",e=>{e.stopPropagation(),this._autoFitColumn(i)}),e.appendChild(t),this._thead.appendChild(e)}}_updateLayout(){let e=r.filteredRowIndices.length;this._spacer.style.height=`${66*e}px`;let t=70+r.visibleColumns.reduce((e,t)=>e+(this._columnWidths[t]||150),0);t>this._scrollContainer.clientWidth?(this._hscroll.classList.remove("hidden"),this._hscrollInner.style.width=`${t}px`):(this._hscroll.classList.add("hidden"),this._tableWrapper.style.transform="",this._headerContainer.scrollLeft=0),this._scrollContainer.style.overflowX="hidden"}_onScroll(){this._renderVisibleRows(),e.emit("table-scroll",{scrollTop:this._scrollContainer.scrollTop,clientHeight:this._scrollContainer.clientHeight,scrollHeight:this._scrollContainer.scrollHeight})}_renderVisibleRows(){let t=this._scrollContainer;if(!t)return;let o=t.scrollTop,n=t.clientHeight,s=r.filteredRowIndices,l=s.length;if(0===l){this._tbody.innerHTML="",this._rowsContainer.style.transform="translateY(0px)";return}let d=Math.floor(o/66)-20;d=Math.max(0,d);let c=Math.ceil((o+n)/66)+20;if(c=Math.min(l,c),d===this._lastRenderStart&&c===this._lastRenderEnd)return;this._lastRenderStart=d,this._lastRenderEnd=c;let h=r.visibleColumns,u=r.highlightRules,g=r.rows;this._rowsContainer.style.transform=`translateY(${66*d}px)`;let m="";for(let e=d;e<c;e++){let t=s[e],o=g[t];if(!o)continue;let n=r.isBookmarked(t);m+=`<tr class="data-row${n?" bookmarked":""}" data-row="${t}">`;let l=this._getRelTimeHtml(t),a=n?'<svg viewBox="0 0 24 24" fill="#ff9800" stroke="#ff9800" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="#ff9800" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',d=`<button class="bookmark-btn${n?" active":""}" data-bmrow="${t}" title="${n?"Remove bookmark":"Bookmark this row"}">${a}</button>`;for(let e of(m+=`<td class="row-num">${d}${t+1}${l}</td>`,h)){let r,n=o[e]||"",s=i.hasNote(t,e),l=s?" has-note":"",a=s?` title="${k(i.getNote(t,e))}"`:"",d=[];if(u.length>0){let e=p.getHighlights(n,u);if(e.length>0){r=p.applyHighlights(n,e);let t=new Set;for(let o of e)t.has(o.color)||(t.add(o.color),d.push(o.color))}else r=f(n)?v(k(n)):k(n)}else r=f(n)?v(k(n)):k(n);let c="";d.length>0&&(c='<div class="highlight-bar">'+d.map(e=>`<div class="hl-seg" style="background:${e}"></div>`).join("")+"</div>");let h="",g=_.getChangesForCell(t,e);g.length>0&&(h='<div class="watch-dots">'+g.map(e=>`<div class="watch-dot" style="background:${e.color}" title="\u{25C6} ${k(e.keyPath)}"></div>`).join("")+"</div>");let b=`<button class="cell-exclude-btn" data-excol="${k(e)}" data-exval="${k(n)}" title="Exclude rows where ${k(e)} equals this value">&times;</button>`;m+=`<td class="${l}" data-col="${k(e)}"${a}><div class="cell-wrap">${r}</div>${c}${h}${b}</td>`}m+="</tr>"}this._tbody.innerHTML=m,this._tbody.querySelectorAll("td:not(.row-num)").forEach(e=>{e.addEventListener("click",t=>{this._onCellClick(t,e);let o=e.closest("tr");this._selectRow(parseInt(o.dataset.row,10))}),e.addEventListener("contextmenu",t=>this._onCellContext(t,e))}),this._tbody.querySelectorAll(".cell-exclude-btn").forEach(e=>{e.addEventListener("click",t=>{t.stopPropagation();let o=e.dataset.excol,i=e.dataset.exval;r.addFilterRule({id:C(),column:o,operator:"equals",value:i,mode:"exclude",enabled:!0}),a.saveFilters(r.filterRules)})}),this._tbody.querySelectorAll(".bookmark-btn").forEach(e=>{e.addEventListener("click",t=>{t.stopPropagation();let o=parseInt(e.dataset.bmrow,10);r.toggleBookmark(o),a.saveBookmarks(r.bookmarks)})}),this._tbody.querySelectorAll("td.row-num").forEach(t=>{t.addEventListener("click",o=>{if(o.target.closest(".bookmark-btn"))return;let r=parseInt(t.closest("tr").dataset.row,10);this._selectRow(r),e.emit("open-row-filter-dialog",r)}),t.style.cursor="pointer"}),this._applySelectedClass()}_onCellClick(t,o){let i=parseInt(o.closest("tr").dataset.row,10),n=o.dataset.col,s=r.rows[i]?.[n]||"";e.emit("cell-click",{rowIndex:i,column:n,value:s})}_onCellContext(t,o){t.preventDefault();let r=parseInt(o.closest("tr").dataset.row,10),i=o.dataset.col;e.emit("cell-context",{rowIndex:r,column:i,x:t.clientX,y:t.clientY})}_startResize(e,t){e.preventDefault(),e.stopPropagation();let o=e.clientX,i=this._columnWidths[t]||150,n=e.target;n.classList.add("active"),this._resizing=!0;let s=e=>{let r=Math.max(60,i+(e.clientX-o));this._columnWidths[t]=r,this._updateColWidths()},l=()=>{n.classList.remove("active"),this._resizing=!1,document.removeEventListener("mousemove",s),document.removeEventListener("mouseup",l),r.setColumnWidths(this._columnWidths),a.saveColumnWidths(this._columnWidths),this._updateLayout()};document.addEventListener("mousemove",s),document.addEventListener("mouseup",l)}_updateColWidths(){let e=r.visibleColumns,t=this._headerColgroup.querySelectorAll("col"),o=this._bodyColgroup.querySelectorAll("col");for(let r=0;r<e.length;r++){let i=this._columnWidths[e[r]]||150;t[r+1]&&(t[r+1].style.width=`${i}px`),o[r+1]&&(o[r+1].style.width=`${i}px`)}}_autoFitColumn(e){let t=r.rows,o=r.filteredRowIndices,i=e.length,n=this._scrollContainer.scrollTop,s=this._scrollContainer.clientHeight,l=Math.max(0,Math.floor(n/66)-5),d=Math.min(o.length,Math.ceil((n+s)/66)+5);for(let r=l;r<d;r++)i=Math.max(i,(t[o[r]]?.[e]||"").length);let c=Math.max(60,Math.min(600,7.2*i+20));this._columnWidths[e]=Math.round(c),this._updateColWidths(),this._updateLayout(),r.setColumnWidths(this._columnWidths),a.saveColumnWidths(this._columnWidths)}_computeTimestamps(){let e=r.rows,t=r.headers,o=null;if(!(o=t.includes("_time")?"_time":t.includes("@timestamp")?"@timestamp":t.find(e=>/time/i.test(e))||null)||0===e.length){this._firstTimestamp=null,this._rowTimestamps=null;return}let i=Array(e.length),n=1/0;for(let t=0;t<e.length;t++){let r=e[t][o];if(r){let e=new Date(r).getTime();isNaN(e)?i[t]=null:(i[t]=e,e<n&&(n=e))}else i[t]=null}this._firstTimestamp=n===1/0?null:n,this._rowTimestamps=i}_getRelTimeHtml(e){if(null===this._firstTimestamp||!this._rowTimestamps||null===this._rowTimestamps[e])return"";let t=this._rowTimestamps[e]-this._firstTimestamp;return`<span class="rel-time">+${this._formatDelta(t)}</span>`}_formatDelta(e){if(e<0&&(e=0),e<1e3)return`${e}ms`;let t=e/1e3;if(t<60)return`${t.toFixed(1)}s`;let o=Math.floor(t/60),r=(t%60).toFixed(1);if(o<60)return`${o}m${r}s`;let i=Math.floor(o/60);return`${i}h${o%60}m`}_scrollToRow(e){let t=r.filteredRowIndices.indexOf(e);t<0||(this._scrollContainer.scrollTop=66*t,this._selectRow(e))}_onResize(){this._updateLayout(),this._lastRenderStart=-1,this._renderVisibleRows()}_selectRow(e){this._selectedRowIdx=e,this._applySelectedClass()}_applySelectedClass(){if(this._tbody&&(this._tbody.querySelectorAll("tr.selected").forEach(e=>e.classList.remove("selected")),this._selectedRowIdx>=0)){let e=this._tbody.querySelector(`tr[data-row="${this._selectedRowIdx}"]`);e&&e.classList.add("selected")}}}customElements.define("log-table",F);let q=document.createElement("template");q.innerHTML=`
<style>
  :host {
    display: none;
  }
  :host(.open) {
    display: block;
  }
  .backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.45);
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .dialog {
    background: var(--color-surface);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    max-width: 85vw;
    max-height: 85vh;
    width: 800px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }
  .header-info {
    font-size: 12px;
    color: var(--color-text-secondary);
    font-family: var(--font-mono);
  }
  .header-info span {
    color: var(--color-accent);
    font-weight: 600;
  }
  .close-btn {
    background: none;
    border: none;
    font-size: 18px;
    cursor: pointer;
    color: var(--color-text-muted);
    padding: 4px 8px;
    border-radius: var(--radius-sm);
    transition: background 0.1s;
  }
  .close-btn:hover {
    background: var(--color-surface-alt);
    color: var(--color-text);
  }
  .header-right {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .nav-btn {
    background: none;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    cursor: pointer;
    color: var(--color-text-muted);
    font-size: 14px;
    padding: 3px 8px;
    transition: all 0.15s;
    display: inline-flex;
    align-items: center;
  }
  .nav-btn:hover:not(:disabled) {
    background: var(--color-surface-alt);
    border-color: var(--color-accent);
    color: var(--color-text);
  }
  .nav-btn:disabled {
    opacity: 0.3;
    cursor: default;
  }
  .content {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
    font-family: var(--font-mono);
    font-size: 12px;
    line-height: 1.6;
    color: var(--color-text);
    word-break: break-word;
  }
  .text-segment {
    white-space: pre-wrap;
    margin: 8px 0;
    padding: 4px 0;
    line-height: 1.6;
  }
  .json-table-wrapper {
    margin: 8px 0;
    border-radius: var(--radius-sm);
    overflow: hidden;
    border: 1px solid var(--color-border-light);
  }
  .json-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
    font-family: var(--font-mono);
  }
  .json-table th {
    padding: 6px 10px;
    text-align: left;
    font-weight: 600;
    font-size: 11px;
    color: var(--color-text-secondary);
    background: var(--color-header-bg);
    border-bottom: 1px solid var(--color-border);
  }
  .json-table td {
    padding: 5px 10px;
    border-bottom: 1px solid var(--color-border-light);
    vertical-align: top;
  }
  .json-table tr:nth-child(even) td {
    background: var(--table-row-alt);
  }
  .json-table .key-cell {
    color: var(--json-key);
    font-weight: 500;
    white-space: nowrap;
    width: 30%;
    position: relative;
  }
  .json-table .val-cell {
    word-break: break-all;
  }

  .watch-btn {
    display: none;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 13px;
    padding: 0 2px;
    margin-left: 6px;
    opacity: 0.4;
    vertical-align: middle;
    transition: opacity 0.15s;
  }
  .json-table tr:hover .watch-btn {
    display: inline;
  }
  .watch-btn:hover {
    opacity: 1;
  }

  .view-toggle {
    display: flex;
    gap: 0;
    margin-left: 12px;
  }
  .view-toggle button {
    padding: 3px 10px;
    font-size: 11px;
    border: 1px solid var(--color-border);
    background: var(--color-surface-alt);
    color: var(--color-text-secondary);
    cursor: pointer;
    transition: all 0.15s;
  }
  .view-toggle button:first-child {
    border-radius: var(--radius-sm) 0 0 var(--radius-sm);
    border-right: none;
  }
  .view-toggle button:last-child {
    border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  }
  .view-toggle button.active {
    background: var(--color-accent);
    color: #fff;
    border-color: var(--color-accent);
    font-weight: 600;
  }

  .json-view-wrapper {
    position: relative;
  }
  .json-view-wrapper pre {
    white-space: pre-wrap;
    word-break: break-word;
    margin: 0;
    padding: 12px;
    background: var(--color-surface-alt);
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border-light);
    font-size: 12px;
    line-height: 1.5;
  }
  .copy-btn {
    position: absolute;
    top: 6px;
    right: 6px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    cursor: pointer;
    font-size: 12px;
    padding: 3px 8px;
    color: var(--color-text-secondary);
    transition: all 0.15s;
    z-index: 1;
  }
  .copy-btn:hover {
    border-color: var(--color-accent);
    color: var(--color-accent);
  }

  .json-key-hl { color: var(--json-key); }
  .json-str-hl { color: var(--json-string, #22863a); }
  .json-num-hl { color: var(--json-number, #005cc5); }
  .json-bool-hl { color: var(--json-bool, #d73a49); }
  .json-null-hl { color: var(--json-null, #6a737d); }

  mark {
    border-radius: 2px;
    padding: 0 1px;
    color: inherit;
  }

  .note-section {
    border-top: 1px solid var(--color-border);
    padding: 12px 16px;
    flex-shrink: 0;
  }
  .note-section label {
    display: block;
    font-size: 11px;
    color: var(--color-text-secondary);
    margin-bottom: 4px;
    font-weight: 600;
  }
  .note-section textarea {
    width: 100%;
    min-height: 60px;
    padding: 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface-alt);
    color: var(--color-text);
    font-family: var(--font-sans);
    font-size: 12px;
    resize: vertical;
    outline: none;
  }
  .note-section textarea:focus {
    border-color: var(--color-accent);
  }
  .note-actions {
    display: flex;
    gap: 8px;
    margin-top: 6px;
  }
  .note-actions button {
    padding: 4px 12px;
    font-size: 11px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    cursor: pointer;
    background: var(--color-surface-alt);
    color: var(--color-text);
  }
  .note-actions button.save {
    background: var(--color-accent);
    color: #fff;
    border-color: var(--color-accent);
  }
  .note-actions button.delete {
    color: var(--color-danger);
    border-color: var(--color-danger);
  }
</style>
<div class="backdrop">
  <div class="dialog">
    <div class="header">
      <div class="header-info">
        Row <span class="row-num"></span> &mdash; <span class="col-name"></span>
        <div class="view-toggle">
          <button class="vt-table active" title="Table View">Table</button>
          <button class="vt-json" title="JSON View">JSON</button>
        </div>
      </div>
      <div class="header-right">
        <button class="nav-btn" id="nav-left" title="Previous column (\u{2190})">\u{25C0}</button>
        <button class="nav-btn" id="nav-prev" title="Previous row (\u{2191})">\u{25B2}</button>
        <button class="nav-btn" id="nav-next" title="Next row (\u{2193})">\u{25BC}</button>
        <button class="nav-btn" id="nav-right" title="Next column (\u{2192})">\u{25B6}</button>
        <button class="close-btn" title="Close">\u{2715}</button>
      </div>
    </div>
    <div class="content"></div>
    <div class="note-section">
      <label>Note</label>
      <textarea placeholder="Add a note for this cell..."></textarea>
      <div class="note-actions">
        <button class="save">Save Note</button>
        <button class="delete">Delete Note</button>
      </div>
    </div>
  </div>
</div>
`;class A extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(q.content.cloneNode(!0)),this._rowIndex=null,this._column=null,this._currentValue="",this._viewMode="table"}connectedCallback(){this._backdrop=this.shadowRoot.querySelector(".backdrop"),this._content=this.shadowRoot.querySelector(".content"),this._rowNumEl=this.shadowRoot.querySelector(".row-num"),this._colNameEl=this.shadowRoot.querySelector(".col-name"),this._textarea=this.shadowRoot.querySelector("textarea"),this._closeBtn=this.shadowRoot.querySelector(".close-btn"),this._navPrev=this.shadowRoot.getElementById("nav-prev"),this._navNext=this.shadowRoot.getElementById("nav-next"),this._navLeft=this.shadowRoot.getElementById("nav-left"),this._navRight=this.shadowRoot.getElementById("nav-right"),this._vtTable=this.shadowRoot.querySelector(".vt-table"),this._vtJson=this.shadowRoot.querySelector(".vt-json"),this._closeBtn.addEventListener("click",()=>this.close()),this._navPrev.addEventListener("click",()=>this._navigateRow(-1)),this._navNext.addEventListener("click",()=>this._navigateRow(1)),this._navLeft.addEventListener("click",()=>this._navigateCol(-1)),this._navRight.addEventListener("click",()=>this._navigateCol(1)),this._backdrop.addEventListener("click",e=>{e.target===this._backdrop&&this.close()}),this._vtTable.addEventListener("click",()=>{"table"!==this._viewMode&&(this._viewMode="table",this._vtTable.classList.add("active"),this._vtJson.classList.remove("active"),this._renderContent(this._currentValue))}),this._vtJson.addEventListener("click",()=>{"json"!==this._viewMode&&(this._viewMode="json",this._vtJson.classList.add("active"),this._vtTable.classList.remove("active"),this._renderContent(this._currentValue))}),this.shadowRoot.querySelector(".save").addEventListener("click",()=>{null!==this._rowIndex&&i.setNote(this._rowIndex,this._column,this._textarea.value)}),this.shadowRoot.querySelector(".delete").addEventListener("click",()=>{null!==this._rowIndex&&(i.deleteNote(this._rowIndex,this._column),this._textarea.value="")}),document.addEventListener("keydown",e=>{this.classList.contains("open")&&("Escape"===e.key?this.close():"ArrowUp"===e.key?(e.preventDefault(),this._navigateRow(-1)):"ArrowDown"===e.key?(e.preventDefault(),this._navigateRow(1)):"ArrowLeft"===e.key?(e.preventDefault(),this._navigateCol(-1)):"ArrowRight"===e.key&&(e.preventDefault(),this._navigateCol(1)))}),e.on("cell-click",e=>this.open(e))}open({rowIndex:t,column:o,value:r}){this._rowIndex=t,this._column=o,this._currentValue=r||"",this._rowNumEl.textContent=t+1,this._colNameEl.textContent=o,this._viewMode="table",this._vtTable.classList.add("active"),this._vtJson.classList.remove("active"),this._renderContent(this._currentValue);let n=i.getNote(t,o);this._textarea.value=n||"",this.classList.add("open"),e.emit("scroll-to-row",t),this._updateNavButtons()}_navigateRow(e){if(null===this._rowIndex||!this._column)return;let t=r.filteredRowIndices,o=t.indexOf(this._rowIndex);if(o<0)return;let i=o+e;if(i<0||i>=t.length)return;let n=t[i],s=r.rows[n],l=s&&s[this._column]||"";this.open({rowIndex:n,column:this._column,value:l})}_navigateCol(e){if(null===this._rowIndex||!this._column)return;let t=r.visibleColumns,o=t.indexOf(this._column);if(o<0)return;let i=o+e;if(i<0||i>=t.length)return;let n=t[i],s=r.rows[this._rowIndex],l=s&&s[n]||"";this.open({rowIndex:this._rowIndex,column:n,value:l})}_updateNavButtons(){let e=r.filteredRowIndices,t=e.indexOf(this._rowIndex);this._navPrev.disabled=t<=0,this._navNext.disabled=t<0||t>=e.length-1;let o=r.visibleColumns,i=o.indexOf(this._column);this._navLeft.disabled=i<=0,this._navRight.disabled=i<0||i>=o.length-1}close(){this.classList.remove("open"),this._rowIndex=null,this._column=null}_renderContent(e){if(!e){this._content.innerHTML='<div class="text-segment" style="color:var(--color-text-muted)">(empty)</div>';return}let t=m(e),o=r.highlightRules,i=t.some(e=>"json"===e.type),n=t.some(e=>"map"===e.type);if(n&&!i?this._vtJson.textContent="Map":n&&i?this._vtJson.textContent="Raw":this._vtJson.textContent="JSON","json"===this._viewMode)return void this._renderRawView(e,t);let s="";for(let e of t)if("text"===e.type){let t;if(o.length>0){let r=p.getHighlights(e.content,o);t=r.length>0?p.applyHighlights(e.content,r):k(e.content)}else t=k(e.content);s+=`<div class="text-segment">${t}</div>`}else if("json"===e.type&&e.parsed){let t=function(e){if(null==e)return"primitive";if(Array.isArray(e))return"array";if("object"!=typeof e)return"primitive";for(let t of Object.values(e))if(null!==t&&"object"==typeof t)return"nested-object";return"flat-object"}(e.parsed);"flat-object"===t?s+=this._renderFlatJsonTable(e.parsed):"nested-object"===t||"array"===t?s+=this._renderNestedJson(e.parsed):s+=`<div class="text-segment">${k(e.content)}</div>`}else"map"===e.type&&e.parsed&&(s+=this._renderFlatJsonTable(e.parsed));this._content.innerHTML=s,this._wireUpInteractions()}_renderRawView(e,t){let o="";for(let e of t)if("text"===e.type)o+=`<div class="text-segment">${k(e.content)}</div>`;else if("json"===e.type&&e.parsed){let t=JSON.stringify(e.parsed,null,2),r=this._syntaxHighlightJson(t);o+=`<div class="json-view-wrapper"><button class="copy-btn" data-raw="${k(t)}" title="Copy JSON">\u{1F4CB} Copy</button><pre>${r}</pre></div>`}else if("map"===e.type){let t=this._syntaxHighlightMap(e.content);o+=`<div class="json-view-wrapper"><button class="copy-btn" data-raw="${k(e.content)}" title="Copy Map">\u{1F4CB} Copy</button><pre>${t}</pre></div>`}this._content.innerHTML=o,this._content.querySelectorAll(".copy-btn").forEach(e=>{e.addEventListener("click",()=>{let t=e.getAttribute("data-raw");navigator.clipboard.writeText(t).then(()=>{e.textContent="✓ Copied",setTimeout(()=>{e.textContent="📋 Copy"},1500)})})})}_syntaxHighlightJson(e){return k(e).replace(/"([^"]+)"(?=\s*:)/g,'<span class="json-key-hl">"$1"</span>').replace(/:\s*"([^"]*?)"/g,(e,t)=>`: <span class="json-str-hl">"${t}"</span>`).replace(/:\s*(\d+(?:\.\d+)?)/g,': <span class="json-num-hl">$1</span>').replace(/:\s*(true|false)/g,': <span class="json-bool-hl">$1</span>').replace(/:\s*(null)/g,': <span class="json-null-hl">$1</span>')}_syntaxHighlightMap(e){return k(e).replace(/([A-Za-z][A-Za-z0-9_.-]*)(?==)/g,'<span class="json-key-hl">$1</span>')}_wireUpInteractions(){this._content.querySelectorAll(".tree-toggle").forEach(e=>{e.addEventListener("click",()=>{let t=e.nextElementSibling;if(t){let o="none"===t.style.display;t.style.display=o?"block":"none",e.textContent=e.textContent.replace(o?"▶":"▼",o?"▼":"▶")}})}),this._content.querySelectorAll(".watch-btn").forEach(e=>{e.addEventListener("click",t=>{t.stopPropagation();let o=e.getAttribute("data-key-path"),i=`w_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,n=x();r.addWatchConfig({id:i,column:this._column,keyPath:o,color:n,label:`${this._column} \u{2192} ${o}`}),a.saveWatches(r.watchConfigs),e.textContent="✓",e.style.opacity="1",e.style.display="inline",setTimeout(()=>{e.textContent="👁",e.style.opacity="",e.style.display=""},1200)})})}_renderFlatJsonTable(e,t=""){let o=r.highlightRules,i='<div class="json-table-wrapper"><table class="json-table">';for(let[r,n]of(i+="<thead><tr><th>Key</th><th>Value</th></tr></thead><tbody>",Object.entries(e))){let e,s=t?`${t}.${r}`:r,l=null===n?"null":String(n);if(o.length>0){let t=p.getHighlights(l,o);e=t.length>0?p.applyHighlights(l,t):k(l)}else e=k(l);i+=`<tr><td class="key-cell">${k(r)}<button class="watch-btn" data-key-path="${k(s)}" title="Watch ${k(s)}">\u{1F441}</button></td><td class="val-cell">${e}</td></tr>`}return i+"</tbody></table></div>"}_renderNestedJson(e,t=0,o=""){if("object"!=typeof e||null===e)return`<span class="json-${"number"==typeof e?"number":"boolean"==typeof e?"bool":null===e?"null":"string"}">${k(String(e))}</span>`;let r=Array.isArray(e)?e.map((e,t)=>[t,e]):Object.entries(e),i=t>0,n='<div class="json-table-wrapper"><table class="json-table">';for(let[e,s]of(n+="<thead><tr><th>Key</th><th>Value</th></tr></thead><tbody>",r)){let r=o?`${o}.${e}`:String(e);if(s&&"object"==typeof s)n+=`<tr><td class="key-cell">${k(String(e))}<button class="watch-btn" data-key-path="${k(r)}" title="Watch ${k(r)}">\u{1F441}</button></td><td class="val-cell">`,n+=`<span class="tree-toggle" style="cursor:pointer;color:var(--color-accent);user-select:none">${i?"▶":"▼"} {${Object.keys(s).length}}</span>`,n+=`<div style="display:${i?"none":"block"};margin-top:4px">`,n+=this._renderNestedJson(s,t+1,r),n+="</div></td></tr>";else{let t=null===s?"null":String(s);n+=`<tr><td class="key-cell">${k(String(e))}<button class="watch-btn" data-key-path="${k(r)}" title="Watch ${k(r)}">\u{1F441}</button></td><td class="val-cell">${k(t)}</td></tr>`}}return n+"</tbody></table></div>"}}customElements.define("cell-dialog",A);let B=`
<style>
  :host {
    display: block;
    font-family: var(--font-mono);
    font-size: 12px;
    line-height: 1.6;
  }
  .tree-node {
    padding-left: 16px;
  }
  .tree-root {
    padding-left: 0;
  }
  .key {
    color: var(--json-key);
    font-weight: 500;
  }
  .string { color: var(--json-string); }
  .number { color: var(--json-number); }
  .boolean { color: var(--json-bool); }
  .null { color: var(--json-null); }
  .bracket { color: var(--json-bracket); }
  .toggle {
    cursor: pointer;
    user-select: none;
    display: inline-block;
    width: 16px;
    text-align: center;
    color: var(--color-text-muted);
  }
  .toggle:hover {
    color: var(--color-accent);
  }
  .entry {
    display: flex;
    align-items: flex-start;
    gap: 2px;
  }
  .children {
    overflow: hidden;
  }
  .children.collapsed {
    display: none;
  }
  .copy-btn {
    font-size: 10px;
    cursor: pointer;
    opacity: 0;
    background: none;
    border: none;
    color: var(--color-text-muted);
    padding: 0 4px;
    transition: opacity 0.15s;
  }
  .entry:hover .copy-btn {
    opacity: 0.6;
  }
  .copy-btn:hover {
    opacity: 1 !important;
    color: var(--color-accent);
  }
</style>
`;class D extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._data=null}set data(e){this._data=e,this._render()}get data(){return this._data}_render(){this.shadowRoot.innerHTML=B+'<div class="tree-root"></div>',this.shadowRoot.querySelector(".tree-root").appendChild(this._buildNode(this._data,"",0))}_buildNode(e,t,o){let r=document.createDocumentFragment();if(null===e)r.appendChild(this._primitiveLine(t,"null","null"));else if("object"==typeof e){let i=Array.isArray(e),n=i?e.map((e,t)=>[t,e]):Object.entries(e),s=o>1,l=document.createElement("div");l.className="tree-node";let a=document.createElement("div");a.className="entry";let d=document.createElement("span");d.className="toggle",d.textContent=s?"▶":"▼";let c=""!==t?`<span class="key">${k(String(t))}</span>: `:"",h=document.createElement("span");h.innerHTML=`${c}<span class="bracket">${i?"[":"{"}</span> <span style="color:var(--color-text-muted);font-size:10px">${n.length} items</span>`,a.appendChild(d),a.appendChild(h),l.appendChild(a);let p=document.createElement("div");for(let[e,t]of(p.className="children"+(s?" collapsed":""),n))p.appendChild(this._buildNode(t,e,o+1));let u=document.createElement("div");u.className="entry",u.innerHTML=`<span class="toggle"> </span><span class="bracket">${i?"]":"}"}</span>`,p.appendChild(u),l.appendChild(p),d.addEventListener("click",()=>{d.textContent=p.classList.toggle("collapsed")?"▶":"▼"}),r.appendChild(l)}else{let o="number"==typeof e?"number":"boolean"==typeof e?"boolean":"string";r.appendChild(this._primitiveLine(t,e,o))}return r}_primitiveLine(e,t,o){let r=document.createElement("div");r.className="entry tree-node";let i=document.createElement("span");i.className="toggle",i.textContent=" ";let n=document.createElement("span"),s=""!==e?`<span class="key">${k(String(e))}</span>: `:"",l="string"===o?`"${k(String(t))}"`:k(String(t));n.innerHTML=`${s}<span class="${o}">${l}</span>`;let a=document.createElement("button");return a.className="copy-btn",a.textContent="📋",a.title="Copy value",a.addEventListener("click",()=>{navigator.clipboard.writeText(String(t))}),r.appendChild(i),r.appendChild(n),r.appendChild(a),r}}customElements.define("json-viewer",D);let W=document.createElement("template");W.innerHTML=`
<style>
  :host {
    display: none;
    position: fixed;
    z-index: 1001;
  }
  :host(.open) {
    display: block;
  }
  .popover {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    padding: 12px;
    width: 300px;
  }
  .title {
    font-size: 11px;
    color: var(--color-text-secondary);
    margin-bottom: 8px;
    font-weight: 600;
  }
  textarea {
    width: 100%;
    min-height: 80px;
    padding: 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface-alt);
    color: var(--color-text);
    font-family: var(--font-sans);
    font-size: 12px;
    resize: vertical;
    outline: none;
    box-sizing: border-box;
  }
  textarea:focus {
    border-color: var(--color-accent);
  }
  .actions {
    display: flex;
    gap: 6px;
    margin-top: 8px;
    justify-content: flex-end;
  }
  button {
    padding: 4px 12px;
    font-size: 11px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    cursor: pointer;
    background: var(--color-surface-alt);
    color: var(--color-text);
    transition: background 0.1s;
  }
  button:hover {
    background: var(--color-row-hover);
  }
  .save {
    background: var(--color-accent);
    color: #fff;
    border-color: var(--color-accent);
  }
  .delete {
    color: var(--color-danger);
    border-color: var(--color-danger);
  }
</style>
<div class="popover">
  <div class="title">Cell Note</div>
  <textarea placeholder="Add a note..."></textarea>
  <div class="actions">
    <button class="delete">Delete</button>
    <button class="cancel">Cancel</button>
    <button class="save">Save</button>
  </div>
</div>
`;class P extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(W.content.cloneNode(!0)),this._rowIndex=null,this._column=null}connectedCallback(){this._textarea=this.shadowRoot.querySelector("textarea"),this.shadowRoot.querySelector(".save").addEventListener("click",()=>{null!==this._rowIndex&&(i.setNote(this._rowIndex,this._column,this._textarea.value),a.saveNotes(i.getAllNotes())),this.close()}),this.shadowRoot.querySelector(".delete").addEventListener("click",()=>{null!==this._rowIndex&&(i.deleteNote(this._rowIndex,this._column),a.saveNotes(i.getAllNotes())),this.close()}),this.shadowRoot.querySelector(".cancel").addEventListener("click",()=>this.close()),e.on("cell-context",e=>this.open(e)),document.addEventListener("mousedown",e=>{this.classList.contains("open")&&!this.shadowRoot.contains(e.composedPath()[0])&&this.close()})}open({rowIndex:e,column:t,x:o,y:r}){this._rowIndex=e,this._column=t;let n=i.getNote(e,t);this._textarea.value=n||"";let s=window.innerWidth-320,l=window.innerHeight-200;this.style.left=`${Math.min(o,s)}px`,this.style.top=`${Math.min(r,l)}px`,this.classList.add("open"),this._textarea.focus()}close(){this.classList.remove("open"),this._rowIndex=null,this._column=null}}customElements.define("note-editor",P);let V=document.createElement("template");V.innerHTML=`
<style>
  :host {
    display: none;
  }
  :host(.open) {
    display: block;
  }
  .backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.4);
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .dialog {
    background: var(--color-surface);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    padding: 24px;
    min-width: 360px;
    max-width: 480px;
  }
  h3 {
    margin: 0 0 12px;
    font-size: 16px;
    color: var(--color-text);
  }
  p {
    font-size: 13px;
    color: var(--color-text-secondary);
    margin: 0 0 20px;
    line-height: 1.5;
  }
  .actions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
    flex-wrap: wrap;
  }
  button {
    padding: 7px 16px;
    font-size: 12px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-border);
    cursor: pointer;
    background: var(--color-surface-alt);
    color: var(--color-text);
    transition: background 0.1s;
    white-space: nowrap;
  }
  button:hover {
    background: var(--color-row-hover);
    border-color: var(--color-accent);
  }
  button.primary {
    background: var(--color-accent);
    color: #fff;
    border-color: var(--color-accent);
  }
</style>
<div class="backdrop">
  <div class="dialog">
    <h3></h3>
    <p></p>
    <div class="actions"></div>
  </div>
</div>
`;class J extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(V.content.cloneNode(!0)),this._resolve=null}connectedCallback(){this.shadowRoot.querySelector(".backdrop").addEventListener("click",e=>{e.target===e.currentTarget&&this._respond("Cancel")})}show(e,t,o=["OK","Cancel"]){return new Promise(r=>{this._resolve=r,this.shadowRoot.querySelector("h3").textContent=e,this.shadowRoot.querySelector("p").textContent=t;let i=this.shadowRoot.querySelector(".actions");i.innerHTML="",o.forEach((e,t)=>{let o=document.createElement("button");o.textContent=e,0===t&&(o.className="primary"),o.addEventListener("click",()=>this._respond(e)),i.appendChild(o)}),this.classList.add("open")})}_respond(e){this.classList.remove("open"),this._resolve&&(this._resolve(e),this._resolve=null)}}customElements.define("confirm-dialog",J);let U=document.createElement("template");U.innerHTML=`
<style>
  :host {
    display: inline-block;
    position: relative;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 5px 10px;
    background: var(--color-surface-alt);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    font-size: 12px;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.15s;
  }
  .btn:hover {
    background: var(--color-row-hover);
    border-color: var(--color-accent);
  }
  .dropdown {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    z-index: 100;
    width: 340px;
    max-height: 450px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    overflow: hidden;
  }
  .dropdown.open {
    display: block;
  }
  .rules-list {
    max-height: 300px;
    overflow-y: auto;
    padding: 8px;
  }
  .rule {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: var(--radius-sm);
    margin-bottom: 4px;
    background: var(--color-surface-alt);
  }
  .rule .swatch {
    width: 16px;
    height: 16px;
    border-radius: 3px;
    flex-shrink: 0;
    border: 1px solid var(--color-border);
  }
  .rule .pattern {
    flex: 1;
    font-family: var(--font-mono);
    font-size: 11px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--color-text);
  }
  .rule .type-badge {
    font-size: 9px;
    padding: 1px 5px;
    border-radius: 3px;
    background: var(--color-border-light);
    color: var(--color-text-secondary);
    text-transform: uppercase;
    font-weight: 600;
    flex-shrink: 0;
  }
  .rule .delete-btn {
    background: none;
    border: none;
    color: var(--color-text-muted);
    cursor: pointer;
    font-size: 14px;
    padding: 0 2px;
    flex-shrink: 0;
  }
  .rule .delete-btn:hover {
    color: var(--color-danger);
  }
  .add-form {
    padding: 10px;
    border-top: 1px solid var(--color-border-light);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .add-form .row {
    display: flex;
    gap: 6px;
    align-items: center;
  }
  .add-form input[type="text"] {
    flex: 1;
    padding: 5px 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: 12px;
    font-family: var(--font-mono);
    outline: none;
  }
  .add-form input[type="text"]:focus {
    border-color: var(--color-accent);
  }
  .add-form input[type="color"] {
    width: 30px;
    height: 28px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: 1px;
    cursor: pointer;
    background: var(--color-surface);
  }
  .add-form select {
    padding: 5px 6px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: 11px;
    cursor: pointer;
  }
  .add-form button {
    padding: 5px 14px;
    background: var(--color-accent);
    color: #fff;
    border: none;
    border-radius: var(--radius-sm);
    font-size: 12px;
    cursor: pointer;
    flex-shrink: 0;
  }
  .error {
    color: var(--color-danger);
    font-size: 11px;
    display: none;
  }
  .error.visible {
    display: block;
  }
  .empty {
    padding: 12px;
    text-align: center;
    color: var(--color-text-muted);
    font-size: 12px;
  }
</style>
<button class="btn" id="toggle">\u{1F3A8} Highlights</button>
<div class="dropdown">
  <div class="rules-list"></div>
  <div class="add-form">
    <div class="row">
      <input type="text" id="pattern-input" placeholder="Pattern to highlight...">
      <select id="type-select">
        <option value="literal">Literal</option>
        <option value="regex">Regex</option>
      </select>
    </div>
    <div class="row">
      <input type="color" id="color-input" value="#ffeb3b">
      <button id="add-btn">Add Rule</button>
    </div>
    <div class="error" id="error-msg"></div>
  </div>
</div>
`;class K extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(U.content.cloneNode(!0)),this._isOpen=!1}connectedCallback(){this._toggleBtn=this.shadowRoot.getElementById("toggle"),this._dropdown=this.shadowRoot.querySelector(".dropdown"),this._rulesList=this.shadowRoot.querySelector(".rules-list"),this._patternInput=this.shadowRoot.getElementById("pattern-input"),this._typeSelect=this.shadowRoot.getElementById("type-select"),this._colorInput=this.shadowRoot.getElementById("color-input"),this._addBtn=this.shadowRoot.getElementById("add-btn"),this._errorMsg=this.shadowRoot.getElementById("error-msg"),this._toggleBtn.addEventListener("click",e=>{e.stopPropagation(),this._isOpen=!this._isOpen,this._dropdown.classList.toggle("open",this._isOpen)}),document.addEventListener("click",e=>{!this._isOpen||this.contains(e.target)||this.shadowRoot.contains(e.composedPath()[0])||(this._isOpen=!1,this._dropdown.classList.remove("open"))}),this._addBtn.addEventListener("click",()=>this._addRule()),this._patternInput.addEventListener("keydown",e=>{"Enter"===e.key&&this._addRule()}),e.on("highlights-changed",()=>this._renderRules()),e.on("file-loaded",()=>this._renderRules()),this._renderRules()}_addRule(){let e=this._patternInput.value.trim();if(!e)return;let t=this._typeSelect.value,o=this._colorInput.value;if("regex"===t)try{new RegExp(e)}catch(e){this._errorMsg.textContent=`Invalid regex: ${e.message}`,this._errorMsg.classList.add("visible");return}this._errorMsg.classList.remove("visible"),r.addHighlightRule({id:C(),pattern:e,type:t,color:o}),a.saveHighlights(r.highlightRules),this._patternInput.value=""}_renderRules(){let e=r.highlightRules;if(0===e.length){this._rulesList.innerHTML='<div class="empty">No highlight rules yet</div>';return}for(let t of(this._rulesList.innerHTML="",e)){let e=document.createElement("div");e.className="rule",e.innerHTML=`
        <div class="swatch" style="background:${t.color}"></div>
        <span class="pattern" title="${t.pattern}">${t.pattern}</span>
        <span class="type-badge">${t.type}</span>
      `;let o=document.createElement("button");o.className="delete-btn",o.textContent="✕",o.title="Remove rule",o.addEventListener("click",e=>{e.stopPropagation(),r.removeHighlightRule(t.id),a.saveHighlights(r.highlightRules)}),e.appendChild(o),this._rulesList.appendChild(e)}}}customElements.define("highlight-manager",K);let Z=document.createElement("template");Z.innerHTML=`
<style>
  :host {
    display: inline-block;
    position: relative;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 5px 10px;
    background: var(--color-surface-alt);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    font-size: 12px;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.15s;
  }
  .btn:hover {
    background: var(--color-row-hover);
    border-color: var(--color-accent);
  }
  .btn.active {
    background: var(--color-accent);
    color: #fff;
    border-color: var(--color-accent);
  }
  .badge {
    display: none;
    background: var(--color-accent);
    color: #fff;
    font-size: 9px;
    font-weight: 700;
    padding: 0 5px;
    border-radius: 8px;
    line-height: 16px;
    min-width: 16px;
    text-align: center;
  }
  .badge.visible {
    display: inline-block;
  }
  .dropdown {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    z-index: 100;
    width: 420px;
    max-height: 500px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    overflow: hidden;
    flex-direction: column;
  }
  .dropdown.open {
    display: flex;
  }
  .rules-list {
    max-height: 320px;
    overflow-y: auto;
    padding: 8px;
  }
  .rule {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 8px;
    border-radius: var(--radius-sm);
    margin-bottom: 4px;
    background: var(--color-surface-alt);
    font-size: 11px;
  }
  .rule .mode-badge {
    font-size: 9px;
    padding: 2px 6px;
    border-radius: 3px;
    font-weight: 700;
    text-transform: uppercase;
    flex-shrink: 0;
  }
  .mode-badge.exclude {
    background: rgba(229,115,115,0.15);
    color: var(--color-danger, #e57373);
  }
  .mode-badge.include {
    background: rgba(100,181,246,0.15);
    color: var(--color-accent);
  }
  .rule .desc {
    flex: 1;
    font-family: var(--font-mono);
    font-size: 10px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--color-text);
  }
  .rule .toggle-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 14px;
    padding: 0 2px;
    color: var(--color-text-muted);
    flex-shrink: 0;
  }
  .rule .toggle-btn:hover {
    color: var(--color-text);
  }
  .rule .delete-btn {
    background: none;
    border: none;
    color: var(--color-text-muted);
    cursor: pointer;
    font-size: 14px;
    padding: 0 2px;
    flex-shrink: 0;
  }
  .rule .delete-btn:hover {
    color: var(--color-danger);
  }
  .rule.disabled {
    opacity: 0.45;
  }
  .add-form {
    padding: 10px;
    border-top: 1px solid var(--color-border-light);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .add-form .form-row {
    display: flex;
    gap: 6px;
    align-items: center;
  }
  .add-form select, .add-form input[type="text"] {
    padding: 5px 6px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: 11px;
    box-sizing: border-box;
  }
  .add-form select:focus, .add-form input[type="text"]:focus {
    border-color: var(--color-accent);
    outline: none;
  }
  .add-form .col-select { flex: 1; }
  .add-form .op-select { width: 130px; }
  .add-form .mode-select { width: 90px; }
  .add-form .val-input { flex: 1; font-family: var(--font-mono); }
  .add-form .add-btn {
    padding: 5px 14px;
    background: var(--color-accent);
    color: #fff;
    border: none;
    border-radius: var(--radius-sm);
    font-size: 11px;
    cursor: pointer;
    flex-shrink: 0;
  }
  .add-form .add-btn:hover {
    background: var(--color-accent-hover);
  }
  .error {
    color: var(--color-danger);
    font-size: 11px;
    display: none;
  }
  .error.visible {
    display: block;
  }
  .empty {
    padding: 12px;
    text-align: center;
    color: var(--color-text-muted);
    font-size: 12px;
  }
  .clear-all {
    padding: 6px 10px;
    border-top: 1px solid var(--color-border-light);
    text-align: right;
    flex-shrink: 0;
  }
  .clear-all button {
    background: none;
    border: none;
    color: var(--color-danger, #e57373);
    font-size: 11px;
    cursor: pointer;
    padding: 3px 8px;
  }
  .clear-all button:hover {
    text-decoration: underline;
  }
</style>
<button class="btn" id="toggle">\u{1F53D} Filters <span class="badge"></span></button>
<div class="dropdown">
  <div class="rules-list"></div>
  <div class="add-form">
    <div class="form-row">
      <select class="mode-select" id="mode-select">
        <option value="exclude">Exclude</option>
        <option value="include">Include</option>
      </select>
      <select class="col-select" id="col-select">
        <option value="">Column...</option>
      </select>
    </div>
    <div class="form-row">
      <select class="op-select" id="op-select"></select>
      <input type="text" class="val-input" id="val-input" placeholder="Value...">
      <button class="add-btn" id="add-btn">Add</button>
    </div>
    <div class="error" id="error-msg"></div>
  </div>
  <div class="clear-all" id="clear-all-section" style="display:none">
    <button id="clear-all-btn">Clear All Filters</button>
  </div>
</div>
`;class Q extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(Z.content.cloneNode(!0)),this._isOpen=!1}connectedCallback(){for(let e of(this._toggleBtn=this.shadowRoot.getElementById("toggle"),this._badge=this.shadowRoot.querySelector(".badge"),this._dropdown=this.shadowRoot.querySelector(".dropdown"),this._rulesList=this.shadowRoot.querySelector(".rules-list"),this._modeSelect=this.shadowRoot.getElementById("mode-select"),this._colSelect=this.shadowRoot.getElementById("col-select"),this._opSelect=this.shadowRoot.getElementById("op-select"),this._valInput=this.shadowRoot.getElementById("val-input"),this._addBtn=this.shadowRoot.getElementById("add-btn"),this._errorMsg=this.shadowRoot.getElementById("error-msg"),this._clearAllSection=this.shadowRoot.getElementById("clear-all-section"),this._clearAllBtn=this.shadowRoot.getElementById("clear-all-btn"),y.OPERATORS)){let t=document.createElement("option");t.value=e.value,t.textContent=e.label,this._opSelect.appendChild(t)}this._toggleBtn.addEventListener("click",e=>{e.stopPropagation(),this._isOpen=!this._isOpen,this._dropdown.classList.toggle("open",this._isOpen)}),document.addEventListener("click",e=>{!this._isOpen||this.contains(e.target)||this.shadowRoot.contains(e.composedPath()[0])||(this._isOpen=!1,this._dropdown.classList.remove("open"))}),this._opSelect.addEventListener("change",()=>{let e=this._opSelect.value;this._valInput.style.display="is-empty"===e||"not-empty"===e?"none":""}),this._addBtn.addEventListener("click",()=>this._addRule()),this._valInput.addEventListener("keydown",e=>{"Enter"===e.key&&this._addRule()}),this._clearAllBtn.addEventListener("click",e=>{e.stopPropagation(),r.setFilterRules([]),a.saveFilters([])}),e.on("filters-changed",()=>this._renderRules()),e.on("file-loaded",()=>{this._buildColumnOptions(),this._renderRules()}),this._buildColumnOptions(),this._renderRules()}_buildColumnOptions(){for(let e of(this._colSelect.innerHTML='<option value="">Column...</option>',r.headers)){let t=document.createElement("option");t.value=e,t.textContent=e,this._colSelect.appendChild(t)}}_addRule(){let e=this._colSelect.value,t=this._opSelect.value,o=this._modeSelect.value,i=this._valInput.value;if(!e)return void this._showError("Select a column");let n="is-empty"!==t&&"not-empty"!==t;if(n&&!i.trim())return void this._showError("Enter a value");if("regex"===t)try{new RegExp(i)}catch(e){this._showError(`Invalid regex: ${e.message}`);return}this._errorMsg.classList.remove("visible"),r.addFilterRule({id:C(),column:e,operator:t,value:n?i:"",mode:o,enabled:!0}),a.saveFilters(r.filterRules),this._valInput.value=""}_showError(e){this._errorMsg.textContent=e,this._errorMsg.classList.add("visible")}_renderRules(){let e=r.filterRules,t=e.filter(e=>!1!==e.enabled).length;if(t>0?(this._badge.textContent=t,this._badge.classList.add("visible"),this._toggleBtn.classList.add("active")):(this._badge.classList.remove("visible"),this._toggleBtn.classList.remove("active")),this._clearAllSection.style.display=e.length>0?"":"none",0===e.length){this._rulesList.innerHTML='<div class="empty">No filter rules. Add one below or right-click a row # to filter by value.</div>';return}for(let t of(this._rulesList.innerHTML="",e)){let e=document.createElement("div");e.className="rule"+(!1===t.enabled?" disabled":"");let o=document.createElement("span");o.className=`mode-badge ${t.mode}`,o.textContent=t.mode,e.appendChild(o);let i=document.createElement("span");i.className="desc";let n=y.OPERATORS.find(e=>e.value===t.operator)?.label||t.operator,s="is-empty"===t.operator||"not-empty"===t.operator?"":` "${this._truncate(t.value,25)}"`;i.textContent=`${t.column} ${n}${s}`,i.title=`${t.column} ${n} ${t.value}`,e.appendChild(i);let l=document.createElement("button");l.className="toggle-btn",l.textContent=!1===t.enabled?"○":"●",l.title=!1===t.enabled?"Enable rule":"Disable rule",l.addEventListener("click",e=>{e.stopPropagation(),r.updateFilterRule(t.id,{enabled:!1===t.enabled}),a.saveFilters(r.filterRules)}),e.appendChild(l);let d=document.createElement("button");d.className="delete-btn",d.textContent="✕",d.title="Remove rule",d.addEventListener("click",e=>{e.stopPropagation(),r.removeFilterRule(t.id),a.saveFilters(r.filterRules)}),e.appendChild(d),this._rulesList.appendChild(e)}}_truncate(e,t){return e?e.length>t?e.slice(0,t)+"…":e:""}}customElements.define("filter-manager",Q);let Y=document.createElement("template");Y.innerHTML=`
<style>
  :host {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 5000;
    align-items: center;
    justify-content: center;
    background: rgba(0,0,0,0.4);
  }
  :host(.open) {
    display: flex;
  }
  .dialog {
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-lg);
    width: 700px;
    max-width: 90vw;
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .dialog-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }
  .dialog-header h3 {
    margin: 0;
    font-size: 14px;
    color: var(--color-text);
    font-weight: 600;
  }
  .dialog-header .row-badge {
    font-size: 11px;
    color: var(--color-accent);
    font-family: var(--font-mono);
    background: var(--color-surface-alt);
    padding: 2px 8px;
    border-radius: 10px;
    margin-left: 8px;
  }
  .close-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--color-text-muted);
    font-size: 16px;
    padding: 2px 6px;
  }
  .close-btn:hover {
    color: var(--color-text);
  }
  .filter-bar {
    padding: 8px 16px;
    border-bottom: 1px solid var(--color-border-light);
    flex-shrink: 0;
  }
  .filter-input {
    width: 100%;
    padding: 5px 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface-alt);
    color: var(--color-text);
    font-size: 12px;
    box-sizing: border-box;
  }
  .filter-input:focus {
    border-color: var(--color-accent);
    outline: none;
  }
  .rows-container {
    flex: 1;
    overflow-y: auto;
    padding: 0;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }
  thead th {
    position: sticky;
    top: 0;
    background: var(--color-surface-alt);
    padding: 6px 12px;
    text-align: left;
    font-weight: 600;
    font-size: 11px;
    color: var(--color-text-muted);
    text-transform: uppercase;
    border-bottom: 1px solid var(--color-border);
    z-index: 1;
  }
  tbody tr {
    border-bottom: 1px solid var(--color-border-light);
    transition: background 0.1s;
  }
  tbody tr:hover {
    background: var(--color-row-hover);
  }
  td {
    padding: 5px 12px;
    vertical-align: top;
  }
  td.col-name {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--color-accent);
    font-weight: 600;
    white-space: nowrap;
    width: 160px;
    min-width: 120px;
  }
  td.col-value {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--color-text);
    max-width: 300px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  td.col-value.empty-val {
    color: var(--color-text-muted);
    font-style: italic;
  }
  td.col-actions {
    white-space: nowrap;
    width: 1%;
  }
  .action-btn {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 2px 8px;
    background: var(--color-surface-alt);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    font-size: 10px;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.1s, border-color 0.1s;
  }
  .action-btn:hover {
    background: var(--color-row-hover);
    border-color: var(--color-accent);
  }
  .action-btn.exclude {
    color: var(--color-danger, #e57373);
  }
  .action-btn.exclude:hover {
    border-color: var(--color-danger, #e57373);
  }
  .action-btn.include {
    color: var(--color-accent);
  }
  .action-btn.include:hover {
    border-color: var(--color-accent);
  }
  .action-menu {
    position: absolute;
    z-index: 10;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow);
    overflow: hidden;
    min-width: 170px;
  }
  .action-menu-item {
    padding: 6px 12px;
    font-size: 11px;
    cursor: pointer;
    color: var(--color-text);
    white-space: nowrap;
  }
  .action-menu-item:hover {
    background: var(--color-row-hover);
  }
  .action-menu-item.danger {
    color: var(--color-danger, #e57373);
  }
  .action-menu-sep {
    height: 1px;
    background: var(--color-border-light);
    margin: 2px 0;
  }
</style>
<div class="dialog">
  <div class="dialog-header">
    <div style="display:flex;align-items:center">
      <h3>Row Inspector</h3>
      <span class="row-badge"></span>
    </div>
    <button class="close-btn" title="Close">\u{2715}</button>
  </div>
  <div class="filter-bar">
    <input type="text" class="filter-input" placeholder="Filter columns...">
  </div>
  <div class="rows-container">
    <table>
      <thead><tr><th>Column</th><th>Value</th><th>Filter</th></tr></thead>
      <tbody></tbody>
    </table>
  </div>
</div>
`;class X extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(Y.content.cloneNode(!0)),this._rowIndex=-1,this._openMenu=null}connectedCallback(){this._badge=this.shadowRoot.querySelector(".row-badge"),this._filterInput=this.shadowRoot.querySelector(".filter-input"),this._tbody=this.shadowRoot.querySelector("tbody"),this.shadowRoot.querySelector(".close-btn").addEventListener("click",()=>this._close()),this.shadowRoot.addEventListener("click",e=>{this.shadowRoot.querySelector(".dialog").contains(e.target)||this._close()}),this._escHandler=e=>{"Escape"===e.key&&(this._openMenu?this._closeMenu():this._close())},this._filterInput.addEventListener("input",()=>this._renderRows()),e.on("open-row-filter-dialog",e=>this._open(e)),this.shadowRoot.addEventListener("click",e=>{!this._openMenu||this._openMenu.contains(e.target)||e.target.closest(".action-btn")||this._closeMenu()})}_open(e){this._rowIndex=e,this._badge.textContent=`Row #${e+1}`,this._filterInput.value="",this.classList.add("open"),document.addEventListener("keydown",this._escHandler),this._renderRows(),this._filterInput.focus()}_close(){this.classList.remove("open"),this._closeMenu(),document.removeEventListener("keydown",this._escHandler)}_closeMenu(){this._openMenu&&(this._openMenu.remove(),this._openMenu=null)}_renderRows(){let e=r.rows[this._rowIndex];if(!e){this._tbody.innerHTML="";return}let t=r.headers,o=(this._filterInput.value||"").toLowerCase();for(let r of(this._tbody.innerHTML="",t)){if(o&&!r.toLowerCase().includes(o))continue;let t=e[r]||"",i=document.createElement("tr"),n=document.createElement("td");n.className="col-name",n.textContent=r,n.title=r,i.appendChild(n);let s=document.createElement("td");s.className="col-value"+(""===t.trim()?" empty-val":""),s.textContent=""===t.trim()?"(empty)":t,s.title=t,i.appendChild(s);let l=document.createElement("td");l.className="col-actions";let a=document.createElement("button");a.className="action-btn exclude",a.textContent="− Exclude",a.title="Exclude rows where this column equals this value",a.addEventListener("click",e=>{e.stopPropagation(),this._addFilter(r,t,"exclude","equals")}),l.appendChild(a);let d=document.createElement("button");d.className="action-btn",d.textContent="▾ More",d.title="More filter options",d.addEventListener("click",e=>{e.stopPropagation(),this._showMenu(d,r,t)}),l.appendChild(d),i.appendChild(l),this._tbody.appendChild(i)}}_showMenu(e,t,o){this._closeMenu();let r=document.createElement("div");r.className="action-menu";let i=y.OPERATORS,n=document.createElement("div");for(let e of(n.className="action-menu-item",n.style.fontWeight="600",n.style.color="var(--color-text-muted)",n.style.fontSize="10px",n.style.cursor="default",n.textContent="— EXCLUDE rows where —",r.appendChild(n),i)){let i=document.createElement("div");i.className="action-menu-item danger",i.textContent=`${t} ${e.label} ${this._needsValue(e.value)?'"'+this._truncate(o,30)+'"':""}`,i.addEventListener("click",()=>{this._addFilter(t,o,"exclude",e.value),this._closeMenu()}),r.appendChild(i)}let s=document.createElement("div");s.className="action-menu-sep",r.appendChild(s);let l=document.createElement("div");for(let e of(l.className="action-menu-item",l.style.fontWeight="600",l.style.color="var(--color-text-muted)",l.style.fontSize="10px",l.style.cursor="default",l.textContent="— INCLUDE only rows where —",r.appendChild(l),i)){let i=document.createElement("div");i.className="action-menu-item",i.textContent=`${t} ${e.label} ${this._needsValue(e.value)?'"'+this._truncate(o,30)+'"':""}`,i.addEventListener("click",()=>{this._addFilter(t,o,"include",e.value),this._closeMenu()}),r.appendChild(i)}let a=e.getBoundingClientRect();r.style.position="fixed",r.style.left=`${a.left}px`,r.style.top=`${a.bottom+2}px`,r.style.maxHeight="300px",r.style.overflowY="auto",this.shadowRoot.appendChild(r),this._openMenu=r,requestAnimationFrame(()=>{let e=r.getBoundingClientRect();e.bottom>window.innerHeight&&(r.style.top=`${a.top-e.height-2}px`),e.right>window.innerWidth&&(r.style.left=`${window.innerWidth-e.width-8}px`)})}_needsValue(e){return"is-empty"!==e&&"not-empty"!==e}_truncate(e,t){return e?e.length>t?e.slice(0,t)+"…":e:""}_addFilter(e,t,o,i){let n={id:C(),column:e,operator:i,value:this._needsValue(i)?t:"",mode:o,enabled:!0};r.addFilterRule(n),a.saveFilters(r.filterRules)}}customElements.define("row-filter-dialog",X);let G=document.createElement("template");G.innerHTML=`
<style>
  :host {
    display: block;
    width: var(--minimap-width);
    flex-shrink: 0;
    position: relative;
    background: var(--color-surface-alt);
    border-left: 1px solid var(--color-border-light);
    cursor: pointer;
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
  .viewport-indicator {
    position: absolute;
    left: 1px;
    right: 1px;
    background: var(--color-accent);
    opacity: 0.15;
    border-radius: 2px;
    pointer-events: none;
    transition: top 0.1s ease, height 0.1s ease;
  }
  .tooltip {
    position: fixed;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: 2px 6px;
    font-size: 10px;
    color: var(--color-text);
    pointer-events: none;
    display: none;
    z-index: 100;
    white-space: nowrap;
  }
</style>
<canvas></canvas>
<div class="viewport-indicator"></div>
<div class="tooltip"></div>
`;class ee extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(G.content.cloneNode(!0)),this._raf=null}connectedCallback(){this._canvas=this.shadowRoot.querySelector("canvas"),this._ctx=this._canvas.getContext("2d"),this._viewport=this.shadowRoot.querySelector(".viewport-indicator"),this._tooltip=this.shadowRoot.querySelector(".tooltip"),this.addEventListener("click",e=>this._onClick(e)),this.addEventListener("mousemove",e=>this._onHover(e)),this.addEventListener("mouseleave",()=>{this._tooltip.style.display="none"}),e.on("file-loaded",()=>this._scheduleRender()),e.on("search-changed",()=>this._scheduleRender()),e.on("highlights-changed",()=>this._scheduleRender()),e.on("notes-changed",()=>this._scheduleRender()),e.on("watch-timelines-updated",()=>this._scheduleRender()),e.on("bookmarks-changed",()=>this._scheduleRender()),e.on("table-scroll",e=>this._updateViewport(e)),this._resizeObs=new ResizeObserver(()=>this._scheduleRender()),this._resizeObs.observe(this)}disconnectedCallback(){this._resizeObs?.disconnect()}_scheduleRender(){this._raf&&cancelAnimationFrame(this._raf),this._raf=requestAnimationFrame(()=>this._render())}_render(){let e=this._canvas.getBoundingClientRect(),t=window.devicePixelRatio||1;this._canvas.width=e.width*t,this._canvas.height=e.height*t,this._ctx.scale(t,t);let o=e.height,n=e.width,s=r.filteredRowIndices,l=s.length;if(0===l)return;this._ctx.clearRect(0,0,n,o);let a=e=>e/l*o,d=r.highlightRules;if(d.length>0){let e=r.rows,t=r.visibleColumns,i=Math.max(1,Math.floor(l/2e3));for(let r=0;r<l;r+=i){let i=e[s[r]];if(i)for(let e of t){let t=i[e];if(!t)continue;let s=p.getHighlights(t,d);if(s.length>0){this._ctx.fillStyle=s[0].color;let e=a(r);this._ctx.fillRect(2,e,n-4,Math.max(2,o/l));break}}}}let c=i.getNotedRows();for(let e of(this._ctx.fillStyle="#f0ad4e",c)){let t=s.indexOf(e);if(t<0)continue;let o=a(t);this._ctx.beginPath(),this._ctx.arc(n/2,o,3,0,2*Math.PI),this._ctx.fill()}let h=r.bookmarks;if(h.size>0)for(let e of(this._ctx.fillStyle="#ff9800",h)){let t=s.indexOf(e);if(t<0)continue;let o=a(t),r=n-6-1;this._ctx.beginPath(),this._ctx.moveTo(r,o-4),this._ctx.lineTo(r+6,o-4),this._ctx.lineTo(r+6,o+4),this._ctx.lineTo(r+3,o+4-2),this._ctx.lineTo(r,o+4),this._ctx.closePath(),this._ctx.fill()}for(let[e,t]of _.getChangeRows()){let o=s.indexOf(e);if(o<0)continue;let r=a(o),i=[...new Set(t)],l=n/2-6*i.length/2;for(let e=0;e<i.length;e++){this._ctx.fillStyle=i[e];let t=l+6*e+3;this._ctx.beginPath(),this._ctx.moveTo(t,r-3),this._ctx.lineTo(t+3,r),this._ctx.lineTo(t,r+3),this._ctx.lineTo(t-3,r),this._ctx.closePath(),this._ctx.fill()}}}_updateViewport(e){if(!e)return;let{scrollTop:t,clientHeight:o,scrollHeight:r}=e,i=this.getBoundingClientRect().height;r<=0||(this._viewport.style.top=`${t/r*i}px`,this._viewport.style.height=`${Math.max(8,o/r*i)}px`)}_onClick(t){let o=this.getBoundingClientRect(),i=Math.floor((t.clientY-o.top)/o.height*r.filteredRowIndices.length),n=r.filteredRowIndices[i];void 0!==n&&e.emit("scroll-to-row",n)}_onHover(e){let t=this.getBoundingClientRect(),o=Math.floor((e.clientY-t.top)/t.height*r.filteredRowIndices.length),i=r.filteredRowIndices[o];void 0!==i&&(this._tooltip.textContent=`Row ${i+1}`,this._tooltip.style.display="block",this._tooltip.style.left=`${t.left-70}px`,this._tooltip.style.top=`${e.clientY-10}px`)}}customElements.define("mini-map",ee);let et=document.createElement("template");et.innerHTML=`
<style>
  :host {
    display: none;
    width: 280px;
    flex-shrink: 0;
    border-left: 1px solid var(--color-border);
    background: var(--color-surface);
    flex-direction: column;
    overflow: hidden;
  }
  :host(.open) {
    display: flex;
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }
  .header h3 {
    font-size: 12px;
    font-weight: 600;
    color: var(--color-text);
    margin: 0;
  }
  .close-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--color-text-muted);
    font-size: 14px;
    padding: 2px 4px;
  }
  .close-btn:hover {
    color: var(--color-text);
  }
  .add-form {
    padding: 10px 12px;
    border-bottom: 1px solid var(--color-border-light);
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex-shrink: 0;
  }
  .add-form label {
    font-size: 10px;
    color: var(--color-text-muted);
    text-transform: uppercase;
    font-weight: 600;
  }
  .add-form select, .add-form input {
    width: 100%;
    padding: 5px 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface-alt);
    color: var(--color-text);
    font-size: 12px;
    box-sizing: border-box;
  }
  .add-form select:focus, .add-form input:focus {
    border-color: var(--color-accent);
    outline: none;
  }
  .add-form .autocomplete-wrapper {
    position: relative;
  }
  .suggestions {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    max-height: 150px;
    overflow-y: auto;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-top: none;
    border-radius: 0 0 var(--radius-sm) var(--radius-sm);
    box-shadow: var(--shadow);
    z-index: 10;
    display: none;
  }
  .suggestions.open {
    display: block;
  }
  .suggestion {
    padding: 4px 8px;
    font-size: 11px;
    font-family: var(--font-mono);
    cursor: pointer;
    color: var(--color-text);
  }
  .suggestion:hover {
    background: var(--color-row-hover);
  }
  .add-btn-row {
    display: flex;
    justify-content: flex-end;
  }
  .add-btn {
    padding: 5px 14px;
    background: var(--color-accent);
    color: #fff;
    border: none;
    border-radius: var(--radius-sm);
    font-size: 11px;
    cursor: pointer;
  }
  .add-btn:hover {
    background: var(--color-accent-hover);
  }
  .watch-list {
    flex: 1;
    overflow-y: auto;
    padding: 8px 0;
  }
  .watch-item {
    border-bottom: 1px solid var(--color-border-light);
    padding: 8px 12px;
  }
  .watch-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
  }
  .watch-swatch {
    width: 12px;
    height: 12px;
    border-radius: 3px;
    border: 1px solid var(--color-border);
    flex-shrink: 0;
    cursor: pointer;
    margin-right: 6px;
  }
  .watch-swatch-input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
    pointer-events: none;
  }
  .watch-label {
    font-size: 11px;
    font-family: var(--font-mono);
    font-weight: 600;
    color: var(--color-accent);
  }
  .watch-column {
    font-size: 10px;
    color: var(--color-text-muted);
  }
  .remove-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--color-text-muted);
    font-size: 12px;
    padding: 0 2px;
  }
  .remove-btn:hover {
    color: var(--color-danger);
  }
  .current-value {
    font-size: 11px;
    padding: 3px 6px;
    background: var(--color-surface-alt);
    border-radius: var(--radius-sm);
    font-family: var(--font-mono);
    margin-bottom: 6px;
    color: var(--color-text);
    word-break: break-all;
  }
  .change-log {
    max-height: 150px;
    overflow-y: auto;
    font-size: 11px;
  }
  .change-entry {
    display: flex;
    gap: 6px;
    padding: 2px 0;
    align-items: baseline;
    border-bottom: 1px solid var(--color-border-light);
  }
  .change-row {
    color: var(--color-accent);
    cursor: pointer;
    flex-shrink: 0;
    font-family: var(--font-mono);
    font-size: 10px;
  }
  .change-row:hover {
    text-decoration: underline;
  }
  .change-value {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--color-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .empty-state {
    padding: 20px 12px;
    text-align: center;
    color: var(--color-text-muted);
    font-size: 12px;
  }
  .filter-input {
    width: 100%;
    padding: 3px 6px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: 11px;
    box-sizing: border-box;
    margin-bottom: 4px;
  }
</style>
<div class="header">
  <h3>Watch Variables</h3>
  <button class="close-btn" title="Close">\u{2715}</button>
</div>
<div class="add-form">
  <label>Column</label>
  <input type="text" class="filter-input" placeholder="Filter columns..." id="col-filter">
  <select id="column-select">
    <option value="">Select column...</option>
  </select>
  <label>Key Path</label>
  <div class="autocomplete-wrapper">
    <input type="text" id="key-input" placeholder="e.g. interaction_id">
    <div class="suggestions" id="suggestions"></div>
  </div>
  <div class="add-btn-row">
    <input type="color" id="color-input" value="#00bcd4" style="width:28px;height:26px;border:1px solid var(--color-border);border-radius:var(--radius-sm);padding:1px;cursor:pointer;background:var(--color-surface);">
    <button class="add-btn" id="add-watch">Add Watch</button>
  </div>
</div>
<div class="watch-list"></div>
`;class eo extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(et.content.cloneNode(!0)),this._discoveredKeys=[]}connectedCallback(){this._columnSelect=this.shadowRoot.getElementById("column-select"),this._colFilter=this.shadowRoot.getElementById("col-filter"),this._keyInput=this.shadowRoot.getElementById("key-input"),this._colorInput=this.shadowRoot.getElementById("color-input"),this._suggestions=this.shadowRoot.getElementById("suggestions"),this._watchList=this.shadowRoot.querySelector(".watch-list"),this.shadowRoot.querySelector(".close-btn").addEventListener("click",()=>{e.emit("toggle-watch-panel")}),this._colFilter.addEventListener("input",()=>this._buildColumnOptions()),this._columnSelect.addEventListener("change",()=>{let e=this._columnSelect.value;e?this._discoveredKeys=_.discoverKeysForColumn(e):this._discoveredKeys=[]}),this._keyInput.addEventListener("input",()=>this._showSuggestions()),this._keyInput.addEventListener("focus",()=>this._showSuggestions()),this._keyInput.addEventListener("blur",()=>{setTimeout(()=>{this._suggestions.classList.remove("open")},150)}),this.shadowRoot.getElementById("add-watch").addEventListener("click",()=>this._addWatch()),this._keyInput.addEventListener("keydown",e=>{"Enter"===e.key&&this._addWatch()}),e.on("file-loaded",()=>{this._buildColumnOptions(),this._renderWatches()}),e.on("toggle-watch-panel",()=>this.classList.toggle("open")),e.on("watch-timelines-updated",()=>this._renderWatches()),e.on("watches-changed",()=>this._renderWatches()),e.on("search-changed",()=>this._renderWatches())}_buildColumnOptions(){let e=(this._colFilter.value||"").toLowerCase();for(let t of(this._columnSelect.innerHTML='<option value="">Select column...</option>',r.headers)){if(e&&!t.toLowerCase().includes(e))continue;let o=document.createElement("option");o.value=t,o.textContent=t,this._columnSelect.appendChild(o)}}_showSuggestions(){let e=this._keyInput.value.toLowerCase(),t=this._discoveredKeys.filter(t=>t.toLowerCase().includes(e)).slice(0,30);if(0===t.length||!this._keyInput.value)return void this._suggestions.classList.remove("open");for(let e of(this._suggestions.innerHTML="",t)){let t=document.createElement("div");t.className="suggestion",t.textContent=e,t.addEventListener("mousedown",()=>{this._keyInput.value=e,this._suggestions.classList.remove("open")}),this._suggestions.appendChild(t)}this._suggestions.classList.add("open")}_addWatch(){let e=this._columnSelect.value,t=this._keyInput.value.trim();if(!e||!t)return;let o=this._colorInput.value||x();r.addWatchConfig({id:C(),column:e,keyPath:t,color:o,label:`${e} \u{2192} ${t}`}),a.saveWatches(r.watchConfigs),this._keyInput.value="",this._colorInput.value=x()}_renderWatches(){let t=r.watchConfigs;if(0===t.length){this._watchList.innerHTML='<div class="empty-state">Add a JSON key to track its value across log entries</div>';return}for(let o of(this._watchList.innerHTML="",t)){let t=_.timelines.get(o.id),i=document.createElement("div");i.className="watch-item";let n=document.createElement("div");n.className="watch-header";let s=document.createElement("div");s.style.position="relative",s.style.display="inline-flex",s.style.alignItems="center";let l=document.createElement("div");l.className="watch-swatch",l.style.background=o.color||"#00bcd4",l.title="Change color";let d=document.createElement("input");d.type="color",d.className="watch-swatch-input",d.value=o.color||"#00bcd4",d.addEventListener("input",()=>{let e=d.value;l.style.background=e,r.updateWatchConfig(o.id,{color:e}),a.saveWatches(r.watchConfigs)}),l.addEventListener("click",e=>{e.stopPropagation(),d.click()}),s.appendChild(l),s.appendChild(d);let c=document.createElement("div");c.innerHTML=`
          <div class="watch-label">${k(o.keyPath)}</div>
          <div class="watch-column">${k(o.column)}</div>
      `,n.appendChild(s),n.appendChild(c);let h=document.createElement("button");if(h.className="remove-btn",h.textContent="✕",h.title="Remove watch",h.addEventListener("click",()=>{r.removeWatchConfig(o.id),a.saveWatches(r.watchConfigs)}),n.appendChild(h),i.appendChild(n),t&&t.entries.length>0){let o=new Set(r.filteredRowIndices),n=t.entries.filter(e=>o.has(e.rowIndex)),s=n.length>0?n[n.length-1]:t.entries[t.entries.length-1],l=document.createElement("div");l.className="current-value",l.textContent=String(s.value),l.title=String(s.value),i.appendChild(l);let a=t.entries.filter(e=>e.changed&&o.has(e.rowIndex));if(a.length>0){let t=document.createElement("div");for(let o of(t.className="change-log",a)){let r=document.createElement("div");r.className="change-entry";let i=document.createElement("span");i.className="change-row",i.textContent=`#${o.rowIndex+1}`,i.title=`Go to row ${o.rowIndex+1}`,i.addEventListener("click",()=>{e.emit("scroll-to-row",o.rowIndex)});let n=document.createElement("span");n.className="change-value",n.textContent=String(o.value),n.title=String(o.value),r.appendChild(i),r.appendChild(n),t.appendChild(r)}i.appendChild(t)}}else{let e=document.createElement("div");e.className="empty-state",e.style.padding="8px 0",e.textContent="No values found",i.appendChild(e)}this._watchList.appendChild(i)}}}customElements.define("watch-panel",eo);let er=/([a-zA-Z][a-zA-Z0-9_-]*)\s?(->>?)\s?([a-zA-Z][a-zA-Z0-9_-]*)\s?:\s?(.*)/,ei=document.createElement("template");ei.innerHTML=`
<style>
  :host {
    display: none;
    width: 320px;
    flex-shrink: 0;
    border-left: 1px solid var(--color-border);
    background: var(--color-surface);
    flex-direction: column;
    overflow: hidden;
  }
  :host(.open) {
    display: flex;
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }
  .header h3 {
    font-size: 12px;
    font-weight: 600;
    color: var(--color-text);
    margin: 0;
  }
  .header .count {
    font-size: 10px;
    color: var(--color-text-muted);
    margin-left: 6px;
    font-weight: 400;
  }
  .close-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--color-text-muted);
    font-size: 14px;
    padding: 2px 4px;
  }
  .close-btn:hover {
    color: var(--color-text);
  }
  .filter-bar {
    padding: 8px 12px;
    border-bottom: 1px solid var(--color-border-light);
    flex-shrink: 0;
  }
  .filter-input {
    width: 100%;
    padding: 4px 8px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface-alt);
    color: var(--color-text);
    font-size: 11px;
    box-sizing: border-box;
  }
  .filter-input:focus {
    border-color: var(--color-accent);
    outline: none;
  }
  .ladder-list {
    flex: 1;
    overflow-y: auto;
    padding: 4px 0;
  }
  .ladder-item {
    display: flex;
    flex-direction: column;
    padding: 6px 12px;
    border-bottom: 1px solid var(--color-border-light);
    cursor: pointer;
    transition: background 0.1s;
  }
  .ladder-item:hover {
    background: var(--color-row-hover);
  }
  .ladder-top {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 2px;
  }
  .ladder-row {
    color: var(--color-accent);
    cursor: pointer;
    flex-shrink: 0;
    font-family: var(--font-mono);
    font-size: 10px;
    min-width: 36px;
  }
  .ladder-row:hover {
    text-decoration: underline;
  }
  .ladder-arrow {
    font-size: 11px;
    font-family: var(--font-mono);
    color: var(--color-text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ladder-from {
    color: var(--color-accent);
    font-weight: 600;
  }
  .ladder-to {
    color: #e57373;
    font-weight: 600;
  }
  .ladder-msg {
    font-size: 10px;
    font-family: var(--font-mono);
    color: var(--color-text-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding-left: 42px;
  }
  .ladder-col {
    font-size: 9px;
    color: var(--color-text-muted);
    padding-left: 42px;
    opacity: 0.6;
  }
  .empty-state {
    padding: 20px 12px;
    text-align: center;
    color: var(--color-text-muted);
    font-size: 12px;
  }
  .participant-legend {
    padding: 8px 12px;
    border-bottom: 1px solid var(--color-border-light);
    flex-shrink: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .participant-tag {
    font-size: 10px;
    font-family: var(--font-mono);
    padding: 2px 6px;
    border-radius: 10px;
    background: var(--color-surface-alt);
    border: 1px solid var(--color-border);
    color: var(--color-text);
    cursor: pointer;
    transition: opacity 0.15s;
  }
  .participant-tag:hover {
    border-color: var(--color-accent);
  }
  .participant-tag.dimmed {
    opacity: 0.35;
  }
</style>
<div class="header">
  <h3>\u{1FA9C} Ladder <span class="count"></span></h3>
  <button class="close-btn" title="Close">\u{2715}</button>
</div>
<div class="filter-bar">
  <input type="text" class="filter-input" placeholder="Filter (from, to, or message)...">
</div>
<div class="participant-legend"></div>
<div class="ladder-list"></div>
`;class en extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(ei.content.cloneNode(!0)),this._entries=[],this._participants=new Set,this._activeParticipants=new Set,this._filterText=""}connectedCallback(){this._countEl=this.shadowRoot.querySelector(".count"),this._listEl=this.shadowRoot.querySelector(".ladder-list"),this._legendEl=this.shadowRoot.querySelector(".participant-legend"),this._filterInput=this.shadowRoot.querySelector(".filter-input"),this.shadowRoot.querySelector(".close-btn").addEventListener("click",()=>{e.emit("toggle-ladder-panel")}),this._filterInput.addEventListener("input",()=>{this._filterText=this._filterInput.value.toLowerCase(),this._render()}),e.on("toggle-ladder-panel",()=>this.classList.toggle("open")),e.on("file-loaded",()=>this._scan()),e.on("search-changed",()=>this._render())}_scan(){let e=r.rows,t=r.headers;this._entries=[],this._participants=new Set;for(let o=0;o<e.length;o++){let r=e[o];for(let e of t){let t=r[e];if(!t||"string"!=typeof t)continue;let i=er.exec(t);if(i){let r=i[1],n=i[3];this._participants.add(r),this._participants.add(n),this._entries.push({from:r,arrow:i[2],to:n,message:i[4].trim(),rowIndex:o,column:e,raw:t})}}}this._activeParticipants=new Set,this._buildLegend(),this._render()}_buildLegend(){if(this._legendEl.innerHTML="",0===this._participants.size){this._legendEl.style.display="none";return}for(let e of(this._legendEl.style.display="flex",[...this._participants].sort())){let t=document.createElement("span");t.className="participant-tag",t.textContent=e,t.title=`Toggle ${e}`,t.addEventListener("click",()=>this._toggleParticipant(e)),this._legendEl.appendChild(t)}}_toggleParticipant(e){0===this._activeParticipants.size?this._activeParticipants=new Set([e]):this._activeParticipants.has(e)?(this._activeParticipants.delete(e),this._activeParticipants.size):this._activeParticipants.add(e),this._updateLegendStyles(),this._render()}_updateLegendStyles(){this._legendEl.querySelectorAll(".participant-tag").forEach(e=>{0===this._activeParticipants.size?e.classList.remove("dimmed"):e.classList.toggle("dimmed",!this._activeParticipants.has(e.textContent))})}_getFilteredEntries(){let e=new Set(r.filteredRowIndices);return this._entries.filter(t=>!!e.has(t.rowIndex)&&(!(this._activeParticipants.size>0)||!!this._activeParticipants.has(t.from)||!!this._activeParticipants.has(t.to))&&(!this._filterText||!!`${t.from} ${t.to} ${t.message} ${t.column}`.toLowerCase().includes(this._filterText))&&!0)}_render(){let t=this._getFilteredEntries();if(0===this._entries.length?this._countEl.textContent="":t.length===this._entries.length?this._countEl.textContent=`(${this._entries.length})`:this._countEl.textContent=`(${t.length} / ${this._entries.length})`,0===this._entries.length){this._listEl.innerHTML='<div class="empty-state">No sequence-diagram entries found.<br><br>Looks for patterns like:<br><code>app1-&gt;&gt;app2: message</code></div>';return}if(0===t.length){this._listEl.innerHTML='<div class="empty-state">No matches for current filter</div>';return}let o=document.createDocumentFragment();for(let r of t){let t=document.createElement("div");t.className="ladder-item",t.title=r.raw,t.addEventListener("click",()=>{e.emit("scroll-to-row",r.rowIndex)});let i=document.createElement("div");i.className="ladder-top";let n=document.createElement("span");n.className="ladder-row",n.textContent=`#${r.rowIndex+1}`;let s=document.createElement("span");if(s.className="ladder-arrow",s.innerHTML=`<span class="ladder-from">${k(r.from)}</span> ${k(r.arrow)} <span class="ladder-to">${k(r.to)}</span>`,i.appendChild(n),i.appendChild(s),t.appendChild(i),r.message){let e=document.createElement("div");e.className="ladder-msg",e.textContent=r.message,e.title=r.message,t.appendChild(e)}o.appendChild(t)}this._listEl.innerHTML="",this._listEl.appendChild(o)}}customElements.define("ladder-panel",en);let es=document.createElement("template");es.innerHTML=`
<style>
  :host {
    display: none;
    width: 280px;
    flex-shrink: 0;
    border-left: 1px solid var(--color-border);
    background: var(--color-surface);
    flex-direction: column;
    overflow: hidden;
  }
  :host(.open) {
    display: flex;
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }
  .header h3 {
    font-size: 12px;
    font-weight: 600;
    color: var(--color-text);
    margin: 0;
  }
  .header .count {
    font-size: 10px;
    color: var(--color-text-muted);
    margin-left: 6px;
    font-weight: 400;
  }
  .header-actions {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .clear-btn, .close-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--color-text-muted);
    font-size: 12px;
    padding: 2px 4px;
  }
  .clear-btn:hover {
    color: var(--color-danger, #e53935);
  }
  .close-btn {
    font-size: 14px;
  }
  .close-btn:hover {
    color: var(--color-text);
  }
  .bookmark-list {
    flex: 1;
    overflow-y: auto;
    padding: 4px 0;
  }
  .bookmark-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 12px;
    border-bottom: 1px solid var(--color-border-light);
    cursor: pointer;
    transition: background 0.1s;
    font-family: var(--font-mono);
    font-size: 11px;
  }
  .bookmark-item:hover {
    background: var(--color-row-hover);
  }
  .bookmark-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    overflow: hidden;
    flex: 1;
  }
  .bookmark-row {
    color: var(--color-accent);
    font-weight: 600;
    font-size: 11px;
  }
  .bookmark-preview {
    font-size: 10px;
    color: var(--color-text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .bookmark-remove {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--color-text-muted);
    font-size: 13px;
    padding: 2px 4px;
    flex-shrink: 0;
    opacity: 0;
    transition: opacity 0.15s, color 0.15s;
  }
  .bookmark-item:hover .bookmark-remove {
    opacity: 1;
  }
  .bookmark-remove:hover {
    color: var(--color-danger, #e53935);
  }
  .empty-state {
    padding: 20px 12px;
    text-align: center;
    color: var(--color-text-muted);
    font-size: 12px;
  }
  .empty-state .hint {
    margin-top: 8px;
    font-size: 10px;
    opacity: 0.7;
  }
</style>
<div class="header">
  <h3>\u{1F516} Bookmarks <span class="count"></span></h3>
  <div class="header-actions">
    <button class="clear-btn" title="Clear All Bookmarks">\u{1F5D1}</button>
    <button class="close-btn" title="Close">\u{2715}</button>
  </div>
</div>
<div class="bookmark-list"></div>
`;class el extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.shadowRoot.appendChild(es.content.cloneNode(!0))}connectedCallback(){this._countEl=this.shadowRoot.querySelector(".count"),this._listEl=this.shadowRoot.querySelector(".bookmark-list"),this.shadowRoot.querySelector(".close-btn").addEventListener("click",()=>{e.emit("toggle-bookmark-panel")}),this.shadowRoot.querySelector(".clear-btn").addEventListener("click",()=>{r.clearBookmarks(),a.saveBookmarks(r.bookmarks)}),e.on("toggle-bookmark-panel",()=>this.classList.toggle("open")),e.on("bookmarks-changed",()=>this._render()),e.on("file-loaded",()=>this._render())}_render(){let t=r.bookmarks,o=[...t].sort((e,t)=>e-t);if(this._countEl.textContent=t.size>0?`(${t.size})`:"",0===o.length){this._listEl.innerHTML='<div class="empty-state">No bookmarked rows<div class="hint">Click the bookmark icon on a row number to bookmark it</div></div>';return}let i=document.createDocumentFragment(),n=r.rows,s=r.visibleColumns;for(let t of o){let o=n[t];if(!o)continue;let l=document.createElement("div");l.className="bookmark-item",l.addEventListener("click",()=>{e.emit("scroll-to-row",t)});let d=document.createElement("div");d.className="bookmark-info";let c=document.createElement("span");c.className="bookmark-row",c.textContent=`Row #${t+1}`;let h=document.createElement("span");h.className="bookmark-preview";let p="";for(let e of s){let t=o[e];if(t&&"string"==typeof t&&t.trim()){p=t.substring(0,120);break}}h.textContent=p,h.title=p,d.appendChild(c),d.appendChild(h);let u=document.createElement("button");u.className="bookmark-remove",u.textContent="✕",u.title="Remove bookmark",u.addEventListener("click",e=>{e.stopPropagation(),r.removeBookmark(t),a.saveBookmarks(r.bookmarks)}),l.appendChild(d),l.appendChild(u),i.appendChild(l)}this._listEl.innerHTML="",this._listEl.appendChild(i)}}function ea(){o.init();let e=a.loadHighlights();e.length&&(r.highlightRules=e);let t=a.loadColumns();t.length&&(r.visibleColumns=t);let n=a.loadColumnWidths();Object.keys(n).length&&(r.columnWidths=n);let s=a.loadWatches();s.length&&(r.watchConfigs=s);let l=a.loadFilters();l.length&&(r.filterRules=l);let d=a.loadBookmarks();d.length&&(r.bookmarks=new Set(d));let c=a.loadNotes();c&&Object.keys(c).length&&i.loadFromObject(c),console.log("%c[Log Dissector]%c Initialized","color:#2196F3;font-weight:bold","color:inherit")}customElements.define("bookmark-panel",el),"loading"===document.readyState?document.addEventListener("DOMContentLoaded",ea):ea();
//# sourceMappingURL=website.02788b2b.js.map
