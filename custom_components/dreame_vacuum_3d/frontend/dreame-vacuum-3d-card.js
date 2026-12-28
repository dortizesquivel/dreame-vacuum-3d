/*! dreame-vacuum-3d-card | MIT | bundles three.js (MIT) and jsmpeg (MIT, Dominic Szablewski) */
var qp=Object.defineProperty;var Yp=(s,t,e)=>t in s?qp(s,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):s[t]=e;var vr=(s,t,e)=>Yp(s,typeof t!="symbol"?t+"":t,e);function Fe(){return typeof performance<"u"&&performance.now?performance.now()/1e3:Date.now()/1e3}function Yn(s,t){if(s.fill)s.fill(t);else for(let e=0;e<s.length;e++)s[e]=t}var Ao=class{constructor(t,e){this.destination=null,this.request=null,this.streaming=!1,this.completed=!1,this.established=!1,this.progress=0,this.fileSize=0,this.loadedSize=0,this.isLoading=!1,this.loadStartTime=0,this.aborted=!1,this.url=t,this.chunkSize=e.chunkSize||1024*1024,this.throttled=e.throttled!==!1,this.onEstablishedCallback=e.onSourceEstablished,this.onCompletedCallback=e.onSourceCompleted}connect(t){this.destination=t}start(){this.request=new XMLHttpRequest,this.request.onreadystatechange=()=>{this.request.readyState===this.request.DONE&&(this.fileSize=parseInt(this.request.getResponseHeader("Content-Length")),this.loadNextChunk())},this.request.onprogress=t=>this.onProgress(t),this.request.open("HEAD",this.url),this.request.send()}resume(t){if(this.isLoading||!this.throttled)return;this.loadTime*8+2>t&&this.loadNextChunk()}destroy(){var t;(t=this.request)===null||t===void 0||t.abort(),this.aborted=!0}loadNextChunk(){let t=this.loadedSize,e=Math.min(this.loadedSize+this.chunkSize-1,this.fileSize-1);if(t>=this.fileSize||this.aborted){this.completed=!0,this.onCompletedCallback&&this.onCompletedCallback(this);return}this.isLoading=!0,this.loadStartTime=Fe(),this.request=new XMLHttpRequest,this.request.onreadystatechange=()=>{this.request.readyState===this.request.DONE&&this.request.status>=200&&this.request.status<300?this.onChunkLoad(this.request.response):this.request.readyState===this.request.DONE&&this.loadFails++<3&&this.loadNextChunk()},t===0&&(this.request.onprogress=i=>this.onProgress(i)),this.request.open("GET",this.url+"?"+t+"-"+e),this.request.setRequestHeader("Range","bytes="+t+"-"+e),this.request.responseType="arraybuffer",this.request.send()}onProgress(t){this.progress=t.loaded/t.total}onChunkLoad(t){let e=!this.established;this.established=!0,this.progress=1,this.loadedSize+=t.byteLength,this.loadFails=0,this.isLoading=!1,e&&this.onEstablishedCallback&&this.onEstablishedCallback(this),this.destination&&this.destination.write(t),this.loadTime=Fe()-this.loadStartTime,this.throttled||this.loadNextChunk()}};var Co=class{constructor(t,e){this.destination=null,this.request=null,this.streaming=!1,this.completed=!1,this.established=!1,this.progress=0,this.url=t,this.onEstablishedCallback=e.onSourceEstablished,this.onCompletedCallback=e.onSourceCompleted}connect(t){this.destination=t}start(){this.request=new XMLHttpRequest,this.request.onreadystatechange=()=>{this.request.readyState===this.request.DONE&&this.request.status===200&&this.onLoad(this.request.response)},this.request.onprogress=t=>this.onProgress(t),this.request.open("GET",this.url),this.request.responseType="arraybuffer",this.request.send()}resume(t){}destroy(){var t;(t=this.request)===null||t===void 0||t.abort()}onProgress(t){this.progress=t.loaded/t.total}onLoad(t){this.established=!0,this.completed=!0,this.progress=1,this.onEstablishedCallback&&this.onEstablishedCallback(this),this.onCompletedCallback&&this.onCompletedCallback(this),this.destination&&this.destination.write(t)}};var Ro=class{constructor(t){this.enabled=!0,t.canvas?(this.canvas=t.canvas,this.ownsCanvasElement=!1):(this.canvas=document.createElement("canvas"),this.ownsCanvasElement=!0),this.width=this.canvas.width,this.height=this.canvas.height,this.context=this.canvas.getContext("2d")}destroy(){this.ownsCanvasElement&&this.canvas.remove()}resize(t,e){this.width=t|0,this.height=e|0,this.canvas.width=this.width,this.canvas.height=this.height,this.imageData=this.context.getImageData(0,0,this.width,this.height),Yn(this.imageData.data,255)}renderProgress(t){let e=this.canvas.width,i=this.canvas.height,n=this.context;n.fillStyle="#222",n.fillRect(0,0,e,i),n.fillStyle="#fff",n.fillRect(0,i-i*t,e,i*t)}render(t,e,i){this.YCbCrToRGBA(t,e,i,this.imageData.data),this.context.putImageData(this.imageData,0,0)}YCbCrToRGBA(t,e,i,n){if(!this.enabled)return;let r=this.width+15>>4<<4,o=r>>1,a=0,l=r,c=r+(r-this.width),u=0,d=o-(this.width>>1),h=0,f=this.width*4,p=this.width*4,_=this.width>>1,m=this.height>>1,g,y,S,v,T;for(let E=0;E<m;E++){for(let x=0;x<_;x++){g=e[u],y=i[u],u++,S=g+(g*103>>8)-179,v=(y*88>>8)-44+(g*183>>8)-91,T=y+(y*198>>8)-227;let b=t[a++],R=t[a++];n[h]=b+S,n[h+1]=b-v,n[h+2]=b+T,n[h+4]=R+S,n[h+5]=R-v,n[h+6]=R+T,h+=8;let C=t[l++],P=t[l++];n[f]=C+S,n[f+1]=C-v,n[f+2]=C+T,n[f+4]=P+S,n[f+5]=P-v,n[f+6]=P+T,f+=8}a+=c,l+=c,h+=p,f+=p,u+=d}}};var Zn=class s{constructor(t,e){this.streaming=!0,this.established=!1,this.completed=!1,this.progress=0,this._state="idle",this.bytesReceived=0,this.reconnectCount=0,this.lastError=null,this.destination=null,this.abortController=null,this.reader=null,this.reconnectTimeoutId=0,this.stallTimeoutId=0,this.listeners=new Set,this.url=t,this.reconnectInterval=e.reconnectInterval!==void 0?e.reconnectInterval:5,this.shouldAttemptReconnect=!!this.reconnectInterval,this.stallTimeout=e.stallTimeout||0,this.onEstablishedCallback=e.onSourceEstablished,this.onCompletedCallback=e.onSourceCompleted,e.onStreamStateChange&&this.listeners.add(e.onStreamStateChange)}get state(){return this._state}get status(){return{state:this._state,bytesReceived:this.bytesReceived,reconnectCount:this.reconnectCount,lastError:this.lastError}}addStateListener(t){return this.listeners.add(t),()=>this.listeners.delete(t)}setState(t){if(t===this._state)return;this._state=t;let e=t==="streaming"||t==="stalled";this.established=e,this.completed=t==="closed"||t==="error",this.progress=e?1:0;let i=this.status;for(let n of this.listeners)n(i)}connect(t){this.destination=t}start(){clearTimeout(this.reconnectTimeoutId),this.shouldAttemptReconnect=!!this.reconnectInterval,this.bytesReceived=0,this.setState("connecting"),this.abortController=new AbortController,fetch(this.url,{method:"GET",signal:this.abortController.signal,cache:"no-store"}).then(t=>{if(t.ok&&t.body&&t.status>=200&&t.status<=299)return this.pump(t.body.getReader());this.handleDisconnect(new Error(`HTTP ${t.status}`))}).catch(t=>{s.isAbortError(t)||this.handleDisconnect(t)})}resume(t){}destroy(){var t,e;clearTimeout(this.reconnectTimeoutId),this.clearStallTimer(),this.shouldAttemptReconnect=!1,(t=this.reader)===null||t===void 0||t.cancel().catch(()=>{}),this.reader=null,(e=this.abortController)===null||e===void 0||e.abort(),this.setState("closed")}pump(t){return this.reader=t,t.read().then(e=>{if(e.done){this.reader=null,this.clearStallTimer(),this.handleDisconnect(null);return}let i=!this.established;return this.bytesReceived+=e.value.byteLength,this.setState("streaming"),this.resetStallTimer(),i&&this.onEstablishedCallback&&this.onEstablishedCallback(this),this.destination&&this.destination.write(e.value),this.pump(t)}).catch(e=>{this.reader=null,this.clearStallTimer(),s.isAbortError(e)||this.handleDisconnect(e)})}handleDisconnect(t){this.lastError=t,this.shouldAttemptReconnect?(this.reconnectCount++,this.setState("reconnecting"),clearTimeout(this.reconnectTimeoutId),this.reconnectTimeoutId=setTimeout(()=>{this.start()},this.reconnectInterval*1e3)):(this.setState(t?"error":"closed"),this.onCompletedCallback&&this.onCompletedCallback(this))}resetStallTimer(){this.stallTimeout&&(clearTimeout(this.stallTimeoutId),this.stallTimeoutId=setTimeout(()=>{this._state==="streaming"&&this.setState("stalled")},this.stallTimeout*1e3))}clearStallTimer(){clearTimeout(this.stallTimeoutId),this.stallTimeoutId=0}static isAbortError(t){return!!t&&t.name==="AbortError"}};var Ui;(function(s){s[s.Evict=1]="Evict",s[s.Expand=2]="Expand"})(Ui||(Ui={}));var nn=class{constructor(t,e){typeof t=="object"?(this.bytes=t instanceof Uint8Array?t:new Uint8Array(t),this.byteLength=this.bytes.length):(this.bytes=new Uint8Array(t||1024*1024),this.byteLength=0),this.mode=e||Ui.Expand,this.index=0}resize(t){let e=new Uint8Array(t);this.byteLength!==0&&(this.byteLength=Math.min(this.byteLength,t),e.set(this.bytes.subarray(0,this.byteLength))),this.bytes=e,this.index=Math.min(this.index,this.byteLength<<3)}evict(t){let e=this.index>>3,i=this.bytes.length-this.byteLength;if(this.index===this.byteLength<<3||t>i+e){this.byteLength=0,this.index=0;return}else if(e===0)return;this.bytes.copyWithin?this.bytes.copyWithin(0,e,this.byteLength):this.bytes.set(this.bytes.subarray(e,this.byteLength)),this.byteLength=this.byteLength-e,this.index-=e<<3}write(t){let e=typeof t[0]=="object",i=0,n=this.bytes.length-this.byteLength;if(e){let r=t;i=0;for(let o=0;o<r.length;o++)i+=r[o].byteLength}else i=t.byteLength;if(i>n)if(this.mode===Ui.Expand){let r=Math.max(this.bytes.length*2,i-n);this.resize(r)}else this.evict(i);if(e){let r=t;for(let o=0;o<r.length;o++)this.appendSingleBuffer(r[o])}else this.appendSingleBuffer(t);return i}appendSingleBuffer(t){let e=t instanceof Uint8Array?t:new Uint8Array(t);this.bytes.set(e,this.byteLength),this.byteLength+=e.length}findNextStartCode(){for(let t=this.index+7>>3;t<this.byteLength;t++)if(this.bytes[t]===0&&this.bytes[t+1]===0&&this.bytes[t+2]===1)return this.index=t+4<<3,this.bytes[t+3];return this.index=this.byteLength<<3,-1}findStartCode(t){let e=0;for(;;)if(e=this.findNextStartCode(),e===t||e===-1)return e}nextBytesAreStartCode(){let t=this.index+7>>3;return t>=this.byteLength||this.bytes[t]===0&&this.bytes[t+1]===0&&this.bytes[t+2]===1}peek(t){let e=this.index,i=0;for(;t;){let n=this.bytes[e>>3],r=8-(e&7),o=r<t?r:t,a=r-o,l=255>>8-o;i=i<<o|(n&l<<a)>>a,e+=o,t-=o}return i}read(t){let e=this.peek(t);return this.index+=t,e}skip(t){return this.index+=t}rewind(t){this.index=Math.max(this.index-t,0)}has(t){return(this.byteLength<<3)-this.index>=t}};var Ss=class{constructor(t){this.destination=null,this.canPlay=!1,this.bytesWritten=0,this.timestamps=[],this.timestampIndex=0,this.startTime=0,this.decodedTime=0,this.collectTimestamps=!t.streaming}get currentTime(){return this.getCurrentTime()}destroy(){}connect(t){this.destination=t}bufferGetIndex(){return this.bits.index}bufferSetIndex(t){this.bits.index=t}bufferWrite(t){return this.bits.write(t)}write(t,e){this.collectTimestamps&&(this.timestamps.length===0&&(this.startTime=t,this.decodedTime=t),this.timestamps.push({index:this.bytesWritten<<3,time:t})),this.bytesWritten+=this.bufferWrite(e),this.canPlay=!0}seek(t){if(!this.collectTimestamps)return;this.timestampIndex=0;for(let i=0;i<this.timestamps.length&&!(this.timestamps[i].time>t);i++)this.timestampIndex=i;let e=this.timestamps[this.timestampIndex];e?(this.bufferSetIndex(e.index),this.decodedTime=e.time):(this.bufferSetIndex(0),this.decodedTime=this.startTime)}decode(){return this.advanceDecodedTime(0),!1}advanceDecodedTime(t){if(this.collectTimestamps){let e=-1,i=this.bufferGetIndex();for(let n=this.timestampIndex;n<this.timestamps.length&&!(this.timestamps[n].index>i);n++)e=n;if(e!==-1&&e!==this.timestampIndex){this.timestampIndex=e,this.decodedTime=this.timestamps[this.timestampIndex].time;return}}this.decodedTime+=t}getCurrentTime(){return this.decodedTime}};var ae=class s extends Ss{constructor(t){super(t),this.sampleRate=44100,this.VPos=0,this.onDecodeCallback=t.onAudioDecode;let e=t.audioBufferSize||128*1024,i=t.streaming?Ui.Evict:Ui.Expand;this.bits=new nn(e,i),this.left=new Float32Array(1152),this.right=new Float32Array(1152),this.sampleRate=44100,this.D=new Float32Array(1024),this.D.set(s.SYNTHESIS_WINDOW,0),this.D.set(s.SYNTHESIS_WINDOW,512),this.V=[new Float32Array(1024),new Float32Array(1024)],this.U=new Int32Array(32),this.VPos=0,this.allocation=[new Array(32),new Array(32)],this.scaleFactorInfo=[new Uint8Array(32),new Uint8Array(32)],this.scaleFactor=[new Array(32),new Array(32)],this.sample=[new Array(32),new Array(32)];for(let n=0;n<2;n++)for(let r=0;r<32;r++)this.scaleFactor[n][r]=[0,0,0],this.sample[n][r]=[0,0,0]}decode(){let t=Fe(),e=this.bits.index>>3;if(e>=this.bits.byteLength)return!1;let i=this.decodeFrame(this.left,this.right);if(this.bits.index=e+i<<3,!i)return!1;this.destination&&this.destination.play(this.sampleRate,this.left,this.right),this.advanceDecodedTime(this.left.length/this.sampleRate);let n=Fe()-t;return this.onDecodeCallback&&this.onDecodeCallback(this,n),!0}getCurrentTime(){let t=this.destination?this.destination.enqueuedTime:0;return this.decodedTime-t}decodeFrame(t,e){let i=this.bits.read(11),n=this.bits.read(2),r=this.bits.read(2),o=!this.bits.read(1);if(i!==s.FRAME_SYNC||n!==s.VERSION.MPEG_1||r!==s.LAYER.II)return 0;let a=this.bits.read(4)-1;if(a>13)return 0;let l=this.bits.read(2),c=s.SAMPLE_RATE[l];if(l===3)return 0;n===s.VERSION.MPEG_2&&(l+=4,a+=14);let u=this.bits.read(1);this.bits.read(1);let d=this.bits.read(2),h=0;d===s.MODE.JOINT_STEREO?h=this.bits.read(2)+1<<2:(this.bits.skip(2),h=d===s.MODE.MONO?0:32),this.bits.skip(4),o&&this.bits.skip(16);let f=s.BIT_RATE[a];c=s.SAMPLE_RATE[l];let p=144e3*f/c+u|0,_=0,m=0;if(n===s.VERSION.MPEG_2)_=2,m=30;else{let S=d===s.MODE.MONO?0:1,v=s.QUANT_LUT_STEP_1[S][a];_=s.QUANT_LUT_STEP_2[v][l],m=_&63,_>>=6}h>m&&(h=m);for(let S=0;S<h;S++)this.allocation[0][S]=this.readAllocation(S,_),this.allocation[1][S]=this.readAllocation(S,_);for(let S=h;S<m;S++)this.allocation[0][S]=this.allocation[1][S]=this.readAllocation(S,_);let g=d===s.MODE.MONO?1:2;for(let S=0;S<m;S++){for(let v=0;v<g;v++)this.allocation[v][S]&&(this.scaleFactorInfo[v][S]=this.bits.read(2));d===s.MODE.MONO&&(this.scaleFactorInfo[1][S]=this.scaleFactorInfo[0][S])}for(let S=0;S<m;S++){for(let v=0;v<g;v++)if(this.allocation[v][S]){let T=this.scaleFactor[v][S];switch(this.scaleFactorInfo[v][S]){case 0:T[0]=this.bits.read(6),T[1]=this.bits.read(6),T[2]=this.bits.read(6);break;case 1:T[0]=T[1]=this.bits.read(6),T[2]=this.bits.read(6);break;case 2:T[0]=T[1]=T[2]=this.bits.read(6);break;case 3:T[0]=this.bits.read(6),T[1]=T[2]=this.bits.read(6);break}}d===s.MODE.MONO&&(this.scaleFactor[1][S][0]=this.scaleFactor[0][S][0],this.scaleFactor[1][S][1]=this.scaleFactor[0][S][1],this.scaleFactor[1][S][2]=this.scaleFactor[0][S][2])}let y=0;for(let S=0;S<3;S++)for(let v=0;v<4;v++){for(let T=0;T<h;T++)this.readSamples(0,T,S),this.readSamples(1,T,S);for(let T=h;T<m;T++)this.readSamples(0,T,S),this.sample[1][T][0]=this.sample[0][T][0],this.sample[1][T][1]=this.sample[0][T][1],this.sample[1][T][2]=this.sample[0][T][2];for(let T=m;T<32;T++)this.sample[0][T][0]=0,this.sample[0][T][1]=0,this.sample[0][T][2]=0,this.sample[1][T][0]=0,this.sample[1][T][1]=0,this.sample[1][T][2]=0;for(let T=0;T<3;T++){this.VPos=this.VPos-64&1023;for(let E=0;E<2;E++){s.MatrixTransform(this.sample[E],T,this.V[E],this.VPos),Yn(this.U,0);let x=512-(this.VPos>>1),b=this.VPos%128>>1;for(;b<1024;){for(let C=0;C<32;++C)this.U[C]+=this.D[x++]*this.V[E][b++];b+=96,x+=32}for(b=1120-b,x-=480;b<1024;){for(let C=0;C<32;++C)this.U[C]+=this.D[x++]*this.V[E][b++];b+=96,x+=32}let R=E===0?t:e;for(let C=0;C<32;C++)R[y+C]=this.U[C]/2147418112}y+=32}}return this.sampleRate=c,p}readAllocation(t,e){let i=s.QUANT_LUT_STEP_3[e][t],n=s.QUANT_LUT_STEP4[i&15][this.bits.read(i>>4)];return n?s.QUANT_TAB[n-1]:0}readSamples(t,e,i){let n=this.allocation[t][e],r=this.scaleFactor[t][e][i],o=this.sample[t][e],a=0;if(!n){o[0]=o[1]=o[2]=0;return}if(r===63)r=0;else{let u=r/3|0;r=s.SCALEFACTOR_BASE[r%3]+(1<<u>>1)>>u}let l=n.levels;n.group?(a=this.bits.read(n.bits),o[0]=a%l,a=a/l|0,o[1]=a%l,o[2]=a/l|0):(o[0]=this.bits.read(n.bits),o[1]=this.bits.read(n.bits),o[2]=this.bits.read(n.bits));let c=65536/(l+1)|0;l=(l+1>>1)-1,a=(l-o[0])*c,o[0]=a*(r>>12)+(a*(r&4095)+2048>>12)>>12,a=(l-o[1])*c,o[1]=a*(r>>12)+(a*(r&4095)+2048>>12)>>12,a=(l-o[2])*c,o[2]=a*(r>>12)+(a*(r&4095)+2048>>12)>>12}static MatrixTransform(t,e,i,n){let r,o,a,l,c,u,d,h,f,p,_,m,g,y,S,v,T,E,x,b,R,C,P,U,V,I,H,G,z,Q,W,Z,tt;r=t[0][e]+t[31][e],o=(t[0][e]-t[31][e])*.500602998235,a=t[1][e]+t[30][e],l=(t[1][e]-t[30][e])*.505470959898,c=t[2][e]+t[29][e],u=(t[2][e]-t[29][e])*.515447309923,d=t[3][e]+t[28][e],h=(t[3][e]-t[28][e])*.53104259109,f=t[4][e]+t[27][e],p=(t[4][e]-t[27][e])*.553103896034,_=t[5][e]+t[26][e],m=(t[5][e]-t[26][e])*.582934968206,g=t[6][e]+t[25][e],y=(t[6][e]-t[25][e])*.622504123036,S=t[7][e]+t[24][e],v=(t[7][e]-t[24][e])*.674808341455,T=t[8][e]+t[23][e],E=(t[8][e]-t[23][e])*.744536271002,x=t[9][e]+t[22][e],b=(t[9][e]-t[22][e])*.839349645416,R=t[10][e]+t[21][e],C=(t[10][e]-t[21][e])*.972568237862,P=t[11][e]+t[20][e],U=(t[11][e]-t[20][e])*1.16943993343,V=t[12][e]+t[19][e],I=(t[12][e]-t[19][e])*1.48416461631,H=t[13][e]+t[18][e],G=(t[13][e]-t[18][e])*2.05778100995,z=t[14][e]+t[17][e],Q=(t[14][e]-t[17][e])*3.40760841847,W=t[15][e]+t[16][e],Z=(t[15][e]-t[16][e])*10.1900081235,tt=r+W,W=(r-W)*.502419286188,r=a+z,z=(a-z)*.52249861494,a=c+H,H=(c-H)*.566944034816,c=d+V,V=(d-V)*.64682178336,d=f+P,P=(f-P)*.788154623451,f=_+R,R=(_-R)*1.06067768599,_=g+x,x=(g-x)*1.72244709824,g=S+T,T=(S-T)*5.10114861869,S=tt+g,g=(tt-g)*.509795579104,tt=r+_,r=(r-_)*.601344886935,_=a+f,f=(a-f)*.899976223136,a=c+d,d=(c-d)*2.56291544774,c=S+a,S=(S-a)*.541196100146,a=tt+_,_=(tt-_)*1.30656296488,tt=c+a,c=(c-a)*.707106781187,a=S+_,S=(S-_)*.707106781187,a+=S,_=g+d,g=(g-d)*.541196100146,d=r+f,f=(r-f)*1.30656296488,r=_+d,d=(_-d)*.707106781187,_=g+f,g=(g-f)*.707106781187,_+=g,r+=_,_+=d,d+=g,f=W+T,W=(W-T)*.509795579104,T=z+x,z=(z-x)*.601344886935,x=H+R,R=(H-R)*.899976223136,H=V+P,P=(V-P)*2.56291544774,V=f+H,f=(f-H)*.541196100146,H=T+x,x=(T-x)*1.30656296488,T=V+H,H=(V-H)*.707106781187,V=f+x,x=(f-x)*.707106781187,V+=x,f=W+P,W=(W-P)*.541196100146,P=z+R,R=(z-R)*1.30656296488,z=f+P,P=(f-P)*.707106781187,f=W+R,W=(W-R)*.707106781187,f+=W,z+=f,f+=P,P+=W,T+=z,z+=V,V+=f,f+=H,H+=P,P+=x,x+=W,R=o+Z,o=(o-Z)*.502419286188,Z=l+Q,l=(l-Q)*.52249861494,Q=u+G,G=(u-G)*.566944034816,u=h+I,h=(h-I)*.64682178336,I=p+U,p=(p-U)*.788154623451,U=m+C,C=(m-C)*1.06067768599,m=y+b,b=(y-b)*1.72244709824,y=v+E,v=(v-E)*5.10114861869,E=R+y,y=(R-y)*.509795579104,R=Z+m,Z=(Z-m)*.601344886935,m=Q+U,U=(Q-U)*.899976223136,Q=u+I,I=(u-I)*2.56291544774,u=E+Q,E=(E-Q)*.541196100146,Q=R+m,m=(R-m)*1.30656296488,R=u+Q,Q=(u-Q)*.707106781187,u=E+m,m=(E-m)*.707106781187,u+=m,E=y+I,I=(y-I)*.541196100146,y=Z+U,U=(Z-U)*1.30656296488,Z=E+y,y=(E-y)*.707106781187,E=I+U,U=(I-U)*.707106781187,E+=U,Z+=E,E+=y,I=y+U,y=o+v,o=(o-v)*.509795579104,v=l+b,l=(l-b)*.601344886935,b=G+C,C=(G-C)*.899976223136,G=h+p,p=(h-p)*2.56291544774,h=y+G,y=(y-G)*.541196100146,G=v+b,b=(v-b)*1.30656296488,v=h+G,G=(h-G)*.707106781187,h=y+b,b=(y-b)*.707106781187,h+=b,y=o+p,o=(o-p)*.541196100146,p=l+C,C=(l-C)*1.30656296488,l=y+p,p=(y-p)*.707106781187,y=o+C,o=(o-C)*.707106781187,y+=o,l+=y,y+=p,p+=o,v+=l,l+=h,h+=y,y+=G,G+=p,p+=b,b+=o,R+=v,v+=Z,Z+=l,l+=u,u+=h,h+=E,E+=y,y+=Q,Q+=G,G+=I,I+=p,p+=m,m+=b,b+=U,U+=o,i[n+48]=-tt,i[n+49]=i[n+47]=-R,i[n+50]=i[n+46]=-T,i[n+51]=i[n+45]=-v,i[n+52]=i[n+44]=-r,i[n+53]=i[n+43]=-Z,i[n+54]=i[n+42]=-z,i[n+55]=i[n+41]=-l,i[n+56]=i[n+40]=-a,i[n+57]=i[n+39]=-u,i[n+58]=i[n+38]=-V,i[n+59]=i[n+37]=-h,i[n+60]=i[n+36]=-_,i[n+61]=i[n+35]=-E,i[n+62]=i[n+34]=-f,i[n+63]=i[n+33]=-y,i[n+32]=-c,i[n+0]=c,i[n+31]=-Q,i[n+1]=Q,i[n+30]=-H,i[n+2]=H,i[n+29]=-G,i[n+3]=G,i[n+28]=-d,i[n+4]=d,i[n+27]=-I,i[n+5]=I,i[n+26]=-P,i[n+6]=P,i[n+25]=-p,i[n+7]=p,i[n+24]=-S,i[n+8]=S,i[n+23]=-m,i[n+9]=m,i[n+22]=-x,i[n+10]=x,i[n+21]=-b,i[n+11]=b,i[n+20]=-g,i[n+12]=g,i[n+19]=-U,i[n+13]=U,i[n+18]=-W,i[n+14]=W,i[n+17]=-o,i[n+15]=o,i[n+16]=0}};ae.FRAME_SYNC=2047;ae.VERSION={MPEG_2_5:0,MPEG_2:2,MPEG_1:3};ae.LAYER={III:1,II:2,I:3};ae.MODE={STEREO:0,JOINT_STEREO:1,DUAL_CHANNEL:2,MONO:3};ae.SAMPLE_RATE=new Uint16Array([44100,48e3,32e3,0,22050,24e3,16e3,0]);ae.BIT_RATE=new Uint16Array([32,48,56,64,80,96,112,128,160,192,224,256,320,384,8,16,24,32,40,48,56,64,80,96,112,128,144,160]);ae.SCALEFACTOR_BASE=new Uint32Array([33554432,26632170,21137968]);ae.SYNTHESIS_WINDOW=new Float32Array([0,-.5,-.5,-.5,-.5,-.5,-.5,-1,-1,-1,-1,-1.5,-1.5,-2,-2,-2.5,-2.5,-3,-3.5,-3.5,-4,-4.5,-5,-5.5,-6.5,-7,-8,-8.5,-9.5,-10.5,-12,-13,-14.5,-15.5,-17.5,-19,-20.5,-22.5,-24.5,-26.5,-29,-31.5,-34,-36.5,-39.5,-42.5,-45.5,-48.5,-52,-55.5,-58.5,-62.5,-66,-69.5,-73.5,-77,-80.5,-84.5,-88,-91.5,-95,-98,-101,-104,106.5,109,111,112.5,113.5,114,114,113.5,112,110.5,107.5,104,100,94.5,88.5,81.5,73,63.5,53,41.5,28.5,14.5,-1,-18,-36,-55.5,-76.5,-98.5,-122,-147,-173.5,-200.5,-229.5,-259.5,-290.5,-322.5,-355.5,-389.5,-424,-459.5,-495.5,-532,-568.5,-605,-641.5,-678,-714,-749,-783.5,-817,-849,-879.5,-908.5,-935,-959.5,-981,-1000.5,-1016,-1028.5,-1037.5,-1042.5,-1043.5,-1040,-1031.5,1018.5,1e3,976,946.5,911,869.5,822,767.5,707,640,565.5,485,397,302.5,201,92.5,-22.5,-144,-272.5,-407,-547.5,-694,-846,-1003,-1165,-1331.5,-1502,-1675.5,-1852.5,-2031.5,-2212.5,-2394,-2576.5,-2758.5,-2939.5,-3118.5,-3294.5,-3467.5,-3635.5,-3798.5,-3955,-4104.5,-4245.5,-4377.5,-4499,-4609.5,-4708,-4792.5,-4863.5,-4919,-4958,-4979.5,-4983,-4967.5,-4931.5,-4875,-4796,-4694.5,-4569.5,-4420,-4246,-4046,-3820,-3567,3287,2979.5,2644,2280.5,1888,1467.5,1018.5,541,35,-499,-1061,-1650,-2266.5,-2909,-3577,-4270,-4987.5,-5727.5,-6490,-7274,-8077.5,-8899.5,-9739,-10594.5,-11464.5,-12347,-13241,-14144.5,-15056,-15973.5,-16895.5,-17820,-18744.5,-19668,-20588,-21503,-22410.5,-23308.5,-24195,-25068.5,-25926.5,-26767,-27589,-28389,-29166.5,-29919,-30644.5,-31342,-32009.5,-32645,-33247,-33814.5,-34346,-34839.5,-35295,-35710,-36084.5,-36417.5,-36707.5,-36954,-37156.5,-37315,-37428,-37496,37519,37496,37428,37315,37156.5,36954,36707.5,36417.5,36084.5,35710,35295,34839.5,34346,33814.5,33247,32645,32009.5,31342,30644.5,29919,29166.5,28389,27589,26767,25926.5,25068.5,24195,23308.5,22410.5,21503,20588,19668,18744.5,17820,16895.5,15973.5,15056,14144.5,13241,12347,11464.5,10594.5,9739,8899.5,8077.5,7274,6490,5727.5,4987.5,4270,3577,2909,2266.5,1650,1061,499,-35,-541,-1018.5,-1467.5,-1888,-2280.5,-2644,-2979.5,3287,3567,3820,4046,4246,4420,4569.5,4694.5,4796,4875,4931.5,4967.5,4983,4979.5,4958,4919,4863.5,4792.5,4708,4609.5,4499,4377.5,4245.5,4104.5,3955,3798.5,3635.5,3467.5,3294.5,3118.5,2939.5,2758.5,2576.5,2394,2212.5,2031.5,1852.5,1675.5,1502,1331.5,1165,1003,846,694,547.5,407,272.5,144,22.5,-92.5,-201,-302.5,-397,-485,-565.5,-640,-707,-767.5,-822,-869.5,-911,-946.5,-976,-1e3,1018.5,1031.5,1040,1043.5,1042.5,1037.5,1028.5,1016,1000.5,981,959.5,935,908.5,879.5,849,817,783.5,749,714,678,641.5,605,568.5,532,495.5,459.5,424,389.5,355.5,322.5,290.5,259.5,229.5,200.5,173.5,147,122,98.5,76.5,55.5,36,18,1,-14.5,-28.5,-41.5,-53,-63.5,-73,-81.5,-88.5,-94.5,-100,-104,-107.5,-110.5,-112,-113.5,-114,-114,-113.5,-112.5,-111,-109,106.5,104,101,98,95,91.5,88,84.5,80.5,77,73.5,69.5,66,62.5,58.5,55.5,52,48.5,45.5,42.5,39.5,36.5,34,31.5,29,26.5,24.5,22.5,20.5,19,17.5,15.5,14.5,13,12,10.5,9.5,8.5,8,7,6.5,5.5,5,4.5,4,3.5,3.5,3,2.5,2.5,2,2,1.5,1.5,1,1,1,1,.5,.5,.5,.5,.5,.5]);ae.QUANT_LUT_STEP_1=[[0,0,1,1,1,2,2,2,2,2,2,2,2,2],[0,0,0,0,0,0,1,1,1,2,2,2,2,2]];ae.QUANT_TAB_ID={A:91,B:94,C:8,D:12};ae.QUANT_LUT_STEP_2=[[ae.QUANT_TAB_ID.C,ae.QUANT_TAB_ID.C,ae.QUANT_TAB_ID.D],[ae.QUANT_TAB_ID.A,ae.QUANT_TAB_ID.A,ae.QUANT_TAB_ID.A],[ae.QUANT_TAB_ID.B,ae.QUANT_TAB_ID.A,ae.QUANT_TAB_ID.B]];ae.QUANT_LUT_STEP_3=[[68,68,52,52,52,52,52,52,52,52,52,52],[67,67,67,66,66,66,66,66,66,66,66,49,49,49,49,49,49,49,49,49,49,49,49,32,32,32,32,32,32,32],[69,69,69,69,52,52,52,52,52,52,52,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36]];ae.QUANT_LUT_STEP4=[[0,1,2,17],[0,1,2,3,4,5,6,17],[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,17],[0,1,3,5,6,7,8,9,10,11,12,13,14,15,16,17],[0,1,2,4,5,6,7,8,9,10,11,12,13,14,15,17],[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]];ae.QUANT_TAB=[{levels:3,group:1,bits:5},{levels:5,group:1,bits:7},{levels:7,group:0,bits:3},{levels:9,group:1,bits:10},{levels:15,group:0,bits:4},{levels:31,group:0,bits:5},{levels:63,group:0,bits:6},{levels:127,group:0,bits:7},{levels:255,group:0,bits:8},{levels:511,group:0,bits:9},{levels:1023,group:0,bits:10},{levels:2047,group:0,bits:11},{levels:4095,group:0,bits:12},{levels:8191,group:0,bits:13},{levels:16383,group:0,bits:14},{levels:32767,group:0,bits:15},{levels:65535,group:0,bits:16}];var fe=class s extends Ss{constructor(t){super(t),this.customIntraQuantMatrix=new Uint8Array(64),this.customNonIntraQuantMatrix=new Uint8Array(64),this.blockData=new Int32Array(64),this.currentFrame=0,this.hasSequenceHeader=!1,this.frameRate=30,this.width=0,this.height=0,this.intraQuantMatrix=s.DEFAULT_INTRA_QUANT_MATRIX,this.nonIntraQuantMatrix=s.DEFAULT_NON_INTRA_QUANT_MATRIX,this.mbWidth=0,this.mbHeight=0,this.mbSize=0,this.codedWidth=0,this.codedHeight=0,this.codedSize=0,this.halfWidth=0,this.halfHeight=0,this.currentY=null,this.currentY32=null,this.currentCr=null,this.currentCr32=null,this.currentCb=null,this.currentCb32=null,this.forwardY=null,this.forwardY32=null,this.forwardCr=null,this.forwardCr32=null,this.forwardCb=null,this.forwardCb32=null,this.pictureType=0,this.fullPelForward=0,this.forwardFCode=0,this.forwardRSize=0,this.forwardF=0,this.quantizerScale=0,this.sliceBegin=!1,this.macroblockAddress=0,this.mbRow=0,this.mbCol=0,this.macroblockType=0,this.macroblockIntra=0,this.macroblockMotFw=0,this.motionFwH=0,this.motionFwV=0,this.motionFwHPrev=0,this.motionFwVPrev=0,this.dcPredictorY=0,this.dcPredictorCr=0,this.dcPredictorCb=0,this.onDecodeCallback=t.onVideoDecode;let e=t.videoBufferSize||512*1024,i=t.streaming?Ui.Evict:Ui.Expand;this.bits=new nn(e,i),this.decodeFirstFrame=t.decodeFirstFrame!==!1}write(t,e){if(super.write(t,e),!this.hasSequenceHeader){if(this.bits.findStartCode(s.START.SEQUENCE)===-1)return;this.decodeSequenceHeader(),this.decodeFirstFrame&&this.decode()}}decode(){let t=Fe();if(!this.hasSequenceHeader||this.bits.findStartCode(s.START.PICTURE)===-1)return!1;this.decodePicture(),this.advanceDecodedTime(1/this.frameRate);let e=Fe()-t;return this.onDecodeCallback&&this.onDecodeCallback(this,e),!0}readHuffman(t){let e=0;do e=t[e+this.bits.read(1)];while(e>=0&&t[e]!==0);return t[e+2]}decodeSequenceHeader(){let t=this.bits.read(12),e=this.bits.read(12);if(this.bits.skip(4),this.frameRate=s.PICTURE_RATE[this.bits.read(4)],this.bits.skip(30),(t!==this.width||e!==this.height)&&(this.width=t,this.height=e,this.initBuffers(),this.destination&&this.destination.resize(t,e)),this.bits.read(1)){for(let i=0;i<64;i++)this.customIntraQuantMatrix[s.ZIG_ZAG[i]]=this.bits.read(8);this.intraQuantMatrix=this.customIntraQuantMatrix}if(this.bits.read(1)){for(let i=0;i<64;i++){let n=s.ZIG_ZAG[i];this.customNonIntraQuantMatrix[n]=this.bits.read(8)}this.nonIntraQuantMatrix=this.customNonIntraQuantMatrix}this.hasSequenceHeader=!0}initBuffers(){this.intraQuantMatrix=s.DEFAULT_INTRA_QUANT_MATRIX,this.nonIntraQuantMatrix=s.DEFAULT_NON_INTRA_QUANT_MATRIX,this.mbWidth=this.width+15>>4,this.mbHeight=this.height+15>>4,this.mbSize=this.mbWidth*this.mbHeight,this.codedWidth=this.mbWidth<<4,this.codedHeight=this.mbHeight<<4,this.codedSize=this.codedWidth*this.codedHeight,this.halfWidth=this.mbWidth<<3,this.halfHeight=this.mbHeight<<3,this.currentY=new Uint8ClampedArray(this.codedSize),this.currentY32=new Uint32Array(this.currentY.buffer),this.currentCr=new Uint8ClampedArray(this.codedSize>>2),this.currentCr32=new Uint32Array(this.currentCr.buffer),this.currentCb=new Uint8ClampedArray(this.codedSize>>2),this.currentCb32=new Uint32Array(this.currentCb.buffer),this.forwardY=new Uint8ClampedArray(this.codedSize),this.forwardY32=new Uint32Array(this.forwardY.buffer),this.forwardCr=new Uint8ClampedArray(this.codedSize>>2),this.forwardCr32=new Uint32Array(this.forwardCr.buffer),this.forwardCb=new Uint8ClampedArray(this.codedSize>>2),this.forwardCb32=new Uint32Array(this.forwardCb.buffer)}decodePicture(){if(this.currentFrame++,this.bits.skip(10),this.pictureType=this.bits.read(3),this.bits.skip(16),this.pictureType<=0||this.pictureType>=s.PICTURE_TYPE.B)return;if(this.pictureType===s.PICTURE_TYPE.PREDICTIVE){if(this.fullPelForward=this.bits.read(1),this.forwardFCode=this.bits.read(3),this.forwardFCode===0)return;this.forwardRSize=this.forwardFCode-1,this.forwardF=1<<this.forwardRSize}let t=0;do t=this.bits.findNextStartCode();while(t===s.START.EXTENSION||t===s.START.USER_DATA);for(;t>=s.START.SLICE_FIRST&&t<=s.START.SLICE_LAST;)this.decodeSlice(t&255),t=this.bits.findNextStartCode();if(t!==-1&&this.bits.rewind(32),this.destination&&this.destination.render(this.currentY,this.currentCr,this.currentCb,!0),this.pictureType===s.PICTURE_TYPE.INTRA||this.pictureType===s.PICTURE_TYPE.PREDICTIVE){let e=this.forwardY,i=this.forwardY32,n=this.forwardCr,r=this.forwardCr32,o=this.forwardCb,a=this.forwardCb32;this.forwardY=this.currentY,this.forwardY32=this.currentY32,this.forwardCr=this.currentCr,this.forwardCr32=this.currentCr32,this.forwardCb=this.currentCb,this.forwardCb32=this.currentCb32,this.currentY=e,this.currentY32=i,this.currentCr=n,this.currentCr32=r,this.currentCb=o,this.currentCb32=a}}decodeSlice(t){for(this.sliceBegin=!0,this.macroblockAddress=(t-1)*this.mbWidth-1,this.motionFwH=this.motionFwHPrev=0,this.motionFwV=this.motionFwVPrev=0,this.dcPredictorY=128,this.dcPredictorCr=128,this.dcPredictorCb=128,this.quantizerScale=this.bits.read(5);this.bits.read(1);)this.bits.skip(8);do this.decodeMacroblock();while(!this.bits.nextBytesAreStartCode())}decodeMacroblock(){let t=0,e=this.readHuffman(s.MACROBLOCK_ADDRESS_INCREMENT);for(;e===34;)e=this.readHuffman(s.MACROBLOCK_ADDRESS_INCREMENT);for(;e===35;)t+=33,e=this.readHuffman(s.MACROBLOCK_ADDRESS_INCREMENT);if(t+=e,this.sliceBegin)this.sliceBegin=!1,this.macroblockAddress+=t;else{if(this.macroblockAddress+t>=this.mbSize)return;for(t>1&&(this.dcPredictorY=128,this.dcPredictorCr=128,this.dcPredictorCb=128,this.pictureType===s.PICTURE_TYPE.PREDICTIVE&&(this.motionFwH=this.motionFwHPrev=0,this.motionFwV=this.motionFwVPrev=0));t>1;)this.macroblockAddress++,this.mbRow=this.macroblockAddress/this.mbWidth|0,this.mbCol=this.macroblockAddress%this.mbWidth,this.copyMacroblock(this.motionFwH,this.motionFwV,this.forwardY,this.forwardCr,this.forwardCb),t--;this.macroblockAddress++}this.mbRow=this.macroblockAddress/this.mbWidth|0,this.mbCol=this.macroblockAddress%this.mbWidth;let i=s.MACROBLOCK_TYPE[this.pictureType];this.macroblockType=this.readHuffman(i),this.macroblockIntra=this.macroblockType&1,this.macroblockMotFw=this.macroblockType&8,(this.macroblockType&16)!==0&&(this.quantizerScale=this.bits.read(5)),this.macroblockIntra?(this.motionFwH=this.motionFwHPrev=0,this.motionFwV=this.motionFwVPrev=0):(this.dcPredictorY=128,this.dcPredictorCr=128,this.dcPredictorCb=128,this.decodeMotionVectors(),this.copyMacroblock(this.motionFwH,this.motionFwV,this.forwardY,this.forwardCr,this.forwardCb));let n=(this.macroblockType&2)!==0?this.readHuffman(s.CODE_BLOCK_PATTERN):this.macroblockIntra?63:0;for(let r=0,o=32;r<6;r++)(n&o)!==0&&this.decodeBlock(r),o>>=1}decodeMotionVectors(){let t,e,i=0;this.macroblockMotFw?(t=this.readHuffman(s.MOTION),t!==0&&this.forwardF!==1?(i=this.bits.read(this.forwardRSize),e=(Math.abs(t)-1<<this.forwardRSize)+i+1,t<0&&(e=-e)):e=t,this.motionFwHPrev+=e,this.motionFwHPrev>(this.forwardF<<4)-1?this.motionFwHPrev-=this.forwardF<<5:this.motionFwHPrev<-this.forwardF<<4&&(this.motionFwHPrev+=this.forwardF<<5),this.motionFwH=this.motionFwHPrev,this.fullPelForward&&(this.motionFwH<<=1),t=this.readHuffman(s.MOTION),t!==0&&this.forwardF!==1?(i=this.bits.read(this.forwardRSize),e=(Math.abs(t)-1<<this.forwardRSize)+i+1,t<0&&(e=-e)):e=t,this.motionFwVPrev+=e,this.motionFwVPrev>(this.forwardF<<4)-1?this.motionFwVPrev-=this.forwardF<<5:this.motionFwVPrev<-this.forwardF<<4&&(this.motionFwVPrev+=this.forwardF<<5),this.motionFwV=this.motionFwVPrev,this.fullPelForward&&(this.motionFwV<<=1)):this.pictureType===s.PICTURE_TYPE.PREDICTIVE&&(this.motionFwH=this.motionFwHPrev=0,this.motionFwV=this.motionFwVPrev=0)}copyMacroblock(t,e,i,n,r){let o,a,l,c,u,d,h,f,p,_=this.currentY32,m=this.currentCb32,g=this.currentCr32;o=this.codedWidth,a=o-16,l=t>>1,c=e>>1,u=(t&1)===1,d=(e&1)===1,h=((this.mbRow<<4)+c)*o+(this.mbCol<<4)+l,f=this.mbRow*o+this.mbCol<<2,p=f+(o<<2);let y,S,v,T;if(u)if(d)for(;f<p;){for(S=i[h]+i[h+o],h++,y=0;y<4;y++)v=i[h]+i[h+o],h++,T=S+v+2>>2&255,S=i[h]+i[h+o],h++,T|=S+v+2<<6&65280,v=i[h]+i[h+o],h++,T|=S+v+2<<14&16711680,S=i[h]+i[h+o],h++,T|=S+v+2<<22&4278190080,_[f++]=T;f+=a>>2,h+=a-1}else for(;f<p;){for(S=i[h++],y=0;y<4;y++)v=i[h++],T=S+v+1>>1&255,S=i[h++],T|=S+v+1<<7&65280,v=i[h++],T|=S+v+1<<15&16711680,S=i[h++],T|=S+v+1<<23&4278190080,_[f++]=T;f+=a>>2,h+=a-1}else if(d)for(;f<p;){for(y=0;y<4;y++)T=i[h]+i[h+o]+1>>1&255,h++,T|=i[h]+i[h+o]+1<<7&65280,h++,T|=i[h]+i[h+o]+1<<15&16711680,h++,T|=i[h]+i[h+o]+1<<23&4278190080,h++,_[f++]=T;f+=a>>2,h+=a}else for(;f<p;){for(y=0;y<4;y++)T=i[h],h++,T|=i[h]<<8,h++,T|=i[h]<<16,h++,T|=i[h]<<24,h++,_[f++]=T;f+=a>>2,h+=a}o=this.halfWidth,a=o-8,l=t/2>>1,c=e/2>>1,u=(t/2&1)===1,d=(e/2&1)===1,h=((this.mbRow<<3)+c)*o+(this.mbCol<<3)+l,f=this.mbRow*o+this.mbCol<<1,p=f+(o<<1);let E,x,b,R,C,P;if(u)if(d)for(;f<p;){for(E=n[h]+n[h+o],R=r[h]+r[h+o],h++,y=0;y<2;y++)x=n[h]+n[h+o],C=r[h]+r[h+o],h++,b=E+x+2>>2&255,P=R+C+2>>2&255,E=n[h]+n[h+o],R=r[h]+r[h+o],h++,b|=E+x+2<<6&65280,P|=R+C+2<<6&65280,x=n[h]+n[h+o],C=r[h]+r[h+o],h++,b|=E+x+2<<14&16711680,P|=R+C+2<<14&16711680,E=n[h]+n[h+o],R=r[h]+r[h+o],h++,b|=E+x+2<<22&4278190080,P|=R+C+2<<22&4278190080,g[f]=b,m[f]=P,f++;f+=a>>2,h+=a-1}else for(;f<p;){for(E=n[h],R=r[h],h++,y=0;y<2;y++)x=n[h],C=r[h++],b=E+x+1>>1&255,P=R+C+1>>1&255,E=n[h],R=r[h++],b|=E+x+1<<7&65280,P|=R+C+1<<7&65280,x=n[h],C=r[h++],b|=E+x+1<<15&16711680,P|=R+C+1<<15&16711680,E=n[h],R=r[h++],b|=E+x+1<<23&4278190080,P|=R+C+1<<23&4278190080,g[f]=b,m[f]=P,f++;f+=a>>2,h+=a-1}else if(d)for(;f<p;){for(y=0;y<2;y++)b=n[h]+n[h+o]+1>>1&255,P=r[h]+r[h+o]+1>>1&255,h++,b|=n[h]+n[h+o]+1<<7&65280,P|=r[h]+r[h+o]+1<<7&65280,h++,b|=n[h]+n[h+o]+1<<15&16711680,P|=r[h]+r[h+o]+1<<15&16711680,h++,b|=n[h]+n[h+o]+1<<23&4278190080,P|=r[h]+r[h+o]+1<<23&4278190080,h++,g[f]=b,m[f]=P,f++;f+=a>>2,h+=a}else for(;f<p;){for(y=0;y<2;y++)b=n[h],P=r[h],h++,b|=n[h]<<8,P|=r[h]<<8,h++,b|=n[h]<<16,P|=r[h]<<16,h++,b|=n[h]<<24,P|=r[h]<<24,h++,g[f]=b,m[f]=P,f++;f+=a>>2,h+=a}}decodeBlock(t){let e=0,i;if(this.macroblockIntra){let l,c;if(t<4?(l=this.dcPredictorY,c=this.readHuffman(s.DCT_DC_SIZE_LUMINANCE)):(l=t===4?this.dcPredictorCr:this.dcPredictorCb,c=this.readHuffman(s.DCT_DC_SIZE_CHROMINANCE)),c>0){let u=this.bits.read(c);(u&1<<c-1)!==0?this.blockData[0]=l+u:this.blockData[0]=l+(-1<<c|u+1)}else this.blockData[0]=l;t<4?this.dcPredictorY=this.blockData[0]:t===4?this.dcPredictorCr=this.blockData[0]:this.dcPredictorCb=this.blockData[0],this.blockData[0]<<=8,i=this.intraQuantMatrix,e=1}else i=this.nonIntraQuantMatrix;let n=0;for(;;){let l=0,c=this.readHuffman(s.DCT_COEFF);if(c===1&&e>0&&this.bits.read(1)===0||(c===65535?(l=this.bits.read(6),n=this.bits.read(8),n===0?n=this.bits.read(8):n===128?n=this.bits.read(8)-256:n>128&&(n=n-256)):(l=c>>8,n=c&255,this.bits.read(1)&&(n=-n)),e+=l,e>=64))break;let u=s.ZIG_ZAG[e];e++,n<<=1,this.macroblockIntra||(n+=n<0?-1:1),n=n*this.quantizerScale*i[u]>>4,(n&1)===0&&(n-=n>0?1:-1),n>2047?n=2047:n<-2048&&(n=-2048),this.blockData[u]=n*s.PREMULTIPLIER_MATRIX[u]}let r,o,a;t<4?(r=this.currentY,a=this.codedWidth-8,o=this.mbRow*this.codedWidth+this.mbCol<<4,(t&1)!==0&&(o+=8),(t&2)!==0&&(o+=this.codedWidth<<3)):(r=t===4?this.currentCb:this.currentCr,a=(this.codedWidth>>1)-8,o=(this.mbRow*this.codedWidth<<2)+(this.mbCol<<3)),this.macroblockIntra?e===1?(s.CopyValueToDestination(this.blockData[0]+128>>8,r,o,a),this.blockData[0]=0):(s.IDCT(this.blockData),s.CopyBlockToDestination(this.blockData,r,o,a),Yn(this.blockData,0)):e===1?(s.AddValueToDestination(this.blockData[0]+128>>8,r,o,a),this.blockData[0]=0):(s.IDCT(this.blockData),s.AddBlockToDestination(this.blockData,r,o,a),Yn(this.blockData,0)),e=0}static CopyBlockToDestination(t,e,i,n){for(let r=0;r<64;r+=8,i+=n+8)e[i+0]=t[r+0],e[i+1]=t[r+1],e[i+2]=t[r+2],e[i+3]=t[r+3],e[i+4]=t[r+4],e[i+5]=t[r+5],e[i+6]=t[r+6],e[i+7]=t[r+7]}static AddBlockToDestination(t,e,i,n){for(let r=0;r<64;r+=8,i+=n+8)e[i+0]+=t[r+0],e[i+1]+=t[r+1],e[i+2]+=t[r+2],e[i+3]+=t[r+3],e[i+4]+=t[r+4],e[i+5]+=t[r+5],e[i+6]+=t[r+6],e[i+7]+=t[r+7]}static CopyValueToDestination(t,e,i,n){for(let r=0;r<64;r+=8,i+=n+8)e[i+0]=t,e[i+1]=t,e[i+2]=t,e[i+3]=t,e[i+4]=t,e[i+5]=t,e[i+6]=t,e[i+7]=t}static AddValueToDestination(t,e,i,n){for(let r=0;r<64;r+=8,i+=n+8)e[i+0]+=t,e[i+1]+=t,e[i+2]+=t,e[i+3]+=t,e[i+4]+=t,e[i+5]+=t,e[i+6]+=t,e[i+7]+=t}static IDCT(t){let e,i,n,r,o,a,l,c,u,d,h,f,p,_,m,g,y,S;for(let v=0;v<8;++v)e=t[32+v],i=t[16+v]+t[48+v],n=t[40+v]-t[24+v],a=t[8+v]+t[56+v],l=t[24+v]+t[40+v],r=t[8+v]-t[56+v],o=a+l,c=t[0+v],p=(r*473-n*196+128>>8)-o,u=p-((a-l)*362+128>>8),d=c-e,h=((t[16+v]-t[48+v])*362+128>>8)-i,f=c+e,_=d+h,m=f+i,g=d-h,y=f-i,S=-u-(n*473+r*196+128>>8),t[0+v]=o+m,t[8+v]=p+_,t[16+v]=g-u,t[24+v]=y-S,t[32+v]=y+S,t[40+v]=u+g,t[48+v]=_-p,t[56+v]=m-o;for(let v=0;v<64;v+=8)e=t[4+v],i=t[2+v]+t[6+v],n=t[5+v]-t[3+v],a=t[1+v]+t[7+v],l=t[3+v]+t[5+v],r=t[1+v]-t[7+v],o=a+l,c=t[0+v],p=(r*473-n*196+128>>8)-o,u=p-((a-l)*362+128>>8),d=c-e,h=((t[2+v]-t[6+v])*362+128>>8)-i,f=c+e,_=d+h,m=f+i,g=d-h,y=f-i,S=-u-(n*473+r*196+128>>8),t[0+v]=o+m+128>>8,t[1+v]=p+_+128>>8,t[2+v]=g-u+128>>8,t[3+v]=y-S+128>>8,t[4+v]=y+S+128>>8,t[5+v]=u+g+128>>8,t[6+v]=_-p+128>>8,t[7+v]=m-o+128>>8}};fe.PICTURE_RATE=[0,23.976,24,25,29.97,30,50,59.94,60,0,0,0,0,0,0,0];fe.ZIG_ZAG=new Uint8Array([0,1,8,16,9,2,3,10,17,24,32,25,18,11,4,5,12,19,26,33,40,48,41,34,27,20,13,6,7,14,21,28,35,42,49,56,57,50,43,36,29,22,15,23,30,37,44,51,58,59,52,45,38,31,39,46,53,60,61,54,47,55,62,63]);fe.DEFAULT_INTRA_QUANT_MATRIX=new Uint8Array([8,16,19,22,26,27,29,34,16,16,22,24,27,29,34,37,19,22,26,27,29,34,34,38,22,22,26,27,29,34,37,40,22,26,27,29,32,35,40,48,26,27,29,32,35,40,48,58,26,27,29,34,38,46,56,69,27,29,35,38,46,56,69,83]);fe.DEFAULT_NON_INTRA_QUANT_MATRIX=new Uint8Array([16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16]);fe.PREMULTIPLIER_MATRIX=new Uint8Array([32,44,42,38,32,25,17,9,44,62,58,52,44,35,24,12,42,58,55,49,42,33,23,12,38,52,49,44,38,30,20,10,32,44,42,38,32,25,17,9,25,35,33,30,25,20,14,7,17,24,23,20,17,14,9,5,9,12,12,10,9,7,5,2]);fe.MACROBLOCK_ADDRESS_INCREMENT=new Int16Array([3,6,0,9,12,0,0,0,1,15,18,0,21,24,0,27,30,0,33,36,0,0,0,3,0,0,2,39,42,0,45,48,0,0,0,5,0,0,4,51,54,0,57,60,0,0,0,7,0,0,6,63,66,0,69,72,0,75,78,0,81,84,0,-1,87,0,-1,90,0,93,96,0,99,102,0,105,108,0,111,114,0,0,0,9,0,0,8,117,120,0,123,126,0,129,132,0,135,138,0,0,0,15,0,0,14,0,0,13,0,0,12,0,0,11,0,0,10,141,-1,0,-1,144,0,147,150,0,153,156,0,159,162,0,165,168,0,171,174,0,177,180,0,183,-1,0,-1,186,0,189,192,0,195,198,0,201,204,0,207,210,0,213,216,0,219,222,0,0,0,21,0,0,20,0,0,19,0,0,18,0,0,17,0,0,16,0,0,35,0,0,34,0,0,33,0,0,32,0,0,31,0,0,30,0,0,29,0,0,28,0,0,27,0,0,26,0,0,25,0,0,24,0,0,23,0,0,22]);fe.MACROBLOCK_TYPE_INTRA=new Int8Array([3,6,0,-1,9,0,0,0,1,0,0,17]);fe.MACROBLOCK_TYPE_PREDICTIVE=new Int8Array([3,6,0,9,12,0,0,0,10,15,18,0,0,0,2,21,24,0,0,0,8,27,30,0,33,36,0,-1,39,0,0,0,18,0,0,26,0,0,1,0,0,17]);fe.MACROBLOCK_TYPE_B=new Int8Array([3,6,0,9,15,0,12,18,0,24,21,0,0,0,12,27,30,0,0,0,14,39,42,0,36,33,0,0,0,4,0,0,6,54,48,0,45,51,0,0,0,8,0,0,10,-1,57,0,0,0,1,60,63,0,0,0,30,0,0,17,0,0,22,0,0,26]);fe.MACROBLOCK_TYPE=[null,fe.MACROBLOCK_TYPE_INTRA,fe.MACROBLOCK_TYPE_PREDICTIVE,fe.MACROBLOCK_TYPE_B];fe.CODE_BLOCK_PATTERN=new Int16Array([6,3,0,9,18,0,12,15,0,24,33,0,36,39,0,27,21,0,30,42,0,60,57,0,54,48,0,69,51,0,81,75,0,63,84,0,45,66,0,72,78,0,0,0,60,105,120,0,132,144,0,114,108,0,126,141,0,87,93,0,117,96,0,0,0,32,135,138,0,99,123,0,129,102,0,0,0,4,90,111,0,0,0,8,0,0,16,0,0,44,150,168,0,0,0,28,0,0,52,0,0,62,183,177,0,156,180,0,0,0,1,165,162,0,0,0,61,0,0,56,171,174,0,0,0,2,0,0,40,153,186,0,0,0,48,192,189,0,147,159,0,0,0,20,0,0,12,240,249,0,0,0,63,231,225,0,195,219,0,252,198,0,0,0,24,0,0,36,0,0,3,207,261,0,243,237,0,204,213,0,210,234,0,201,228,0,216,222,0,258,255,0,264,246,0,-1,282,0,285,291,0,0,0,33,0,0,9,318,330,0,306,348,0,0,0,5,0,0,10,279,267,0,0,0,6,0,0,18,0,0,17,0,0,34,339,357,0,309,312,0,270,276,0,327,321,0,351,354,0,303,297,0,294,288,0,300,273,0,342,345,0,315,324,0,336,333,0,363,375,0,0,0,41,0,0,14,0,0,21,372,366,0,360,369,0,0,0,11,0,0,19,0,0,7,0,0,35,0,0,13,0,0,50,0,0,49,0,0,58,0,0,37,0,0,25,0,0,45,0,0,57,0,0,26,0,0,29,0,0,38,0,0,53,0,0,23,0,0,43,0,0,46,0,0,42,0,0,22,0,0,54,0,0,51,0,0,15,0,0,30,0,0,39,0,0,47,0,0,55,0,0,27,0,0,59,0,0,31]);fe.MOTION=new Int16Array([3,6,0,12,9,0,0,0,0,18,15,0,24,21,0,0,0,-1,0,0,1,27,30,0,36,33,0,0,0,2,0,0,-2,42,45,0,48,39,0,60,54,0,0,0,3,0,0,-3,51,57,0,-1,69,0,81,75,0,78,63,0,72,66,0,96,84,0,87,93,0,-1,99,0,108,105,0,0,0,-4,90,102,0,0,0,4,0,0,-7,0,0,5,111,123,0,0,0,-5,0,0,7,114,120,0,126,117,0,0,0,-6,0,0,6,153,162,0,150,147,0,135,138,0,156,141,0,129,159,0,132,144,0,0,0,10,0,0,9,0,0,8,0,0,-8,171,198,0,0,0,-9,180,192,0,168,183,0,165,186,0,174,189,0,0,0,-10,177,195,0,0,0,12,0,0,16,0,0,13,0,0,14,0,0,11,0,0,15,0,0,-16,0,0,-12,0,0,-14,0,0,-15,0,0,-11,0,0,-13]);fe.DCT_DC_SIZE_LUMINANCE=new Int8Array([6,3,0,18,15,0,9,12,0,0,0,1,0,0,2,27,24,0,21,30,0,0,0,0,36,33,0,0,0,4,0,0,3,39,42,0,0,0,5,0,0,6,48,45,0,51,-1,0,0,0,7,0,0,8]);fe.DCT_DC_SIZE_CHROMINANCE=new Int8Array([6,3,0,12,9,0,18,15,0,24,21,0,0,0,2,0,0,1,0,0,0,30,27,0,0,0,3,36,33,0,0,0,4,42,39,0,0,0,5,48,45,0,0,0,6,51,-1,0,0,0,7,0,0,8]);fe.DCT_COEFF=new Int32Array([3,6,0,12,9,0,0,0,1,21,24,0,18,15,0,39,27,0,33,30,0,42,36,0,0,0,257,60,66,0,54,63,0,48,57,0,0,0,513,51,45,0,0,0,2,0,0,3,81,75,0,87,93,0,72,78,0,96,90,0,0,0,1025,69,84,0,0,0,769,0,0,258,0,0,1793,0,0,65535,0,0,1537,111,108,0,0,0,1281,105,102,0,117,114,0,99,126,0,120,123,0,156,150,0,162,159,0,144,147,0,129,135,0,138,132,0,0,0,2049,0,0,4,0,0,514,0,0,2305,153,141,0,165,171,0,180,168,0,177,174,0,183,186,0,0,0,2561,0,0,3329,0,0,6,0,0,259,0,0,5,0,0,770,0,0,2817,0,0,3073,228,225,0,201,210,0,219,213,0,234,222,0,216,231,0,207,192,0,204,189,0,198,195,0,243,261,0,273,240,0,246,237,0,249,258,0,279,276,0,252,255,0,270,282,0,264,267,0,0,0,515,0,0,260,0,0,7,0,0,1026,0,0,1282,0,0,4097,0,0,3841,0,0,3585,315,321,0,333,342,0,312,291,0,375,357,0,288,294,0,-1,369,0,285,303,0,318,363,0,297,306,0,339,309,0,336,348,0,330,300,0,372,345,0,351,366,0,327,354,0,360,324,0,381,408,0,417,420,0,390,378,0,435,438,0,384,387,0,0,0,2050,396,402,0,465,462,0,0,0,8,411,399,0,429,432,0,453,414,0,426,423,0,0,0,10,0,0,9,0,0,11,0,0,5377,0,0,1538,0,0,771,0,0,5121,0,0,1794,0,0,4353,0,0,4609,0,0,4865,444,456,0,0,0,1027,459,450,0,0,0,261,393,405,0,0,0,516,447,441,0,516,519,0,486,474,0,510,483,0,504,498,0,471,537,0,507,501,0,522,513,0,534,531,0,468,477,0,492,495,0,549,546,0,525,528,0,0,0,263,0,0,2562,0,0,2306,0,0,5633,0,0,5889,0,0,6401,0,0,6145,0,0,1283,0,0,772,0,0,13,0,0,12,0,0,14,0,0,15,0,0,517,0,0,6657,0,0,262,540,543,0,480,489,0,588,597,0,0,0,27,609,555,0,606,603,0,0,0,19,0,0,22,591,621,0,0,0,18,573,576,0,564,570,0,0,0,20,552,582,0,0,0,21,558,579,0,0,0,23,612,594,0,0,0,25,0,0,24,600,615,0,0,0,31,0,0,30,0,0,28,0,0,29,0,0,26,0,0,17,0,0,16,567,618,0,561,585,0,654,633,0,0,0,37,645,648,0,0,0,36,630,636,0,0,0,34,639,627,0,663,666,0,657,624,0,651,642,0,669,660,0,0,0,35,0,0,267,0,0,40,0,0,268,0,0,266,0,0,32,0,0,264,0,0,265,0,0,38,0,0,269,0,0,270,0,0,33,0,0,39,0,0,7937,0,0,6913,0,0,7681,0,0,4098,0,0,7425,0,0,7169,0,0,271,0,0,274,0,0,273,0,0,272,0,0,1539,0,0,2818,0,0,3586,0,0,3330,0,0,3074,0,0,3842]);fe.PICTURE_TYPE={INTRA:1,PREDICTIVE:2,B:3};fe.START={SEQUENCE:179,SLICE_FIRST:1,SLICE_LAST:175,PICTURE:0,EXTENSION:181,USER_DATA:178};var Zp={PACK_HEADER:186,SYSTEM_HEADER:187,PROGRAM_MAP:188,PRIVATE_1:189,PADDING:190,PRIVATE_2:191,AUDIO_1:192,VIDEO_1:224,DIRECTORY:255},Kn=class{constructor(t){this.bits=null,this.leftoverBytes=null,this.guessVideoFrameEnd=!0,this.pidsToStreamIds={},this.pesPacketInfo={},this.startTime=0,this.currentTime=0}connect(t,e){this.pesPacketInfo[t]={destination:e,currentLength:0,totalLength:0,pts:0,buffers:[]}}write(t){if(this.leftoverBytes){let i=t.byteLength+this.leftoverBytes.byteLength;this.bits=new nn(i),this.bits.write([this.leftoverBytes,t])}else this.bits=new nn(t);for(;this.bits.has(1504)&&this.parsePacket(););let e=this.bits.byteLength-(this.bits.index>>3);this.leftoverBytes=e>0?this.bits.bytes.subarray(this.bits.index>>3):null}parsePacket(){let t=this.bits;if(t.read(8)!==71&&!this.resync())return!1;let e=(t.index>>3)+187;t.read(1);let i=t.read(1);t.read(1);let n=t.read(13);t.read(2);let r=t.read(2);t.read(4);let o=this.pidsToStreamIds[n];if(i&&o){let a=this.pesPacketInfo[o];a&&a.currentLength&&this.packetComplete(a)}if(r&1){if(r&2){let a=t.read(8);t.skip(a<<3)}if(i&&t.nextBytesAreStartCode()){t.skip(24),o=t.read(8),this.pidsToStreamIds[n]=o;let a=t.read(16);t.skip(8);let l=t.read(2);t.skip(6);let c=t.read(8),u=t.index+(c<<3),d=this.pesPacketInfo[o];if(d){let h=0;if(l&2){t.skip(4);let p=t.read(3);t.skip(1);let _=t.read(15);t.skip(1);let m=t.read(15);t.skip(1),h=(p*1073741824+_*32768+m)/9e4,this.currentTime=h,this.startTime===-1&&(this.startTime=h)}let f=a?a-c-3:0;this.packetStart(d,h,f)}t.index=u}if(o){let a=this.pesPacketInfo[o];if(a){let l=t.index>>3,c=this.packetAddData(a,l,e),u=!i&&r&2;(c||this.guessVideoFrameEnd&&u)&&this.packetComplete(a)}}}return t.index=e<<3,!0}resync(){let t=this.bits;if(!t.has(9024))return!1;let e=t.index>>3;for(let i=0;i<187;i++)if(t.bytes[e+i]===71){let n=!0;for(let r=1;r<5;r++)if(t.bytes[e+i+188*r]!==71){n=!1;break}if(n)return t.index=e+i+1<<3,!0}return console.warn("JSMpeg: Possible garbage data. Skipping."),t.skip(1496),!1}packetStart(t,e,i){t.totalLength=i,t.currentLength=0,t.pts=e}packetAddData(t,e,i){return t.buffers.push(this.bits.bytes.subarray(e,i)),t.currentLength+=i-e,t.totalLength!==0&&t.currentLength>=t.totalLength}packetComplete(t){t.destination.write(t.pts,t.buffers),t.totalLength=0,t.currentLength=0,t.buffers=[]}};Kn.STREAM=Zp;var ws=class s{constructor(t){this.startTime=0,this.buffer=null,this.wallclockStartTime=0,this.volume=1,this.enabled=!0,this.unlockCallback=null;let e=window,i=e.AudioContext||e.webkitAudioContext;this.context=s.CachedContext=s.CachedContext||new i,this.gain=this.context.createGain(),this.destination=this.gain,this.gain.connect(this.context.destination),this.context._connections=(this.context._connections||0)+1,this.startTime=0,this.buffer=null,this.wallclockStartTime=0,this.volume=1,this.enabled=!0,this.unlocked=!s.NeedsUnlocking()}get enqueuedTime(){return Math.max(this.wallclockStartTime-Fe(),0)}destroy(){this.gain.disconnect(),this.context._connections=(this.context._connections||0)-1,this.context._connections===0&&(this.context.close(),s.CachedContext=null)}play(t,e,i){if(!this.enabled)return;if(!this.unlocked){let l=Fe();this.wallclockStartTime<l&&(this.wallclockStartTime=l),this.wallclockStartTime+=e.length/t;return}this.gain.gain.value=this.volume;let n=this.context.createBuffer(2,e.length,t);n.getChannelData(0).set(e),n.getChannelData(1).set(i);let r=this.context.createBufferSource();r.buffer=n,r.connect(this.destination);let o=this.context.currentTime,a=n.duration;this.startTime<o&&(this.startTime=o,this.wallclockStartTime=Fe()),r.start(this.startTime),this.startTime+=a,this.wallclockStartTime+=a}stop(){this.gain.gain.value=0}resetEnqueuedTime(){this.startTime=this.context.currentTime,this.wallclockStartTime=Fe()}unlock(t){if(this.unlocked){t&&t();return}this.unlockCallback=t??null;let e=this.context.createBuffer(1,1,22050),i=this.context.createBufferSource();i.buffer=e,i.connect(this.destination),i.start(0),setTimeout(()=>this.checkIfUnlocked(i,0),0)}checkIfUnlocked(t,e){let i=t;i.playbackState===i.PLAYING_STATE||i.playbackState===i.FINISHED_STATE?(this.unlocked=!0,this.unlockCallback&&(this.unlockCallback(),this.unlockCallback=null)):e<10&&setTimeout(()=>this.checkIfUnlocked(t,e+1),100)}static NeedsUnlocking(){return/iPhone|iPad|iPod/i.test(navigator.userAgent)}static IsSupported(){let t=window;return!!(t.AudioContext||t.webkitAudioContext)}};ws.CachedContext=null;var Ts=class s{constructor(t){this.enabled=!0,this.hasTextureData={},this.shouldCreateUnclampedViews=!1,t.canvas?(this.canvas=t.canvas,this.ownsCanvasElement=!1):(this.canvas=document.createElement("canvas"),this.ownsCanvasElement=!0),this.width=this.canvas.width,this.height=this.canvas.height,this.hasTextureData={};let e={preserveDrawingBuffer:!!t.preserveDrawingBuffer,alpha:!1,depth:!1,stencil:!1,antialias:!1,premultipliedAlpha:!1},i=this.canvas.getContext("webgl",e)||this.canvas.getContext("experimental-webgl",e);if(!i)throw new Error("Failed to get WebGL Context");this.gl=i,this.handleContextLostBound=this.handleContextLost.bind(this),this.handleContextRestoredBound=this.handleContextRestored.bind(this),this.canvas.addEventListener("webglcontextlost",this.handleContextLostBound,!1),this.canvas.addEventListener("webglcontextrestored",this.handleContextRestoredBound,!1),this.initGL()}initGL(){this.hasTextureData={};let t=this.gl,e=null;t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),this.vertexBuffer=t.createBuffer();let i=new Float32Array([0,0,0,1,1,0,1,1]);t.bindBuffer(t.ARRAY_BUFFER,this.vertexBuffer),t.bufferData(t.ARRAY_BUFFER,i,t.STATIC_DRAW),this.program=this.createProgram(s.SHADER.VERTEX_IDENTITY,s.SHADER.FRAGMENT_YCRCB_TO_RGBA),e=t.getAttribLocation(this.program,"vertex"),t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),this.textureY=this.createTexture(0,"textureY"),this.textureCb=this.createTexture(1,"textureCb"),this.textureCr=this.createTexture(2,"textureCr"),this.loadingProgram=this.createProgram(s.SHADER.VERTEX_IDENTITY,s.SHADER.FRAGMENT_LOADING),e=t.getAttribLocation(this.loadingProgram,"vertex"),t.enableVertexAttribArray(e),t.vertexAttribPointer(e,2,t.FLOAT,!1,0,0),this.shouldCreateUnclampedViews=!this.allowsClampedTextureData()}handleContextLost(t){t.preventDefault()}handleContextRestored(t){this.initGL()}destroy(){let t=this.gl;this.deleteTexture(t.TEXTURE0,this.textureY),this.deleteTexture(t.TEXTURE1,this.textureCb),this.deleteTexture(t.TEXTURE2,this.textureCr),t.useProgram(null),t.deleteProgram(this.program),t.deleteProgram(this.loadingProgram),t.bindBuffer(t.ARRAY_BUFFER,null),t.deleteBuffer(this.vertexBuffer),this.canvas.removeEventListener("webglcontextlost",this.handleContextLostBound,!1),this.canvas.removeEventListener("webglcontextrestored",this.handleContextRestoredBound,!1),this.ownsCanvasElement&&this.canvas.remove()}resize(t,e){this.width=t|0,this.height=e|0,this.canvas.width=this.width,this.canvas.height=this.height,this.gl.useProgram(this.program);let i=this.width+15>>4<<4;this.gl.viewport(0,0,i,this.height)}createTexture(t,e){let i=this.gl,n=i.createTexture();return i.bindTexture(i.TEXTURE_2D,n),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),i.uniform1i(i.getUniformLocation(this.program,e),t),n}createProgram(t,e){let i=this.gl,n=i.createProgram();return i.attachShader(n,this.compileShader(i.VERTEX_SHADER,t)),i.attachShader(n,this.compileShader(i.FRAGMENT_SHADER,e)),i.linkProgram(n),i.useProgram(n),n}compileShader(t,e){var i;let n=this.gl,r=n.createShader(t);if(n.shaderSource(r,e),n.compileShader(r),!n.getShaderParameter(r,n.COMPILE_STATUS))throw new Error((i=n.getShaderInfoLog(r))!==null&&i!==void 0?i:"Shader compile error");return r}allowsClampedTextureData(){let t=this.gl,e=t.createTexture();return t.bindTexture(t.TEXTURE_2D,e),t.texImage2D(t.TEXTURE_2D,0,t.LUMINANCE,1,1,0,t.LUMINANCE,t.UNSIGNED_BYTE,new Uint8ClampedArray([0])),t.getError()===0}renderProgress(t){let e=this.gl;e.useProgram(this.loadingProgram);let i=e.getUniformLocation(this.loadingProgram,"progress");e.uniform1f(i,t),e.drawArrays(e.TRIANGLE_STRIP,0,4)}render(t,e,i,n){if(!this.enabled)return;let r=this.gl,o=this.width+15>>4<<4,a=this.height,l=o>>1,c=a>>1;n&&this.shouldCreateUnclampedViews&&(t=new Uint8Array(t.buffer),e=new Uint8Array(e.buffer),i=new Uint8Array(i.buffer)),r.useProgram(this.program),this.updateTexture(r.TEXTURE0,this.textureY,o,a,t),this.updateTexture(r.TEXTURE1,this.textureCb,l,c,e),this.updateTexture(r.TEXTURE2,this.textureCr,l,c,i),r.drawArrays(r.TRIANGLE_STRIP,0,4)}updateTexture(t,e,i,n,r){let o=this.gl;o.activeTexture(t),o.bindTexture(o.TEXTURE_2D,e),this.hasTextureData[t]?o.texSubImage2D(o.TEXTURE_2D,0,0,0,i,n,o.LUMINANCE,o.UNSIGNED_BYTE,r):(this.hasTextureData[t]=!0,o.texImage2D(o.TEXTURE_2D,0,o.LUMINANCE,i,n,0,o.LUMINANCE,o.UNSIGNED_BYTE,r))}deleteTexture(t,e){let i=this.gl;i.activeTexture(t),i.bindTexture(i.TEXTURE_2D,null),i.deleteTexture(e)}static IsSupported(){try{if(!window.WebGLRenderingContext)return!1;let t=document.createElement("canvas");return!!(t.getContext("webgl")||t.getContext("experimental-webgl"))}catch{return!1}}};Ts.SHADER={FRAGMENT_YCRCB_TO_RGBA:["precision mediump float;","uniform sampler2D textureY;","uniform sampler2D textureCb;","uniform sampler2D textureCr;","varying vec2 texCoord;","mat4 rec601 = mat4(","1.16438,  0.00000,  1.59603, -0.87079,","1.16438, -0.39176, -0.81297,  0.52959,","1.16438,  2.01723,  0.00000, -1.08139,","0, 0, 0, 1",");","void main() {","float y = texture2D(textureY, texCoord).r;","float cb = texture2D(textureCb, texCoord).r;","float cr = texture2D(textureCr, texCoord).r;","gl_FragColor = vec4(y, cr, cb, 1.0) * rec601;","}"].join(`
`),FRAGMENT_LOADING:["precision mediump float;","uniform float progress;","varying vec2 texCoord;","void main() {","float c = ceil(progress-(1.0-texCoord.y));","gl_FragColor = vec4(c,c,c,1);","}"].join(`
`),VERTEX_IDENTITY:["attribute vec2 vertex;","varying vec2 texCoord;","void main() {","texCoord = vertex;","gl_Position = vec4((vertex * 2.0 - 1.0) * vec2(1, -1), 0.0, 1.0);","}"].join(`
`)};var Io=class{constructor(t,e){this.socket=null,this.streaming=!0,this.callbacks={connect:[],data:[]},this.destination=null,this.completed=!1,this.established=!1,this.progress=0,this.reconnectTimeoutId=0,this.url=t,this.options=e,this.reconnectInterval=e.reconnectInterval!==void 0?e.reconnectInterval:5,this.shouldAttemptReconnect=!!this.reconnectInterval,this.onEstablishedCallback=e.onSourceEstablished,this.onCompletedCallback=e.onSourceCompleted}connect(t){this.destination=t}destroy(){var t;clearTimeout(this.reconnectTimeoutId),this.shouldAttemptReconnect=!1,(t=this.socket)===null||t===void 0||t.close()}start(){this.shouldAttemptReconnect=!!this.reconnectInterval,this.progress=0,this.established=!1,this.options.protocols?this.socket=new WebSocket(this.url,this.options.protocols):this.socket=new WebSocket(this.url),this.socket.binaryType="arraybuffer",this.socket.onmessage=t=>this.onMessage(t),this.socket.onopen=()=>this.onOpen(),this.socket.onerror=()=>this.onClose(),this.socket.onclose=()=>this.onClose()}resume(t){}onOpen(){this.progress=1}onClose(){this.shouldAttemptReconnect&&(clearTimeout(this.reconnectTimeoutId),this.reconnectTimeoutId=setTimeout(()=>{this.start()},this.reconnectInterval*1e3))}onMessage(t){let e=!this.established;this.established=!0,e&&this.onEstablishedCallback&&this.onEstablishedCallback(this),this.destination&&this.destination.write(t.data)}};var br=class{constructor(t,e){if(this.paused=!0,this.unpauseOnShow=!1,this.wantsToPlay=!1,this.isPlaying=!1,this.animationId=null,this.startTime=0,this.options=e||{},e.createRenderer){let i=e.onStreamStateChange;e.onStreamStateChange=n=>{var r,o;(o=(r=this.renderer)===null||r===void 0?void 0:r.setStreamState)===null||o===void 0||o.call(r,n.state),i?.(n)}}e.source?(this.source=new e.source(t,e),e.streaming=!!this.source.streaming):t.match(/^wss?:\/\//)?(this.source=new Io(t,e),e.streaming=!0):e.streaming?(this.source=new Zn(t,e),e.streaming=!0):e.progressive!==!1?(this.source=new Ao(t,e),e.streaming=!1):(this.source=new Co(t,e),e.streaming=!1),this.maxAudioLag=e.maxAudioLag||.25,this.loop=e.loop!==!1,this.autoplay=!!e.autoplay||!!e.streaming,this.demuxer=new Kn(e),this.source.connect(this.demuxer),e.video!==!1&&(this.video=new fe(e),this.renderer=e.createRenderer?e.createRenderer(e):!e.disableGl&&Ts.IsSupported()?new Ts(e):new Ro(e),this.demuxer.connect(Kn.STREAM.VIDEO_1,this.video),this.video.connect(this.renderer)),e.audio!==!1&&ws.IsSupported()&&(this.audio=new ae(e),this.audioOut=new ws(e),this.demuxer.connect(Kn.STREAM.AUDIO_1,this.audio),this.audio.connect(this.audioOut)),this.paused=!0,this.unpauseOnShow=!1,this.visibilityBound=()=>this.showHide(),e.pauseWhenHidden!==!1&&document.addEventListener("visibilitychange",this.visibilityBound),this.startLoading()}get currentTime(){return this.getCurrentTime()}set currentTime(t){this.setCurrentTime(t)}get volume(){return this.getVolume()}set volume(t){this.setVolume(t)}startLoading(){this.source.start(),this.autoplay&&this.play()}showHide(){document.visibilityState==="hidden"?(this.unpauseOnShow=this.wantsToPlay,this.pause()):this.unpauseOnShow&&this.play()}play(){this.animationId||(this.animationId=requestAnimationFrame(()=>this.update()),this.wantsToPlay=!0,this.paused=!1)}pause(){this.paused||(this.animationId!==null&&cancelAnimationFrame(this.animationId),this.animationId=null,this.wantsToPlay=!1,this.isPlaying=!1,this.paused=!0,this.audio&&this.audio.canPlay&&(this.audioOut.stop(),this.seek(this.currentTime)),this.options.onPause&&this.options.onPause(this))}getVolume(){return this.audioOut?this.audioOut.volume:0}setVolume(t){this.audioOut&&(this.audioOut.volume=t)}stop(){this.pause(),this.seek(0),this.video&&this.options.decodeFirstFrame!==!1&&this.video.decode()}destroy(){var t,e;this.pause(),document.removeEventListener("visibilitychange",this.visibilityBound),(e=(t=this.source).destroy)===null||e===void 0||e.call(t),this.video&&this.video.destroy(),this.renderer&&this.renderer.destroy(),this.audio&&this.audio.destroy(),this.audioOut&&this.audioOut.destroy()}seek(t){let e=this.audio&&this.audio.canPlay?this.audio.startTime:this.video.startTime;this.video&&this.video.seek(t+e),this.audio&&this.audio.seek(t+e),this.startTime=Fe()-t}getCurrentTime(){return this.audio&&this.audio.canPlay?this.audio.currentTime-this.audio.startTime:this.video.currentTime-this.video.startTime}setCurrentTime(t){this.seek(t)}update(){if(this.animationId=requestAnimationFrame(()=>this.update()),!this.source.established){this.renderer&&this.renderer.renderProgress(this.source.progress);return}this.isPlaying||(this.isPlaying=!0,this.startTime=Fe()-this.currentTime,this.options.onPlay&&this.options.onPlay(this)),this.options.streaming?this.updateForStreaming():this.updateForStaticFile()}updateForStreaming(){if(this.video&&this.video.decode(),this.audio){let t=!1;do this.audioOut.enqueuedTime>this.maxAudioLag&&(this.audioOut.resetEnqueuedTime(),this.audioOut.enabled=!1),t=this.audio.decode();while(t);this.audioOut.enabled=!0}}nextFrame(){return this.source.established&&this.video?this.video.decode():!1}updateForStaticFile(){let t=!1,e=0;if(this.audio&&this.audio.canPlay){for(;!t&&this.audio.decodedTime-this.audio.currentTime<.25;)t=!this.audio.decode();this.video&&this.video.currentTime<this.audio.currentTime&&(t=!this.video.decode()),e=this.demuxer.currentTime-this.audio.currentTime}else if(this.video){let i=Fe()-this.startTime+this.video.startTime,n=1/this.video.frameRate,r=i-this.video.currentTime;this.video&&r>0&&(r>n*2&&(this.startTime+=r),t=!this.video.decode()),e=this.demuxer.currentTime-i}this.source.resume(e),t&&this.source.completed?this.loop?this.seek(0):(this.pause(),this.options.onEnded&&this.options.onEnded(this)):t&&this.options.onStalled&&this.options.onStalled(this)}};var Kp="dreame_vacuum_3d",Zl=3,$p=30,jp=100;function Jp(s){let t=Number(/HTTP (\d+)/.exec(String(s?.message??s??""))?.[1]);return t===403?"cameraOff":t===502?"cameraNoStream":t===404?"cameraNotValetudo":"cameraLost"}var Po=class{constructor(t,{hass:e,entity:i,t:n,onToggle:r,marks:o,margins:a,createPlayer:l}){this._hass=e,this._entity=i,this._t=n,this._onToggle=r??(()=>{}),this._createPlayer=l??((u,d)=>new br(u,{source:Zn,...d})),this._marks=o??null,this._margins=a??null,this.open=!1,this.expanded=!1,this.showMarks=!!o,this._marksTimer=0,this._onScreen=!0,this._player=null,this._timer=0,this._retry=Zl,this._run=0;let c=document.createElement("div");c.className="cam",c.hidden=!0,c.innerHTML=`
      <canvas width="640" height="480" role="img"></canvas>
      <canvas class="cam-marks" width="640" height="480" aria-hidden="true"></canvas>
      <div class="cam-msg" role="status"></div>
      <div class="cam-bar">
        <span class="cam-live"></span>
        <button type="button" data-cam="marks" aria-pressed="false"></button>
        <button type="button" data-cam="margins" aria-pressed="false"></button>
        <button type="button" data-cam="expand"></button>
        <button type="button" data-cam="close"></button>
      </div>`,t.append(c),this.el=c,this._canvas=c.querySelector("canvas"),this._marksCtx=c.querySelector(".cam-marks").getContext("2d"),this._msg=c.querySelector(".cam-msg"),this._live=c.querySelector(".cam-live"),c.querySelector('[data-cam="close"]').addEventListener("click",()=>this.toggle(!1)),c.querySelector('[data-cam="expand"]').addEventListener("click",()=>this.setExpanded(!this.expanded)),c.querySelector('[data-cam="marks"]').addEventListener("click",()=>this.setShowMarks(!this.showMarks)),c.querySelector('[data-cam="margins"]').addEventListener("click",()=>{this._margins?.set(!this._margins.shown()),this._paintMarks(),this.render()}),this._canvas.addEventListener("dblclick",()=>this.setExpanded(!this.expanded)),this._onVisibility=()=>this._update(),document.addEventListener("visibilitychange",this._onVisibility),this.render()}toggle(t=!this.open){t!==this.open&&(this.open=t,t||(this.expanded=!1),this._retry=Zl,this._onToggle(t),this._update())}setExpanded(t){this.expanded=t,this.render()}setShowMarks(t){this.showMarks=t&&!!this._marks,this._paintMarks(),this.render()}setOnScreen(t){this._onScreen=t,this._update()}restart(){this._stop(),this._update()}dispose(){this._stop(),document.removeEventListener("visibilitychange",this._onVisibility),this.el.remove()}render(){this.el.hidden=!this.open,this.el.dataset.expanded=String(this.expanded),this._live.textContent=this._t("cameraLive");let t=this.el.querySelector('[data-cam="expand"]');t.textContent=this.expanded?"\u2921":"\u2922",t.title=this._t(this.expanded?"cameraShrink":"cameraExpand"),t.setAttribute("aria-label",t.title);let e=this.el.querySelector('[data-cam="close"]');e.textContent="\u2715",e.title=this._t("close"),e.setAttribute("aria-label",e.title);let i=this.el.querySelector('[data-cam="marks"]');i.hidden=!this._marks,i.textContent="\u25CE",i.setAttribute("aria-pressed",String(this.showMarks)),i.setAttribute("aria-label",this._t("cameraMarks")),i.title=this._t("cameraMarks");let n=this.el.querySelector('[data-cam="margins"]');n.hidden=!this._margins||!this.showMarks,n.textContent="\u229A",n.setAttribute("aria-pressed",String(!!this._margins?.shown())),n.setAttribute("aria-label",this._t("cameraMargins")),n.title=this._t("cameraMargins"),this._canvas.setAttribute("aria-label",this._t("camera"))}get streaming(){return!!this._player}_wanted(){return this.open&&this._onScreen&&document.visibilityState!=="hidden"&&!!this._entity()}_update(){this.render(),this._wanted()?!this._player&&!this._timer&&!this._starting&&this._start():this._stop()}_setState(t,e=""){this.el.dataset.state=t,this._msg.textContent=e,this._msg.hidden=!e}async _start(){let t=++this._run;this._starting=!0,this._setState("connecting",this._t("cameraConnecting"));let e;try{e=(await this._hass().callWS({type:"auth/sign_path",path:`/api/${Kp}/camera/${this._entity()}`,expires:30})).path}catch(n){this._starting=!1,t===this._run&&this._failed(n);return}if(this._starting=!1,t!==this._run||!this._wanted())return;let i=!0;this._player=this._createPlayer(e,{canvas:this._canvas,audio:!1,autoplay:!0,decodeFirstFrame:!1,pauseWhenHidden:!1,reconnectInterval:0,videoWidth:640,videoHeight:480,onVideoDecode:()=>{!i||t!==this._run||(i=!1,this._retry=Zl,this._setState("live"),clearInterval(this._marksTimer),this._marksTimer=setInterval(()=>this._paintMarks(),jp))},onStreamStateChange:n=>{t===this._run&&(n.state==="error"||n.state==="closed")&&this._failed(n.lastError)}})}_failed(t){let e=Jp(t),i=++this._run;this._starting=!1,this._stopPlayer(),this._setState("error",this._t(e)),!(!this._wanted()||e==="cameraOff"||e==="cameraNotValetudo")&&(this._timer=setTimeout(()=>{this._timer=0,i===this._run&&this._update()},this._retry*1e3),this._retry=Math.min(this._retry*2,$p))}_paintMarks(){let t=this._marksCtx;(!this.showMarks||!this._player||this.el.dataset.state!=="live"||!this._marks?.(t))&&t.clearRect(0,0,t.canvas.width,t.canvas.height)}_stopPlayer(){clearInterval(this._marksTimer),this._marksTimer=0,this._marksCtx.clearRect(0,0,this._marksCtx.canvas.width,this._marksCtx.canvas.height);let t=this._player;this._player=null;try{t?.destroy()}catch{}}_stop(){this._run++,clearTimeout(this._timer),this._timer=0,this._starting=!1,this._stopPlayer()}};function Lo(s=[],t=[]){let e=new Map;for(let i of s){let n=1/0;for(let r of t){let o=r.points??[];for(let a=0;a<o.length;a++){let l=o[a],c=o[a+1]??l;n=Math.min(n,Qp(i.x,i.y,l[0],l[1],c[0],c[1]))}}n<=1500&&e.set(i,Math.max(0,n-175))}return e}function Qp(s,t,e,i,n,r){let o=n-e,a=r-i,l=o*o+a*a,c=l?Math.max(0,Math.min(1,((s-e)*o+(t-i)*a)/l)):0;return Math.hypot(s-(e+c*o),t-(i+c*a))}var Kl={m:1,cm:.01,mm:.001,in:.0254,ft:.3048},Lu=["textured","futuristic"],$l=s=>s*Math.PI/180;function Du(s,t,e){if(s==null||s==="")return t;let i=Number(s);if(!Number.isFinite(i))throw new Error(`"${e}" must be a number`);return i}function Ou(s){if(!s)return null;if(typeof s!="object")throw new Error('"model" must be an object');if(!s.url||typeof s.url!="string")throw new Error('"model.url" must be the URL of a .glb or .gltf file');let t=s.units??"m";if(!(t in Kl))throw new Error(`"model.units" must be one of: ${Object.keys(Kl).join(", ")}`);let e=s.up??"y";if(e!=="y"&&e!=="z")throw new Error('"model.up" must be y or z');let i=Array.isArray(s.dock?.position)?s.dock.position.map(Number):[];if(i.length!==3||!i.every(Number.isFinite))throw new Error('"model.dock.position" must be where the dock is in the model, like [1.2, 0, 4.5]');let n=Du(s.opacity,1,"model.opacity");if(n<=0||n>1)throw new Error('"model.opacity" must be between 0 and 1');let r=s.style??"textured";if(!Lu.includes(r))throw new Error(`"model.style" must be one of: ${Lu.join(", ")}`);return{url:s.url,scale:Kl[t],upRotX:e==="z"?-Math.PI/2:0,opacity:n,style:r,color:s.color?String(s.color):null,dock:{position:i,heading:Du(s.dock.heading,0,"model.dock.heading")}}}var Nu=s=>Math.atan2(Math.cos($l(s)),-Math.sin($l(s)));function Uu(s,t){let[e,i,n]=s,[r,o,a]=t?t.dock.position:[e/1e3,0,-i/1e3],l=t?$l(t.dock.heading)-Nu(n):0,c=Math.cos(l),u=Math.sin(l);return{floor:o,point(d,h){let f=(d-e)/1e3,p=-(h-i)/1e3;return[r+f*c+p*u,a-f*u+p*c]},toMap(d,h){let f=d-r,p=h-a;return[e+1e3*(f*c-p*u),i-1e3*(f*u+p*c)]},heading:d=>Nu(d)+l}}function Mr(s){let t=new Map;for(let a=0;a+2<s.length;a+=3){let[l,c,u]=[s[a],s[a+1],s[a+2]];t.has(c)||t.set(c,[]),t.get(c).push([l,l+u])}let e=[],i=new Map,n=null,r=[...t.keys()].sort((a,l)=>a-l),o=(a,l)=>{for(let[c,u]of i)if(!a.has(c)){let[d,h]=c.split(",").map(Number);e.push([d,u,h,l]),i.delete(c)}};for(let a of r){n!==null&&a!==n+1&&o(new Set,n+1);let l=new Set(t.get(a).map(([c,u])=>`${c},${u}`));o(l,a);for(let c of l)i.has(c)||i.set(c,a);n=a}return n!==null&&o(new Set,n+1),e}function $n(s,t,e){let{left:i,top:n,size:r}=s.grid,o=Math.floor((t-i)/r),a=Math.floor((e-n)/r);for(let[l,c]of Object.entries(s.cells))if(s.rooms[l]){for(let u=0;u+2<c.length;u+=3)if(c[u+1]===a&&o>=c[u]&&o<c[u]+c[u+2])return Number(l)}return null}function jl(s,t){let e=Object.entries(s??{});return t.map(i=>{let n=typeof i=="number"?e.find(([r])=>Number(r)===i):e.find(([,r])=>r.name?.trim().toLowerCase()===i.trim().toLowerCase());return n?Number(n[0]):null})}function Fu(s,t){let e=s.slice(1).map(([o,a],l)=>Math.hypot(o-s[l][0],a-s[l][1])),i=Math.min(1,Math.max(0,t))*e.reduce((o,a)=>o+a,0);for(let o=0;o<e.length;o++){if(!e[o])continue;let[a,l]=s[o],[c,u]=s[o+1];if(i<=e[o]||o===e.length-1){let d=Math.min(1,i/e[o]);return{x:a+(c-a)*d,z:l+(u-l)*d,dir:Math.atan2(c-a,u-l)}}i-=e[o]}let[n,r]=s.at(-1);return{x:n,z:r,dir:null}}function Bu(s,t){let e=[...s??[]];for(let{joins:i,...n}of t){let r=e.at(-1);i&&r?e[e.length-1]={...r,points:[...r.points,...n.points]}:e.push(n)}return e}var Bn={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},kn={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Ad=0,Uc=1,Cd=2;var eo=1,Rd=2,or=3,pi=0,Ve=1,$e=2,us=0,zn=1,ds=2,Fc=3,Bc=4,Id=5;var fs=100,Pd=101,Ld=102,Dd=103,Nd=104,Od=200,Ud=201,Fd=202,Bd=203,kc=204,zc=205,kd=206,zd=207,Hd=208,Vd=209,Gd=210,Wd=211,Xd=212,qd=213,Yd=214,ca=0,ha=1,ua=2,Vs=3,da=4,fa=5,Gs=6,pa=7,Da=0,Zd=1,Kd=2,Yi=0,Hc=1,Vc=2,Gc=3,Wc=4,Xc=5,qc=6,Yc=7,Sc="attached",$d="detached",Zc=300,ps=301,ar=302,Na=303,Oa=304,Ln=1e3,Mi=1001,Ws=1002,ye=1003,Ua=1004;var ms=1005;var Ae=1006,lr=1007;var wi=1008;var li=1009,Kc=1010,$c=1011,cr=1012,Fa=1013,Li=1014,mi=1015,Di=1016,Ba=1017,ka=1018,gs=1020,jc=35902,Jc=35899,Qc=1021,th=1022,Ti=1023,dn=1026,Mn=1027,za=1028,Ha=1029,Hn=1030,Va=1031;var Ga=1033,io=33776,no=33777,so=33778,ro=33779,Wa=35840,Xa=35841,qa=35842,Ya=35843,Za=36196,Ka=37492,$a=37496,ja=37488,Ja=37489,oo=37490,Qa=37491,tl=37808,el=37809,il=37810,nl=37811,sl=37812,rl=37813,ol=37814,al=37815,ll=37816,cl=37817,hl=37818,ul=37819,dl=37820,fl=37821,pl=36492,ml=36494,gl=36495,_l=36283,xl=36284,ao=36285,yl=36286;var is=2300,ns=2301,aa=2302,wc=2303,Tc=2400,Ec=2401,Ac=2402,jd=2500;var eh=0,lo=1,hr=2,Jd=3200;var co=0,Qd=1,Sn="",xe="srgb",ti="srgb-linear",Dr="linear",Jt="srgb";var la=7680;var tf=519,ef=512,nf=513,sf=514,ih=515,rf=516,of=517,nh=518,sh=519,rh=35044;var oh="300 es",Si=2e3,Xs=2001;function tm(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function em(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function qs(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function af(){let s=qs("canvas");return s.style.display="block",s}var ku={},Ys=null;function Nr(...s){let t="THREE."+s.shift();Ys?Ys("log",t,...s):console.log(t,...s)}function lf(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function wt(...s){s=lf(s);let t="THREE."+s.shift();if(Ys)Ys("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Pt(...s){s=lf(s);let t="THREE."+s.shift();if(Ys)Ys("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function es(...s){let t=s.join(" ");t in ku||(ku[t]=!0,wt(...s))}function cf(s,t,e){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var hf={[ca]:ca,[ua]:Gs,[da]:da,[Vs]:fa,[ha]:ha,[Gs]:ua,[pa]:pa,[fa]:Vs},Pi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let n=i[t];if(n!==void 0){let r=n.indexOf(e);r!==-1&&n.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let n=i.slice(0);for(let r=0,o=n.length;r<o;r++)n[r].call(this,t);t.target=null}}},Xe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],zu=1234567,zs=Math.PI/180,ss=180/Math.PI;function Zi(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Xe[s&255]+Xe[s>>8&255]+Xe[s>>16&255]+Xe[s>>24&255]+"-"+Xe[t&255]+Xe[t>>8&255]+"-"+Xe[t>>16&15|64]+Xe[t>>24&255]+"-"+Xe[e&63|128]+Xe[e>>8&255]+"-"+Xe[e>>16&255]+Xe[e>>24&255]+Xe[i&255]+Xe[i>>8&255]+Xe[i>>16&255]+Xe[i>>24&255]).toLowerCase()}function Gt(s,t,e){return Math.max(t,Math.min(e,s))}function ah(s,t){return(s%t+t)%t}function im(s,t,e,i,n){return i+(s-t)*(n-i)/(e-t)}function nm(s,t,e){return s!==t?(e-s)/(t-s):0}function Lr(s,t,e){return(1-e)*s+e*t}function sm(s,t,e,i){return Lr(s,t,1-Math.exp(-e*i))}function rm(s,t=1){return t-Math.abs(ah(s,t*2)-t)}function om(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function am(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function lm(s,t){return s+Math.floor(Math.random()*(t-s+1))}function cm(s,t){return s+Math.random()*(t-s)}function hm(s){return s*(.5-Math.random())}function um(s){s!==void 0&&(zu=s);let t=zu+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function dm(s){return s*zs}function fm(s){return s*ss}function pm(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function mm(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function lh(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function gm(s,t,e,i,n){let r=Math.cos,o=Math.sin,a=r(e/2),l=o(e/2),c=r((t+i)/2),u=o((t+i)/2),d=r((t-i)/2),h=o((t-i)/2),f=r((i-t)/2),p=o((i-t)/2);switch(n){case"XYX":s.set(a*u,l*d,l*h,a*c);break;case"YZY":s.set(l*h,a*u,l*d,a*c);break;case"ZXZ":s.set(l*d,l*h,a*u,a*c);break;case"XZX":s.set(a*u,l*p,l*f,a*c);break;case"YXY":s.set(l*f,a*u,l*p,a*c);break;case"ZYZ":s.set(l*p,l*f,a*u,a*c);break;default:wt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+n)}}function vl(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function ch(s,t){if(t.constructor===Float32Array)return s;let e=vl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function hh(s,t){if(t.constructor===Float32Array)return s;let e=vl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var ur={DEG2RAD:zs,RAD2DEG:ss,generateUUID:Zi,clamp:Gt,euclideanModulo:ah,mapLinear:im,inverseLerp:nm,lerp:Lr,damp:sm,pingpong:rm,smoothstep:om,smootherstep:am,randInt:lm,randFloat:cm,randFloatSpread:hm,seededRandom:um,degToRad:dm,radToDeg:fm,isPowerOfTwo:pm,ceilPowerOfTwo:mm,floorPowerOfTwo:lh,setQuaternionFromProperEuler:gm,normalize:hh,denormalize:ch},mh=class mh{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Gt(this.x,t.x,e.x),this.y=Gt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Gt(this.x,t,e),this.y=Gt(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Gt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Gt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),n=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*n+t.x,this.y=r*n+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};mh.prototype.isVector2=!0;var St=mh,Ye=class{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,r,o,a){let l=i[n+0],c=i[n+1],u=i[n+2],d=i[n+3],h=r[o+0],f=r[o+1],p=r[o+2],_=r[o+3];if(d!==_||l!==h||c!==f||u!==p){let m=l*h+c*f+u*p+d*_;m<0&&(h=-h,f=-f,p=-p,_=-_,m=-m);let g=1-a;if(m<.9995){let y=Math.acos(m),S=Math.sin(y);g=Math.sin(g*y)/S,a=Math.sin(a*y)/S,l=l*g+h*a,c=c*g+f*a,u=u*g+p*a,d=d*g+_*a}else{l=l*g+h*a,c=c*g+f*a,u=u*g+p*a,d=d*g+_*a;let y=1/Math.sqrt(l*l+c*c+u*u+d*d);l*=y,c*=y,u*=y,d*=y}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=d}static multiplyQuaternionsFlat(t,e,i,n,r,o){let a=i[n],l=i[n+1],c=i[n+2],u=i[n+3],d=r[o],h=r[o+1],f=r[o+2],p=r[o+3];return t[e]=a*p+u*d+l*f-c*h,t[e+1]=l*p+u*h+c*d-a*f,t[e+2]=c*p+u*f+a*h-l*d,t[e+3]=u*p-a*d-l*h-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,n=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(i/2),u=a(n/2),d=a(r/2),h=l(i/2),f=l(n/2),p=l(r/2);switch(o){case"XYZ":this._x=h*u*d+c*f*p,this._y=c*f*d-h*u*p,this._z=c*u*p+h*f*d,this._w=c*u*d-h*f*p;break;case"YXZ":this._x=h*u*d+c*f*p,this._y=c*f*d-h*u*p,this._z=c*u*p-h*f*d,this._w=c*u*d+h*f*p;break;case"ZXY":this._x=h*u*d-c*f*p,this._y=c*f*d+h*u*p,this._z=c*u*p+h*f*d,this._w=c*u*d-h*f*p;break;case"ZYX":this._x=h*u*d-c*f*p,this._y=c*f*d+h*u*p,this._z=c*u*p-h*f*d,this._w=c*u*d+h*f*p;break;case"YZX":this._x=h*u*d+c*f*p,this._y=c*f*d+h*u*p,this._z=c*u*p-h*f*d,this._w=c*u*d-h*f*p;break;case"XZY":this._x=h*u*d-c*f*p,this._y=c*f*d-h*u*p,this._z=c*u*p+h*f*d,this._w=c*u*d+h*f*p;break;default:wt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],n=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],u=e[6],d=e[10],h=i+a+d;if(h>0){let f=.5/Math.sqrt(h+1);this._w=.25/f,this._x=(u-l)*f,this._y=(r-c)*f,this._z=(o-n)*f}else if(i>a&&i>d){let f=2*Math.sqrt(1+i-a-d);this._w=(u-l)/f,this._x=.25*f,this._y=(n+o)/f,this._z=(r+c)/f}else if(a>d){let f=2*Math.sqrt(1+a-i-d);this._w=(r-c)/f,this._x=(n+o)/f,this._y=.25*f,this._z=(l+u)/f}else{let f=2*Math.sqrt(1+d-i-a);this._w=(o-n)/f,this._x=(r+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Gt(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,n=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,u=e._w;return this._x=i*u+o*a+n*c-r*l,this._y=n*u+o*l+r*a-i*c,this._z=r*u+o*c+i*l-n*a,this._w=o*u-i*a-n*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(i=-i,n=-n,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),u=Math.sin(c);l=Math.sin(l*c)/u,e=Math.sin(e*c)/u,this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},gh=class gh{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Hu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Hu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*n,this.y=r[1]*e+r[4]*i+r[7]*n,this.z=r[2]*e+r[5]*i+r[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*n+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*n+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*n+r[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,n=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*n-a*i),u=2*(a*e-r*n),d=2*(r*i-o*e);return this.x=e+l*c+o*d-a*u,this.y=i+l*u+a*c-r*d,this.z=n+l*d+r*u-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n,this.y=r[1]*e+r[5]*i+r[9]*n,this.z=r[2]*e+r[6]*i+r[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Gt(this.x,t.x,e.x),this.y=Gt(this.y,t.y,e.y),this.z=Gt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Gt(this.x,t,e),this.y=Gt(this.y,t,e),this.z=Gt(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Gt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,n=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=n*l-r*a,this.y=r*o-i*l,this.z=i*a-n*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Jl.copy(this).projectOnVector(t),this.sub(Jl)}reflect(t){return this.sub(Jl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Gt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};gh.prototype.isVector3=!0;var N=gh,Jl=new N,Hu=new Ye,_h=class _h{constructor(t,e,i,n,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,o,a,l,c)}set(t,e,i,n,r,o,a,l,c){let u=this.elements;return u[0]=t,u[1]=n,u[2]=a,u[3]=e,u[4]=r,u[5]=l,u[6]=i,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],u=i[4],d=i[7],h=i[2],f=i[5],p=i[8],_=n[0],m=n[3],g=n[6],y=n[1],S=n[4],v=n[7],T=n[2],E=n[5],x=n[8];return r[0]=o*_+a*y+l*T,r[3]=o*m+a*S+l*E,r[6]=o*g+a*v+l*x,r[1]=c*_+u*y+d*T,r[4]=c*m+u*S+d*E,r[7]=c*g+u*v+d*x,r[2]=h*_+f*y+p*T,r[5]=h*m+f*S+p*E,r[8]=h*g+f*v+p*x,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8];return e*o*u-e*a*c-i*r*u+i*a*l+n*r*c-n*o*l}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8],d=u*o-a*c,h=a*l-u*r,f=c*r-o*l,p=e*d+i*h+n*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/p;return t[0]=d*_,t[1]=(n*c-u*i)*_,t[2]=(a*i-n*o)*_,t[3]=h*_,t[4]=(u*e-n*l)*_,t[5]=(n*r-a*e)*_,t[6]=f*_,t[7]=(i*l-c*e)*_,t[8]=(o*e-i*r)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+t,-n*c,n*l,-n*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return es("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ql.makeScale(t,e)),this}rotate(t){return es("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ql.makeRotation(-t)),this}translate(t,e){return es("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ql.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};_h.prototype.isMatrix3=!0;var Nt=_h,Ql=new Nt,Vu=new Nt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Gu=new Nt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function _m(){let s={enabled:!0,workingColorSpace:ti,spaces:{},convert:function(n,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Jt&&(n.r=un(n.r),n.g=un(n.g),n.b=un(n.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Jt&&(n.r=Hs(n.r),n.g=Hs(n.g),n.b=Hs(n.b))),n},workingToColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},colorSpaceToWorking:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===Sn?Dr:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,o){return n.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[ti]:{primaries:t,whitePoint:i,transfer:Dr,toXYZ:Vu,fromXYZ:Gu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:xe},outputColorSpaceConfig:{drawingBufferColorSpace:xe}},[xe]:{primaries:t,whitePoint:i,transfer:Jt,toXYZ:Vu,fromXYZ:Gu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:xe}}}),s}var Vt=_m();function un(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Hs(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Es,ma=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Es===void 0&&(Es=qs("canvas")),Es.width=t.width,Es.height=t.height;let n=Es.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=Es}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=qs("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let n=i.getImageData(0,0,t.width,t.height),r=n.data;for(let o=0;o<r.length;o++)r[o]=un(r[o]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(un(e[i]/255)*255):e[i]=un(e[i]);return{data:e,width:t.width,height:t.height}}else return wt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},xm=0,Zs=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xm++}),this.uuid=Zi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let o=0,a=n.length;o<a;o++)n[o].isDataTexture?r.push(tc(n[o].image)):r.push(tc(n[o]))}else r=tc(n);i.url=r}return e||(t.images[this.uuid]=i),i}};function tc(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?ma.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(wt("Texture: Unable to serialize Texture."),{})}var ym=0,ec=new N,Ce=class s extends Pi{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,i=Mi,n=Mi,r=Ae,o=wi,a=Ti,l=li,c=s.DEFAULT_ANISOTROPY,u=Sn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ym++}),this.uuid=Zi(),this.name="",this.source=new Zs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new St(0,0),this.repeat=new St(1,1),this.center=new St(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Nt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ec).x}get height(){return this.source.getSize(ec).y}get depth(){return this.source.getSize(ec).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){wt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){wt(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Zc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ln:t.x=t.x-Math.floor(t.x);break;case Mi:t.x=t.x<0?0:1;break;case Ws:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ln:t.y=t.y-Math.floor(t.y);break;case Mi:t.y=t.y<0?0:1;break;case Ws:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ce.DEFAULT_IMAGE=null;Ce.DEFAULT_MAPPING=Zc;Ce.DEFAULT_ANISOTROPY=1;var xh=class xh{constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*n+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*n+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*n+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*n+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,r,l=t.elements,c=l[0],u=l[4],d=l[8],h=l[1],f=l[5],p=l[9],_=l[2],m=l[6],g=l[10];if(Math.abs(u-h)<.01&&Math.abs(d-_)<.01&&Math.abs(p-m)<.01){if(Math.abs(u+h)<.1&&Math.abs(d+_)<.1&&Math.abs(p+m)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(c+1)/2,v=(f+1)/2,T=(g+1)/2,E=(u+h)/4,x=(d+_)/4,b=(p+m)/4;return S>v&&S>T?S<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(S),n=E/i,r=x/i):v>T?v<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(v),i=E/n,r=b/n):T<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(T),i=x/r,n=b/r),this.set(i,n,r,e),this}let y=Math.sqrt((m-p)*(m-p)+(d-_)*(d-_)+(h-u)*(h-u));return Math.abs(y)<.001&&(y=1),this.x=(m-p)/y,this.y=(d-_)/y,this.z=(h-u)/y,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Gt(this.x,t.x,e.x),this.y=Gt(this.y,t.y,e.y),this.z=Gt(this.z,t.z,e.z),this.w=Gt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Gt(this.x,t,e),this.y=Gt(this.y,t,e),this.z=Gt(this.z,t,e),this.w=Gt(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Gt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};xh.prototype.isVector4=!0;var ne=xh,ga=class extends Pi{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ae,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new ne(0,0,t,e),this.scissorTest=!1,this.viewport=new ne(0,0,t,e),this.textures=[];let n=i.count;for(let r=0;r<n;r++)this.textures[r]=new Ce({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Ae,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,r=this.textures.length;n<r;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let n=Object.assign({},t.textures[e].image);this.textures[e].source=new Zs(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ei=class extends ga{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Or=class extends Ce{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=ye,this.minFilter=ye,this.wrapR=Mi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var _a=class extends Ce{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=ye,this.minFilter=ye,this.wrapR=Mi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var La=class La{constructor(t,e,i,n,r,o,a,l,c,u,d,h,f,p,_,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,o,a,l,c,u,d,h,f,p,_,m)}set(t,e,i,n,r,o,a,l,c,u,d,h,f,p,_,m){let g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=n,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=u,g[10]=d,g[14]=h,g[3]=f,g[7]=p,g[11]=_,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new La().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,n=1/As.setFromMatrixColumn(t,0).length(),r=1/As.setFromMatrixColumn(t,1).length(),o=1/As.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,n=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(n),c=Math.sin(n),u=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let h=o*u,f=o*d,p=a*u,_=a*d;e[0]=l*u,e[4]=-l*d,e[8]=c,e[1]=f+p*c,e[5]=h-_*c,e[9]=-a*l,e[2]=_-h*c,e[6]=p+f*c,e[10]=o*l}else if(t.order==="YXZ"){let h=l*u,f=l*d,p=c*u,_=c*d;e[0]=h+_*a,e[4]=p*a-f,e[8]=o*c,e[1]=o*d,e[5]=o*u,e[9]=-a,e[2]=f*a-p,e[6]=_+h*a,e[10]=o*l}else if(t.order==="ZXY"){let h=l*u,f=l*d,p=c*u,_=c*d;e[0]=h-_*a,e[4]=-o*d,e[8]=p+f*a,e[1]=f+p*a,e[5]=o*u,e[9]=_-h*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let h=o*u,f=o*d,p=a*u,_=a*d;e[0]=l*u,e[4]=p*c-f,e[8]=h*c+_,e[1]=l*d,e[5]=_*c+h,e[9]=f*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let h=o*l,f=o*c,p=a*l,_=a*c;e[0]=l*u,e[4]=_-h*d,e[8]=p*d+f,e[1]=d,e[5]=o*u,e[9]=-a*u,e[2]=-c*u,e[6]=f*d+p,e[10]=h-_*d}else if(t.order==="XZY"){let h=o*l,f=o*c,p=a*l,_=a*c;e[0]=l*u,e[4]=-d,e[8]=c*u,e[1]=h*d+_,e[5]=o*u,e[9]=f*d-p,e[2]=p*d-f,e[6]=a*u,e[10]=_*d+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(vm,t,bm)}lookAt(t,e,i){let n=this.elements;return di.subVectors(t,e),di.lengthSq()===0&&(di.z=1),di.normalize(),En.crossVectors(i,di),En.lengthSq()===0&&(Math.abs(i.z)===1?di.x+=1e-4:di.z+=1e-4,di.normalize(),En.crossVectors(i,di)),En.normalize(),Do.crossVectors(di,En),n[0]=En.x,n[4]=Do.x,n[8]=di.x,n[1]=En.y,n[5]=Do.y,n[9]=di.y,n[2]=En.z,n[6]=Do.z,n[10]=di.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],u=i[1],d=i[5],h=i[9],f=i[13],p=i[2],_=i[6],m=i[10],g=i[14],y=i[3],S=i[7],v=i[11],T=i[15],E=n[0],x=n[4],b=n[8],R=n[12],C=n[1],P=n[5],U=n[9],V=n[13],I=n[2],H=n[6],G=n[10],z=n[14],Q=n[3],W=n[7],Z=n[11],tt=n[15];return r[0]=o*E+a*C+l*I+c*Q,r[4]=o*x+a*P+l*H+c*W,r[8]=o*b+a*U+l*G+c*Z,r[12]=o*R+a*V+l*z+c*tt,r[1]=u*E+d*C+h*I+f*Q,r[5]=u*x+d*P+h*H+f*W,r[9]=u*b+d*U+h*G+f*Z,r[13]=u*R+d*V+h*z+f*tt,r[2]=p*E+_*C+m*I+g*Q,r[6]=p*x+_*P+m*H+g*W,r[10]=p*b+_*U+m*G+g*Z,r[14]=p*R+_*V+m*z+g*tt,r[3]=y*E+S*C+v*I+T*Q,r[7]=y*x+S*P+v*H+T*W,r[11]=y*b+S*U+v*G+T*Z,r[15]=y*R+S*V+v*z+T*tt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],u=t[2],d=t[6],h=t[10],f=t[14],p=t[3],_=t[7],m=t[11],g=t[15],y=l*f-c*h,S=a*f-c*d,v=a*h-l*d,T=o*f-c*u,E=o*h-l*u,x=o*d-a*u;return e*(_*y-m*S+g*v)-i*(p*y-m*T+g*E)+n*(p*S-_*T+g*x)-r*(p*v-_*E+m*x)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],u=t[10];return e*(o*u-a*c)-i*(r*u-a*l)+n*(r*c-o*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8],d=t[9],h=t[10],f=t[11],p=t[12],_=t[13],m=t[14],g=t[15],y=e*a-i*o,S=e*l-n*o,v=e*c-r*o,T=i*l-n*a,E=i*c-r*a,x=n*c-r*l,b=u*_-d*p,R=u*m-h*p,C=u*g-f*p,P=d*m-h*_,U=d*g-f*_,V=h*g-f*m,I=y*V-S*U+v*P+T*C-E*R+x*b;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/I;return t[0]=(a*V-l*U+c*P)*H,t[1]=(n*U-i*V-r*P)*H,t[2]=(_*x-m*E+g*T)*H,t[3]=(h*E-d*x-f*T)*H,t[4]=(l*C-o*V-c*R)*H,t[5]=(e*V-n*C+r*R)*H,t[6]=(m*v-p*x-g*S)*H,t[7]=(u*x-h*v+f*S)*H,t[8]=(o*U-a*C+c*b)*H,t[9]=(i*C-e*U-r*b)*H,t[10]=(p*E-_*v+g*y)*H,t[11]=(d*v-u*E-f*y)*H,t[12]=(a*R-o*P-l*b)*H,t[13]=(e*P-i*R+n*b)*H,t[14]=(_*S-p*T-m*y)*H,t[15]=(u*T-d*S+h*y)*H,this}scale(t){let e=this.elements,i=t.x,n=t.y,r=t.z;return e[0]*=i,e[4]*=n,e[8]*=r,e[1]*=i,e[5]*=n,e[9]*=r,e[2]*=i,e[6]*=n,e[10]*=r,e[3]*=i,e[7]*=n,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),n=Math.sin(e),r=1-i,o=t.x,a=t.y,l=t.z,c=r*o,u=r*a;return this.set(c*o+i,c*a-n*l,c*l+n*a,0,c*a+n*l,u*a+i,u*l-n*o,0,c*l-n*a,u*l+n*o,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,r,o){return this.set(1,i,r,0,t,1,o,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){let n=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,u=o+o,d=a+a,h=r*c,f=r*u,p=r*d,_=o*u,m=o*d,g=a*d,y=l*c,S=l*u,v=l*d,T=i.x,E=i.y,x=i.z;return n[0]=(1-(_+g))*T,n[1]=(f+v)*T,n[2]=(p-S)*T,n[3]=0,n[4]=(f-v)*E,n[5]=(1-(h+g))*E,n[6]=(m+y)*E,n[7]=0,n[8]=(p+S)*x,n[9]=(m-y)*x,n[10]=(1-(h+_))*x,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){let n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let o=As.set(n[0],n[1],n[2]).length(),a=As.set(n[4],n[5],n[6]).length(),l=As.set(n[8],n[9],n[10]).length();r<0&&(o=-o),Ci.copy(this);let c=1/o,u=1/a,d=1/l;return Ci.elements[0]*=c,Ci.elements[1]*=c,Ci.elements[2]*=c,Ci.elements[4]*=u,Ci.elements[5]*=u,Ci.elements[6]*=u,Ci.elements[8]*=d,Ci.elements[9]*=d,Ci.elements[10]*=d,e.setFromRotationMatrix(Ci),i.x=o,i.y=a,i.z=l,this}makePerspective(t,e,i,n,r,o,a=Si,l=!1){let c=this.elements,u=2*r/(e-t),d=2*r/(i-n),h=(e+t)/(e-t),f=(i+n)/(i-n),p,_;if(l)p=r/(o-r),_=o*r/(o-r);else if(a===Si)p=-(o+r)/(o-r),_=-2*o*r/(o-r);else if(a===Xs)p=-o/(o-r),_=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,r,o,a=Si,l=!1){let c=this.elements,u=2/(e-t),d=2/(i-n),h=-(e+t)/(e-t),f=-(i+n)/(i-n),p,_;if(l)p=1/(o-r),_=o/(o-r);else if(a===Si)p=-2/(o-r),_=-(o+r)/(o-r);else if(a===Xs)p=-1/(o-r),_=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};La.prototype.isMatrix4=!0;var Lt=La,As=new N,Ci=new Lt,vm=new N(0,0,0),bm=new N(1,1,1),En=new N,Do=new N,di=new N,Wu=new Lt,Xu=new Ye,ki=class s{constructor(t=0,e=0,i=0,n=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let n=t.elements,r=n[0],o=n[4],a=n[8],l=n[1],c=n[5],u=n[9],d=n[2],h=n[6],f=n[10];switch(e){case"XYZ":this._y=Math.asin(Gt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Gt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Gt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Gt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Gt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Gt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:wt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Wu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Wu,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Xu.setFromEuler(this),this.setFromQuaternion(Xu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ki.DEFAULT_ORDER="XYZ";var Ks=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Mm=0,qu=new N,Cs=new Ye,sn=new Lt,No=new N,Sr=new N,Sm=new N,wm=new Ye,Yu=new N(1,0,0),Zu=new N(0,1,0),Ku=new N(0,0,1),$u={type:"added"},Tm={type:"removed"},Rs={type:"childadded",child:null},ic={type:"childremoved",child:null},Qt=class s extends Pi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Mm++}),this.uuid=Zi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new N,e=new ki,i=new Ye,n=new N(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new Lt},normalMatrix:{value:new Nt}}),this.matrix=new Lt,this.matrixWorld=new Lt,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ks,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Cs.setFromAxisAngle(t,e),this.quaternion.multiply(Cs),this}rotateOnWorldAxis(t,e){return Cs.setFromAxisAngle(t,e),this.quaternion.premultiply(Cs),this}rotateX(t){return this.rotateOnAxis(Yu,t)}rotateY(t){return this.rotateOnAxis(Zu,t)}rotateZ(t){return this.rotateOnAxis(Ku,t)}translateOnAxis(t,e){return qu.copy(t).applyQuaternion(this.quaternion),this.position.add(qu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Yu,t)}translateY(t){return this.translateOnAxis(Zu,t)}translateZ(t){return this.translateOnAxis(Ku,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(sn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?No.copy(t):No.set(t,e,i);let n=this.parent;this.updateWorldMatrix(!0,!1),Sr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?sn.lookAt(Sr,No,this.up):sn.lookAt(No,Sr,this.up),this.quaternion.setFromRotationMatrix(sn),n&&(sn.extractRotation(n.matrixWorld),Cs.setFromRotationMatrix(sn),this.quaternion.premultiply(Cs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Pt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent($u),Rs.child=t,this.dispatchEvent(Rs),Rs.child=null):Pt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Tm),ic.child=t,this.dispatchEvent(ic),ic.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),sn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),sn.multiply(t.parent.matrixWorld)),t.applyMatrix4(sn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent($u),Rs.child=t,this.dispatchEvent(Rs),Rs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let n=this.children;for(let r=0,o=n.length;r<o;r++)n[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Sr,t,Sm),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Sr,wm,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,n=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*n,r[13]+=i-r[1]*e-r[5]*i-r[9]*n,r[14]+=n-r[2]*e-r[6]*i-r[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(a=>({...a})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));n.material=a}else n.material=r(t.materials,this.material);if(this.children.length>0){n.children=[];for(let a=0;a<this.children.length;a++)n.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];n.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),u=o(t.images),d=o(t.shapes),h=o(t.skeletons),f=o(t.animations),p=o(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),d.length>0&&(i.shapes=d),h.length>0&&(i.skeletons=h),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=n,i;function o(a){let l=[];for(let c in a){let u=a[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Qt.DEFAULT_UP=new N(0,1,0);Qt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Qt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ie=class extends Qt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Em={type:"move"},$s=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ie,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ie,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ie,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let _ of t.hand.values()){let m=e.getJointPose(_,i),g=this._getHandJoint(c,_);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let u=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],h=u.position.distanceTo(d.position),f=.02,p=.005;c.inputState.pinching&&h>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&h<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(a.matrix.fromArray(n.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,n.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(n.linearVelocity)):a.hasLinearVelocity=!1,n.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(n.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Em)))}return a!==null&&(a.visible=n!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new ie;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},uf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},An={h:0,s:0,l:0},Oo={h:0,s:0,l:0};function nc(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var Et=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=xe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Vt.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=Vt.workingColorSpace){return this.r=t,this.g=e,this.b=i,Vt.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=Vt.workingColorSpace){if(t=ah(t,1),e=Gt(e,0,1),i=Gt(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=nc(o,r,t+1/3),this.g=nc(o,r,t),this.b=nc(o,r,t-1/3)}return Vt.colorSpaceToWorking(this,n),this}setStyle(t,e=xe){function i(r){r!==void 0&&parseFloat(r)<1&&wt("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=n[1],a=n[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:wt("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=n[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);wt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=xe){let i=uf[t.toLowerCase()];return i!==void 0?this.setHex(i,e):wt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=un(t.r),this.g=un(t.g),this.b=un(t.b),this}copyLinearToSRGB(t){return this.r=Hs(t.r),this.g=Hs(t.g),this.b=Hs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=xe){return Vt.workingToColorSpace(qe.copy(this),t),Math.round(Gt(qe.r*255,0,255))*65536+Math.round(Gt(qe.g*255,0,255))*256+Math.round(Gt(qe.b*255,0,255))}getHexString(t=xe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Vt.workingColorSpace){Vt.workingToColorSpace(qe.copy(this),e);let i=qe.r,n=qe.g,r=qe.b,o=Math.max(i,n,r),a=Math.min(i,n,r),l,c,u=(a+o)/2;if(a===o)l=0,c=0;else{let d=o-a;switch(c=u<=.5?d/(o+a):d/(2-o-a),o){case i:l=(n-r)/d+(n<r?6:0);break;case n:l=(r-i)/d+2;break;case r:l=(i-n)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=Vt.workingColorSpace){return Vt.workingToColorSpace(qe.copy(this),e),t.r=qe.r,t.g=qe.g,t.b=qe.b,t}getStyle(t=xe){Vt.workingToColorSpace(qe.copy(this),t);let e=qe.r,i=qe.g,n=qe.b;return t!==xe?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(An),this.setHSL(An.h+t,An.s+e,An.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(An),t.getHSL(Oo);let i=Lr(An.h,Oo.h,e),n=Lr(An.s,Oo.s,e),r=Lr(An.l,Oo.l,e);return this.setHSL(i,n,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,n=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*n,this.g=r[1]*e+r[4]*i+r[7]*n,this.b=r[2]*e+r[5]*i+r[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},qe=new Et;Et.NAMES=uf;var rs=class extends Qt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ki,this.environmentIntensity=1,this.environmentRotation=new ki,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Ri=new N,rn=new N,sc=new N,on=new N,Is=new N,Ps=new N,ju=new N,rc=new N,oc=new N,ac=new N,lc=new ne,cc=new ne,hc=new ne,hn=class s{constructor(t=new N,e=new N,i=new N){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),Ri.subVectors(t,e),n.cross(Ri);let r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(t,e,i,n,r){Ri.subVectors(n,e),rn.subVectors(i,e),sc.subVectors(t,e);let o=Ri.dot(Ri),a=Ri.dot(rn),l=Ri.dot(sc),c=rn.dot(rn),u=rn.dot(sc),d=o*c-a*a;if(d===0)return r.set(0,0,0),null;let h=1/d,f=(c*l-a*u)*h,p=(o*u-a*l)*h;return r.set(1-f-p,p,f)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,on)===null?!1:on.x>=0&&on.y>=0&&on.x+on.y<=1}static getInterpolation(t,e,i,n,r,o,a,l){return this.getBarycoord(t,e,i,n,on)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,on.x),l.addScaledVector(o,on.y),l.addScaledVector(a,on.z),l)}static getInterpolatedAttribute(t,e,i,n,r,o){return lc.setScalar(0),cc.setScalar(0),hc.setScalar(0),lc.fromBufferAttribute(t,e),cc.fromBufferAttribute(t,i),hc.fromBufferAttribute(t,n),o.setScalar(0),o.addScaledVector(lc,r.x),o.addScaledVector(cc,r.y),o.addScaledVector(hc,r.z),o}static isFrontFacing(t,e,i,n){return Ri.subVectors(i,e),rn.subVectors(t,e),Ri.cross(rn).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ri.subVectors(this.c,this.b),rn.subVectors(this.a,this.b),Ri.cross(rn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,r){return s.getInterpolation(t,this.a,this.b,this.c,e,i,n,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,n=this.b,r=this.c,o,a;Is.subVectors(n,i),Ps.subVectors(r,i),rc.subVectors(t,i);let l=Is.dot(rc),c=Ps.dot(rc);if(l<=0&&c<=0)return e.copy(i);oc.subVectors(t,n);let u=Is.dot(oc),d=Ps.dot(oc);if(u>=0&&d<=u)return e.copy(n);let h=l*d-u*c;if(h<=0&&l>=0&&u<=0&&l-u>0)return o=l/(l-u),e.copy(i).addScaledVector(Is,o);ac.subVectors(t,r);let f=Is.dot(ac),p=Ps.dot(ac);if(p>=0&&f<=p)return e.copy(r);let _=f*c-l*p;if(_<=0&&c>=0&&p<=0)return a=c/(c-p),e.copy(i).addScaledVector(Ps,a);let m=u*p-f*d;if(m<=0&&d-u>=0&&f-p>=0)return ju.subVectors(r,n),a=(d-u)/(d-u+(f-p)),e.copy(n).addScaledVector(ju,a);let g=1/(m+_+h);return o=_*g,a=h*g,e.copy(i).addScaledVector(Is,o).addScaledVector(Ps,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Ze=class{constructor(t=new N(1/0,1/0,1/0),e=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Ii.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Ii.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Ii.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Ii):Ii.fromBufferAttribute(r,o),Ii.applyMatrix4(t.matrixWorld),this.expandByPoint(Ii);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Uo.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Uo.copy(i.boundingBox)),Uo.applyMatrix4(t.matrixWorld),this.union(Uo)}let n=t.children;for(let r=0,o=n.length;r<o;r++)this.expandByObject(n[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ii),Ii.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(wr),Fo.subVectors(this.max,wr),Ls.subVectors(t.a,wr),Ds.subVectors(t.b,wr),Ns.subVectors(t.c,wr),Cn.subVectors(Ds,Ls),Rn.subVectors(Ns,Ds),jn.subVectors(Ls,Ns);let e=[0,-Cn.z,Cn.y,0,-Rn.z,Rn.y,0,-jn.z,jn.y,Cn.z,0,-Cn.x,Rn.z,0,-Rn.x,jn.z,0,-jn.x,-Cn.y,Cn.x,0,-Rn.y,Rn.x,0,-jn.y,jn.x,0];return!uc(e,Ls,Ds,Ns,Fo)||(e=[1,0,0,0,1,0,0,0,1],!uc(e,Ls,Ds,Ns,Fo))?!1:(Bo.crossVectors(Cn,Rn),e=[Bo.x,Bo.y,Bo.z],uc(e,Ls,Ds,Ns,Fo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ii).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ii).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(an[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),an[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),an[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),an[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),an[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),an[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),an[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),an[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(an),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},an=[new N,new N,new N,new N,new N,new N,new N,new N],Ii=new N,Uo=new Ze,Ls=new N,Ds=new N,Ns=new N,Cn=new N,Rn=new N,jn=new N,wr=new N,Fo=new N,Bo=new N,Jn=new N;function uc(s,t,e,i,n){for(let r=0,o=s.length-3;r<=o;r+=3){Jn.fromArray(s,r);let a=n.x*Math.abs(Jn.x)+n.y*Math.abs(Jn.y)+n.z*Math.abs(Jn.z),l=t.dot(Jn),c=e.dot(Jn),u=i.dot(Jn);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}var Me=new N,ko=new St,Am=0,_e=class extends Pi{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Am++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=rh,this.updateRanges=[],this.gpuType=mi,this.version=0,this._normalizationScale=t!==void 0?vl(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)ko.fromBufferAttribute(this,e),ko.applyMatrix3(t),this.setXY(e,ko.x,ko.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Me.fromBufferAttribute(this,e),Me.applyMatrix3(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Me.fromBufferAttribute(this,e),Me.applyMatrix4(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Me.fromBufferAttribute(this,e),Me.applyNormalMatrix(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Me.fromBufferAttribute(this,e),Me.transformDirection(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):ch(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):hh(t,this.array)}};var Ur=class extends _e{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Fr=class extends _e{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var ce=class extends _e{constructor(t,e,i){super(new Float32Array(t),e,i)}},Cm=new Ze,Tr=new N,dc=new N,oi=class{constructor(t=new N,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Cm.setFromPoints(t).getCenter(i);let n=0;for(let r=0,o=t.length;r<o;r++)n=Math.max(n,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Tr.subVectors(t,this.center);let e=Tr.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(Tr,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(dc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Tr.copy(t.center).add(dc)),this.expandByPoint(Tr.copy(t.center).sub(dc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Rm=0,bi=new Lt,fc=new Qt,Os=new N,fi=new Ze,Er=new Ze,Be=new N,se=class s extends Pi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Rm++}),this.uuid=Zi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(tm(t)?Fr:Ur)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Nt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return bi.makeRotationFromQuaternion(t),this.applyMatrix4(bi),this}rotateX(t){return bi.makeRotationX(t),this.applyMatrix4(bi),this}rotateY(t){return bi.makeRotationY(t),this.applyMatrix4(bi),this}rotateZ(t){return bi.makeRotationZ(t),this.applyMatrix4(bi),this}translate(t,e,i){return bi.makeTranslation(t,e,i),this.applyMatrix4(bi),this}scale(t,e,i){return bi.makeScale(t,e,i),this.applyMatrix4(bi),this}lookAt(t){return fc.lookAt(t),fc.updateMatrix(),this.applyMatrix4(fc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Os).negate(),this.translate(Os.x,Os.y,Os.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let n=0,r=t.length;n<r;n++){let o=t[n];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ce(i,3))}else{let i=Math.min(t.length,e.count);for(let n=0;n<i;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&wt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ze);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Pt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){let r=e[i];fi.setFromBufferAttribute(r),this.morphTargetsRelative?(Be.addVectors(this.boundingBox.min,fi.min),this.boundingBox.expandByPoint(Be),Be.addVectors(this.boundingBox.max,fi.max),this.boundingBox.expandByPoint(Be)):(this.boundingBox.expandByPoint(fi.min),this.boundingBox.expandByPoint(fi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Pt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new oi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Pt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){let i=this.boundingSphere.center;if(fi.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];Er.setFromBufferAttribute(a),this.morphTargetsRelative?(Be.addVectors(fi.min,Er.min),fi.expandByPoint(Be),Be.addVectors(fi.max,Er.max),fi.expandByPoint(Be)):(fi.expandByPoint(Er.min),fi.expandByPoint(Er.max))}fi.getCenter(i);let n=0;for(let r=0,o=t.count;r<o;r++)Be.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared(Be));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)Be.fromBufferAttribute(a,c),l&&(Os.fromBufferAttribute(t,c),Be.add(Os)),n=Math.max(n,i.distanceToSquared(Be))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&Pt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Pt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,n=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new _e(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(i.count);for(let R=0;R<i.count;R++)a[R]=new N,l[R]=new N;let u=new N,d=new N,h=new N,f=new St,p=new St,_=new St,m=new N,g=new N;function y(R,C,P){c[R]=c[C]=c[P]=1,u.fromBufferAttribute(i,R),d.fromBufferAttribute(i,C),h.fromBufferAttribute(i,P),f.fromBufferAttribute(r,R),p.fromBufferAttribute(r,C),_.fromBufferAttribute(r,P),d.sub(u),h.sub(u),p.sub(f),_.sub(f);let U=1/(p.x*_.y-_.x*p.y);isFinite(U)&&(m.copy(d).multiplyScalar(_.y).addScaledVector(h,-p.y).multiplyScalar(U),g.copy(h).multiplyScalar(p.x).addScaledVector(d,-_.x).multiplyScalar(U),a[R].add(m),a[C].add(m),a[P].add(m),l[R].add(g),l[C].add(g),l[P].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let R=0,C=S.length;R<C;++R){let P=S[R],U=P.start,V=P.count;for(let I=U,H=U+V;I<H;I+=3)y(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let v=new N,T=new N,E=new N,x=new N;function b(R){E.fromBufferAttribute(n,R),x.copy(E);let C=a[R];v.copy(C),v.sub(E.multiplyScalar(E.dot(C))).normalize(),T.crossVectors(x,C);let U=T.dot(l[R])<0?-1:1;o.setXYZW(R,v.x,v.y,v.z,U)}for(let R=0,C=i.count;R<C;++R)c[R]&&b(R);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new _e(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let h=0,f=i.count;h<f;h++)i.setXYZ(h,0,0,0);let n=new N,r=new N,o=new N,a=new N,l=new N,c=new N,u=new N,d=new N;if(t)for(let h=0,f=t.count;h<f;h+=3){let p=t.getX(h+0),_=t.getX(h+1),m=t.getX(h+2);n.fromBufferAttribute(e,p),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,m),u.subVectors(o,r),d.subVectors(n,r),u.cross(d),a.fromBufferAttribute(i,p),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,m),a.add(u),l.add(u),c.add(u),i.setXYZ(p,a.x,a.y,a.z),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let h=0,f=e.count;h<f;h+=3)n.fromBufferAttribute(e,h+0),r.fromBufferAttribute(e,h+1),o.fromBufferAttribute(e,h+2),u.subVectors(o,r),d.subVectors(n,r),u.cross(d),i.setXYZ(h+0,u.x,u.y,u.z),i.setXYZ(h+1,u.x,u.y,u.z),i.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Be.fromBufferAttribute(t,e),Be.normalize(),t.setXYZ(e,Be.x,Be.y,Be.z)}toNonIndexed(){function t(a,l){let c=a.array,u=a.itemSize,d=a.normalized,h=new c.constructor(l.length*u),f=0,p=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?f=l[_]*a.data.stride+a.offset:f=l[_]*u;for(let g=0;g<u;g++)h[p++]=c[f++]}return new _e(h,u,d)}if(this.index===null)return wt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,i=this.index.array,n=this.attributes;for(let a in n){let l=n[a],c=t(l,i);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let u=0,d=c.length;u<d;u++){let h=c[u],f=t(h,i);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let n={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let d=0,h=c.length;d<h;d++){let f=c[d];u.push(f.toJSON(t.data))}u.length>0&&(n[l]=u,r=!0)}r&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let n=t.attributes;for(let c in n){let u=n[c];this.setAttribute(c,u.clone(e))}let r=t.morphAttributes;for(let c in r){let u=[],d=r[c];for(let h=0,f=d.length;h<f;h++)u.push(d[h].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,u=o.length;c<u;c++){let d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},js=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=rh,this.updateRanges=[],this.version=0,this.uuid=Zi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let n=0,r=this.stride;n<r;n++)this.array[t+n]=e.array[i+n];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=Ju(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let i=new this.array.constructor(t.arrayBuffers[e]),n=new this.constructor(i,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=Ju(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function Ju(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=Zi()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}var Qe=new N,Js=class s{constructor(t,e,i,n=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=n,this._normalizationScale=t!==void 0?vl(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)Qe.fromBufferAttribute(this,e),Qe.applyMatrix4(t),this.setXYZ(e,Qe.x,Qe.y,Qe.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Qe.fromBufferAttribute(this,e),Qe.applyNormalMatrix(t),this.setXYZ(e,Qe.x,Qe.y,Qe.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Qe.fromBufferAttribute(this,e),Qe.transformDirection(t),this.setXYZ(e,Qe.x,Qe.y,Qe.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Nr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let n=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[n+r])}return new _e(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new s(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Nr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let n=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[n+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):ch(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):hh(t,this.data.array)}},pc=new N,Im=new N,Pm=new Nt,ke=class{constructor(t=new N(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let n=pc.subVectors(i,e).cross(Im.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let n=t.delta(pc),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(n,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||Pm.getNormalMatrix(t),n=this.coplanarPoint(pc).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Lm=0,ii=class extends Pi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Lm++}),this.uuid=Zi(),this.name="",this.type="Material",this.blending=zn,this.side=pi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=kc,this.blendDst=zc,this.blendEquation=fs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Et(0,0,0),this.blendAlpha=0,this.depthFunc=Vs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=tf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=la,this.stencilZFail=la,this.stencilZPass=la,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){wt(`Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){wt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=n(t.textures),o=n(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Et().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new ke().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new St().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new St().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let n=e.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var ln=new N,mc=new N,zo=new N,Ho=new N,zi=class{constructor(t=new N,e=new N(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ln)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ln.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ln.copy(this.origin).addScaledVector(this.direction,e),ln.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){mc.copy(t).add(e).multiplyScalar(.5),zo.copy(e).sub(t).normalize(),Ho.copy(this.origin).sub(mc);let r=t.distanceTo(e)*.5,o=-this.direction.dot(zo),a=Ho.dot(this.direction),l=-Ho.dot(zo),c=Ho.lengthSq(),u=Math.abs(1-o*o),d,h,f,p;if(u>0)if(d=o*l-a,h=o*a-l,p=r*u,d>=0)if(h>=-p)if(h<=p){let _=1/u;d*=_,h*=_,f=d*(d+o*h+2*a)+h*(o*d+h+2*l)+c}else h=r,d=Math.max(0,-(o*h+a)),f=-d*d+h*(h+2*l)+c;else h=-r,d=Math.max(0,-(o*h+a)),f=-d*d+h*(h+2*l)+c;else h<=-p?(d=Math.max(0,-(-o*r+a)),h=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+h*(h+2*l)+c):h<=p?(d=0,h=Math.min(Math.max(-r,-l),r),f=h*(h+2*l)+c):(d=Math.max(0,-(o*r+a)),h=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+h*(h+2*l)+c);else h=o>0?-r:r,d=Math.max(0,-(o*h+a)),f=-d*d+h*(h+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),n&&n.copy(mc).addScaledVector(zo,h),f}intersectSphere(t,e){if(t.radius<0)return null;ln.subVectors(t.center,this.origin);let i=ln.dot(this.direction),n=ln.dot(ln)-i*i,r=t.radius*t.radius;if(n>r)return null;let o=Math.sqrt(r-n),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,r,o,a,l,c=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,h=this.origin;return c>=0?(i=(t.min.x-h.x)*c,n=(t.max.x-h.x)*c):(i=(t.max.x-h.x)*c,n=(t.min.x-h.x)*c),u>=0?(r=(t.min.y-h.y)*u,o=(t.max.y-h.y)*u):(r=(t.max.y-h.y)*u,o=(t.min.y-h.y)*u),i>o||r>n||((r>i||isNaN(i))&&(i=r),(o<n||isNaN(n))&&(n=o),d>=0?(a=(t.min.z-h.z)*d,l=(t.max.z-h.z)*d):(a=(t.max.z-h.z)*d,l=(t.min.z-h.z)*d),i>l||a>n)||((a>i||i!==i)&&(i=a),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,ln)!==null}intersectTriangle(t,e,i,n,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,u=a.z,d=t.x-o.x,h=t.y-o.y,f=t.z-o.z,p=e.x-o.x,_=e.y-o.y,m=e.z-o.z,g=i.x-o.x,y=i.y-o.y,S=i.z-o.z,v=Math.abs(l),T=Math.abs(c),E=Math.abs(u),x,b,R,C,P,U,V,I,H,G,z,Q;if(v>=T&&v>=E?(R=l,U=d,H=p,Q=g,l>=0?(x=c,b=u,C=h,P=f,V=_,I=m,G=y,z=S):(x=u,b=c,C=f,P=h,V=m,I=_,G=S,z=y)):T>=E?(R=c,U=h,H=_,Q=y,c>=0?(x=u,b=l,C=f,P=d,V=m,I=p,G=S,z=g):(x=l,b=u,C=d,P=f,V=p,I=m,G=g,z=S)):(R=u,U=f,H=m,Q=S,u>=0?(x=l,b=c,C=d,P=h,V=p,I=_,G=g,z=y):(x=c,b=l,C=h,P=d,V=_,I=p,G=y,z=g)),R===0)return null;let W=x/R,Z=b/R,tt=1/R,bt=C-W*U,Ut=P-Z*U,$=V-W*H,pt=I-Z*H,xt=G-W*Q,Ct=z-Z*Q,mt=xt*pt-Ct*$,Bt=bt*Ct-Ut*xt,ve=$*Ut-pt*bt;if(n){if(mt<0||Bt<0||ve<0)return null}else if((mt<0||Bt<0||ve<0)&&(mt>0||Bt>0||ve>0))return null;let It=mt+Bt+ve;if(It===0)return null;let te=tt*(mt*U+Bt*H+ve*Q);return(It>0?te<0:te>0)?null:this.at(te/It,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Kt=class extends ii{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Et(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ki,this.combine=Da,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Qu=new Lt,Qn=new zi,Vo=new oi,td=new N,Go=new N,Wo=new N,Xo=new N,gc=new N,qo=new N,ed=new N,Yo=new N,Dt=class extends Qt{constructor(t=new se,e=new Kt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=n.length;r<o;r++){let a=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let i=this.geometry,n=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(n,t);let a=this.morphTargetInfluences;if(r&&a){qo.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let u=a[l],d=r[l];u!==0&&(gc.fromBufferAttribute(d,t),o?qo.addScaledVector(gc,u):qo.addScaledVector(gc.sub(e),u))}e.add(qo)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Vo.copy(i.boundingSphere),Vo.applyMatrix4(r),Qn.copy(t.ray).recast(t.near),!(Vo.containsPoint(Qn.origin)===!1&&(Qn.intersectSphere(Vo,td)===null||Qn.origin.distanceToSquared(td)>(t.far-t.near)**2))&&(Qu.copy(r).invert(),Qn.copy(t.ray).applyMatrix4(Qu),!(i.boundingBox!==null&&Qn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Qn)))}_computeIntersections(t,e,i){let n,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,d=r.attributes.normal,h=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,_=h.length;p<_;p++){let m=h[p],g=o[m.materialIndex],y=Math.max(m.start,f.start),S=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let v=y,T=S;v<T;v+=3){let E=a.getX(v),x=a.getX(v+1),b=a.getX(v+2);n=Zo(this,g,t,i,c,u,d,E,x,b),n&&(n.faceIndex=Math.floor(v/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{let p=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let m=p,g=_;m<g;m+=3){let y=a.getX(m),S=a.getX(m+1),v=a.getX(m+2);n=Zo(this,o,t,i,c,u,d,y,S,v),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,_=h.length;p<_;p++){let m=h[p],g=o[m.materialIndex],y=Math.max(m.start,f.start),S=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let v=y,T=S;v<T;v+=3){let E=v,x=v+1,b=v+2;n=Zo(this,g,t,i,c,u,d,E,x,b),n&&(n.faceIndex=Math.floor(v/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{let p=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let m=p,g=_;m<g;m+=3){let y=m,S=m+1,v=m+2;n=Zo(this,o,t,i,c,u,d,y,S,v),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}}};function Dm(s,t,e,i,n,r,o,a){let l;if(t.side===Ve?l=i.intersectTriangle(o,r,n,!0,a):l=i.intersectTriangle(n,r,o,t.side===pi,a),l===null)return null;Yo.copy(a),Yo.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Yo);return c<e.near||c>e.far?null:{distance:c,point:Yo.clone(),object:s}}function Zo(s,t,e,i,n,r,o,a,l,c){s.getVertexPosition(a,Go),s.getVertexPosition(l,Wo),s.getVertexPosition(c,Xo);let u=Dm(s,t,e,i,Go,Wo,Xo,ed);if(u){let d=new N;hn.getBarycoord(ed,Go,Wo,Xo,d),n&&(u.uv=hn.getInterpolatedAttribute(n,a,l,c,d,new St)),r&&(u.uv1=hn.getInterpolatedAttribute(r,a,l,c,d,new St)),o&&(u.normal=hn.getInterpolatedAttribute(o,a,l,c,d,new N),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let h={a,b:l,c,normal:new N,materialIndex:0};hn.getNormal(Go,Wo,Xo,h.normal),u.face=h,u.barycoord=d}return u}var Ar=new ne,id=new ne,nd=new ne,Nm=new ne,sd=new Lt,Ko=new N,_c=new oi,rd=new Lt,xc=new zi,Br=class extends Dt{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Sc,this.bindMatrix=new Lt,this.bindMatrixInverse=new Lt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new Ze),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,Ko),this.boundingBox.expandByPoint(Ko)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new oi),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,Ko),this.boundingSphere.expandByPoint(Ko)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){let i=this.material,n=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),_c.copy(this.boundingSphere),_c.applyMatrix4(n),t.ray.intersectsSphere(_c)!==!1&&(rd.copy(n).invert(),xc.copy(t.ray).applyMatrix4(rd),!(this.boundingBox!==null&&xc.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,xc)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new ne,e=this.geometry.attributes.skinWeight;for(let i=0,n=e.count;i<n;i++){t.fromBufferAttribute(e,i);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(i,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Sc?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===$d?this.bindMatrixInverse.copy(this.bindMatrix).invert():wt("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let i=this.skeleton,n=this.geometry;id.fromBufferAttribute(n.attributes.skinIndex,t),nd.fromBufferAttribute(n.attributes.skinWeight,t),e.isVector4?(Ar.copy(e),e.set(0,0,0,0)):(Ar.set(e.x,e.y,e.z,1),e.set(0,0,0)),Ar.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let o=nd.getComponent(r);if(o!==0){let a=id.getComponent(r);sd.multiplyMatrices(i.bones[a].matrixWorld,i.boneInverses[a]),e.addScaledVector(Nm.copy(Ar).applyMatrix4(sd),o)}}return e.isVector4&&(e.w=Ar.w),e.applyMatrix4(this.bindMatrixInverse)}},Qs=class extends Qt{constructor(){super(),this.isBone=!0,this.type="Bone"}},tr=class extends Ce{constructor(t=null,e=1,i=1,n,r,o,a,l,c=ye,u=ye,d,h){super(null,o,a,l,c,u,n,r,d,h),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},od=new Lt,Om=new Lt,kr=class s{constructor(t=[],e=[]){this.uuid=Zi(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){wt("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,n=this.bones.length;i<n;i++)this.boneInverses.push(new Lt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let i=new Lt;this.bones[t]&&i.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&i.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let t=this.bones,e=this.boneInverses,i=this.boneMatrices,n=this.boneTexture;for(let r=0,o=t.length;r<o;r++){let a=t[r]?t[r].matrixWorld:Om;od.multiplyMatrices(a,e[r]),od.toArray(i,r*16)}n!==null&&(n.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let i=new tr(e,t,t,Ti,mi);return i.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=i,this}getBoneByName(t){for(let e=0,i=this.bones.length;e<i;e++){let n=this.bones[e];if(n.name===t)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let i=0,n=t.bones.length;i<n;i++){let r=t.bones[i],o=e[r];o===void 0&&(wt("Skeleton: No bone found with UUID:",r),o=new Qs),this.bones.push(o),this.boneInverses.push(new Lt().fromArray(t.boneInverses[i]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,i=this.boneInverses;for(let n=0,r=e.length;n<r;n++){let o=e[n];t.bones.push(o.uuid);let a=i[n];t.boneInverses.push(a.toArray())}return t}},fn=class extends _e{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Us=new Lt,ad=new Lt,$o=[],ld=new Ze,Um=new Lt,Cr=new Dt,Rr=new oi,pn=class extends Dt{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new fn(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,Um)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ze),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Us),ld.copy(t.boundingBox).applyMatrix4(Us),this.boundingBox.union(ld)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new oi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Us),Rr.copy(t.boundingSphere).applyMatrix4(Us),this.boundingSphere.union(Rr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,n=this.morphTexture.source.data.data,r=i.length+1,o=t*r+1;for(let a=0;a<i.length;a++)i[a]=n[o+a]}raycast(t,e){let i=this.matrixWorld,n=this.count;if(Cr.geometry=this.geometry,Cr.material=this.material,Cr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Rr.copy(this.boundingSphere),Rr.applyMatrix4(i),t.ray.intersectsSphere(Rr)!==!1))for(let r=0;r<n;r++){this.getMatrixAt(r,Us),ad.multiplyMatrices(i,Us),Cr.matrixWorld=ad,Cr.raycast(t,$o);for(let o=0,a=$o.length;o<a;o++){let l=$o[o];l.instanceId=r,l.object=this,e.push(l)}$o.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new fn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let i=e.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new tr(new Float32Array(n*this.count),n,this.count,za,mi));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=n*t;return r[l]=a,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},ts=new oi,Fm=new St(.5,.5),jo=new N,Dn=class{constructor(t=new ke,e=new ke,i=new ke,n=new ke,r=new ke,o=new ke){this.planes=[t,e,i,n,r,o]}set(t,e,i,n,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(n),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Si,i=!1){let n=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],u=r[4],d=r[5],h=r[6],f=r[7],p=r[8],_=r[9],m=r[10],g=r[11],y=r[12],S=r[13],v=r[14],T=r[15];if(n[0].setComponents(c-o,f-u,g-p,T-y).normalize(),n[1].setComponents(c+o,f+u,g+p,T+y).normalize(),n[2].setComponents(c+a,f+d,g+_,T+S).normalize(),n[3].setComponents(c-a,f-d,g-_,T-S).normalize(),i)n[4].setComponents(l,h,m,v).normalize(),n[5].setComponents(c-l,f-h,g-m,T-v).normalize();else if(n[4].setComponents(c-l,f-h,g-m,T-v).normalize(),e===Si)n[5].setComponents(c+l,f+h,g+m,T+v).normalize();else if(e===Xs)n[5].setComponents(l,h,m,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ts.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ts.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ts)}intersectsSprite(t){ts.center.set(0,0,0);let e=Fm.distanceTo(t.center);return ts.radius=.7071067811865476+e,ts.applyMatrix4(t.matrixWorld),this.intersectsSphere(ts)}intersectsSphere(t){let e=this.planes,i=t.center,n=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let n=e[i];if(jo.x=n.normal.x>0?t.max.x:t.min.x,jo.y=n.normal.y>0?t.max.y:t.min.y,jo.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(jo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},cd=new Lt,xa=class s{constructor(){this.coordinateSystem=Si,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){let r=e[n];cd.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[n]===void 0&&(i[n]=new Dn),i[n].setFromProjectionMatrix(cd,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new Dn),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new s().copy(this)}};var Hi=class extends ii{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Et(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},ya=new N,va=new N,hd=new Lt,Ir=new zi,Jo=new oi,yc=new N,ud=new N,os=class extends Qt{constructor(t=new se,e=new Hi){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[0];for(let n=1,r=e.count;n<r;n++)ya.fromBufferAttribute(e,n-1),va.fromBufferAttribute(e,n),i[n]=i[n-1],i[n]+=ya.distanceTo(va);t.setAttribute("lineDistance",new ce(i,1))}else wt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.matrixWorld,r=t.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Jo.copy(i.boundingSphere),Jo.applyMatrix4(n),Jo.radius+=r,t.ray.intersectsSphere(Jo)===!1)return;hd.copy(n).invert(),Ir.copy(t.ray).applyMatrix4(hd);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,u=i.index,h=i.attributes.position;if(u!==null){let f=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let _=f,m=p-1;_<m;_+=c){let g=u.getX(_),y=u.getX(_+1),S=Qo(this,t,Ir,l,g,y,_);S&&e.push(S)}if(this.isLineLoop){let _=u.getX(p-1),m=u.getX(f),g=Qo(this,t,Ir,l,_,m,p-1);g&&e.push(g)}}else{let f=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let _=f,m=p-1;_<m;_+=c){let g=Qo(this,t,Ir,l,_,_+1,_);g&&e.push(g)}if(this.isLineLoop){let _=Qo(this,t,Ir,l,p-1,f,p-1);_&&e.push(_)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=n.length;r<o;r++){let a=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Qo(s,t,e,i,n,r,o){let a=s.geometry.attributes.position;if(ya.fromBufferAttribute(a,n),va.fromBufferAttribute(a,r),e.distanceSqToSegment(ya,va,yc,ud)>i)return;yc.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(yc);if(!(c<t.near||c>t.far))return{distance:c,point:ud.clone().applyMatrix4(s.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:s}}var dd=new N,fd=new N,Vi=class extends os{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[];for(let n=0,r=e.count;n<r;n+=2)dd.fromBufferAttribute(e,n),fd.fromBufferAttribute(e,n+1),i[n]=n===0?0:i[n-1],i[n+1]=i[n]+dd.distanceTo(fd);t.setAttribute("lineDistance",new ce(i,1))}else wt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},zr=class extends os{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}},Nn=class extends ii{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Et(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},pd=new Lt,Cc=new zi,ta=new oi,ea=new N,as=class extends Qt{constructor(t=new se,e=new Nn){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.matrixWorld,r=t.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ta.copy(i.boundingSphere),ta.applyMatrix4(n),ta.radius+=r,t.ray.intersectsSphere(ta)===!1)return;pd.copy(n).invert(),Cc.copy(t.ray).applyMatrix4(pd);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=i.index,d=i.attributes.position;if(c!==null){let h=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let p=h,_=f;p<_;p++){let m=c.getX(p);ea.fromBufferAttribute(d,m),md(ea,m,l,n,t,e,this)}}else{let h=Math.max(0,o.start),f=Math.min(d.count,o.start+o.count);for(let p=h,_=f;p<_;p++)ea.fromBufferAttribute(d,p),md(ea,p,l,n,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=n.length;r<o;r++){let a=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function md(s,t,e,i,n,r,o){let a=Cc.distanceSqToPoint(s);if(a<e){let l=new N;Cc.closestPointToPoint(s,l),l.applyMatrix4(i);let c=n.ray.origin.distanceTo(l);if(c<n.near||c>n.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Hr=class extends Ce{constructor(t=[],e=ps,i,n,r,o,a,l,c,u){super(t,e,i,n,r,o,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Vr=class extends Ce{constructor(t,e,i,n,r,o,a,l,c){super(t,e,i,n,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var mn=class extends Ce{constructor(t,e,i=Li,n,r,o,a=ye,l=ye,c,u=dn,d=1){if(u!==dn&&u!==Mn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:t,height:e,depth:d};super(h,n,r,o,a,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Zs(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Gr=class extends mn{constructor(t,e=Li,i=ps,n,r,o=ye,a=ye,l,c=dn){let u={width:t,height:t,depth:1},d=[u,u,u,u,u,u];super(t,t,e,i,n,r,o,a,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Wr=class extends Ce{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Ke=class s extends se{constructor(t=1,e=1,i=1,n=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:r,depthSegments:o};let a=this;n=Math.floor(n),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],u=[],d=[],h=0,f=0;p("z","y","x",-1,-1,i,e,t,o,r,0),p("z","y","x",1,-1,i,e,-t,o,r,1),p("x","z","y",1,1,t,i,e,n,o,2),p("x","z","y",1,-1,t,i,-e,n,o,3),p("x","y","z",1,-1,t,e,i,n,r,4),p("x","y","z",-1,-1,t,e,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new ce(c,3)),this.setAttribute("normal",new ce(u,3)),this.setAttribute("uv",new ce(d,2));function p(_,m,g,y,S,v,T,E,x,b,R){let C=v/x,P=T/b,U=v/2,V=T/2,I=E/2,H=x+1,G=b+1,z=0,Q=0,W=new N;for(let Z=0;Z<G;Z++){let tt=Z*P-V;for(let bt=0;bt<H;bt++){let Ut=bt*C-U;W[_]=Ut*y,W[m]=tt*S,W[g]=I,c.push(W.x,W.y,W.z),W[_]=0,W[m]=0,W[g]=E>0?1:-1,u.push(W.x,W.y,W.z),d.push(bt/x),d.push(1-Z/b),z+=1}}for(let Z=0;Z<b;Z++)for(let tt=0;tt<x;tt++){let bt=h+tt+H*Z,Ut=h+tt+H*(Z+1),$=h+(tt+1)+H*(Z+1),pt=h+(tt+1)+H*Z;l.push(bt,Ut,pt),l.push(Ut,$,pt),Q+=6}a.addGroup(f,Q,R),f+=Q,h+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Gi=class s extends se{constructor(t=1,e=32,i=0,n=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:n},e=Math.max(3,e);let r=[],o=[],a=[],l=[],c=new N,u=new St;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let d=0,h=3;d<=e;d++,h+=3){let f=i+d/e*n;c.x=t*Math.cos(f),c.y=t*Math.sin(f),o.push(c.x,c.y,c.z),a.push(0,0,1),u.x=(o[h]/t+1)/2,u.y=(o[h+1]/t+1)/2,l.push(u.x,u.y)}for(let d=1;d<=e;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new ce(o,3)),this.setAttribute("normal",new ce(a,3)),this.setAttribute("uv",new ce(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},On=class s extends se{constructor(t=1,e=1,i=1,n=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;n=Math.floor(n),r=Math.floor(r);let u=[],d=[],h=[],f=[],p=0,_=[],m=i/2,g=0;y(),o===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(u),this.setAttribute("position",new ce(d,3)),this.setAttribute("normal",new ce(h,3)),this.setAttribute("uv",new ce(f,2));function y(){let v=new N,T=new N,E=0,x=(e-t)/i;for(let b=0;b<=r;b++){let R=[],C=b/r,P=C*(e-t)+t;for(let U=0;U<=n;U++){let V=U/n,I=V*l+a,H=Math.sin(I),G=Math.cos(I);T.x=P*H,T.y=-C*i+m,T.z=P*G,d.push(T.x,T.y,T.z),v.set(H,x,G).normalize(),h.push(v.x,v.y,v.z),f.push(V,1-C),R.push(p++)}_.push(R)}for(let b=0;b<n;b++)for(let R=0;R<r;R++){let C=_[R][b],P=_[R+1][b],U=_[R+1][b+1],V=_[R][b+1];(t>0||R!==0)&&(u.push(C,P,V),E+=3),(e>0||R!==r-1)&&(u.push(P,U,V),E+=3)}c.addGroup(g,E,0),g+=E}function S(v){let T=p,E=new St,x=new N,b=0,R=v===!0?t:e,C=v===!0?1:-1;for(let U=1;U<=n;U++)d.push(0,m*C,0),h.push(0,C,0),f.push(.5,.5),p++;let P=p;for(let U=0;U<=n;U++){let I=U/n*l+a,H=Math.cos(I),G=Math.sin(I);x.x=R*G,x.y=m*C,x.z=R*H,d.push(x.x,x.y,x.z),h.push(0,C,0),E.x=H*.5+.5,E.y=G*.5*C+.5,f.push(E.x,E.y),p++}for(let U=0;U<n;U++){let V=T+U,I=P+U;v===!0?u.push(I,I+1,V):u.push(I+1,I,V),b+=3}c.addGroup(g,b,v===!0?1:2),g+=b}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var ia=new N,na=new N,vc=new N,sa=new hn,Xr=class extends se{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){let n=Math.pow(10,4),r=Math.cos(zs*e),o=t.getIndex(),a=t.getAttribute("position"),l=o?o.count:a.count,c=[0,0,0],u=["a","b","c"],d=new Array(3),h=new Map,f=[];for(let p=0;p<l;p+=3){o?(c[0]=o.getX(p),c[1]=o.getX(p+1),c[2]=o.getX(p+2)):(c[0]=p,c[1]=p+1,c[2]=p+2);let{a:_,b:m,c:g}=sa;if(_.fromBufferAttribute(a,c[0]),m.fromBufferAttribute(a,c[1]),g.fromBufferAttribute(a,c[2]),sa.getNormal(vc),d[0]=`${Math.round(_.x*n)},${Math.round(_.y*n)},${Math.round(_.z*n)}`,d[1]=`${Math.round(m.x*n)},${Math.round(m.y*n)},${Math.round(m.z*n)}`,d[2]=`${Math.round(g.x*n)},${Math.round(g.y*n)},${Math.round(g.z*n)}`,!(d[0]===d[1]||d[1]===d[2]||d[2]===d[0]))for(let y=0;y<3;y++){let S=(y+1)%3,v=d[y],T=d[S],E=sa[u[y]],x=sa[u[S]],b=`${v}_${T}`,R=`${T}_${v}`,C=h.get(R);C?(vc.dot(C.normal)<=r&&(f.push(E.x,E.y,E.z),f.push(x.x,x.y,x.z)),h.set(R,null)):h.has(b)||h.set(b,{index0:c[y],index1:c[S],normal:vc.clone()})}}for(let p of h.values())if(p){let{index0:_,index1:m}=p;ia.fromBufferAttribute(a,_),na.fromBufferAttribute(a,m),f.push(ia.x,ia.y,ia.z),f.push(na.x,na.y,na.z)}this.setAttribute("position",new ce(f,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}};var Un=class s extends se{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};let r=t/2,o=e/2,a=Math.floor(i),l=Math.floor(n),c=a+1,u=l+1,d=t/a,h=e/l,f=[],p=[],_=[],m=[];for(let g=0;g<u;g++){let y=g*h-o;for(let S=0;S<c;S++){let v=S*d-r;p.push(v,-y,0),_.push(0,0,1),m.push(S/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let y=0;y<a;y++){let S=y+c*g,v=y+c*(g+1),T=y+1+c*(g+1),E=y+1+c*g;f.push(S,v,E),f.push(v,T,E)}this.setIndex(f),this.setAttribute("position",new ce(p,3)),this.setAttribute("normal",new ce(_,3)),this.setAttribute("uv",new ce(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}},Wi=class s extends se{constructor(t=.5,e=1,i=32,n=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:n,thetaStart:r,thetaLength:o},i=Math.max(3,i),n=Math.max(1,n);let a=[],l=[],c=[],u=[],d=t,h=(e-t)/n,f=new N,p=new St;for(let _=0;_<=n;_++){for(let m=0;m<=i;m++){let g=r+m/i*o;f.x=d*Math.cos(g),f.y=d*Math.sin(g),l.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/e+1)/2,p.y=(f.y/e+1)/2,u.push(p.x,p.y)}d+=h}for(let _=0;_<n;_++){let m=_*(i+1);for(let g=0;g<i;g++){let y=g+m,S=y,v=y+i+1,T=y+i+2,E=y+1;a.push(S,v,E),a.push(v,T,E)}}this.setIndex(a),this.setAttribute("position",new ce(l,3)),this.setAttribute("normal",new ce(c,3)),this.setAttribute("uv",new ce(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};function _s(s){let t={};for(let e in s){t[e]={};for(let i in s[e]){let n=s[e][i];if(gd(n))n.isRenderTargetTexture?(wt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(gd(n[0])){let r=[];for(let o=0,a=n.length;o<a;o++)r[o]=n[o].clone();t[e][i]=r}else t[e][i]=n.slice();else t[e][i]=n}}return t}function je(s){let t={};for(let e=0;e<s.length;e++){let i=_s(s[e]);for(let n in i)t[n]=i[n]}return t}function gd(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Bm(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function uh(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Vt.workingColorSpace}var df={clone:_s,merge:je},km=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,zm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ni=class extends ii{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=km,this.fragmentShader=zm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=_s(t.uniforms),this.uniformsGroups=Bm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let o=this.uniforms[n].value;o&&o.isTexture?e.uniforms[n]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[n]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[n]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[n]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[n]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[n]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[n]={type:"m4",value:o.toArray()}:e.uniforms[n]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new Et().setHex(n.value);break;case"v2":this.uniforms[i].value=new St().fromArray(n.value);break;case"v3":this.uniforms[i].value=new N().fromArray(n.value);break;case"v4":this.uniforms[i].value=new ne().fromArray(n.value);break;case"m3":this.uniforms[i].value=new Nt().fromArray(n.value);break;case"m4":this.uniforms[i].value=new Lt().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},ba=class extends ni{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},we=class extends ii{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Et(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Et(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=co,this.normalScale=new St(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ki,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},si=class extends we{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new St(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Gt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Et(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Et(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Et(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(t){this._diffuseRoughness>0!=t>0&&this.version++,this._diffuseRoughness=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}get iridescenceThicknessRange(){return es('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(t){es('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=t[0],this.iridescenceThicknessMaximum=t[1]}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.diffuseRoughness=t.diffuseRoughness,this.diffuseRoughnessMap=t.diffuseRoughnessMap,this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum,this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};var qr=class extends ii{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Et(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Et(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=co,this.normalScale=new St(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ki,this.combine=Da,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Ma=class extends ii{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Jd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Sa=class extends ii{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Pn(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function Pr(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}function Hm(s){function t(n,r){return s[n]-s[r]}let e=s.length,i=new Array(e);for(let n=0;n!==e;++n)i[n]=n;return i.sort(t),i}function _d(s,t,e){let i=s.length,n=new s.constructor(i);for(let r=0,o=0;o!==i;++r){let a=e[r]*t;for(let l=0;l!==t;++l)n[o++]=s[a+l]}return n}function Vm(s,t,e,i){let n=1,r=s[0];for(;r!==void 0&&r[i]===void 0;)r=s[n++];if(r===void 0)return;let o=r[i];if(o!==void 0)if(Array.isArray(o))do o=r[i],o!==void 0&&(t.push(r.time),e.push(...o)),r=s[n++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[i],o!==void 0&&(t.push(r.time),o.toArray(e,e.length)),r=s[n++];while(r!==void 0);else do o=r[i],o!==void 0&&(t.push(r.time),e.push(o)),r=s[n++];while(r!==void 0)}var Xi=class{constructor(t,e,i,n){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,n=e[i],r=e[i-1];i:{t:{let o;e:{n:if(!(t<n)){for(let a=i+2;;){if(n===void 0){if(t<r)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=n,n=e[++i],t<n)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=r,r=e[--i-1],t>=r)break t}o=i,i=0;break e}break i}for(;i<o;){let a=i+o>>>1;t<e[a]?o=a:i=a+1}if(n=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,n)}return this.interpolate_(i,r,t,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=t*n;for(let o=0;o!==n;++o)e[o]=i[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},wa=class extends Xi{constructor(t,e,i,n){super(t,e,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Tc,endingEnd:Tc}}intervalChanged_(t,e,i){let n=this.parameterPositions,r=t-2,o=t+1,a=n[r],l=n[o];if(a===void 0)switch(this.getSettings_().endingStart){case Ec:r=t,a=2*e-i;break;case Ac:r=n.length-2,a=e+n[r]-n[r+1];break;default:r=t,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Ec:o=t,l=2*i-e;break;case Ac:o=1,l=i+n[1]-n[0];break;default:o=t-1,l=e}let c=(i-e)*.5,u=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-i),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=this._offsetPrev,d=this._offsetNext,h=this._weightPrev,f=this._weightNext,p=(i-e)/(n-e),_=p*p,m=_*p,g=-h*m+2*h*_-h*p,y=(1+h)*m+(-1.5-2*h)*_+(-.5+h)*p+1,S=(-1-f)*m+(1.5+f)*_+.5*p,v=f*m-f*_;for(let T=0;T!==a;++T)r[T]=g*o[u+T]+y*o[c+T]+S*o[l+T]+v*o[d+T];return r}},Ta=class extends Xi{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=(i-e)/(n-e),d=1-u;for(let h=0;h!==a;++h)r[h]=o[c+h]*d+o[l+h]*u;return r}},Ea=class extends Xi{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t){return this.copySampleValue_(t-1)}},Aa=class extends Xi{interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,u=this.inTangents,d=this.outTangents;if(!u||!d){let p=(i-e)/(n-e),_=1-p;for(let m=0;m!==a;++m)r[m]=o[c+m]*_+o[l+m]*p;return r}let h=a*2,f=t-1;for(let p=0;p!==a;++p){let _=o[c+p],m=o[l+p],g=f*h+p*2,y=d[g],S=d[g+1],v=t*h+p*2,T=u[v],E=u[v+1],x=Wm(i,e,y,T,n);r[p]=ff(x,_,S,E,m)}return r}};function ff(s,t,e,i,n){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*i+s*s*s*n}function Gm(s,t,e,i,n){let r=1-s;return 3*r*r*(e-t)+6*r*s*(i-e)+3*s*s*(n-i)}function Wm(s,t,e,i,n){let r=(s-t)/(n-t);for(let o=0;o<8;o++){let a=ff(r,t,e,i,n)-s;if(Math.abs(a)<1e-10)break;let l=Gm(r,t,e,i,n);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var ai=class{constructor(t,e,i,n){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Pn(e,this.TimeBufferType),this.values=Pn(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Pn(t.times,Array),values:Pn(t.values,Array)};let n=t.getInterpolation();n!==t.DefaultInterpolation&&(i.interpolation=n),Pr(t.settings)&&(i.settings={inTangents:Pn(t.settings.inTangents,Array),outTangents:Pn(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Ea(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ta(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new wa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Aa(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case is:e=this.InterpolantFactoryMethodDiscrete;break;case ns:e=this.InterpolantFactoryMethodLinear;break;case aa:e=this.InterpolantFactoryMethodSmooth;break;case wc:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return wt("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return is;case this.InterpolantFactoryMethodLinear:return ns;case this.InterpolantFactoryMethodSmooth:return aa;case this.InterpolantFactoryMethodBezier:return wc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]+=t;Pr(this.settings)&&(xd(this.settings.inTangents,t),xd(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]*=t;Pr(this.settings)&&(yd(this.settings.inTangents,t),yd(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,n=i.length,r=0,o=n-1;for(;r!==n&&i[r]<t;)++r;for(;o!==-1&&i[o]>e;)--o;if(++o,r!==0||o!==n){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Pt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,n=this.values,r=i.length;r===0&&(Pt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){Pt("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){Pt("KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(n!==void 0&&em(n))for(let a=0,l=n.length;a!==l;++a){let c=n[a];if(isNaN(c)){Pt("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===aa,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],u=t[a+1];if(c!==u&&(a!==1||c!==t[0]))if(n)l=!0;else{let d=a*i,h=d-i,f=d+i;for(let p=0;p!==i;++p){let _=e[d+p];if(_!==e[h+p]||_!==e[f+p]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let d=a*i,h=o*i;for(let f=0;f!==i;++f)e[h+f]=e[d+f]}++o}}if(r>0){t[o]=t[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,n=new i(this.name,t,e);return n.createInterpolant=this.createInterpolant,Pr(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function xd(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]+=t}function yd(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]*=t}ai.prototype.ValueTypeName="";ai.prototype.TimeBufferType=Float32Array;ai.prototype.ValueBufferType=Float32Array;ai.prototype.DefaultInterpolation=ns;var gn=class extends ai{constructor(t,e,i){super(t,e,i)}};gn.prototype.ValueTypeName="bool";gn.prototype.ValueBufferType=Array;gn.prototype.DefaultInterpolation=is;gn.prototype.InterpolantFactoryMethodLinear=void 0;gn.prototype.InterpolantFactoryMethodSmooth=void 0;var Yr=class extends ai{constructor(t,e,i,n){super(t,e,i,n)}};Yr.prototype.ValueTypeName="color";var _n=class extends ai{constructor(t,e,i,n){super(t,e,i,n)}};_n.prototype.ValueTypeName="number";var Ca=class extends Xi{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-e)/(n-e),c=t*a;for(let u=c+a;c!==u;c+=4)Ye.slerpFlat(r,0,o,c-a,o,c,l);return r}},xn=class extends ai{constructor(t,e,i,n){super(t,e,i,n)}InterpolantFactoryMethodLinear(t){return new Ca(this.times,this.values,this.getValueSize(),t)}};xn.prototype.ValueTypeName="quaternion";xn.prototype.InterpolantFactoryMethodSmooth=void 0;var yn=class extends ai{constructor(t,e,i){super(t,e,i)}};yn.prototype.ValueTypeName="string";yn.prototype.ValueBufferType=Array;yn.prototype.DefaultInterpolation=is;yn.prototype.InterpolantFactoryMethodLinear=void 0;yn.prototype.InterpolantFactoryMethodSmooth=void 0;var Fn=class extends ai{constructor(t,e,i,n){super(t,e,i,n)}};Fn.prototype.ValueTypeName="vector";var Zr=class{constructor(t="",e=-1,i=[],n=jd){this.name=t,this.tracks=i,this.duration=e,this.blendMode=n,this.uuid=Zi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(t){let e=[],i=t.tracks,n=1/(t.fps||1);for(let o=0,a=i.length;o!==a;++o)e.push(qm(i[o]).scale(n));let r=new this(t.name,t.duration,e,t.blendMode);return r.uuid=t.uuid,r.userData=JSON.parse(t.userData||"{}"),r}static toJSON(t){let e=[],i=t.tracks,n={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode,userData:JSON.stringify(t.userData)};for(let r=0,o=i.length;r!==o;++r)e.push(ai.toJSON(i[r]));return n}static CreateFromMorphTargetSequence(t,e,i,n){let r=e.length,o=[];for(let a=0;a<r;a++){let l=[],c=[];l.push((a+r-1)%r,a,(a+1)%r),c.push(0,1,0);let u=Hm(l);l=_d(l,1,u),c=_d(c,1,u),!n&&l[0]===0&&(l.push(r),c.push(c[0])),o.push(new _n(".morphTargetInfluences["+e[a].name+"]",l,c).scale(1/i))}return new this(t,-1,o)}static findByName(t,e){let i=t;if(!Array.isArray(t)){let n=t;i=n.geometry&&n.geometry.animations||n.animations}for(let n=0;n<i.length;n++)if(i[n].name===e)return i[n];return null}static CreateClipsFromMorphTargetSequences(t,e,i){let n={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,l=t.length;a<l;a++){let c=t[a],u=c.name.match(r);if(u&&u.length>1){let d=u[1],h=n[d];h||(n[d]=h=[]),h.push(c)}}let o=[];for(let a in n)o.push(this.CreateFromMorphTargetSequence(a,n[a],e,i));return o}resetDuration(){let t=this.tracks,e=0;for(let i=0,n=t.length;i!==n;++i){let r=this.tracks[i];e=Math.max(e,r.times[r.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){let t=[];for(let i=0;i<this.tracks.length;i++)t.push(this.tracks[i].clone());let e=new this.constructor(this.name,this.duration,t,this.blendMode);return e.userData=JSON.parse(JSON.stringify(this.userData)),e}toJSON(){return this.constructor.toJSON(this)}};function Xm(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return _n;case"vector":case"vector2":case"vector3":case"vector4":return Fn;case"color":return Yr;case"quaternion":return xn;case"bool":case"boolean":return gn;case"string":return yn}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function qm(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=Xm(s.type);if(s.times===void 0){let i=[],n=[];Vm(s.keys,i,n,"value"),s.times=i,s.values=n}let e;return t.parse!==void 0?e=t.parse(s):e=new t(s.name,s.times,s.values,s.interpolation),Pr(s.settings)&&(e.settings={inTangents:Pn(s.settings.inTangents,Float32Array),outTangents:Pn(s.settings.outTangents,Float32Array)}),e}var Bi={enabled:!1,files:{},add:function(s,t){this.enabled!==!1&&(vd(s)||(this.files[s]=t))},get:function(s){if(this.enabled!==!1&&!vd(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function vd(s){try{let t=s.slice(s.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var Ra=class{constructor(t,e,i){let n=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(u){a++,r===!1&&n.onStart!==void 0&&n.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,n.onProgress!==void 0&&n.onProgress(u,o,a),o===a&&(r=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(u){n.onError!==void 0&&n.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,d){return c.push(u,d),this},this.removeHandler=function(u){let d=c.indexOf(u);return d!==-1&&c.splice(d,2),this},this.getHandler=function(u){for(let d=0,h=c.length;d<h;d+=2){let f=c[d],p=c[d+1];if(f.global&&(f.lastIndex=0),f.test(u))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},pf=new Ra,qi=class{constructor(t){this.manager=t!==void 0?t:pf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(n,r){i.load(t,n,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};qi.DEFAULT_MATERIAL_NAME="__DEFAULT";var cn={},Rc=class extends Error{constructor(t,e){super(t),this.response=e}},er=class extends qi{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,i,n){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=Bi.get(`file:${t}`);if(r!==void 0){this.manager.itemStart(t),setTimeout(()=>{e&&e(r),this.manager.itemEnd(t)},0);return}if(cn[t]!==void 0){cn[t].push({onLoad:e,onProgress:i,onError:n});return}cn[t]=[],cn[t].push({onLoad:e,onProgress:i,onError:n});let o=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&wt("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let u=cn[t],d=c.body.getReader(),h=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=h?parseInt(h):0,p=f!==0,_=0,m=new ReadableStream({start(g){y();function y(){d.read().then(({done:S,value:v})=>{if(S)g.close();else{_+=v.byteLength;let T=new ProgressEvent("progress",{lengthComputable:p,loaded:_,total:f});for(let E=0,x=u.length;E<x;E++){let b=u[E];b.onProgress&&b.onProgress(T)}g.enqueue(v),y()}},S=>{g.error(S)})}}});return new Response(m)}else throw new Rc(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(u=>new DOMParser().parseFromString(u,a));case"json":return c.json();default:if(a==="")return c.text();{let d=/charset="?([^;"\s]*)"?/i.exec(a),h=d&&d[1]?d[1].toLowerCase():void 0,f=new TextDecoder(h);return c.arrayBuffer().then(p=>f.decode(p))}}}).then(c=>{Bi.add(`file:${t}`,c);let u=cn[t];delete cn[t];for(let d=0,h=u.length;d<h;d++){let f=u[d];f.onLoad&&f.onLoad(c)}}).catch(c=>{let u=cn[t];if(u===void 0)throw this.manager.itemError(t),c;delete cn[t];for(let d=0,h=u.length;d<h;d++){let f=u[d];f.onError&&f.onError(c)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Fs=new WeakMap,Ia=class extends qi{constructor(t){super(t)}load(t,e,i,n){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=Bi.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let d=Fs.get(o);d===void 0&&(d=[],Fs.set(o,d)),d.push({onLoad:e,onError:n})}return o}let a=qs("img");function l(){u(),e&&e(this);let d=Fs.get(this)||[];for(let h=0;h<d.length;h++){let f=d[h];f.onLoad&&f.onLoad(this)}Fs.delete(this),r.manager.itemEnd(t)}function c(d){u(),n&&n(d),Bi.remove(`image:${t}`);let h=Fs.get(this)||[];for(let f=0;f<h.length;f++){let p=h[f];p.onError&&p.onError(d)}Fs.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function u(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),Bi.add(`image:${t}`,a),r.manager.itemStart(t),a.fetchPriority=this.priority,a.src=t,a}};var Kr=class extends qi{constructor(t){super(t)}load(t,e,i,n){let r=new Ce,o=new Ia(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},i,n),r}},ls=class extends Qt{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Et(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},$r=class extends ls{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Qt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Et(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},bc=new Lt,bd=new N,Md=new N,ir=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new St(512,512),this.mapType=li,this.map=null,this.mapPass=null,this.matrix=new Lt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Dn,this._frameExtents=new St(1,1),this._viewportCount=1,this._viewports=[new ne(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;bd.setFromMatrixPosition(t.matrixWorld),e.position.copy(bd),Md.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Md),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,i,n){bc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),i.setFromProjectionMatrix(bc,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,o=n?n.z/r.x:1,a=n?n.w/r.y:1,l=n?n.x/r.x:0,c=n?n.y/r.y:0;t.coordinateSystem===Xs||t.reversedDepth?e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),e.multiply(bc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},ra=new N,oa=new Ye,Fi=new N,jr=class extends Qt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Lt,this.projectionMatrix=new Lt,this.projectionMatrixInverse=new Lt,this.coordinateSystem=Si,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(ra,oa,Fi),Fi.x===1&&Fi.y===1&&Fi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ra,oa,Fi.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){super.updateWorldMatrix(t,e,i),this.matrixWorld.decompose(ra,oa,Fi),Fi.x===1&&Fi.y===1&&Fi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ra,oa,Fi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},In=new N,Sd=new St,wd=new St,Se=class extends jr{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ss*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(zs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ss*2*Math.atan(Math.tan(zs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){In.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(In.x,In.y).multiplyScalar(-t/In.z),In.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(In.x,In.y).multiplyScalar(-t/In.z)}getViewSize(t,e){return this.getViewBounds(t,Sd,wd),e.subVectors(wd,Sd)}setViewOffset(t,e,i,n,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(zs*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,r=-.5*n,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*n/l,e-=o.offsetY*i/c,n*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Ic=class extends ir{constructor(){super(new Se(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,i=ss*2*t.angle*this.focus,n=this.mapSize.width/this.mapSize.height*this.aspect,r=t.distance||e.far;(i!==e.fov||n!==e.aspect||r!==e.far)&&(e.fov=i,e.aspect=n,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},Jr=class extends ls{constructor(t,e,i=0,n=Math.PI/3,r=0,o=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Qt.DEFAULT_UP),this.updateMatrix(),this.target=new Qt,this.distance=i,this.angle=n,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Ic}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}},Pc=class extends ir{constructor(){super(new Se(90,1,.5,500)),this.isPointLightShadow=!0}},cs=class extends ls{constructor(t,e,i=0,n=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=n,this.shadow=new Pc}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},vn=class extends jr{constructor(t=-1,e=1,i=1,n=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,r=i-t,o=i+t,a=n+e,l=n-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Lc=class extends ir{constructor(){super(new vn(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},hs=class extends ls{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Qt.DEFAULT_UP),this.updateMatrix(),this.target=new Qt,this.shadow=new Lc}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var bn=class{static extractUrlBase(t){let e=t.lastIndexOf("/");return e===-1?"./":t.slice(0,e+1)}static resolveURL(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}};var Mc=new WeakMap,Qr=class extends qi{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&wt("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&wt("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,i,n){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=Bi.get(`image-bitmap:${t}`);if(o!==void 0){if(r.manager.itemStart(t),o.then){o.then(c=>{Mc.has(o)===!0?(n&&n(Mc.get(o)),r.manager.itemError(t),r.manager.itemEnd(t)):(e&&e(c),r.manager.itemEnd(t))});return}setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);return}let a={};a.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",a.headers=this.requestHeader,a.priority=this.priority,a.cache=this.cache,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(t,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Bi.add(`image-bitmap:${t}`,c),e&&e(c),r.manager.itemEnd(t),c}).catch(function(c){n&&n(c),Mc.set(l,c),Bi.remove(`image-bitmap:${t}`),r.manager.itemError(t),r.manager.itemEnd(t)});Bi.add(`image-bitmap:${t}`,l),r.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Bs=-90,ks=1,nr=class extends Qt{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new Se(Bs,ks,t,e);n.layers=this.layers,this.add(n);let r=new Se(Bs,ks,t,e);r.layers=this.layers,this.add(r);let o=new Se(Bs,ks,t,e);o.layers=this.layers,this.add(o);let a=new Se(Bs,ks,t,e);a.layers=this.layers,this.add(a);let l=new Se(Bs,ks,t,e);l.layers=this.layers,this.add(l);let c=new Se(Bs,ks,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,n,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===Si)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Xs)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,u]=this.children,d=t.getRenderTarget(),h=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let _=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,2,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,3,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=_,t.setRenderTarget(i,5,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(d,h,f),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},Pa=class extends Se{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var dh="\\[\\]\\.:\\/",Ym=new RegExp("["+dh+"]","g"),fh="[^"+dh+"]",Zm="[^"+dh.replace("\\.","")+"]",Km=/((?:WC+[\/:])*)/.source.replace("WC",fh),$m=/(WCOD+)?/.source.replace("WCOD",Zm),jm=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",fh),Jm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",fh),Qm=new RegExp("^"+Km+$m+jm+Jm+"$"),t0=["material","materials","bones","map"],Dc=class{constructor(t,e,i){let n=i||le.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,n)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=i.length;n!==r;++n)i[n].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},le=class s{constructor(t,e,i){this.path=e,this.parsedPath=i||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,i):new s(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Ym,"")}static parseTrackName(t){let e=Qm.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let r=i.nodeName.substring(n+1);t0.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=i(a.children);if(l)return l}return null},n=i(t.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)t[e++]=i[n]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,n=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){wt("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){Pt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Pt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Pt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===c){c=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Pt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Pt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Pt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){Pt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[n];if(o===void 0){let c=e.nodeName;Pt("PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(n==="morphTargetInfluences"){if(!t.geometry){Pt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Pt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};le.Composite=Dc;le.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};le.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};le.prototype.GetterByBindingType=[le.prototype._getValue_direct,le.prototype._getValue_array,le.prototype._getValue_arrayElement,le.prototype._getValue_toArray];le.prototype.SetterByBindingTypeAndVersioning=[[le.prototype._setValue_direct,le.prototype._setValue_direct_setNeedsUpdate,le.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[le.prototype._setValue_array,le.prototype._setValue_array_setNeedsUpdate,le.prototype._setValue_array_setMatrixWorldNeedsUpdate],[le.prototype._setValue_arrayElement,le.prototype._setValue_arrayElement_setNeedsUpdate,le.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[le.prototype._setValue_fromArray,le.prototype._setValue_fromArray_setNeedsUpdate,le.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Jb=new Float32Array(1);var Td=new Lt,sr=class{constructor(t,e,i=0,n=1/0){this.ray=new zi(t,e),this.near=i,this.far=n,this.camera=null,this.layers=new Ks,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Pt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Td.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Td),this}intersectObject(t,e=!0,i=[]){return Nc(t,this,i,e),i.sort(Ed),i}intersectObjects(t,e=!0,i=[]){for(let n=0,r=t.length;n<r;n++)Nc(t[n],this,i,e);return i.sort(Ed),i}};function Ed(s,t){return s.distance-t.distance}function Nc(s,t,e,i){let n=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(n=!1),n===!0&&i===!0){let r=s.children;for(let o=0,a=r.length;o<a;o++)Nc(r[o],t,e,!0)}}var rr=class{constructor(t=1,e=0,i=0){this.radius=t,this.phi=e,this.theta=i}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Gt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(Gt(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var yh=class yh{constructor(t,e,i,n){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,n)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,n){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=n,this}};yh.prototype.isMatrix2=!0;var Oc=yh;var to=class extends Pi{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};function ph(s,t,e,i){let n=e0(i);switch(e){case Qc:return s*t;case za:return s*t/n.components*n.byteLength;case Ha:return s*t/n.components*n.byteLength;case Hn:return s*t*2/n.components*n.byteLength;case Va:return s*t*2/n.components*n.byteLength;case th:return s*t*3/n.components*n.byteLength;case Ti:return s*t*4/n.components*n.byteLength;case Ga:return s*t*4/n.components*n.byteLength;case io:case no:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case so:case ro:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Xa:case Ya:return Math.max(s,16)*Math.max(t,8)/4;case Wa:case qa:return Math.max(s,8)*Math.max(t,8)/2;case Za:case Ka:case ja:case Ja:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case $a:case oo:case Qa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case tl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case el:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case il:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case nl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case sl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case rl:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case ol:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case al:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case ll:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case cl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case hl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case ul:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case dl:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case fl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case pl:case ml:case gl:return Math.ceil(s/4)*Math.ceil(t/4)*16;case _l:case xl:return Math.ceil(s/4)*Math.ceil(t/4)*8;case ao:case yl:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function e0(s){switch(s){case li:case Kc:return{byteLength:1,components:1};case cr:case $c:case Di:return{byteLength:2,components:1};case Ba:case ka:return{byteLength:2,components:4};case Li:case Fa:case mi:return{byteLength:4,components:1};case jc:case Jc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?wt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Uf(){let s=null,t=!1,e=null,i=null;function n(r,o){i=s.requestAnimationFrame(n),e(r,o)}return{start:function(){t!==!0&&e!==null&&s!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function n0(s){let t=new WeakMap;function e(a,l){let c=a.array,u=a.usage,d=c.byteLength,h=s.createBuffer();s.bindBuffer(l,h),s.bufferData(l,c,u),a.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=s.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:d}}function i(a,l,c){let u=l.array,d=l.updateRanges;if(s.bindBuffer(c,a),d.length===0)s.bufferSubData(c,0,u);else{d.sort((f,p)=>f.start-p.start);let h=0;for(let f=1;f<d.length;f++){let p=d[h],_=d[f];_.start<=p.start+p.count+1?p.count=Math.max(p.count,_.start+_.count-p.start):(++h,d[h]=_)}d.length=h+1;for(let f=0,p=d.length;f<p;f++){let _=d[f];s.bufferSubData(c,_.start*u.BYTES_PER_ELEMENT,u,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(s.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=t.get(a);(!u||u.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:n,remove:r,update:o}}var s0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,r0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,o0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,a0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,l0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,c0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,h0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,u0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,d0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,f0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,p0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,m0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,g0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,_0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,x0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,y0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,v0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,b0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,M0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,S0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,w0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,T0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,E0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,A0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,C0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,R0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,I0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,P0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,L0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,D0="gl_FragColor = linearToOutputTexel( gl_FragColor );",N0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,O0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,U0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,F0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,B0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,k0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,z0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,H0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,V0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,G0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,W0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,X0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,q0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Y0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Z0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,K0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,$0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,j0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,J0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Q0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,tg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,eg=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,ig=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,ng=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,sg=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,rg=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,og=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ag=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,lg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,cg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,hg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ug=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,dg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,fg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,pg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,mg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,gg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,_g=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,xg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,yg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,vg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,bg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Mg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Sg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,wg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Tg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Eg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Ag=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Cg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Rg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ig=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Pg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Lg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Dg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ng=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Og=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ug=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Fg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Bg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,kg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,zg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Hg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Vg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Gg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Wg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Xg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,qg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Yg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Zg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Kg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,$g=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,jg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Jg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Qg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,t_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,e_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,i_=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,n_=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,s_=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,r_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,o_=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,a_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,l_=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,c_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,h_=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,u_=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,d_=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,f_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,p_=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,m_=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,g_=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,__=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,x_=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,y_=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,v_=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,b_=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,M_=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,S_=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,w_=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,T_=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,E_=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,A_=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,C_=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,R_=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,I_=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,P_=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,L_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,D_=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,N_=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,O_=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,U_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ht={alphahash_fragment:s0,alphahash_pars_fragment:r0,alphamap_fragment:o0,alphamap_pars_fragment:a0,alphatest_fragment:l0,alphatest_pars_fragment:c0,aomap_fragment:h0,aomap_pars_fragment:u0,batching_pars_vertex:d0,batching_vertex:f0,begin_vertex:p0,beginnormal_vertex:m0,bsdfs:g0,iridescence_fragment:_0,bumpmap_pars_fragment:x0,clipping_planes_fragment:y0,clipping_planes_pars_fragment:v0,clipping_planes_pars_vertex:b0,clipping_planes_vertex:M0,color_fragment:S0,color_pars_fragment:w0,color_pars_vertex:T0,color_vertex:E0,common:A0,defaultnormal_vertex:C0,displacementmap_pars_vertex:R0,displacementmap_vertex:I0,emissivemap_fragment:P0,emissivemap_pars_fragment:L0,colorspace_fragment:D0,colorspace_pars_fragment:N0,envmap_fragment:O0,envmap_common_pars_fragment:U0,envmap_pars_fragment:F0,envmap_pars_vertex:B0,envmap_physical_pars_fragment:K0,envmap_vertex:k0,fog_vertex:z0,fog_pars_vertex:H0,fog_fragment:V0,fog_pars_fragment:G0,gradientmap_pars_fragment:W0,lightmap_pars_fragment:X0,lights_lambert_fragment:q0,lights_lambert_pars_fragment:Y0,lights_pars_begin:Z0,lights_toon_fragment:$0,lights_toon_pars_fragment:j0,lights_phong_fragment:J0,lights_phong_pars_fragment:Q0,lights_physical_fragment:tg,lights_physical_pars_fragment:eg,lights_fragment_begin:ig,lights_fragment_maps:ng,lights_fragment_end:sg,lightprobes_pars_fragment:rg,logdepthbuf_fragment:og,logdepthbuf_pars_fragment:ag,logdepthbuf_pars_vertex:lg,logdepthbuf_vertex:cg,map_fragment:hg,map_pars_fragment:ug,map_particle_fragment:dg,map_particle_pars_fragment:fg,metalnessmap_fragment:pg,metalnessmap_pars_fragment:mg,morphinstance_vertex:gg,morphcolor_vertex:_g,morphnormal_vertex:xg,morphtarget_pars_vertex:yg,morphtarget_vertex:vg,normal_fragment_begin:bg,normal_fragment_maps:Mg,normal_pars_fragment:Sg,normal_pars_vertex:wg,normal_vertex:Tg,normalmap_pars_fragment:Eg,clearcoat_normal_fragment_begin:Ag,clearcoat_normal_fragment_maps:Cg,clearcoat_pars_fragment:Rg,iridescence_pars_fragment:Ig,opaque_fragment:Pg,packing:Lg,premultiplied_alpha_fragment:Dg,project_vertex:Ng,dithering_fragment:Og,dithering_pars_fragment:Ug,roughnessmap_fragment:Fg,roughnessmap_pars_fragment:Bg,shadowmap_pars_fragment:kg,shadowmap_pars_vertex:zg,shadowmap_vertex:Hg,shadowmask_pars_fragment:Vg,skinbase_vertex:Gg,skinning_pars_vertex:Wg,skinning_vertex:Xg,skinnormal_vertex:qg,specularmap_fragment:Yg,specularmap_pars_fragment:Zg,tonemapping_fragment:Kg,tonemapping_pars_fragment:$g,transmission_fragment:jg,transmission_pars_fragment:Jg,uv_pars_fragment:Qg,uv_pars_vertex:t_,uv_vertex:e_,worldpos_vertex:i_,background_vert:n_,background_frag:s_,backgroundCube_vert:r_,backgroundCube_frag:o_,cube_vert:a_,cube_frag:l_,depth_vert:c_,depth_frag:h_,distance_vert:u_,distance_frag:d_,equirect_vert:f_,equirect_frag:p_,linedashed_vert:m_,linedashed_frag:g_,meshbasic_vert:__,meshbasic_frag:x_,meshlambert_vert:y_,meshlambert_frag:v_,meshmatcap_vert:b_,meshmatcap_frag:M_,meshnormal_vert:S_,meshnormal_frag:w_,meshphong_vert:T_,meshphong_frag:E_,meshphysical_vert:A_,meshphysical_frag:C_,meshtoon_vert:R_,meshtoon_frag:I_,points_vert:P_,points_frag:L_,shadow_vert:D_,shadow_frag:N_,sprite_vert:O_,sprite_frag:U_},ft={common:{diffuse:{value:new Et(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Nt},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Nt}},envmap:{envMap:{value:null},envMapRotation:{value:new Nt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Nt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Nt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Nt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Nt},normalScale:{value:new St(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Nt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Nt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Nt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Nt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Et(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Et(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0},uvTransform:{value:new Nt}},sprite:{diffuse:{value:new Et(16777215)},opacity:{value:1},center:{value:new St(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Nt},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0}}},$i={basic:{uniforms:je([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.fog]),vertexShader:Ht.meshbasic_vert,fragmentShader:Ht.meshbasic_frag},lambert:{uniforms:je([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new Et(0)},envMapIntensity:{value:1}}]),vertexShader:Ht.meshlambert_vert,fragmentShader:Ht.meshlambert_frag},phong:{uniforms:je([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new Et(0)},specular:{value:new Et(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ht.meshphong_vert,fragmentShader:Ht.meshphong_frag},standard:{uniforms:je([ft.common,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.roughnessmap,ft.metalnessmap,ft.fog,ft.lights,{emissive:{value:new Et(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ht.meshphysical_vert,fragmentShader:Ht.meshphysical_frag},toon:{uniforms:je([ft.common,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.gradientmap,ft.fog,ft.lights,{emissive:{value:new Et(0)}}]),vertexShader:Ht.meshtoon_vert,fragmentShader:Ht.meshtoon_frag},matcap:{uniforms:je([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,{matcap:{value:null}}]),vertexShader:Ht.meshmatcap_vert,fragmentShader:Ht.meshmatcap_frag},points:{uniforms:je([ft.points,ft.fog]),vertexShader:Ht.points_vert,fragmentShader:Ht.points_frag},dashed:{uniforms:je([ft.common,ft.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ht.linedashed_vert,fragmentShader:Ht.linedashed_frag},depth:{uniforms:je([ft.common,ft.displacementmap]),vertexShader:Ht.depth_vert,fragmentShader:Ht.depth_frag},normal:{uniforms:je([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,{opacity:{value:1}}]),vertexShader:Ht.meshnormal_vert,fragmentShader:Ht.meshnormal_frag},sprite:{uniforms:je([ft.sprite,ft.fog]),vertexShader:Ht.sprite_vert,fragmentShader:Ht.sprite_frag},background:{uniforms:{uvTransform:{value:new Nt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ht.background_vert,fragmentShader:Ht.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Nt}},vertexShader:Ht.backgroundCube_vert,fragmentShader:Ht.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ht.cube_vert,fragmentShader:Ht.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ht.equirect_vert,fragmentShader:Ht.equirect_frag},distance:{uniforms:je([ft.common,ft.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ht.distance_vert,fragmentShader:Ht.distance_frag},shadow:{uniforms:je([ft.lights,ft.fog,{color:{value:new Et(0)},opacity:{value:1}}]),vertexShader:Ht.shadow_vert,fragmentShader:Ht.shadow_frag}};$i.physical={uniforms:je([$i.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Nt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Nt},clearcoatNormalScale:{value:new St(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Nt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Nt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Nt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Nt},sheen:{value:0},sheenColor:{value:new Et(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Nt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Nt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Nt},transmissionSamplerSize:{value:new St},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Nt},attenuationDistance:{value:0},attenuationColor:{value:new Et(0)},specularColor:{value:new Et(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Nt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Nt},anisotropyVector:{value:new St},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Nt}}]),vertexShader:Ht.meshphysical_vert,fragmentShader:Ht.meshphysical_frag};var bl={r:0,b:0,g:0},F_=new Lt,Ff=new Nt;Ff.set(-1,0,0,0,1,0,0,0,1);function B_(s,t,e,i,n,r){let o=new Et(0),a=n===!0?0:1,l,c,u=null,d=0,h=null;function f(y){let S=y.isScene===!0?y.background:null;if(S&&S.isTexture){let v=y.backgroundBlurriness>0;S=t.get(S,v)}return S}function p(y){let S=!1,v=f(y);v===null?m(o,a):v&&v.isColor&&(m(v,1),S=!0);let T=s.xr.getEnvironmentBlendMode();T==="additive"?e.buffers.color.setClear(0,0,0,1,r):T==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||S)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function _(y,S){let v=f(S);v&&v.isCubeTexture?(c===void 0&&(c=new Dt(new Ke(1,1,1),new ni({name:"BackgroundCubeMaterial",uniforms:_s($i.backgroundCube.uniforms),vertexShader:$i.backgroundCube.vertexShader,fragmentShader:$i.backgroundCube.fragmentShader,side:Ve,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(T,E,x){this.matrixWorld.copyPosition(x.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(F_.makeRotationFromEuler(S.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Ff),c.material.toneMapped=Vt.getTransfer(v.colorSpace)!==Jt,(u!==v||d!==v.version||h!==s.toneMapping)&&(c.material.needsUpdate=!0,u=v,d=v.version,h=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new Dt(new Un(2,2),new ni({name:"BackgroundMaterial",uniforms:_s($i.background.uniforms),vertexShader:$i.background.vertexShader,fragmentShader:$i.background.fragmentShader,side:pi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=Vt.getTransfer(v.colorSpace)!==Jt,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||d!==v.version||h!==s.toneMapping)&&(l.material.needsUpdate=!0,u=v,d=v.version,h=s.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function m(y,S){y.getRGB(bl,uh(s)),e.buffers.color.setClear(bl.r,bl.g,bl.b,S,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,S=1){o.set(y),a=S,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(y){a=y,m(o,a)},render:p,addToRenderList:_,dispose:g}}function k_(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=h(null),r=n,o=!1;function a(P,U,V,I,H){let G=!1,z=d(P,I,V,U);r!==z&&(r=z,c(r.object)),G=f(P,I,V,H),G&&p(P,I,V,H),H!==null&&t.update(H,s.ELEMENT_ARRAY_BUFFER),(G||o)&&(o=!1,v(P,U,V,I),H!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function l(){return s.createVertexArray()}function c(P){return s.bindVertexArray(P)}function u(P){return s.deleteVertexArray(P)}function d(P,U,V,I){let H=I.wireframe===!0,G=i[U.id];G===void 0&&(G={},i[U.id]=G);let z=P.isInstancedMesh===!0?P.id:0,Q=G[z];Q===void 0&&(Q={},G[z]=Q);let W=Q[V.id];W===void 0&&(W={},Q[V.id]=W);let Z=W[H];return Z===void 0&&(Z=h(l()),W[H]=Z),Z}function h(P){let U=[],V=[],I=[];for(let H=0;H<e;H++)U[H]=0,V[H]=0,I[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:V,attributeDivisors:I,object:P,attributes:{},index:null}}function f(P,U,V,I){let H=r.attributes,G=U.attributes,z=0,Q=V.getAttributes();for(let W in Q)if(Q[W].location>=0){let tt=H[W],bt=G[W];if(bt===void 0&&(W==="instanceMatrix"&&P.instanceMatrix&&(bt=P.instanceMatrix),W==="instanceColor"&&P.instanceColor&&(bt=P.instanceColor)),tt===void 0||tt.attribute!==bt||bt&&tt.data!==bt.data)return!0;z++}return r.attributesNum!==z||r.index!==I}function p(P,U,V,I){let H={},G=U.attributes,z=0,Q=V.getAttributes();for(let W in Q)if(Q[W].location>=0){let tt=G[W];tt===void 0&&(W==="instanceMatrix"&&P.instanceMatrix&&(tt=P.instanceMatrix),W==="instanceColor"&&P.instanceColor&&(tt=P.instanceColor));let bt={};bt.attribute=tt,tt&&tt.data&&(bt.data=tt.data),H[W]=bt,z++}r.attributes=H,r.attributesNum=z,r.index=I}function _(){let P=r.newAttributes;for(let U=0,V=P.length;U<V;U++)P[U]=0}function m(P){g(P,0)}function g(P,U){let V=r.newAttributes,I=r.enabledAttributes,H=r.attributeDivisors;V[P]=1,I[P]===0&&(s.enableVertexAttribArray(P),I[P]=1),H[P]!==U&&(s.vertexAttribDivisor(P,U),H[P]=U)}function y(){let P=r.newAttributes,U=r.enabledAttributes;for(let V=0,I=U.length;V<I;V++)U[V]!==P[V]&&(s.disableVertexAttribArray(V),U[V]=0)}function S(P,U,V,I,H,G,z){z===!0?s.vertexAttribIPointer(P,U,V,H,G):s.vertexAttribPointer(P,U,V,I,H,G)}function v(P,U,V,I){_();let H=I.attributes,G=V.getAttributes(),z=U.defaultAttributeValues;for(let Q in G){let W=G[Q];if(W.location>=0){let Z=H[Q];if(Z===void 0&&(Q==="instanceMatrix"&&P.instanceMatrix&&(Z=P.instanceMatrix),Q==="instanceColor"&&P.instanceColor&&(Z=P.instanceColor)),Z!==void 0){let tt=Z.normalized,bt=Z.itemSize,Ut=t.get(Z);if(Ut===void 0)continue;let $=Ut.buffer,pt=Ut.type,xt=Ut.bytesPerElement,Ct=pt===s.INT||pt===s.UNSIGNED_INT||Z.gpuType===Fa;if(Z.isInterleavedBufferAttribute){let mt=Z.data,Bt=mt.isInterleavedBuffer===!0?mt.stride:mt.itemSize,ve=Z.offset;if(mt.isInstancedInterleavedBuffer||mt.isInstancedBufferAttribute){for(let It=0;It<W.locationSize;It++)g(W.location+It,mt.meshPerAttribute);P.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=mt.meshPerAttribute*mt.count)}else for(let It=0;It<W.locationSize;It++)m(W.location+It);s.bindBuffer(s.ARRAY_BUFFER,$);for(let It=0;It<W.locationSize;It++)S(W.location+It,bt/W.locationSize,pt,tt,Bt*xt,(ve+bt/W.locationSize*It)*xt,Ct)}else{if(Z.isInstancedBufferAttribute){for(let mt=0;mt<W.locationSize;mt++)g(W.location+mt,Z.meshPerAttribute);P.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let mt=0;mt<W.locationSize;mt++)m(W.location+mt);s.bindBuffer(s.ARRAY_BUFFER,$);for(let mt=0;mt<W.locationSize;mt++)S(W.location+mt,bt/W.locationSize,pt,tt,bt*xt,bt/W.locationSize*mt*xt,Ct)}}else if(z!==void 0){let tt=z[Q];if(tt!==void 0)switch(tt.length){case 2:s.vertexAttrib2fv(W.location,tt);break;case 3:s.vertexAttrib3fv(W.location,tt);break;case 4:s.vertexAttrib4fv(W.location,tt);break;default:s.vertexAttrib1fv(W.location,tt)}}}}y()}function T(){R();for(let P in i){let U=i[P];for(let V in U){let I=U[V];for(let H in I){let G=I[H];for(let z in G)u(G[z].object),delete G[z];delete I[H]}}delete i[P]}}function E(P){if(i[P.id]===void 0)return;let U=i[P.id];for(let V in U){let I=U[V];for(let H in I){let G=I[H];for(let z in G)u(G[z].object),delete G[z];delete I[H]}}delete i[P.id]}function x(P){for(let U in i){let V=i[U];for(let I in V){let H=V[I];if(H[P.id]===void 0)continue;let G=H[P.id];for(let z in G)u(G[z].object),delete G[z];delete H[P.id]}}}function b(P){for(let U in i){let V=i[U],I=P.isInstancedMesh===!0?P.id:0,H=V[I];if(H!==void 0){for(let G in H){let z=H[G];for(let Q in z)u(z[Q].object),delete z[Q];delete H[G]}delete V[I],Object.keys(V).length===0&&delete i[U]}}}function R(){C(),o=!0,r!==n&&(r=n,c(r.object))}function C(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:a,reset:R,resetDefaultState:C,dispose:T,releaseStatesOfGeometry:E,releaseStatesOfObject:b,releaseStatesOfProgram:x,initAttributes:_,enableAttribute:m,disableUnusedAttributes:y}}function z_(s,t,e){let i;function n(l){i=l}function r(l,c){s.drawArrays(i,l,c),e.update(c,i,1)}function o(l,c,u){u!==0&&(s.drawArraysInstanced(i,l,c,u),e.update(c,i,u))}function a(l,c,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,u);let h=0;for(let f=0;f<u;f++)h+=c[f];e.update(h,i,1)}this.setMode=n,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function H_(s,t,e,i){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let x=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function o(x){return!(x!==Ti&&i.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(x){let b=x===Di&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==li&&x!==mi&&!b&&i.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",u=l(c);u!==c&&(wt("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),h=e.logarithmicDepthBuffer===!0&&d===!1;e.reversedDepthBuffer===!0&&d===!1&&wt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&d===!0&&wt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),S=s.getParameter(s.MAX_VARYING_VECTORS),v=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),T=s.getParameter(s.MAX_SAMPLES),E=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:p,maxTextureSize:_,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:y,maxVaryings:S,maxFragmentUniforms:v,maxSamples:T,samples:E}}function V_(s){let t=this,e=null,i=0,n=!1,r=!1,o=new ke,a=new Nt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){let f=d.length!==0||h||i!==0||n;return n=h,i=d.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,h){e=u(d,h,0)},this.setState=function(d,h,f){let p=d.clippingPlanes,_=d.clipIntersection,m=d.clipShadows,g=s.get(d);if(!n||p===null||p.length===0||r&&!m)r?u(null):c();else{let y=r?0:i,S=y*4,v=g.clippingState||null;l.value=v,v=u(p,h,S,f);for(let T=0;T!==S;++T)v[T]=e[T];g.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(d,h,f,p){let _=d!==null?d.length:0,m=null;if(_!==0){if(m=l.value,p!==!0||m===null){let g=f+_*4,y=h.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<g)&&(m=new Float32Array(g));for(let S=0,v=f;S!==_;++S,v+=4)o.copy(d[S]).applyMatrix4(y,a),o.normal.toArray(m,v),m[v+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}var fo=class extends ei{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Hr(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new Ke(5,5,5),r=new ni({name:"CubemapFromEquirect",uniforms:_s(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Ve,blending:us});r.uniforms.tEquirect.value=e;let o=new Dt(n,r),a=e.minFilter;return e.minFilter===wi&&(e.minFilter=Ae),new nr(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,n);t.setRenderTarget(r)}},mf=256,G_=3,W_=20,Bf=256,kf=16,X_=3,q_=new N,Y_=new Et,fr=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new nr(1,10,null),this._boxMesh=new Dt(new Ke(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,r={}){let{size:o=256,position:a=q_}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,h=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,_=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(t.background=l.getClearColor(Y_));let m=new nr(i,n,u);return m.position.copy(a),m.update(l,t),l.autoClear=d,l.autoClearColor=h,l.autoClearDepth=f,l.autoClearStencil=p,t.background=_,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=xf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=_f(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(mf,lh(t))}_fromTexture(t,e){t.mapping===ps||t.mapping===ar?this._setSize(t.image.length===0?mf:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=gf(t,!1,!1),i=Math.log2(t)-G_;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=gf(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,i){let n=this._boxMesh,r=this._cubeCamera;n.material=i,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===ps||t.mapping===ar?(this._cubemapMaterial===null&&(this._cubemapMaterial=xf()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=_f()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Z_(),this._integrationMaterial=K_());let e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/kf);for(let o=0;o<=i;o++){let a=s.lodToRoughness(o,i);if(o>i-X_)r.roughness.value=a,this._renderCube(t,o,this._integrationMaterial);else{let l=a>0?Math.log2(e)+.5*Math.log2(6/(Bf*Math.pow(a,4)))+.5:0;n.roughness.value=a,n.lodBias.value=l,this._renderCube(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=$_());let i=this._blurMaterial,n=i.uniforms,r=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=r.texture,this._renderCube(t,0,i),n.envMap.value=t.texture,this._renderCube(r,0,i)}};function gf(s,t,e){return new fo(s,{minFilter:wi,generateMipmaps:t,type:Di,colorSpace:ti,depthBuffer:e})}function po(s,t,e){return new ni({name:s,uniforms:t,vertexShader:Ht.cube_vert,fragmentShader:e,side:Ve,blending:us,depthTest:!1,depthWrite:!1})}function Z_(){return po("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Bf}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function K_(){return po("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:kf}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function $_(){return po("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${W_}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function _f(){return po("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function xf(){return po("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function j_(s){let t=new WeakMap,e=new WeakMap,i=null;function n(h,f=!1){return h==null?null:f?o(h):r(h)}function r(h){if(h&&h.isTexture){let f=h.mapping;if(f===Na||f===Oa)if(t.has(h)){let p=t.get(h).texture;return a(p,h.mapping)}else{let p=h.image;if(p&&p.height>0){let _=new fo(p.height);return _.fromEquirectangularTexture(s,h),t.set(h,_),h.addEventListener("dispose",c),a(_.texture,h.mapping)}else return null}}return h}function o(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){let f=h.mapping,p=f===Na||f===Oa,_=f===ps||f===ar;if(p||_){let m=e.get(h),g=m!==void 0?m.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==g)return i===null&&(i=new fr(s)),m=p?i.fromEquirectangular(h,m):i.fromCubemap(h,m),m.texture.pmremVersion=h.pmremVersion,e.set(h,m),m.texture;if(m!==void 0)return m.texture;{let y=h.image;return p&&y&&y.height>0||_&&y&&l(y)?(i===null&&(i=new fr(s)),m=p?i.fromEquirectangular(h):i.fromCubemap(h),m.texture.pmremVersion=h.pmremVersion,e.set(h,m),h.addEventListener("dispose",u),m.texture):null}}}return h}function a(h,f){return f===Na?h.mapping=ps:f===Oa&&(h.mapping=ar),h}function l(h){let f=0,p=6;for(let _=0;_<p;_++)h[_]!==void 0&&f++;return f===p}function c(h){let f=h.target;f.removeEventListener("dispose",c);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(h){let f=h.target;f.removeEventListener("dispose",u);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function d(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:d}}function J_(s){let t={};function e(i){if(t[i]!==void 0)return t[i];let n=s.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let n=e(i);return n===null&&es("WebGLRenderer: "+i+" extension not supported."),n}}}function Q_(s,t,e,i){let n={},r=new WeakMap,o=new FinalizationRegistry(p=>delete n[p]);function a(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete n[p.id],o.unregister(p);let _=r.get(p);_&&(t.remove(_),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,_){return n[_.id]!==void 0||(_.addEventListener("dispose",a),n[_.id]=new WeakRef(_),o.register(_,_.id,_),e.memory.geometries++),_}function u(p){let _=p.attributes;for(let m in _)t.update(_[m],s.ARRAY_BUFFER)}function d(p){let _=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let y=_!==null?_.array.length:m.array.length/3-1,S=m.count>=65535?Fr:Ur,v=new S(Math.ceil(y/3)*6,1),T=v.array;if(_!==null){let x=_.array;g=_.version;for(let b=0,R=0;b<y;b+=3){let C=x[b+0],P=x[b+1],U=x[b+2];T[R++]=C,T[R++]=P,T[R++]=P,T[R++]=U,T[R++]=U,T[R++]=C}}else{g=m.version;for(let x=0,b=0;x<y;x+=3){let R=x+0,C=x+1,P=x+2;T[b++]=R,T[b++]=C,T[b++]=C,T[b++]=P,T[b++]=P,T[b++]=R}}v.version=g;let E=r.get(p);E&&t.remove(E),r.set(p,v)}function h(p){let _=r.get(p);if(_){let m=p.index;m!==null&&_.version<m.version&&d(p)}else d(p);return r.get(p)}function f(){for(let p in n){let _=n[p].deref();_!==void 0&&l(_)}}return{get:c,update:u,getWireframeAttribute:h,dispose:f}}function tx(s,t,e){let i;function n(d){i=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,h){s.drawElements(i,h,r,d*o),e.update(h,i,1)}function c(d,h,f){f!==0&&(s.drawElementsInstanced(i,h,r,d*o,f),e.update(h,i,f))}function u(d,h,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,h,0,r,d,0,f);let _=0;for(let m=0;m<f;m++)_+=h[m];e.update(_,i,1)}this.setMode=n,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function ex(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case s.TRIANGLES:e.triangles+=a*(r/3);break;case s.LINES:e.lines+=a*(r/2);break;case s.LINE_STRIP:e.lines+=a*(r-1);break;case s.LINE_LOOP:e.lines+=a*r;break;case s.POINTS:e.points+=a*r;break;default:Pt("WebGLInfo: Unknown draw mode:",o);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function ix(s,t,e){let i=new WeakMap,n=new ne;function r(o,a,l){let c=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=u!==void 0?u.length:0,h=i.get(a);if(h===void 0||h.count!==d){let R=function(){x.dispose(),i.delete(a),a.removeEventListener("dispose",R)};h!==void 0&&h.texture.dispose();let f=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],S=0;f===!0&&(S=1),p===!0&&(S=2),_===!0&&(S=3);let v=a.attributes.position.count*S,T=1;v>t.maxTextureSize&&(T=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let E=new Float32Array(v*T*4*d),x=new Or(E,v,T,d);x.type=mi,x.needsUpdate=!0;let b=S*4;for(let C=0;C<d;C++){let P=m[C],U=g[C],V=y[C],I=v*T*4*C;for(let H=0;H<P.count;H++){let G=H*b;f===!0&&(n.fromBufferAttribute(P,H),E[I+G+0]=n.x,E[I+G+1]=n.y,E[I+G+2]=n.z,E[I+G+3]=0),p===!0&&(n.fromBufferAttribute(U,H),E[I+G+4]=n.x,E[I+G+5]=n.y,E[I+G+6]=n.z,E[I+G+7]=0),_===!0&&(n.fromBufferAttribute(V,H),E[I+G+8]=n.x,E[I+G+9]=n.y,E[I+G+10]=n.z,E[I+G+11]=V.itemSize===4?n.w:1)}}h={count:d,texture:x,size:new St(v,T)},i.set(a,h),a.addEventListener("dispose",R)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",o.morphTexture,e);else{let f=0;for(let _=0;_<c.length;_++)f+=c[_];let p=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",h.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",h.size)}return{update:r}}function nx(s,t,e,i,n){let r=new WeakMap;function o(c){let u=n.render.frame,d=c.geometry,h=t.get(c,d);if(r.get(h)!==u&&(t.update(h),r.set(h,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return h}function a(){r=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),i.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:o,dispose:a}}var sx={[Hc]:"LINEAR_TONE_MAPPING",[Vc]:"REINHARD_TONE_MAPPING",[Gc]:"CINEON_TONE_MAPPING",[Wc]:"ACES_FILMIC_TONE_MAPPING",[qc]:"AGX_TONE_MAPPING",[Yc]:"NEUTRAL_TONE_MAPPING",[Xc]:"CUSTOM_TONE_MAPPING"};function rx(s,t,e,i,n,r){let o=new ei(t,e,{type:s,depthBuffer:n,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,u=new se;u.setAttribute("position",new ce([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new ce([0,2,0,0,2,0],2));let d=new ba({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),h=new Dt(u,d),f=new vn(-1,1,1,-1,0,1),p=null,_=null,m=!1,g,y=null,S=[],v=!1;this.setSize=function(T,E){o.setSize(T,E),a!==null&&a.setSize(T,E),l!==null&&l.setSize(T,E);for(let x=0;x<S.length;x++){let b=S[x];b.setSize&&b.setSize(T,E)}},this.setEffects=function(T){S=T,v=S.length>0&&S[0].isRenderPass===!0;let E=o.width,x=o.height;S.length>0&&a===null&&(a=new ei(E,x,{type:Di,depthBuffer:!1,stencilBuffer:!1}),l=new ei(E,x,{type:Di,depthBuffer:!1,stencilBuffer:!1}));let b=n===!0&&S.some(R=>R.needsDepthTexture===!0);b!==(o.depthTexture!==null)&&(b===!0&&c===null&&(c=new mn(E,x),r===!0&&(c.format=Mn,c.type=gs)),o.dispose(),o.depthTexture=b?c:null,o.resolveDepthBuffer=b,o.storeMultisampledDepthBuffer=b);for(let R=0;R<S.length;R++){let C=S[R];C.setSize&&C.setSize(E,x),b&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(T,E){if(m||T.toneMapping===Yi&&S.length===0)return!1;if(y=E,E!==null){let x=E.width,b=E.height;(o.width!==x||o.height!==b)&&this.setSize(x,b)}return v===!1&&T.setRenderTarget(o),g=T.toneMapping,T.toneMapping=Yi,!0},this.hasRenderPass=function(){return v},this.end=function(T,E){T.toneMapping=g,m=!0;let x=o,b=a;for(let R=0;R<S.length;R++){let C=S[R];C.enabled!==!1&&(C.render(T,b,x,E),C.needsSwap!==!1&&(x=b,b=b===a?l:a))}if(p!==T.outputColorSpace||_!==T.toneMapping){p=T.outputColorSpace,_=T.toneMapping,d.defines={},Vt.getTransfer(p)===Jt&&(d.defines.SRGB_TRANSFER="");let R=sx[_];R&&(d.defines[R]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=x.texture,T.setRenderTarget(y),T.render(h,f),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var zf=new Ce,Hf=new mn(1,1),Vf=new Gr(1),Gf=new Or,Wf=new _a,Xf=new Hr,yf=[],vf=[],bf=new Float32Array(16),Mf=new Float32Array(9),Sf=new Float32Array(4);function pr(s,t,e){let i=s[0];if(i<=0||i>0)return s;let n=t*e,r=yf[n];if(r===void 0&&(r=new Float32Array(n),yf[n]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,s[o].toArray(r,a)}return r}function Re(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function Ie(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function wl(s,t){let e=vf[t];e===void 0&&(e=new Int32Array(t),vf[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function ox(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function ax(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Re(e,t))return;s.uniform2fv(this.addr,t),Ie(e,t)}}function lx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Re(e,t))return;s.uniform3fv(this.addr,t),Ie(e,t)}}function cx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Re(e,t))return;s.uniform4fv(this.addr,t),Ie(e,t)}}function hx(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Re(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ie(e,t)}else{if(Re(e,i))return;Sf.set(i),s.uniformMatrix2fv(this.addr,!1,Sf),Ie(e,i)}}function ux(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Re(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ie(e,t)}else{if(Re(e,i))return;Mf.set(i),s.uniformMatrix3fv(this.addr,!1,Mf),Ie(e,i)}}function dx(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Re(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ie(e,t)}else{if(Re(e,i))return;bf.set(i),s.uniformMatrix4fv(this.addr,!1,bf),Ie(e,i)}}function fx(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function px(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Re(e,t))return;s.uniform2iv(this.addr,t),Ie(e,t)}}function mx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Re(e,t))return;s.uniform3iv(this.addr,t),Ie(e,t)}}function gx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Re(e,t))return;s.uniform4iv(this.addr,t),Ie(e,t)}}function _x(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function xx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Re(e,t))return;s.uniform2uiv(this.addr,t),Ie(e,t)}}function yx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Re(e,t))return;s.uniform3uiv(this.addr,t),Ie(e,t)}}function vx(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Re(e,t))return;s.uniform4uiv(this.addr,t),Ie(e,t)}}function Tl(s){return s.version===0&&(s.compareFunction=sh,s.needsUpdate=!0),s}function bx(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?r=Tl(Hf):r=zf,e.setTexture2D(t||r,n)}function Mx(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||Wf,n)}function Sx(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Tl(Vf):r=Xf,e.setTextureCube(t||r,n)}function wx(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||Gf,n)}function Tx(s){switch(s){case 5126:return ox;case 35664:return ax;case 35665:return lx;case 35666:return cx;case 35674:return hx;case 35675:return ux;case 35676:return dx;case 5124:case 35670:return fx;case 35667:case 35671:return px;case 35668:case 35672:return mx;case 35669:case 35673:return gx;case 5125:return _x;case 36294:return xx;case 36295:return yx;case 36296:return vx;case 35678:case 36198:case 36298:case 36306:case 35682:return bx;case 35679:case 36299:case 36307:return Mx;case 35680:case 36300:case 36308:case 36293:return Sx;case 36289:case 36303:case 36311:case 36292:return wx}}function Ex(s,t){s.uniform1fv(this.addr,t)}function Ax(s,t){let e=pr(t,this.size,2);s.uniform2fv(this.addr,e)}function Cx(s,t){let e=pr(t,this.size,3);s.uniform3fv(this.addr,e)}function Rx(s,t){let e=pr(t,this.size,4);s.uniform4fv(this.addr,e)}function Ix(s,t){let e=pr(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Px(s,t){let e=pr(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Lx(s,t){let e=pr(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function Dx(s,t){s.uniform1iv(this.addr,t)}function Nx(s,t){s.uniform2iv(this.addr,t)}function Ox(s,t){s.uniform3iv(this.addr,t)}function Ux(s,t){s.uniform4iv(this.addr,t)}function Fx(s,t){s.uniform1uiv(this.addr,t)}function Bx(s,t){s.uniform2uiv(this.addr,t)}function kx(s,t){s.uniform3uiv(this.addr,t)}function zx(s,t){s.uniform4uiv(this.addr,t)}function Hx(s,t,e){let i=this.cache,n=t.length,r=wl(e,n);Re(i,r)||(s.uniform1iv(this.addr,r),Ie(i,r));let o;this.type===s.SAMPLER_2D_SHADOW?o=Tl(Hf):o=zf;for(let a=0;a!==n;++a)e.setTexture2D(t[a]||o,r[a])}function Vx(s,t,e){let i=this.cache,n=t.length,r=wl(e,n);Re(i,r)||(s.uniform1iv(this.addr,r),Ie(i,r));for(let o=0;o!==n;++o)e.setTexture3D(t[o]||Wf,r[o])}function Gx(s,t,e){let i=this.cache,n=t.length,r=wl(e,n);Re(i,r)||(s.uniform1iv(this.addr,r),Ie(i,r));let o;this.type===s.SAMPLER_CUBE_SHADOW?o=Tl(Vf):o=Xf;for(let a=0;a!==n;++a)e.setTextureCube(t[a]||o,r[a])}function Wx(s,t,e){let i=this.cache,n=t.length,r=wl(e,n);Re(i,r)||(s.uniform1iv(this.addr,r),Ie(i,r));for(let o=0;o!==n;++o)e.setTexture2DArray(t[o]||Gf,r[o])}function Xx(s){switch(s){case 5126:return Ex;case 35664:return Ax;case 35665:return Cx;case 35666:return Rx;case 35674:return Ix;case 35675:return Px;case 35676:return Lx;case 5124:case 35670:return Dx;case 35667:case 35671:return Nx;case 35668:case 35672:return Ox;case 35669:case 35673:return Ux;case 5125:return Fx;case 36294:return Bx;case 36295:return kx;case 36296:return zx;case 35678:case 36198:case 36298:case 36306:case 35682:return Hx;case 35679:case 36299:case 36307:return Vx;case 35680:case 36300:case 36308:case 36293:return Gx;case 36289:case 36303:case 36311:case 36292:return Wx}}var Mh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Tx(e.type)}},Sh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Xx(e.type)}},wh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let n=this.seq;for(let r=0,o=n.length;r!==o;++r){let a=n[r];a.setValue(t,e[a.id],i)}}},vh=/(\w+)(\])?(\[|\.)?/g;function wf(s,t){s.seq.push(t),s.map[t.id]=t}function qx(s,t,e){let i=s.name,n=i.length;for(vh.lastIndex=0;;){let r=vh.exec(i),o=vh.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===n){wf(e,c===void 0?new Mh(a,s,t):new Sh(a,s,t));break}else{let d=e.map[a];d===void 0&&(d=new wh(a),wf(e,d)),e=d}}}var dr=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);qx(a,l,this)}let n=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(o):r.push(o);n.length>0&&(this.seq=n.concat(r))}setValue(t,e,i,n){let r=this.map[e];r!==void 0&&r.setValue(t,i,n)}setOptional(t,e,i){let n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,n)}}static seqWithValue(t,e){let i=[];for(let n=0,r=t.length;n!==r;++n){let o=t[n];o.id in e&&i.push(o)}return i}};function Tf(s,t,e){let i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}var Yx=37297,Zx=0;function Kx(s,t){let e=s.split(`
`),i=[],n=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=n;o<r;o++){let a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}var Ef=new Nt;function $x(s){Vt._getMatrix(Ef,Vt.workingColorSpace,s);let t=`mat3( ${Ef.elements.map(e=>e.toFixed(4))} )`;switch(Vt.getTransfer(s)){case Dr:return[t,"LinearTransferOETF"];case Jt:return[t,"sRGBTransferOETF"];default:return wt("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Af(s,t,e){let i=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+Kx(s.getShaderSource(t),a)}else return r}function jx(s,t){let e=$x(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Jx={[Hc]:"Linear",[Vc]:"Reinhard",[Gc]:"Cineon",[Wc]:"ACESFilmic",[qc]:"AgX",[Yc]:"Neutral",[Xc]:"Custom"};function Qx(s,t){let e=Jx[t];return e===void 0?(wt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Ml=new N;function ty(){Vt.getLuminanceCoefficients(Ml);let s=Ml.x.toFixed(4),t=Ml.y.toFixed(4),e=Ml.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ey(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(uo).join(`
`)}function iy(s){let t=[];for(let e in s){let i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function ny(s,t){let e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let r=s.getActiveAttrib(t,n),o=r.name,a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:s.getAttribLocation(t,o),locationSize:a}}return e}function uo(s){return s!==""}function Cf(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Rf(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var sy=/^[ \t]*#include +<([\w\d./]+)>/gm;function Th(s){return s.replace(sy,ry)}function ry(s,t){let e=Ht[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Th(e)}var oy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function If(s){return s.replace(oy,ay)}function ay(s,t,e,i){let n="";for(let r=parseInt(t);r<parseInt(e);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function Pf(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var ly={[eo]:"SHADOWMAP_TYPE_PCF",[or]:"SHADOWMAP_TYPE_VSM"};function cy(s){return ly[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var hy={[ar]:"ENVMAP_MODE_REFRACTION"};function uy(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":hy[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var dy={[Da]:"ENVMAP_BLENDING_MULTIPLY",[Zd]:"ENVMAP_BLENDING_MIX",[Kd]:"ENVMAP_BLENDING_ADD"};function fy(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":dy[s.combine]||"ENVMAP_BLENDING_NONE"}function py(s,t,e,i){let n=s.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=cy(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=uy(e),d=fy(e),h=ey(e),f=iy(r),p=n.createProgram(),_,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(_=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(uo).join(`
`),_.length>0&&(_+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(uo).join(`
`),m.length>0&&(m+=`
`)):(_=[Pf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(uo).join(`
`),m=[Pf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+d:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Yi?"#define TONE_MAPPING":"",e.toneMapping!==Yi?Ht.tonemapping_pars_fragment:"",e.toneMapping!==Yi?Qx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ht.colorspace_pars_fragment,jx("linearToOutputTexel",e.outputColorSpace),ty(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(uo).join(`
`)),o=Th(o),o=Cf(o,e),o=Rf(o,e),a=Th(a),a=Cf(a,e),a=Rf(a,e),o=If(o),a=If(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,_=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,m=["#define varying in",e.glslVersion===oh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===oh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let y=g+_+o,S=g+m+a,v=Tf(n,n.VERTEX_SHADER,y),T=Tf(n,n.FRAGMENT_SHADER,S);n.attachShader(p,v),n.attachShader(p,T),e.index0AttributeName!==void 0?n.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(p,0,"position"),n.linkProgram(p);function E(C){if(s.debug.checkShaderErrors){let P=n.getProgramInfoLog(p)||"",U=n.getShaderInfoLog(v)||"",V=n.getShaderInfoLog(T)||"",I=P.trim(),H=U.trim(),G=V.trim(),z=!0,Q=!0;if(n.getProgramParameter(p,n.LINK_STATUS)===!1)if(z=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,p,v,T);else{let W=Af(n,v,"vertex"),Z=Af(n,T,"fragment");Pt("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(p,n.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+I+`
`+W+`
`+Z)}else I!==""?wt("WebGLProgram: Program Info Log:",I):(H===""||G==="")&&(Q=!1);Q&&(C.diagnostics={runnable:z,programLog:I,vertexShader:{log:H,prefix:_},fragmentShader:{log:G,prefix:m}})}n.deleteShader(v),n.deleteShader(T),x=new dr(n,p),b=ny(n,p)}let x;this.getUniforms=function(){return x===void 0&&E(this),x};let b;this.getAttributes=function(){return b===void 0&&E(this),b};let R=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=n.getProgramParameter(p,Yx)),R},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Zx++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=v,this.fragmentShader=T,this}var my=0,Eh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new Ah(t),e.set(t,i)),i}},Ah=class{constructor(t){this.id=my++,this.code=t,this.usedTimes=0}};function gy(s){return s===Hn||s===oo||s===ao}function _y(s,t,e,i,n,r){let o=new Ks,a=new Eh,l=new Set,c=[],u=new Map,d=i.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(x){return l.add(x),x===0?"uv":`uv${x}`}function p(x,b,R,C,P,U){let V=C.fog,I=P.geometry,H=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?C.environment:null,G=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,z=t.get(x.envMap||H,G),Q=h[x.type],W=i.precision;x.precision!==null&&(W=i.getMaxPrecision(x.precision),W!==x.precision&&wt("WebGLProgram.getParameters:",x.precision,"not supported, using",W,"instead."));let Z=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,tt=Z!==void 0?Z.length:0,bt=0;I.morphAttributes.position!==void 0&&(bt=1),I.morphAttributes.normal!==void 0&&(bt=2),I.morphAttributes.color!==void 0&&(bt=3);let Ut,$,pt,xt;if(Q){let dt=$i[Q];Ut=dt.vertexShader,$=dt.fragmentShader}else{Ut=x.vertexShader,$=x.fragmentShader;let dt=a.getVertexShaderStage(x),ee=a.getFragmentShaderStage(x);a.update(x,dt,ee),pt=dt.id,xt=ee.id}let Ct=s.getRenderTarget(),mt=s.state.buffers.depth.getReversed(),Bt=P.isInstancedMesh===!0,ve=P.isBatchedMesh===!0,It=!!x.map,te=!!x.matcap,re=!!z,Xt=re&&z.isPMREMTexture===!0,ze=!!x.aoMap,Te=!!x.lightMap,ri=!!x.bumpMap&&x.wireframe===!1,pe=!!x.normalMap,Oi=!!x.displacementMap,Ne=!!x.emissiveMap,_i=!!x.metalnessMap,xi=!!x.roughnessMap,yi=x.anisotropy>0,O=x.clearcoat>0,vi=x.diffuseRoughness>0,ue=x.dispersion>0,de=x.retroreflectivity>0,ut=x.iridescence>0,Ee=x.sheen>0,Rt=x.transmission>0,Ot=yi&&!!x.anisotropyMap,A=O&&!!x.clearcoatMap,M=O&&!!x.clearcoatNormalMap,B=O&&!!x.clearcoatRoughnessMap,et=vi&&!!x.diffuseRoughnessMap,J=ut&&!!x.iridescenceMap,st=ut&&!!x.iridescenceThicknessMap,ct=Ee&&!!x.sheenColorMap,Y=Ee&&!!x.sheenRoughnessMap,K=!!x.specularMap,ot=!!x.specularColorMap,L=!!x.specularIntensityMap,j=Rt&&!!x.transmissionMap,q=Rt&&!!x.thicknessMap,at=!!x.gradientMap,nt=!!x.alphaMap,rt=x.alphaTest>0,Tt=!!x.alphaHash,zt=!!x.extensions,it=Yi;x.toneMapped&&(Ct===null||Ct.isXRRenderTarget===!0)&&(it=s.toneMapping);let At=Xt?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,kt={shaderID:Q,shaderType:x.type,shaderName:x.name,vertexShader:Ut,fragmentShader:$,defines:x.defines,customVertexShaderID:pt,customFragmentShaderID:xt,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:W,batching:ve,batchingColor:ve&&P._colorsTexture!==null,instancing:Bt,instancingColor:Bt&&P.instanceColor!==null,instancingMorph:Bt&&P.morphTexture!==null,outputColorSpace:Ct===null?s.outputColorSpace:Ct.isXRRenderTarget===!0?Ct.texture.colorSpace:Vt.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:It,matcap:te,envMap:re,envMapMode:re&&z.mapping,envMapPMREM:Xt,envMapMaxLod:Xt?At.length-1:null,envMapSize:Xt?At[0].width:null,aoMap:ze,lightMap:Te,bumpMap:ri,normalMap:pe,displacementMap:Oi,emissiveMap:Ne,normalMapObjectSpace:pe&&x.normalMapType===Qd,normalMapTangentSpace:pe&&x.normalMapType===co,packedNormalMap:pe&&x.normalMapType===co&&gy(x.normalMap.format),metalnessMap:_i,roughnessMap:xi,anisotropy:yi,anisotropyMap:Ot,clearcoat:O,clearcoatMap:A,clearcoatNormalMap:M,clearcoatRoughnessMap:B,diffuseRoughness:vi,diffuseRoughnessMap:et,dispersion:ue,retroreflection:de,iridescence:ut,iridescenceMap:J,iridescenceThicknessMap:st,sheen:Ee,sheenColorMap:ct,sheenRoughnessMap:Y,specularMap:K,specularColorMap:ot,specularIntensityMap:L,transmission:Rt,transmissionMap:j,thicknessMap:q,gradientMap:at,opaque:x.transparent===!1&&x.blending===zn&&x.alphaToCoverage===!1,alphaMap:nt,alphaTest:rt,alphaHash:Tt,combine:x.combine,mapUv:It&&f(x.map.channel),aoMapUv:ze&&f(x.aoMap.channel),lightMapUv:Te&&f(x.lightMap.channel),bumpMapUv:ri&&f(x.bumpMap.channel),normalMapUv:pe&&f(x.normalMap.channel),displacementMapUv:Oi&&f(x.displacementMap.channel),emissiveMapUv:Ne&&f(x.emissiveMap.channel),metalnessMapUv:_i&&f(x.metalnessMap.channel),roughnessMapUv:xi&&f(x.roughnessMap.channel),anisotropyMapUv:Ot&&f(x.anisotropyMap.channel),clearcoatMapUv:A&&f(x.clearcoatMap.channel),clearcoatNormalMapUv:M&&f(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:B&&f(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:et&&f(x.diffuseRoughnessMap.channel),iridescenceMapUv:J&&f(x.iridescenceMap.channel),iridescenceThicknessMapUv:st&&f(x.iridescenceThicknessMap.channel),sheenColorMapUv:ct&&f(x.sheenColorMap.channel),sheenRoughnessMapUv:Y&&f(x.sheenRoughnessMap.channel),specularMapUv:K&&f(x.specularMap.channel),specularColorMapUv:ot&&f(x.specularColorMap.channel),specularIntensityMapUv:L&&f(x.specularIntensityMap.channel),transmissionMapUv:j&&f(x.transmissionMap.channel),thicknessMapUv:q&&f(x.thicknessMap.channel),alphaMapUv:nt&&f(x.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(pe||yi),vertexNormals:!!I.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!I.attributes.uv&&(It||nt),fog:!!V,useFog:x.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||I.attributes.normal===void 0&&pe===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:mt,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:tt,morphTextureStride:bt,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:U.filter(dt=>dt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:s.shadowMap.enabled&&R.length>0,shadowMapType:s.shadowMap.type,toneMapping:it,decodeVideoTexture:It&&x.map.isVideoTexture===!0&&Vt.getTransfer(x.map.colorSpace)===Jt,decodeVideoTextureEmissive:Ne&&x.emissiveMap.isVideoTexture===!0&&Vt.getTransfer(x.emissiveMap.colorSpace)===Jt,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===$e,flipSided:x.side===Ve,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:zt&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(zt&&x.extensions.multiDraw===!0||ve)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return kt.vertexUv1s=l.has(1),kt.vertexUv2s=l.has(2),kt.vertexUv3s=l.has(3),l.clear(),kt}function _(x){let b=[];if(x.shaderID?b.push(x.shaderID):(b.push(x.customVertexShaderID),b.push(x.customFragmentShaderID)),x.defines!==void 0)for(let R in x.defines)b.push(R),b.push(x.defines[R]);return x.isRawShaderMaterial===!1&&(m(b,x),g(b,x),b.push(s.outputColorSpace)),b.push(x.customProgramCacheKey),b.join()}function m(x,b){x.push(b.precision),x.push(b.outputColorSpace),x.push(b.envMapMode),x.push(b.envMapPMREM),x.push(b.envMapMaxLod),x.push(b.envMapSize),x.push(b.mapUv),x.push(b.alphaMapUv),x.push(b.lightMapUv),x.push(b.aoMapUv),x.push(b.bumpMapUv),x.push(b.normalMapUv),x.push(b.displacementMapUv),x.push(b.emissiveMapUv),x.push(b.metalnessMapUv),x.push(b.roughnessMapUv),x.push(b.anisotropyMapUv),x.push(b.clearcoatMapUv),x.push(b.clearcoatNormalMapUv),x.push(b.clearcoatRoughnessMapUv),x.push(b.diffuseRoughnessMapUv),x.push(b.iridescenceMapUv),x.push(b.iridescenceThicknessMapUv),x.push(b.sheenColorMapUv),x.push(b.sheenRoughnessMapUv),x.push(b.specularMapUv),x.push(b.specularColorMapUv),x.push(b.specularIntensityMapUv),x.push(b.transmissionMapUv),x.push(b.thicknessMapUv),x.push(b.combine),x.push(b.fogExp2),x.push(b.sizeAttenuation),x.push(b.morphTargetsCount),x.push(b.numSunLights),x.push(b.numDirLights),x.push(b.numPointLights),x.push(b.numSpotLights),x.push(b.numSpotLightMaps),x.push(b.numHemiLights),x.push(b.numRectAreaLights),x.push(b.numSunLightShadows),x.push(b.numDirLightShadows),x.push(b.numPointLightShadows),x.push(b.numSpotLightShadows),x.push(b.numSpotLightShadowsWithMaps),x.push(b.numLightProbes),x.push(b.numLightProbeGrids),x.push(b.shadowMapType),x.push(b.toneMapping),x.push(b.numClippingPlanes),x.push(b.numClipIntersection),x.push(b.depthPacking)}function g(x,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.retroreflection&&o.enable(24),b.diffuseRoughness&&o.enable(25),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),b.packedNormalMap&&o.enable(22),b.vertexNormals&&o.enable(23),x.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),b.numLightProbeGrids>0&&o.enable(22),b.hasPositionAttribute&&o.enable(23),x.push(o.mask)}function y(x){let b=h[x.type],R;if(b){let C=$i[b];R=df.clone(C.uniforms)}else R=x.uniforms;return R}function S(x,b){let R=u.get(b);return R!==void 0?++R.usedTimes:(R=new py(s,b,x,n),c.push(R),u.set(b,R)),R}function v(x){if(--x.usedTimes===0){let b=c.indexOf(x);c[b]=c[c.length-1],c.pop(),u.delete(x.cacheKey),x.destroy()}}function T(x){a.remove(x)}function E(){a.dispose()}return{getParameters:p,getProgramCacheKey:_,getUniforms:y,acquireProgram:S,releaseProgram:v,releaseShaderCache:T,programs:c,dispose:E}}function xy(){let s=new WeakMap;function t(o){return s.has(o)}function e(o){let a=s.get(o);return a===void 0&&(a={},s.set(o,a)),a}function i(o){s.delete(o)}function n(o,a,l){s.get(o)[a]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:r}}function yy(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function Lf(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Df(){let s=[],t=0,e=[],i=[],n=[];function r(){t=0,e.length=0,i.length=0,n.length=0}function o(h){let f=0;return h.isInstancedMesh&&(f+=2),h.isSkinnedMesh&&(f+=1),f}function a(h,f,p,_,m,g){let y=s[t];return y===void 0?(y={id:h.id,object:h,geometry:f,material:p,materialVariant:o(h),groupOrder:_,renderOrder:h.renderOrder,z:m,group:g},s[t]=y):(y.id=h.id,y.object=h,y.geometry=f,y.material=p,y.materialVariant=o(h),y.groupOrder=_,y.renderOrder=h.renderOrder,y.z=m,y.group=g),t++,y}function l(h,f,p,_,m,g,y){y.reversedDepth===!0&&(m=-m);let S=a(h,f,p,_,m,g);p.transmission>0?i.push(S):p.transparent===!0?n.push(S):e.push(S)}function c(h,f,p,_,m,g){let y=a(h,f,p,_,m,g);p.transmission>0?i.unshift(y):p.transparent===!0?n.unshift(y):e.unshift(y)}function u(h,f){e.length>1&&e.sort(h||yy),i.length>1&&i.sort(f||Lf),n.length>1&&n.sort(f||Lf)}function d(){for(let h=t,f=s.length;h<f;h++){let p=s[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:n,init:r,push:l,unshift:c,finish:d,sort:u}}function vy(){let s=new WeakMap;function t(i,n){let r=s.get(i),o;return r===void 0?(o=new Df,s.set(i,[o])):n>=r.length?(o=new Df,r.push(o)):o=r[n],o}function e(){s=new WeakMap}return{get:t,dispose:e}}function by(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new N,color:new Et};break;case"SpotLight":e={position:new N,direction:new N,color:new Et,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new N,color:new Et,distance:0,decay:0};break;case"HemisphereLight":e={direction:new N,skyColor:new Et,groundColor:new Et};break;case"RectAreaLight":e={color:new Et,position:new N,halfWidth:new N,halfHeight:new N};break}return s[t.id]=e,e}}}function My(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var Sy=0;function wy(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function Ty(s){let t=new by,e=My(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new N);let n=new N,r=new Lt,o=new Lt;function a(c){let u=0,d=0,h=0;for(let U=0;U<9;U++)i.probe[U].set(0,0,0);let f=0,p=0,_=0,m=0,g=0,y=0,S=0,v=0,T=0,E=0,x=0,b=0,R=0,C=0;c.sort(wy);for(let U=0,V=c.length;U<V;U++){let I=c[U],H=I.color,G=I.intensity,z=I.distance,Q=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===Hn?Q=I.shadow.map.texture:Q=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)u+=H.r*G,d+=H.g*G,h+=H.b*G;else if(I.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(I.sh.coefficients[W],G);C++}else if(I.isSunLight){let W=t.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Z=I.shadow,tt=e.get(I);tt.shadowIntensity=Z.intensity,tt.shadowBias=Z.bias,tt.shadowNormalBias=Z.normalBias,tt.shadowRadius=Z.radius,tt.shadowMapSize.copy(Z.mapSize).multiply(Z.getFrameExtents()),i.sunShadow[p]=tt,i.sunShadowMap[p]=Q;let bt=Z.getViewportCount();for(let Ut=0;Ut<bt;Ut++)i.sunShadowMatrix[_+Ut]=Z.getMatrix(Ut),i.sunShadowCascade[_+Ut]=Z._cascadeData[Ut];_+=bt,p++}i.sun[f]=W,f++}else if(I.isDirectionalLight){let W=t.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Z=I.shadow,tt=e.get(I);tt.shadowIntensity=Z.intensity,tt.shadowBias=Z.bias,tt.shadowNormalBias=Z.normalBias,tt.shadowRadius=Z.radius,tt.shadowMapSize=Z.mapSize,i.directionalShadow[m]=tt,i.directionalShadowMap[m]=Q,i.directionalShadowMatrix[m]=I.shadow.matrix,T++}i.directional[m]=W,m++}else if(I.isSpotLight){let W=t.get(I);W.position.setFromMatrixPosition(I.matrixWorld),W.color.copy(H).multiplyScalar(G),W.distance=z,W.coneCos=Math.cos(I.angle),W.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),W.decay=I.decay,i.spot[y]=W;let Z=I.shadow;if(I.map&&(i.spotLightMap[b]=I.map,b++,Z.updateMatrices(I),I.castShadow&&R++),i.spotLightMatrix[y]=Z.matrix,I.castShadow){let tt=e.get(I);tt.shadowIntensity=Z.intensity,tt.shadowBias=Z.bias,tt.shadowNormalBias=Z.normalBias,tt.shadowRadius=Z.radius,tt.shadowMapSize=Z.mapSize,i.spotShadow[y]=tt,i.spotShadowMap[y]=Q,x++}y++}else if(I.isRectAreaLight){let W=t.get(I);W.color.copy(H).multiplyScalar(G),W.halfWidth.set(I.width*.5,0,0),W.halfHeight.set(0,I.height*.5,0),i.rectArea[S]=W,S++}else if(I.isPointLight){let W=t.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),W.distance=I.distance,W.decay=I.decay,I.castShadow){let Z=I.shadow,tt=e.get(I);tt.shadowIntensity=Z.intensity,tt.shadowBias=Z.bias,tt.shadowNormalBias=Z.normalBias,tt.shadowRadius=Z.radius,tt.shadowMapSize=Z.mapSize,tt.shadowCameraNear=Z.camera.near,tt.shadowCameraFar=Z.camera.far,i.pointShadow[g]=tt,i.pointShadowMap[g]=Q,i.pointShadowMatrix[g]=I.shadow.matrix,E++}i.point[g]=W,g++}else if(I.isHemisphereLight){let W=t.get(I);W.skyColor.copy(I.color).multiplyScalar(G),W.groundColor.copy(I.groundColor).multiplyScalar(G),i.hemi[v]=W,v++}}S>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ft.LTC_FLOAT_1,i.rectAreaLTC2=ft.LTC_FLOAT_2):(i.rectAreaLTC1=ft.LTC_HALF_1,i.rectAreaLTC2=ft.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=d,i.ambient[2]=h;let P=i.hash;(P.sunLength!==f||P.directionalLength!==m||P.pointLength!==g||P.spotLength!==y||P.rectAreaLength!==S||P.hemiLength!==v||P.numSunShadows!==p||P.numDirectionalShadows!==T||P.numPointShadows!==E||P.numSpotShadows!==x||P.numSpotMaps!==b||P.numLightProbes!==C)&&(i.sun.length=f,i.directional.length=m,i.spot.length=y,i.rectArea.length=S,i.point.length=g,i.hemi.length=v,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=_,i.sunShadowCascade.length=_,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.directionalShadowMatrix.length=T,i.pointShadow.length=E,i.pointShadowMap.length=E,i.pointShadowMatrix.length=E,i.spotShadow.length=x,i.spotShadowMap.length=x,i.spotLightMatrix.length=x+b-R,i.spotLightMap.length=b,i.numSpotLightShadowsWithMaps=R,i.numLightProbes=C,P.sunLength=f,P.directionalLength=m,P.pointLength=g,P.spotLength=y,P.rectAreaLength=S,P.hemiLength=v,P.numSunShadows=p,P.numDirectionalShadows=T,P.numPointShadows=E,P.numSpotShadows=x,P.numSpotMaps=b,P.numLightProbes=C,i.version=Sy++)}function l(c,u){let d=0,h=0,f=0,p=0,_=0,m=0,g=u.matrixWorldInverse;for(let y=0,S=c.length;y<S;y++){let v=c[y];if(v.isSunLight){let T=i.sun[d];T.direction.setFromMatrixPosition(v.matrixWorld),T.direction.transformDirection(g),d++}else if(v.isDirectionalLight){let T=i.directional[h];T.direction.setFromMatrixPosition(v.matrixWorld),n.setFromMatrixPosition(v.target.matrixWorld),T.direction.sub(n),T.direction.transformDirection(g),h++}else if(v.isSpotLight){let T=i.spot[p];T.position.setFromMatrixPosition(v.matrixWorld),T.position.applyMatrix4(g),T.direction.setFromMatrixPosition(v.matrixWorld),n.setFromMatrixPosition(v.target.matrixWorld),T.direction.sub(n),T.direction.transformDirection(g),p++}else if(v.isRectAreaLight){let T=i.rectArea[_];T.position.setFromMatrixPosition(v.matrixWorld),T.position.applyMatrix4(g),o.identity(),r.copy(v.matrixWorld),r.premultiply(g),o.extractRotation(r),T.halfWidth.set(v.width*.5,0,0),T.halfHeight.set(0,v.height*.5,0),T.halfWidth.applyMatrix4(o),T.halfHeight.applyMatrix4(o),_++}else if(v.isPointLight){let T=i.point[f];T.position.setFromMatrixPosition(v.matrixWorld),T.position.applyMatrix4(g),f++}else if(v.isHemisphereLight){let T=i.hemi[m];T.direction.setFromMatrixPosition(v.matrixWorld),T.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:i}}function Nf(s){let t=new Ty(s),e=[],i=[],n=[];function r(d){u.camera=d,e.length=0,i.length=0,n.length=0}function o(d){d.isLightProbeGrid?n.push(d):e.push(d)}function a(d){i.push(d)}function l(){t.setup(e),n.sort((d,h)=>d.priority-h.priority||d.id-h.id)}function c(d){t.setupView(e,d)}let u={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function Ey(s){let t=new WeakMap;function e(n,r=0){let o=t.get(n),a;return o===void 0?(a=new Nf(s),t.set(n,[a])):r>=o.length?(a=new Nf(s),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}var Ay=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Cy=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Ry=[new N(1,0,0),new N(-1,0,0),new N(0,1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1)],Iy=[new N(0,-1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1),new N(0,-1,0),new N(0,-1,0)],Of=new Lt,ho=new N,bh=new N;function Py(s,t,e){let i=new Dn,n=new St,r=new St,o=new ne,a=new Ma,l=new Sa,c={},u=e.maxTextureSize,d={[pi]:Ve,[Ve]:pi,[$e]:$e},h=new ni({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new St},radius:{value:4}},vertexShader:Ay,fragmentShader:Cy}),f=h.clone();f.defines.HORIZONTAL_PASS=1;let p=new se;p.setAttribute("position",new _e(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Dt(p,h),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=eo;let g=this.type;this.render=function(E,x,b){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;this.type===Rd&&(wt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=eo);let R=s.getRenderTarget(),C=s.getActiveCubeFace(),P=s.getActiveMipmapLevel(),U=s.state;U.setBlending(us),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let V=g!==this.type;V&&x.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(H=>H.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,H=E.length;I<H;I++){let G=E[I],z=G.shadow;if(z===void 0){wt("WebGLShadowMap:",G,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;n.copy(z.mapSize);let Q=z.getFrameExtents();n.multiply(Q),r.copy(z.mapSize),(n.x>u||n.y>u)&&(n.x>u&&(r.x=Math.floor(u/Q.x),n.x=r.x*Q.x,z.mapSize.x=r.x),n.y>u&&(r.y=Math.floor(u/Q.y),n.y=r.y*Q.y,z.mapSize.y=r.y));let W=s.state.buffers.depth.getReversed();if(z.camera._reversedDepth=W,z.map===null||V===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===or){if(G.isPointLight){wt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new ei(n.x,n.y,{format:Hn,type:Di,minFilter:Ae,magFilter:Ae,generateMipmaps:!1}),z.map.texture.name=G.name+".shadowMap",z.map.depthTexture=new mn(n.x,n.y,mi),z.map.depthTexture.name=G.name+".shadowMapDepth",z.map.depthTexture.format=dn,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=ye,z.map.depthTexture.magFilter=ye}else G.isPointLight?(z.map=new fo(n.x),z.map.depthTexture=new Gr(n.x,Li)):(z.map=new ei(n.x,n.y),z.map.depthTexture=new mn(n.x,n.y,Li)),z.map.depthTexture.name=G.name+".shadowMap",z.map.depthTexture.format=dn,this.type===eo?(z.map.depthTexture.compareFunction=W?nh:ih,z.map.depthTexture.minFilter=Ae,z.map.depthTexture.magFilter=Ae):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=ye,z.map.depthTexture.magFilter=ye);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==n.x||z.map.height!==n.y)&&z.map.setSize(n.x,n.y);let Z=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();G.isPointLight!==!0&&z.updateMatrices(G,b);let tt=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:b.layers;for(let bt=0;bt<Z;bt++){let Ut=z.getCamera(bt);if(G.isPointLight){let $=z.camera,pt=z.matrix,xt=G.distance||$.far;xt!==$.far&&($.far=xt,$.updateProjectionMatrix()),ho.setFromMatrixPosition(G.matrixWorld),$.position.copy(ho),bh.copy($.position),bh.add(Ry[bt]),$.up.copy(Iy[bt]),$.lookAt(bh),$.updateMatrixWorld(),pt.makeTranslation(-ho.x,-ho.y,-ho.z),Of.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),z._frustum.setFromProjectionMatrix(Of,$.coordinateSystem,$.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)s.setRenderTarget(z.map,bt),s.clear();else{bt===0&&(s.setRenderTarget(z.map),s.clear());let $=z.getViewport(bt);o.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),U.viewport(o)}i=z.getFrustum(bt),v(x,b,Ut,G,tt,this.type)}z.isPointLightShadow!==!0&&this.type===or&&y(z,b),z.needsUpdate=!1}g=this.type,m.needsUpdate=!1,s.setRenderTarget(R,C,P)};function y(E,x){let b=t.update(_);h.defines.VSM_SAMPLES!==E.blurSamples&&(h.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,h.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null?E.mapPass=new ei(n.x,n.y,{format:Hn,type:Di}):(E.mapPass.width!==E.map.width||E.mapPass.height!==E.map.height)&&E.mapPass.setSize(E.map.width,E.map.height),h.uniforms.shadow_pass.value=E.map.depthTexture,h.uniforms.resolution.value.set(E.map.width,E.map.height),h.uniforms.radius.value=E.radius,s.setRenderTarget(E.mapPass),s.clear(),s.renderBufferDirect(x,null,b,h,_,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value.set(E.map.width,E.map.height),f.uniforms.radius.value=E.radius,s.setRenderTarget(E.map),s.clear(),s.renderBufferDirect(x,null,b,f,_,null)}function S(E,x,b,R){let C=null,P=b.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(P!==void 0)C=P;else if(C=b.isPointLight===!0?l:a,s.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let U=C.uuid,V=x.uuid,I=c[U];I===void 0&&(I={},c[U]=I);let H=I[V];H===void 0&&(H=C.clone(),I[V]=H,x.addEventListener("dispose",T)),C=H}if(C.visible=x.visible,C.wireframe=x.wireframe,R===or?C.side=x.shadowSide!==null?x.shadowSide:x.side:C.side=x.shadowSide!==null?x.shadowSide:d[x.side],C.alphaMap=x.alphaMap,C.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,C.map=x.map,C.clipShadows=x.clipShadows,C.clippingPlanes=x.clippingPlanes,C.clipIntersection=x.clipIntersection,C.displacementMap=x.displacementMap,C.displacementScale=x.displacementScale,C.displacementBias=x.displacementBias,C.wireframeLinewidth=x.wireframeLinewidth,C.linewidth=x.linewidth,b.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let U=s.properties.get(C);U.light=b}return C}function v(E,x,b,R,C,P){if(E.visible===!1)return;if(E.layers.test(C)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&P===or)&&(!E.frustumCulled||E.intersectsFrustum(i))){E.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,E.matrixWorld);let I=t.update(E),H=E.material;if(Array.isArray(H)){let G=I.groups;for(let z=0,Q=G.length;z<Q;z++){let W=G[z],Z=H[W.materialIndex];if(Z&&Z.visible){let tt=S(E,Z,R,P);E.onBeforeShadow(s,E,x,b,I,tt,W),s.renderBufferDirect(b,null,I,tt,E,W),E.onAfterShadow(s,E,x,b,I,tt,W)}}}else if(H.visible){let G=S(E,H,R,P);E.onBeforeShadow(s,E,x,b,I,G,null),s.renderBufferDirect(b,null,I,G,E,null),E.onAfterShadow(s,E,x,b,I,G,null)}}let V=E.children;for(let I=0,H=V.length;I<H;I++)v(V[I],x,b,R,C,P)}function T(E){E.target.removeEventListener("dispose",T);for(let b in c){let R=c[b],C=E.target.uuid;C in R&&(R[C].dispose(),delete R[C])}}}function Ly(s,t){function e(){let L=!1,j=new ne,q=null,at=new ne(0,0,0,0);return{setMask:function(nt){q!==nt&&!L&&(s.colorMask(nt,nt,nt,nt),q=nt)},setLocked:function(nt){L=nt},setClear:function(nt,rt,Tt,zt,it){it===!0&&(nt*=zt,rt*=zt,Tt*=zt),j.set(nt,rt,Tt,zt),at.equals(j)===!1&&(s.clearColor(nt,rt,Tt,zt),at.copy(j))},reset:function(){L=!1,q=null,at.set(-1,0,0,0)}}}function i(){let L=!1,j=!1,q=null,at=null,nt=null;return{setReversed:function(rt){if(j!==rt){let Tt=t.get("EXT_clip_control");rt?Tt.clipControlEXT(Tt.LOWER_LEFT_EXT,Tt.ZERO_TO_ONE_EXT):Tt.clipControlEXT(Tt.LOWER_LEFT_EXT,Tt.NEGATIVE_ONE_TO_ONE_EXT),j=rt;let zt=nt;nt=null,this.setClear(zt)}},getReversed:function(){return j},setTest:function(rt){rt?mt(s.DEPTH_TEST):Bt(s.DEPTH_TEST)},setMask:function(rt){q!==rt&&!L&&(s.depthMask(rt),q=rt)},setFunc:function(rt){if(j&&(rt=hf[rt]),at!==rt){switch(rt){case ca:s.depthFunc(s.NEVER);break;case ha:s.depthFunc(s.ALWAYS);break;case ua:s.depthFunc(s.LESS);break;case Vs:s.depthFunc(s.LEQUAL);break;case da:s.depthFunc(s.EQUAL);break;case fa:s.depthFunc(s.GEQUAL);break;case Gs:s.depthFunc(s.GREATER);break;case pa:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}at=rt}},setLocked:function(rt){L=rt},setClear:function(rt){nt!==rt&&(nt=rt,j&&(rt=1-rt),s.clearDepth(rt))},reset:function(){L=!1,q=null,at=null,nt=null,j=!1}}}function n(){let L=!1,j=null,q=null,at=null,nt=null,rt=null,Tt=null,zt=null,it=null;return{setTest:function(At){L||(At?mt(s.STENCIL_TEST):Bt(s.STENCIL_TEST))},setMask:function(At){j!==At&&!L&&(s.stencilMask(At),j=At)},setFunc:function(At,kt,dt){(q!==At||at!==kt||nt!==dt)&&(s.stencilFunc(At,kt,dt),q=At,at=kt,nt=dt)},setOp:function(At,kt,dt){(rt!==At||Tt!==kt||zt!==dt)&&(s.stencilOp(At,kt,dt),rt=At,Tt=kt,zt=dt)},setLocked:function(At){L=At},setClear:function(At){it!==At&&(s.clearStencil(At),it=At)},reset:function(){L=!1,j=null,q=null,at=null,nt=null,rt=null,Tt=null,zt=null,it=null}}}let r=new e,o=new i,a=new n,l={},c=new WeakMap,u={},d={},h={},f=new WeakMap,p=[],_=null,m=!1,g=null,y=null,S=null,v=null,T=null,E=null,x=null,b=new Et(0,0,0),R=0,C=!1,P=null,U=null,V=null,I=null,H=null,G=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,Q=0,W=s.getParameter(s.VERSION);W.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(W)[1]),z=Q>=1):W.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),z=Q>=2);let Z=null,tt={},bt=s.getParameter(s.SCISSOR_BOX),Ut=s.getParameter(s.VIEWPORT),$=new ne().fromArray(bt),pt=new ne().fromArray(Ut);function xt(L,j,q,at){let nt=new Uint8Array(4),rt=s.createTexture();s.bindTexture(L,rt),s.texParameteri(L,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(L,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Tt=0;Tt<q;Tt++)L===s.TEXTURE_3D||L===s.TEXTURE_2D_ARRAY?s.texImage3D(j,0,s.RGBA,1,1,at,0,s.RGBA,s.UNSIGNED_BYTE,nt):s.texImage2D(j+Tt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,nt);return rt}let Ct={};Ct[s.TEXTURE_2D]=xt(s.TEXTURE_2D,s.TEXTURE_2D,1),Ct[s.TEXTURE_CUBE_MAP]=xt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ct[s.TEXTURE_2D_ARRAY]=xt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Ct[s.TEXTURE_3D]=xt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),mt(s.DEPTH_TEST),o.setFunc(Vs),ri(!1),pe(Uc),mt(s.CULL_FACE),ze(us);function mt(L){u[L]!==!0&&(s.enable(L),u[L]=!0)}function Bt(L){u[L]!==!1&&(s.disable(L),u[L]=!1)}function ve(L,j){return h[L]!==j?(s.bindFramebuffer(L,j),h[L]=j,L===s.DRAW_FRAMEBUFFER&&(h[s.FRAMEBUFFER]=j),L===s.FRAMEBUFFER&&(h[s.DRAW_FRAMEBUFFER]=j),!0):!1}function It(L,j){let q=p,at=!1;if(L){q=f.get(j),q===void 0&&(q=[],f.set(j,q));let nt=L.textures;if(q.length!==nt.length||q[0]!==s.COLOR_ATTACHMENT0){for(let rt=0,Tt=nt.length;rt<Tt;rt++)q[rt]=s.COLOR_ATTACHMENT0+rt;q.length=nt.length,at=!0}}else q[0]!==s.BACK&&(q[0]=s.BACK,at=!0);at&&s.drawBuffers(q)}function te(L){return _!==L?(s.useProgram(L),_=L,!0):!1}let re={[fs]:s.FUNC_ADD,[Pd]:s.FUNC_SUBTRACT,[Ld]:s.FUNC_REVERSE_SUBTRACT};re[Dd]=s.MIN,re[Nd]=s.MAX;let Xt={[Od]:s.ZERO,[Ud]:s.ONE,[Fd]:s.SRC_COLOR,[kc]:s.SRC_ALPHA,[Gd]:s.SRC_ALPHA_SATURATE,[Hd]:s.DST_COLOR,[kd]:s.DST_ALPHA,[Bd]:s.ONE_MINUS_SRC_COLOR,[zc]:s.ONE_MINUS_SRC_ALPHA,[Vd]:s.ONE_MINUS_DST_COLOR,[zd]:s.ONE_MINUS_DST_ALPHA,[Wd]:s.CONSTANT_COLOR,[Xd]:s.ONE_MINUS_CONSTANT_COLOR,[qd]:s.CONSTANT_ALPHA,[Yd]:s.ONE_MINUS_CONSTANT_ALPHA};function ze(L,j,q,at,nt,rt,Tt,zt,it,At){if(L===us){m===!0&&(Bt(s.BLEND),m=!1);return}if(m===!1&&(mt(s.BLEND),m=!0),L!==Id){if(L!==g||At!==C){if((y!==fs||T!==fs)&&(s.blendEquation(s.FUNC_ADD),y=fs,T=fs),At)switch(L){case zn:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ds:s.blendFunc(s.ONE,s.ONE);break;case Fc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Bc:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Pt("WebGLState: Invalid blending: ",L);break}else switch(L){case zn:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ds:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Fc:Pt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Bc:Pt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Pt("WebGLState: Invalid blending: ",L);break}S=null,v=null,E=null,x=null,b.set(0,0,0),R=0,g=L,C=At}return}nt=nt||j,rt=rt||q,Tt=Tt||at,(j!==y||nt!==T)&&(s.blendEquationSeparate(re[j],re[nt]),y=j,T=nt),(q!==S||at!==v||rt!==E||Tt!==x)&&(s.blendFuncSeparate(Xt[q],Xt[at],Xt[rt],Xt[Tt]),S=q,v=at,E=rt,x=Tt),(zt.equals(b)===!1||it!==R)&&(s.blendColor(zt.r,zt.g,zt.b,it),b.copy(zt),R=it),g=L,C=!1}function Te(L,j){L.side===$e?Bt(s.CULL_FACE):mt(s.CULL_FACE);let q=L.side===Ve;j&&(q=!q),ri(q),L.blending===zn&&L.transparent===!1?ze(us):ze(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),o.setFunc(L.depthFunc),o.setTest(L.depthTest),o.setMask(L.depthWrite),r.setMask(L.colorWrite);let at=L.stencilWrite;a.setTest(at),at&&(a.setMask(L.stencilWriteMask),a.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),a.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),Ne(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?mt(s.SAMPLE_ALPHA_TO_COVERAGE):Bt(s.SAMPLE_ALPHA_TO_COVERAGE)}function ri(L){P!==L&&(L?s.frontFace(s.CW):s.frontFace(s.CCW),P=L)}function pe(L){L!==Ad?(mt(s.CULL_FACE),L!==U&&(L===Uc?s.cullFace(s.BACK):L===Cd?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Bt(s.CULL_FACE),U=L}function Oi(L){L!==V&&(z&&s.lineWidth(L),V=L)}function Ne(L,j,q){L?(mt(s.POLYGON_OFFSET_FILL),(I!==j||H!==q)&&(I=j,H=q,o.getReversed()&&(j=-j,q=-q),s.polygonOffset(j,q))):Bt(s.POLYGON_OFFSET_FILL)}function _i(L){L?mt(s.SCISSOR_TEST):Bt(s.SCISSOR_TEST)}function xi(L){L===void 0&&(L=s.TEXTURE0+G-1),Z!==L&&(s.activeTexture(L),Z=L)}function yi(L,j,q){q===void 0&&(Z===null?q=s.TEXTURE0+G-1:q=Z);let at=tt[q];at===void 0&&(at={type:void 0,texture:void 0},tt[q]=at),(at.type!==L||at.texture!==j)&&(Z!==q&&(s.activeTexture(q),Z=q),s.bindTexture(L,j||Ct[L]),at.type=L,at.texture=j)}function O(){let L=tt[Z];L!==void 0&&L.type!==void 0&&(s.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function vi(){try{s.compressedTexImage2D(...arguments)}catch(L){Pt("WebGLState:",L)}}function ue(){try{s.compressedTexImage3D(...arguments)}catch(L){Pt("WebGLState:",L)}}function de(){try{s.texSubImage2D(...arguments)}catch(L){Pt("WebGLState:",L)}}function ut(){try{s.texSubImage3D(...arguments)}catch(L){Pt("WebGLState:",L)}}function Ee(){try{s.compressedTexSubImage2D(...arguments)}catch(L){Pt("WebGLState:",L)}}function Rt(){try{s.compressedTexSubImage3D(...arguments)}catch(L){Pt("WebGLState:",L)}}function Ot(){try{s.texStorage2D(...arguments)}catch(L){Pt("WebGLState:",L)}}function A(){try{s.texStorage3D(...arguments)}catch(L){Pt("WebGLState:",L)}}function M(){try{s.texImage2D(...arguments)}catch(L){Pt("WebGLState:",L)}}function B(){try{s.texImage3D(...arguments)}catch(L){Pt("WebGLState:",L)}}function et(L){return d[L]!==void 0?d[L]:s.getParameter(L)}function J(L,j){d[L]!==j&&(s.pixelStorei(L,j),d[L]=j)}function st(L){$.equals(L)===!1&&(s.scissor(L.x,L.y,L.z,L.w),$.copy(L))}function ct(L){pt.equals(L)===!1&&(s.viewport(L.x,L.y,L.z,L.w),pt.copy(L))}function Y(L,j){let q=c.get(j);q===void 0&&(q=new WeakMap,c.set(j,q));let at=q.get(L);at===void 0&&(at=s.getUniformBlockIndex(j,L.name),s.uniformBlockBinding(j,at,at),q.set(L,at))}function K(L,j,q){let nt=c.get(j).get(L);l[nt]!==q&&(s.bindBufferBase(s.UNIFORM_BUFFER,nt,q),l[nt]=q)}function ot(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),u={},d={},Z=null,tt={},h={},l={},f=new WeakMap,p=[],_=null,m=!1,g=null,y=null,S=null,v=null,T=null,E=null,x=null,b=new Et(0,0,0),R=0,C=!1,P=null,U=null,V=null,I=null,H=null,$.set(0,0,s.canvas.width,s.canvas.height),pt.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:mt,disable:Bt,bindFramebuffer:ve,drawBuffers:It,useProgram:te,setBlending:ze,setMaterial:Te,setFlipSided:ri,setCullFace:pe,setLineWidth:Oi,setPolygonOffset:Ne,setScissorTest:_i,activeTexture:xi,bindTexture:yi,unbindTexture:O,compressedTexImage2D:vi,compressedTexImage3D:ue,texImage2D:M,texImage3D:B,pixelStorei:J,getParameter:et,updateUBOMapping:Y,uniformBlockBinding:K,texStorage2D:Ot,texStorage3D:A,texSubImage2D:de,texSubImage3D:ut,compressedTexSubImage2D:Ee,compressedTexSubImage3D:Rt,scissor:st,viewport:ct,reset:ot}}function Dy(s,t,e,i,n,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new St,u=new WeakMap,d=new Set,h,f=new WeakMap,p=new Set,_=new FinalizationRegistry(A=>p.delete(A)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,M){return m?new OffscreenCanvas(A,M):qs("canvas")}function y(A,M,B){let et=1,J=Ot(A);if((J.width>B||J.height>B)&&(et=B/Math.max(J.width,J.height)),et<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let st=Math.floor(et*J.width),ct=Math.floor(et*J.height);h===void 0&&(h=g(st,ct));let Y=M?g(st,ct):h;return Y.width=st,Y.height=ct,Y.getContext("2d").drawImage(A,0,0,st,ct),wt("WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+st+"x"+ct+")."),Y}else return"data"in A&&wt("WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+")."),A;return A}function S(A){return A.generateMipmaps}function v(A){s.generateMipmap(A)}function T(A){return A.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?s.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function E(A,M,B,et,J,st=!1){if(A!==null){if(s[A]!==void 0)return s[A];wt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let ct;et&&(ct=t.get("EXT_texture_norm16"),ct||wt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Y=M;if(M===s.RED&&(B===s.FLOAT&&(Y=s.R32F),B===s.HALF_FLOAT&&(Y=s.R16F),B===s.UNSIGNED_BYTE&&(Y=s.R8),B===s.UNSIGNED_SHORT&&ct&&(Y=ct.R16_EXT),B===s.SHORT&&ct&&(Y=ct.R16_SNORM_EXT)),M===s.RED_INTEGER&&(B===s.UNSIGNED_BYTE&&(Y=s.R8UI),B===s.UNSIGNED_SHORT&&(Y=s.R16UI),B===s.UNSIGNED_INT&&(Y=s.R32UI),B===s.BYTE&&(Y=s.R8I),B===s.SHORT&&(Y=s.R16I),B===s.INT&&(Y=s.R32I)),M===s.RG&&(B===s.FLOAT&&(Y=s.RG32F),B===s.HALF_FLOAT&&(Y=s.RG16F),B===s.UNSIGNED_BYTE&&(Y=s.RG8),B===s.UNSIGNED_SHORT&&ct&&(Y=ct.RG16_EXT),B===s.SHORT&&ct&&(Y=ct.RG16_SNORM_EXT)),M===s.RG_INTEGER&&(B===s.UNSIGNED_BYTE&&(Y=s.RG8UI),B===s.UNSIGNED_SHORT&&(Y=s.RG16UI),B===s.UNSIGNED_INT&&(Y=s.RG32UI),B===s.BYTE&&(Y=s.RG8I),B===s.SHORT&&(Y=s.RG16I),B===s.INT&&(Y=s.RG32I)),M===s.RGB_INTEGER&&(B===s.UNSIGNED_BYTE&&(Y=s.RGB8UI),B===s.UNSIGNED_SHORT&&(Y=s.RGB16UI),B===s.UNSIGNED_INT&&(Y=s.RGB32UI),B===s.BYTE&&(Y=s.RGB8I),B===s.SHORT&&(Y=s.RGB16I),B===s.INT&&(Y=s.RGB32I)),M===s.RGBA_INTEGER&&(B===s.UNSIGNED_BYTE&&(Y=s.RGBA8UI),B===s.UNSIGNED_SHORT&&(Y=s.RGBA16UI),B===s.UNSIGNED_INT&&(Y=s.RGBA32UI),B===s.BYTE&&(Y=s.RGBA8I),B===s.SHORT&&(Y=s.RGBA16I),B===s.INT&&(Y=s.RGBA32I)),M===s.RGB&&(B===s.UNSIGNED_SHORT&&ct&&(Y=ct.RGB16_EXT),B===s.SHORT&&ct&&(Y=ct.RGB16_SNORM_EXT),B===s.UNSIGNED_INT_5_9_9_9_REV&&(Y=s.RGB9_E5),B===s.UNSIGNED_INT_10F_11F_11F_REV&&(Y=s.R11F_G11F_B10F)),M===s.RGBA){let K=st?Dr:Vt.getTransfer(J);B===s.FLOAT&&(Y=s.RGBA32F),B===s.HALF_FLOAT&&(Y=s.RGBA16F),B===s.UNSIGNED_BYTE&&(Y=K===Jt?s.SRGB8_ALPHA8:s.RGBA8),B===s.UNSIGNED_SHORT&&ct&&(Y=ct.RGBA16_EXT),B===s.SHORT&&ct&&(Y=ct.RGBA16_SNORM_EXT),B===s.UNSIGNED_SHORT_4_4_4_4&&(Y=s.RGBA4),B===s.UNSIGNED_SHORT_5_5_5_1&&(Y=s.RGB5_A1)}return(Y===s.R16F||Y===s.R32F||Y===s.RG16F||Y===s.RG32F||Y===s.RGBA16F||Y===s.RGBA32F)&&t.get("EXT_color_buffer_float"),Y}function x(A,M){let B;return A?M===null||M===Li||M===gs?B=s.DEPTH24_STENCIL8:M===mi?B=s.DEPTH32F_STENCIL8:M===cr&&(B=s.DEPTH24_STENCIL8,wt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===Li||M===gs?B=s.DEPTH_COMPONENT24:M===mi?B=s.DEPTH_COMPONENT32F:M===cr&&(B=s.DEPTH_COMPONENT16),B}function b(A,M){return S(A)===!0||A.isFramebufferTexture&&A.minFilter!==ye&&A.minFilter!==Ae?Math.log2(Math.max(M.width,M.height))+1:A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?M.mipmaps.length:1}function R(A){let M=new WeakRef(A);i.get(A).__ref=M,p.add(M),_.register(A,M,M)}function C(A){let M=i.get(A).__ref;M!==void 0&&(p.delete(M),_.unregister(M))}function P(A){V(A.target)}function U(A){I(A.target)}function V(A){A.removeEventListener("dispose",P),C(A),G(A),A.isVideoTexture&&u.delete(A),A.isHTMLTexture&&d.delete(A)}function I(A){A.removeEventListener("dispose",U),C(A),Q(A)}function H(){for(let A of p){let M=A.deref();M!==void 0&&(M.isRenderTarget===!0?I(M):V(M))}p.clear(),d.clear()}function G(A){let M=i.get(A);if(M.__webglInit===void 0)return;let B=A.source,et=f.get(B);if(et){let J=et[M.__cacheKey];J.usedTimes--,J.usedTimes===0&&z(A),Object.keys(et).length===0&&f.delete(B)}i.remove(A)}function z(A){let M=i.get(A);s.deleteTexture(M.__webglTexture);let B=A.source,et=f.get(B);delete et[M.__cacheKey],o.memory.textures--}function Q(A){let M=i.get(A);M.__depthDisposeCallback&&M.__depthDisposeCallback();let B=A.depthTexture;if(B&&B.renderTarget===A&&V(B),A.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(M.__webglFramebuffer[J]))for(let st=0;st<M.__webglFramebuffer[J].length;st++)s.deleteFramebuffer(M.__webglFramebuffer[J][st]);else s.deleteFramebuffer(M.__webglFramebuffer[J]);M.__webglDepthbuffer&&s.deleteRenderbuffer(M.__webglDepthbuffer[J])}else{if(Array.isArray(M.__webglFramebuffer))for(let J=0;J<M.__webglFramebuffer.length;J++)s.deleteFramebuffer(M.__webglFramebuffer[J]);else s.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&s.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&s.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let J=0;J<M.__webglColorRenderbuffer.length;J++)M.__webglColorRenderbuffer[J]&&s.deleteRenderbuffer(M.__webglColorRenderbuffer[J]);M.__webglDepthRenderbuffer&&s.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let et=A.textures;for(let J=0,st=et.length;J<st;J++){let ct=i.get(et[J]);ct.__webglTexture&&(s.deleteTexture(ct.__webglTexture),o.memory.textures--),i.remove(et[J])}i.remove(A)}let W=0;function Z(){W=0}function tt(){return W}function bt(A){W=A}function Ut(){let A=W;return A>=n.maxTextures&&wt("WebGLTextures: Trying to use "+(A+1)+" texture units while this GPU supports only "+n.maxTextures),W+=1,A}function $(A){let M=[];return M.push(A.wrapS),M.push(A.wrapT),M.push(A.wrapR||0),M.push(A.magFilter),M.push(A.minFilter),M.push(A.anisotropy),M.push(A.internalFormat),M.push(A.format),M.push(A.type),M.push(A.generateMipmaps),M.push(A.mipmapsAutoUpdate),M.push(A.premultiplyAlpha),M.push(A.flipY),M.push(A.unpackAlignment),M.push(A.colorSpace),M.join()}function pt(A,M){let B=i.get(A);if(A.isVideoTexture&&Ee(A),A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&B.__version!==A.version){let et=A.image;if(et===null)wt("WebGLRenderer: Texture marked for update but no image data found.");else if(et.complete===!1)wt("WebGLRenderer: Texture marked for update but image is incomplete");else{Te(B,A,M);return}}else A.isExternalTexture&&(B.__webglTexture=A.sourceTexture?A.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,B.__webglTexture,s.TEXTURE0+M)}function xt(A,M){let B=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){Te(B,A,M);return}else A.isExternalTexture&&(B.__webglTexture=A.sourceTexture?A.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,B.__webglTexture,s.TEXTURE0+M)}function Ct(A,M){let B=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&B.__version!==A.version){Te(B,A,M);return}e.bindTexture(s.TEXTURE_3D,B.__webglTexture,s.TEXTURE0+M)}function mt(A,M){let B=i.get(A);if(A.version>0&&B.__version!==A.version){ri(B,A,M);return}e.bindTexture(s.TEXTURE_CUBE_MAP,B.__webglTexture,s.TEXTURE0+M)}let Bt={[Ln]:s.REPEAT,[Mi]:s.CLAMP_TO_EDGE,[Ws]:s.MIRRORED_REPEAT},ve={[ye]:s.NEAREST,[Ua]:s.NEAREST_MIPMAP_NEAREST,[ms]:s.NEAREST_MIPMAP_LINEAR,[Ae]:s.LINEAR,[lr]:s.LINEAR_MIPMAP_NEAREST,[wi]:s.LINEAR_MIPMAP_LINEAR},It={[ef]:s.NEVER,[sh]:s.ALWAYS,[nf]:s.LESS,[ih]:s.LEQUAL,[sf]:s.EQUAL,[nh]:s.GEQUAL,[rf]:s.GREATER,[of]:s.NOTEQUAL};function te(A,M){if(M.type===mi&&t.has("OES_texture_float_linear")===!1&&(M.magFilter===Ae||M.magFilter===lr||M.magFilter===ms||M.magFilter===wi||M.minFilter===Ae||M.minFilter===lr||M.minFilter===ms||M.minFilter===wi)&&wt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(A,s.TEXTURE_WRAP_S,Bt[M.wrapS]),s.texParameteri(A,s.TEXTURE_WRAP_T,Bt[M.wrapT]),(A===s.TEXTURE_3D||A===s.TEXTURE_2D_ARRAY)&&s.texParameteri(A,s.TEXTURE_WRAP_R,Bt[M.wrapR]),s.texParameteri(A,s.TEXTURE_MAG_FILTER,ve[M.magFilter]),s.texParameteri(A,s.TEXTURE_MIN_FILTER,ve[M.minFilter]),M.compareFunction&&(s.texParameteri(A,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(A,s.TEXTURE_COMPARE_FUNC,It[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===ye||M.minFilter!==ms&&M.minFilter!==wi||M.type===mi&&t.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||i.get(M).__currentAnisotropy){let B=t.get("EXT_texture_filter_anisotropic");s.texParameterf(A,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,n.getMaxAnisotropy())),i.get(M).__currentAnisotropy=M.anisotropy}}}function re(A,M){let B=!1;A.__webglInit===void 0&&(A.__webglInit=!0,M.addEventListener("dispose",P),R(M));let et=M.source,J=f.get(et);J===void 0&&(J={},f.set(et,J));let st=$(M);if(st!==A.__cacheKey){J[st]===void 0&&(J[st]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,B=!0),J[st].usedTimes++;let ct=J[A.__cacheKey];ct!==void 0&&(J[A.__cacheKey].usedTimes--,ct.usedTimes===0&&z(M)),A.__cacheKey=st,A.__webglTexture=J[st].texture}return B}function Xt(A,M,B){return Math.floor(Math.floor(A/B)/M)}function ze(A,M,B,et){let st=A.updateRanges;if(st.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,M.width,M.height,B,et,M.data);else{st.sort((L,j)=>L.start-j.start);let ct=0;for(let L=1;L<st.length;L++){let j=st[ct],q=st[L],at=j.start+j.count,nt=Xt(q.start,M.width,4),rt=Xt(j.start,M.width,4);q.start<=at+1&&nt===rt&&Xt(q.start+q.count-1,M.width,4)===nt?j.count=Math.max(j.count,q.start+q.count-j.start):(++ct,st[ct]=q)}st.length=ct+1;let Y=e.getParameter(s.UNPACK_ROW_LENGTH),K=e.getParameter(s.UNPACK_SKIP_PIXELS),ot=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,M.width);for(let L=0,j=st.length;L<j;L++){let q=st[L],at=Math.floor(q.start/4),nt=Math.ceil(q.count/4),rt=at%M.width,Tt=Math.floor(at/M.width),zt=nt,it=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,rt),e.pixelStorei(s.UNPACK_SKIP_ROWS,Tt),e.texSubImage2D(s.TEXTURE_2D,0,rt,Tt,zt,it,B,et,M.data)}A.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,Y),e.pixelStorei(s.UNPACK_SKIP_PIXELS,K),e.pixelStorei(s.UNPACK_SKIP_ROWS,ot)}}function Te(A,M,B){let et=s.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(et=s.TEXTURE_2D_ARRAY),M.isData3DTexture&&(et=s.TEXTURE_3D);let J=re(A,M),st=M.source;e.bindTexture(et,A.__webglTexture,s.TEXTURE0+B);let ct=i.get(st);if(st.version!==ct.__version||J===!0){if(e.activeTexture(s.TEXTURE0+B),(typeof ImageBitmap<"u"&&M.image instanceof ImageBitmap)===!1){let it=Vt.getPrimaries(Vt.workingColorSpace),At=M.colorSpace===Sn?null:Vt.getPrimaries(M.colorSpace),kt=M.colorSpace===Sn||it===At?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,M.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,kt)}e.pixelStorei(s.UNPACK_ALIGNMENT,M.unpackAlignment);let K=y(M.image,!1,n.maxTextureSize);K=Rt(M,K);let ot=r.convert(M.format,M.colorSpace),L=r.convert(M.type),j=E(M.internalFormat,ot,L,M.normalized,M.colorSpace,M.isVideoTexture);te(et,M);let q,at=M.mipmaps,nt=M.isVideoTexture!==!0,rt=ct.__version===void 0||J===!0,Tt=st.dataReady,zt=b(M,K);if(M.isDepthTexture)j=x(M.format===Mn,M.type),rt&&(nt?e.texStorage2D(s.TEXTURE_2D,1,j,K.width,K.height):e.texImage2D(s.TEXTURE_2D,0,j,K.width,K.height,0,ot,L,null));else if(M.isDataTexture)if(at.length>0){nt&&rt&&e.texStorage2D(s.TEXTURE_2D,zt,j,at[0].width,at[0].height);for(let it=0,At=at.length;it<At;it++)q=at[it],nt?Tt&&e.texSubImage2D(s.TEXTURE_2D,it,0,0,q.width,q.height,ot,L,q.data):e.texImage2D(s.TEXTURE_2D,it,j,q.width,q.height,0,ot,L,q.data);M.generateMipmaps=!1}else nt?(rt&&e.texStorage2D(s.TEXTURE_2D,zt,j,K.width,K.height),Tt&&ze(M,K,ot,L)):e.texImage2D(s.TEXTURE_2D,0,j,K.width,K.height,0,ot,L,K.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){nt&&rt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,zt,j,at[0].width,at[0].height,K.depth);for(let it=0,At=at.length;it<At;it++)if(q=at[it],M.format!==Ti)if(ot!==null)if(nt){if(Tt)if(M.layerUpdates.size>0){let kt=ph(q.width,q.height,M.format,M.type);for(let dt of M.layerUpdates){let ee=q.data.subarray(dt*kt/q.data.BYTES_PER_ELEMENT,(dt+1)*kt/q.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,it,0,0,dt,q.width,q.height,1,ot,ee)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,it,0,0,0,q.width,q.height,K.depth,ot,q.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,it,j,q.width,q.height,K.depth,0,q.data,0,0);else wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else nt?Tt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,it,0,0,0,q.width,q.height,K.depth,ot,L,q.data):e.texImage3D(s.TEXTURE_2D_ARRAY,it,j,q.width,q.height,K.depth,0,ot,L,q.data);M.layerUpdates.size>0&&M.clearLayerUpdates()}else{nt&&rt&&e.texStorage2D(s.TEXTURE_2D,zt,j,at[0].width,at[0].height);for(let it=0,At=at.length;it<At;it++)q=at[it],M.format!==Ti?ot!==null?nt?Tt&&e.compressedTexSubImage2D(s.TEXTURE_2D,it,0,0,q.width,q.height,ot,q.data):e.compressedTexImage2D(s.TEXTURE_2D,it,j,q.width,q.height,0,q.data):wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):nt?Tt&&e.texSubImage2D(s.TEXTURE_2D,it,0,0,q.width,q.height,ot,L,q.data):e.texImage2D(s.TEXTURE_2D,it,j,q.width,q.height,0,ot,L,q.data)}else if(M.isDataArrayTexture)if(nt){if(rt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,zt,j,K.width,K.height,K.depth),Tt)if(M.layerUpdates.size>0){let it=ph(K.width,K.height,M.format,M.type);for(let At of M.layerUpdates){let kt=K.data.subarray(At*it/K.data.BYTES_PER_ELEMENT,(At+1)*it/K.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,At,K.width,K.height,1,ot,L,kt)}M.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,ot,L,K.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,j,K.width,K.height,K.depth,0,ot,L,K.data);else if(M.isData3DTexture)nt?(rt&&e.texStorage3D(s.TEXTURE_3D,zt,j,K.width,K.height,K.depth),Tt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,ot,L,K.data)):e.texImage3D(s.TEXTURE_3D,0,j,K.width,K.height,K.depth,0,ot,L,K.data);else if(M.isFramebufferTexture){if(rt)if(nt)e.texStorage2D(s.TEXTURE_2D,zt,j,K.width,K.height);else{let it=K.width,At=K.height;for(let kt=0;kt<zt;kt++)e.texImage2D(s.TEXTURE_2D,kt,j,it,At,0,ot,L,null),it>>=1,At>>=1}}else if(M.isHTMLTexture){if("texElementImage2D"in s){let it=s.canvas;if(it.hasAttribute("layoutsubtree")||it.setAttribute("layoutsubtree","true"),K.parentNode!==it){it.appendChild(K),d.add(M),it.onpaint=At=>{let kt=At.changedElements;for(let dt of d)kt.includes(dt.image)&&(dt.needsUpdate=!0)},it.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,K);else{let kt=s.RGBA,dt=s.RGBA,ee=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,kt,dt,ee,K)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(at.length>0){if(nt&&rt){let it=Ot(at[0]);e.texStorage2D(s.TEXTURE_2D,zt,j,it.width,it.height)}for(let it=0,At=at.length;it<At;it++)q=at[it],nt?Tt&&e.texSubImage2D(s.TEXTURE_2D,it,0,0,ot,L,q):e.texImage2D(s.TEXTURE_2D,it,j,ot,L,q);M.generateMipmaps=!1}else if(nt){if(rt){let it=Ot(K);e.texStorage2D(s.TEXTURE_2D,zt,j,it.width,it.height)}Tt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ot,L,K)}else e.texImage2D(s.TEXTURE_2D,0,j,ot,L,K);S(M)&&M.mipmapsAutoUpdate===!0&&v(et),ct.__version=st.version,M.onUpdate&&M.onUpdate(M)}A.__version=M.version}function ri(A,M,B){if(M.image.length!==6)return;let et=re(A,M),J=M.source;e.bindTexture(s.TEXTURE_CUBE_MAP,A.__webglTexture,s.TEXTURE0+B);let st=i.get(J);if(J.version!==st.__version||et===!0){e.activeTexture(s.TEXTURE0+B);let ct=Vt.getPrimaries(Vt.workingColorSpace),Y=M.colorSpace===Sn?null:Vt.getPrimaries(M.colorSpace),K=M.colorSpace===Sn||ct===Y?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,M.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,M.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,K);let ot=M.isCompressedTexture||M.image[0].isCompressedTexture,L=M.image[0]&&M.image[0].isDataTexture,j=[];for(let dt=0;dt<6;dt++)!ot&&!L?j[dt]=y(M.image[dt],!0,n.maxCubemapSize):j[dt]=L?M.image[dt].image:M.image[dt],j[dt]=Rt(M,j[dt]);let q=j[0],at=r.convert(M.format,M.colorSpace),nt=r.convert(M.type),rt=E(M.internalFormat,at,nt,M.normalized,M.colorSpace),Tt=M.isVideoTexture!==!0,zt=st.__version===void 0||et===!0,it=J.dataReady,At=b(M,q);te(s.TEXTURE_CUBE_MAP,M);let kt;if(M.isDepthTexture){if(rt=x(M.format===Mn,M.type),zt)if(Tt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,rt,q.width,q.height);else for(let dt=0;dt<6;dt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,rt,q.width,q.height,0,at,nt,null)}else if(ot){Tt&&zt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,At,rt,q.width,q.height);for(let dt=0;dt<6;dt++){kt=j[dt].mipmaps;for(let ee=0;ee<kt.length;ee++){let Oe=kt[ee];M.format!==Ti?at!==null?Tt?it&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,ee,0,0,Oe.width,Oe.height,at,Oe.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,ee,rt,Oe.width,Oe.height,0,Oe.data):wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Tt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,ee,0,0,Oe.width,Oe.height,at,nt,Oe.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,ee,rt,Oe.width,Oe.height,0,at,nt,Oe.data)}}}else{if(kt=M.mipmaps,Tt&&zt){kt.length>0&&At++;let dt=Ot(j[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,At,rt,dt.width,dt.height)}for(let dt=0;dt<6;dt++)if(L){Tt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,j[dt].width,j[dt].height,at,nt,j[dt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,rt,j[dt].width,j[dt].height,0,at,nt,j[dt].data);for(let ee=0;ee<kt.length;ee++){let wn=kt[ee].image[dt].image;Tt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,ee+1,0,0,wn.width,wn.height,at,nt,wn.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,ee+1,rt,wn.width,wn.height,0,at,nt,wn.data)}}else{Tt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,at,nt,j[dt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,rt,at,nt,j[dt]);for(let ee=0;ee<kt.length;ee++){let Oe=kt[ee];Tt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,ee+1,0,0,at,nt,Oe.image[dt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,ee+1,rt,at,nt,Oe.image[dt])}}}S(M)&&M.mipmapsAutoUpdate===!0&&v(s.TEXTURE_CUBE_MAP),st.__version=J.version,M.onUpdate&&M.onUpdate(M)}A.__version=M.version}function pe(A,M,B,et,J,st){let ct=r.convert(B.format,B.colorSpace),Y=r.convert(B.type),K=E(B.internalFormat,ct,Y,B.normalized,B.colorSpace),ot=i.get(M),L=i.get(B);if(L.__renderTarget=M,!ot.__hasExternalTextures){let j=Math.max(1,M.width>>st),q=Math.max(1,M.height>>st);J===s.TEXTURE_3D||J===s.TEXTURE_2D_ARRAY?e.texImage3D(J,st,K,j,q,M.depth,0,ct,Y,null):e.texImage2D(J,st,K,j,q,0,ct,Y,null)}e.bindFramebuffer(s.FRAMEBUFFER,A),ut(M)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,et,J,L.__webglTexture,0,de(M)):(J===s.TEXTURE_2D||J>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,et,J,L.__webglTexture,st),e.bindFramebuffer(s.FRAMEBUFFER,null)}function Oi(A,M,B){if(s.bindRenderbuffer(s.RENDERBUFFER,A),M.depthBuffer){let et=M.depthTexture,J=et&&et.isDepthTexture?et.type:null,st=x(M.stencilBuffer,J),ct=M.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ut(M)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,de(M),st,M.width,M.height):B?s.renderbufferStorageMultisample(s.RENDERBUFFER,de(M),st,M.width,M.height):s.renderbufferStorage(s.RENDERBUFFER,st,M.width,M.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ct,s.RENDERBUFFER,A)}else{let et=M.textures;for(let J=0;J<et.length;J++){let st=et[J],ct=r.convert(st.format,st.colorSpace),Y=r.convert(st.type),K=E(st.internalFormat,ct,Y,st.normalized,st.colorSpace);ut(M)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,de(M),K,M.width,M.height):B?s.renderbufferStorageMultisample(s.RENDERBUFFER,de(M),K,M.width,M.height):s.renderbufferStorage(s.RENDERBUFFER,K,M.width,M.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Ne(A,M,B){let et=M.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,A),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let J=i.get(M.depthTexture);J.__renderTarget=M;let st=et?M.depthTexture.image[0]:M.depthTexture.image;(!J.__webglTexture||st.width!==M.width||st.height!==M.height)&&(st.width=M.width,st.height=M.height,M.depthTexture.needsUpdate=!0),et?mt(M.depthTexture,0):pt(M.depthTexture,0);let ct=J.__webglTexture,Y=de(M),K=et?s.TEXTURE_CUBE_MAP_POSITIVE_X+B:s.TEXTURE_2D,ot=M.depthTexture.format===Mn?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(M.depthTexture.format===dn)ut(M)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ot,K,ct,0,Y):s.framebufferTexture2D(s.FRAMEBUFFER,ot,K,ct,0);else if(M.depthTexture.format===Mn)ut(M)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ot,K,ct,0,Y):s.framebufferTexture2D(s.FRAMEBUFFER,ot,K,ct,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function _i(A){let M=i.get(A),B=A.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==A.depthTexture){let et=A.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),et){let J=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,et.removeEventListener("dispose",J)};et.addEventListener("dispose",J),M.__depthDisposeCallback=J}M.__boundDepthTexture=et}if(A.depthTexture&&!M.__autoAllocateDepthBuffer)if(B)for(let et=0;et<6;et++)Ne(M.__webglFramebuffer[et],A,et);else A.texture.mipmaps.length>0?Ne(M.__webglFramebuffer[0],A,0):Ne(M.__webglFramebuffer,A,0);else if(B){M.__webglDepthbuffer=[];for(let et=0;et<6;et++)if(e.bindFramebuffer(s.FRAMEBUFFER,M.__webglFramebuffer[et]),M.__webglDepthbuffer[et]===void 0)M.__webglDepthbuffer[et]=s.createRenderbuffer(),Oi(M.__webglDepthbuffer[et],A,!1);else{let J=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,st=M.__webglDepthbuffer[et];s.bindRenderbuffer(s.RENDERBUFFER,st),s.framebufferRenderbuffer(s.FRAMEBUFFER,J,s.RENDERBUFFER,st)}}else if(A.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,M.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=s.createRenderbuffer(),Oi(M.__webglDepthbuffer,A,!1);else{let J=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,st=M.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,st),s.framebufferRenderbuffer(s.FRAMEBUFFER,J,s.RENDERBUFFER,st)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function xi(A,M,B){let et=i.get(A);M!==void 0&&pe(et.__webglFramebuffer,A,A.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),B!==void 0&&_i(A)}function yi(A){let M=A.texture,B=i.get(A),et=i.get(M);A.addEventListener("dispose",U),R(A);let J=A.textures,st=A.isWebGLCubeRenderTarget===!0,ct=J.length>1;if(ct||(et.__webglTexture===void 0&&(et.__webglTexture=s.createTexture()),et.__version=M.version,o.memory.textures++),st){B.__webglFramebuffer=[];for(let Y=0;Y<6;Y++)if(M.mipmaps.length>0){B.__webglFramebuffer[Y]=[];for(let K=0;K<M.mipmaps.length;K++)B.__webglFramebuffer[Y][K]=s.createFramebuffer()}else B.__webglFramebuffer[Y]=s.createFramebuffer()}else{if(M.mipmaps.length>0){B.__webglFramebuffer=[];for(let Y=0;Y<M.mipmaps.length;Y++)B.__webglFramebuffer[Y]=s.createFramebuffer()}else B.__webglFramebuffer=s.createFramebuffer();if(ct)for(let Y=0,K=J.length;Y<K;Y++){let ot=i.get(J[Y]);ot.__webglTexture===void 0&&(ot.__webglTexture=s.createTexture(),o.memory.textures++)}if(A.samples>0&&ut(A)===!1){B.__webglMultisampledFramebuffer=s.createFramebuffer(),B.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let Y=0;Y<J.length;Y++){let K=J[Y];B.__webglColorRenderbuffer[Y]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,B.__webglColorRenderbuffer[Y]);let ot=r.convert(K.format,K.colorSpace),L=r.convert(K.type),j=E(K.internalFormat,ot,L,K.normalized,K.colorSpace,A.isXRRenderTarget===!0),q=de(A);s.renderbufferStorageMultisample(s.RENDERBUFFER,q,j,A.width,A.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Y,s.RENDERBUFFER,B.__webglColorRenderbuffer[Y])}s.bindRenderbuffer(s.RENDERBUFFER,null),A.depthBuffer&&(B.__webglDepthRenderbuffer=s.createRenderbuffer(),Oi(B.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(st){e.bindTexture(s.TEXTURE_CUBE_MAP,et.__webglTexture),te(s.TEXTURE_CUBE_MAP,M);for(let Y=0;Y<6;Y++)if(M.mipmaps.length>0)for(let K=0;K<M.mipmaps.length;K++)pe(B.__webglFramebuffer[Y][K],A,M,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Y,K);else pe(B.__webglFramebuffer[Y],A,M,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0);S(M)?v(s.TEXTURE_CUBE_MAP):M.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,M.mipmaps.length-1),e.unbindTexture()}else if(ct){for(let Y=0,K=J.length;Y<K;Y++){let ot=J[Y],L=i.get(ot),j=s.TEXTURE_2D;(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(j=A.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(j,L.__webglTexture),te(j,ot),pe(B.__webglFramebuffer,A,ot,s.COLOR_ATTACHMENT0+Y,j,0),S(ot)&&v(j)}e.unbindTexture()}else{let Y=s.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(Y=A.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(Y,et.__webglTexture),te(Y,M),M.mipmaps.length>0)for(let K=0;K<M.mipmaps.length;K++)pe(B.__webglFramebuffer[K],A,M,s.COLOR_ATTACHMENT0,Y,K);else pe(B.__webglFramebuffer,A,M,s.COLOR_ATTACHMENT0,Y,0);S(M)?v(Y):M.mipmaps.length>0&&s.texParameteri(Y,s.TEXTURE_MAX_LEVEL,M.mipmaps.length-1),e.unbindTexture()}A.depthBuffer&&_i(A)}function O(A){let M=A.textures;for(let B=0,et=M.length;B<et;B++){let J=M[B];if(S(J)&&J.mipmapsAutoUpdate===!0){let st=T(A),ct=i.get(J).__webglTexture;e.bindTexture(st,ct),v(st),e.unbindTexture()}}}let vi=[];function ue(A){if(A.samples>0){if(ut(A)===!1){let M=A.textures,B=A.width,et=A.height,J=s.COLOR_BUFFER_BIT,st=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ct=i.get(A),Y=M.length>1;if(Y)for(let ot=0;ot<M.length;ot++)e.bindFramebuffer(s.FRAMEBUFFER,ct.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ot,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,ct.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ot,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,ct.__webglMultisampledFramebuffer),A.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ct.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ct.__webglFramebuffer);for(let ot=0;ot<M.length;ot++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(J|=s.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(J|=s.STENCIL_BUFFER_BIT)),Y){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ct.__webglColorRenderbuffer[ot]);let L=i.get(M[ot]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,L,0)}s.blitFramebuffer(0,0,B,et,0,0,B,et,J,s.NEAREST),l===!0&&(vi.length=0,vi.push(s.COLOR_ATTACHMENT0+ot),A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&vi.push(st),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,vi))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),Y)for(let ot=0;ot<M.length;ot++){e.bindFramebuffer(s.FRAMEBUFFER,ct.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ot,s.RENDERBUFFER,ct.__webglColorRenderbuffer[ot]);let L=i.get(M[ot]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,ct.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ot,s.TEXTURE_2D,L,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ct.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.storeMultisampledDepthBuffer===!1&&l){let M=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[M])}}}function de(A){return Math.min(n.maxSamples,A.samples)}function ut(A){let M=i.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function Ee(A){let M=o.render.frame;u.get(A)!==M&&(u.set(A,M),A.update())}function Rt(A,M){let B=A.colorSpace,et=A.format,J=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||B!==ti&&B!==Sn&&(Vt.getTransfer(B)===Jt?(et!==Ti||J!==li)&&wt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Pt("WebGLTextures: Unsupported texture color space:",B)),M}function Ot(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=Ut,this.resetTextureUnits=Z,this.getTextureUnits=tt,this.setTextureUnits=bt,this.setTexture2D=pt,this.setTexture2DArray=xt,this.setTexture3D=Ct,this.setTextureCube=mt,this.rebindTextures=xi,this.setupRenderTarget=yi,this.updateRenderTargetMipmap=O,this.updateMultisampleRenderTarget=ue,this.setupDepthRenderbuffer=_i,this.setupFrameBufferTexture=pe,this.useMultisampledRTT=ut,this.dispose=H}function Ny(s,t){function e(i,n=Sn){let r,o=Vt.getTransfer(n);if(i===li)return s.UNSIGNED_BYTE;if(i===Ba)return s.UNSIGNED_SHORT_4_4_4_4;if(i===ka)return s.UNSIGNED_SHORT_5_5_5_1;if(i===jc)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===Jc)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===Kc)return s.BYTE;if(i===$c)return s.SHORT;if(i===cr)return s.UNSIGNED_SHORT;if(i===Fa)return s.INT;if(i===Li)return s.UNSIGNED_INT;if(i===mi)return s.FLOAT;if(i===Di)return s.HALF_FLOAT;if(i===Qc)return s.ALPHA;if(i===th)return s.RGB;if(i===Ti)return s.RGBA;if(i===dn)return s.DEPTH_COMPONENT;if(i===Mn)return s.DEPTH_STENCIL;if(i===za)return s.RED;if(i===Ha)return s.RED_INTEGER;if(i===Hn)return s.RG;if(i===Va)return s.RG_INTEGER;if(i===Ga)return s.RGBA_INTEGER;if(i===io||i===no||i===so||i===ro)if(o===Jt)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===io)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===no)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===so)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ro)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===io)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===no)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===so)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ro)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Wa||i===Xa||i===qa||i===Ya)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Wa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Xa)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===qa)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ya)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Za||i===Ka||i===$a||i===ja||i===Ja||i===oo||i===Qa)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Za||i===Ka)return o===Jt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===$a)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===ja)return r.COMPRESSED_R11_EAC;if(i===Ja)return r.COMPRESSED_SIGNED_R11_EAC;if(i===oo)return r.COMPRESSED_RG11_EAC;if(i===Qa)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===tl||i===el||i===il||i===nl||i===sl||i===rl||i===ol||i===al||i===ll||i===cl||i===hl||i===ul||i===dl||i===fl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===tl)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===el)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===il)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===nl)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===sl)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===rl)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ol)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===al)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===ll)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===cl)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===hl)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===ul)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===dl)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===fl)return o===Jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===pl||i===ml||i===gl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===pl)return o===Jt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===ml)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===gl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===_l||i===xl||i===ao||i===yl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===_l)return r.COMPRESSED_RED_RGTC1_EXT;if(i===xl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ao)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===yl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===gs?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}var Oy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Uy=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Ch=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Wr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new ni({vertexShader:Oy,fragmentShader:Uy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Dt(new Un(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Rh=class extends Pi{constructor(t,e){super();let i=this,n=null,r=1,o=null,a="local-floor",l=1,c=null,u=null,d=null,h=null,f=null,p=null,_=typeof XRWebGLBinding<"u",m=new Ch,g={},y=e.getContextAttributes(),S=null,v=null,T=[],E=[],x=new St,b=null,R=null,C=new Se;C.viewport=new ne;let P=new Se;P.viewport=new ne;let U=[C,P],V=new Pa,I=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let pt=T[$];return pt===void 0&&(pt=new $s,T[$]=pt),pt.getTargetRaySpace()},this.getControllerGrip=function($){let pt=T[$];return pt===void 0&&(pt=new $s,T[$]=pt),pt.getGripSpace()},this.getHand=function($){let pt=T[$];return pt===void 0&&(pt=new $s,T[$]=pt),pt.getHandSpace()};function G($){let pt=E.indexOf($.inputSource);if(pt===-1)return;let xt=T[pt];xt!==void 0&&(xt.update($.inputSource,$.frame,c||o),xt.dispatchEvent({type:$.type,data:$.inputSource}))}function z(){n.removeEventListener("select",G),n.removeEventListener("selectstart",G),n.removeEventListener("selectend",G),n.removeEventListener("squeeze",G),n.removeEventListener("squeezestart",G),n.removeEventListener("squeezeend",G),n.removeEventListener("end",z),n.removeEventListener("inputsourceschange",Q);for(let $=0;$<T.length;$++){let pt=E[$];pt!==null&&(E[$]=null,T[$].disconnect(pt))}I=null,H=null,m.reset();for(let $ in g)delete g[$];if(t.setRenderTarget(S),f=null,h=null,d=null,n=null,v=null,Ut.stop(),i.isPresenting=!1,t.setPixelRatio(b),t.setSize(x.width,x.height,!1),R!==null){let $=R.camera;$.fov=R.fov,$.zoom=R.zoom,$.updateProjectionMatrix(),R=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,i.isPresenting===!0&&wt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){a=$,i.isPresenting===!0&&wt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return h!==null?h:f},this.getBinding=function(){return d===null&&_&&(d=new XRWebGLBinding(n,e)),d},this.getFrame=function(){return p},this.getSession=function(){return n},this.setSession=async function($){if(n=$,n!==null){if(S=t.getRenderTarget(),n.addEventListener("select",G),n.addEventListener("selectstart",G),n.addEventListener("selectend",G),n.addEventListener("squeeze",G),n.addEventListener("squeezestart",G),n.addEventListener("squeezeend",G),n.addEventListener("end",z),n.addEventListener("inputsourceschange",Q),y.xrCompatible!==!0&&await e.makeXRCompatible(),b=t.getPixelRatio(),t.getSize(x),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let xt=null,Ct=null,mt=null;y.depth&&(mt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,xt=y.stencil?Mn:dn,Ct=y.stencil?gs:Li);let Bt={colorFormat:e.RGBA8,depthFormat:mt,scaleFactor:r};d=this.getBinding(),h=d.createProjectionLayer(Bt),n.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),v=new ei(h.textureWidth,h.textureHeight,{format:Ti,type:li,depthTexture:new mn(h.textureWidth,h.textureHeight,Ct,void 0,void 0,void 0,void 0,void 0,void 0,xt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let xt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(n,e,xt),n.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),v=new ei(f.framebufferWidth,f.framebufferHeight,{format:Ti,type:li,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await n.requestReferenceSpace(a),Ut.setContext(n),Ut.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Q($){for(let pt=0;pt<$.removed.length;pt++){let xt=$.removed[pt],Ct=E.indexOf(xt);Ct>=0&&(E[Ct]=null,T[Ct].disconnect(xt))}for(let pt=0;pt<$.added.length;pt++){let xt=$.added[pt],Ct=E.indexOf(xt);if(Ct===-1){for(let Bt=0;Bt<T.length;Bt++)if(Bt>=E.length){E.push(xt),Ct=Bt;break}else if(E[Bt]===null){E[Bt]=xt,Ct=Bt;break}if(Ct===-1)break}let mt=T[Ct];mt&&mt.connect(xt)}}function W($,pt){pt===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(pt.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(n===null)return;let pt=$.near,xt=$.far;m.texture!==null&&(m.depthNear>0&&(pt=m.depthNear),m.depthFar>0&&(xt=m.depthFar)),V.near=P.near=C.near=pt,V.far=P.far=C.far=xt,(I!==V.near||H!==V.far)&&(n.updateRenderState({depthNear:V.near,depthFar:V.far}),I=V.near,H=V.far),V.layers.mask=$.layers.mask|6,C.layers.mask=V.layers.mask&-5,P.layers.mask=V.layers.mask&-3;let Ct=$.parent,mt=V.cameras;W(V,Ct);for(let Bt=0;Bt<mt.length;Bt++)W(mt[Bt],Ct);V.projectionMatrix.copy(C.projectionMatrix),V.projectionMatrixInverse.copy(C.projectionMatrixInverse),R===null&&$.isPerspectiveCamera&&(R={camera:$,fov:$.fov,zoom:$.zoom}),Z($,V,Ct)};function Z($,pt,xt){xt===null?$.matrix.copy(pt.matrixWorld):($.matrix.copy(xt.matrixWorld),$.matrix.invert(),$.matrix.multiply(pt.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(pt.projectionMatrix),$.projectionMatrixInverse.copy(pt.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=ss*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return V},this.getFoveation=function(){if(!(h===null&&f===null))return l},this.setFoveation=function($){l=$,h!==null&&(h.fixedFoveation=$),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=$)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(V)},this.getCameraTexture=function($){return g[$]};let tt=null;function bt($,pt){if(u=pt.getViewerPose(c||o),p=pt,u!==null){let xt=u.views;f!==null&&(t.setRenderTargetFramebuffer(v,f.framebuffer),t.setRenderTarget(v));let Ct=!1;xt.length!==V.cameras.length&&(V.cameras.length=0,Ct=!0);for(let It=0;It<xt.length;It++){let te=xt[It],re=null;if(f!==null)re=f.getViewport(te);else{let ze=d.getViewSubImage(h,te);re=ze.viewport,It===0&&(t.setRenderTargetTextures(v,ze.colorTexture,ze.depthStencilTexture),t.setRenderTarget(v))}let Xt=U[It];Xt===void 0&&(Xt=new Se,Xt.layers.enable(It),Xt.viewport=new ne,U[It]=Xt),Xt.matrix.fromArray(te.transform.matrix),Xt.matrix.decompose(Xt.position,Xt.quaternion,Xt.scale),Xt.projectionMatrix.fromArray(te.projectionMatrix),Xt.projectionMatrixInverse.copy(Xt.projectionMatrix).invert(),Xt.viewport.set(re.x,re.y,re.width,re.height),It===0&&(V.matrix.copy(Xt.matrix),V.matrix.decompose(V.position,V.quaternion,V.scale)),Ct===!0&&V.cameras.push(Xt)}let mt=n.enabledFeatures;if(mt&&mt.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&_){d=i.getBinding();let It=d.getDepthInformation(xt[0]);It&&It.isValid&&It.texture&&m.init(It,n.renderState)}if(mt&&mt.includes("camera-access")&&_){t.state.unbindTexture(),d=i.getBinding();for(let It=0;It<xt.length;It++){let te=xt[It].camera;if(te){let re=g[te];re||(re=new Wr,g[te]=re);let Xt=d.getCameraImage(te);re.sourceTexture=Xt}}}}for(let xt=0;xt<T.length;xt++){let Ct=E[xt],mt=T[xt];Ct!==null&&mt!==void 0&&mt.update(Ct,pt,c||o)}tt&&tt($,pt),pt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:pt}),p=null}let Ut=new Uf;Ut.setAnimationLoop(bt),this.setAnimationLoop=function($){tt=$},this.dispose=function(){}}},Fy=new Lt,qf=new Nt;qf.set(-1,0,0,0,1,0,0,0,1);function By(s,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,uh(s)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function n(m,g,y,S,v){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),d(m,g)):g.isMeshPhongMaterial?(r(m,g),u(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),h(m,g),g.isMeshPhysicalMaterial&&f(m,g,v)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),_(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,y,S):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Ve&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Ve&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let y=t.get(g),S=y.envMap,v=y.envMapRotation;S&&(m.envMap.value=S,m.envMapRotation.value.setFromMatrix4(Fy.makeRotationFromEuler(v)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(qf),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,y,S){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*y,m.scale.value=S*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function u(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function d(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function h(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,y){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Ve&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function _(m,g){let y=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function ky(s,t,e,i){let n={},r={};function o(y,S){let v=S.program;i.uniformBlockBinding(y,v,n[y.id])}function a(y,S){let v=n[y.id];v===void 0&&(p(y),v=l(y),n[y.id]=v,y.addEventListener("dispose",m));let T=S.program;i.updateUBOMapping(y,T);let E=t.render.frame;r[y.id]!==E&&(c(y),r[y.id]=E)}function l(y){let S=s.createBuffer(),v=y.__size,T=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,S),s.bufferData(s.UNIFORM_BUFFER,v,T),s.bindBuffer(s.UNIFORM_BUFFER,null),S}function c(y){let S=n[y.id],v=y.uniforms,T=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,S);for(let E=0,x=v.length;E<x;E++){let b=v[E];if(Array.isArray(b))for(let R=0,C=b.length;R<C;R++)u(b[R],E,R,T);else u(b,E,0,T)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function u(y,S,v,T){if(h(y,S,v,T)===!0){let E=y.__offset,x=y.value;if(Array.isArray(x)){let b=0;for(let R=0;R<x.length;R++){let C=x[R],P=_(C,!0);d(C,y.__data,b),b+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else d(x,y.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,E,y.__data)}}function d(y,S,v){typeof y=="number"||typeof y=="boolean"?S[v]=y:y.isMatrix3?(S[v]=y.elements[0],S[v+1]=y.elements[1],S[v+2]=y.elements[2],S[v+3]=0,S[v+4]=y.elements[3],S[v+5]=y.elements[4],S[v+6]=y.elements[5],S[v+7]=0,S[v+8]=y.elements[6],S[v+9]=y.elements[7],S[v+10]=y.elements[8],S[v+11]=0):ArrayBuffer.isView(y)?S.set(y.subarray(0,S.length-v),v):y.toArray(S,v)}function h(y,S,v,T){let E=y.value,x=S+"_"+v;if(Array.isArray(E)){T[x]===void 0&&(T[x]=[]);let b=T[x],R=!1;for(let C=0;C<E.length;C++)f(E[C],b,C)===!0&&(R=!0);return R}return f(E,T,x)}function f(y,S,v){if(S[v]===void 0)return typeof y=="number"||typeof y=="boolean"?S[v]=y:ArrayBuffer.isView(y)?S[v]=y.slice():S[v]=y.clone(),!0;{let T=S[v];if(typeof y=="number"||typeof y=="boolean"){if(T!==y)return S[v]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(T.equals(y)===!1)return T.copy(y),!0}}return!1}function p(y){let S=y.uniforms,v=0,T=16;for(let x=0,b=S.length;x<b;x++){let R=Array.isArray(S[x])?S[x]:[S[x]];for(let C=0,P=R.length;C<P;C++){let U=R[C],V=Array.isArray(U.value)?U.value:[U.value],I=Array.isArray(S[x])||Array.isArray(U.value),H=v;for(let z=0,Q=V.length;z<Q;z++){let W=V[z],Z=_(W,I),tt=v%T,bt=tt%Z.boundary,Ut=tt+bt;v+=bt,Ut!==0&&T-Ut<Z.storage&&(v+=T-Ut),z===0&&(H=v),v+=Z.storage}let G=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new G((v-H)/Float32Array.BYTES_PER_ELEMENT),U.__offset=H}}let E=v%T;return E>0&&(v+=T-E),y.__size=v,y.__cache={},this}function _(y,S){let v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=16,v.storage=48):y.isMatrix4?(v.boundary=16,v.storage=64):y.isTexture?wt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(v.boundary=16,v.storage=y.byteLength):wt("WebGLRenderer: Unsupported uniform value type.",y),S===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function m(y){let S=y.target;S.removeEventListener("dispose",m),s.deleteBuffer(n[S.id]),delete n[S.id],delete r[S.id]}function g(){for(let y in n)s.deleteBuffer(n[y]);n={},r={}}return{bind:o,update:a,dispose:g}}var zy=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ki=null;function Hy(){return Ki===null&&(Ki=new tr(zy,16,16,Hn,Di),Ki.name="DFG_LUT",Ki.minFilter=Ae,Ki.magFilter=Ae,Ki.wrapS=Mi,Ki.wrapT=Mi,Ki.generateMipmaps=!1,Ki.needsUpdate=!0),Ki}var Sl=class{constructor(t={}){let{canvas:e=af(),context:i=null,depth:n=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:h=!1,outputBufferType:f=li}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;let _=f,m=new Set([Ga,Va,Ha]),g=new Set([li,Li,cr,gs,Ba,ka]),y=new Uint32Array(4),S=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[]},T=null,E=null,x=[],b=[],R=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Yi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,P=!1,U=null,V=null,I=null,H=null;this._outputColorSpace=xe;let G=0,z=0,Q=null,W=-1,Z=null,tt=new ne,bt=new ne,Ut=null,$=new Et(0),pt=0,xt=e.width,Ct=e.height,mt=1,Bt=null,ve=null,It=new ne(0,0,xt,Ct),te=new ne(0,0,xt,Ct),re=!1,Xt=new Dn,ze=new xa,Te=!1,ri=!1,pe=new Lt,Oi=new N,Ne=new ne,_i={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},xi=!1;function yi(){return Q===null?mt:1}let O=i;function vi(w,D){return e.getContext(w,D)}let ue,de,ut,Ee,Rt,Ot,A,M,B,et,J,st,ct,Y,K,ot,L,j,q,at,nt,rt,Tt;try{let w={alpha:!0,depth:n,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",At,!1),e.addEventListener("webglcontextrestored",kt,!1),e.addEventListener("webglcontextcreationerror",dt,!1),O===null){let D="webgl2";if(O=vi(D,w),O===null)throw vi(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}zt()}catch(w){throw e.removeEventListener("webglcontextlost",At,!1),e.removeEventListener("webglcontextrestored",kt,!1),e.removeEventListener("webglcontextcreationerror",dt,!1),Pt("WebGLRenderer: "+w.message),w}function zt(){ue=new J_(O),ue.init(),nt=new Ny(O,ue),de=new H_(O,ue,t,nt),ut=new Ly(O,ue),de.reversedDepthBuffer&&h&&ut.buffers.depth.setReversed(!0),V=O.createFramebuffer(),I=O.createFramebuffer(),H=O.createFramebuffer(),Ee=new ex(O),Rt=new xy,Ot=new Dy(O,ue,ut,Rt,de,nt,Ee),A=new j_(C),M=new n0(O),rt=new k_(O,M),B=new Q_(O,M,Ee,rt),et=new nx(O,B,M,rt,Ee),j=new ix(O,de,Ot),K=new V_(Rt),J=new _y(C,A,ue,de,rt,K),st=new By(C,Rt),ct=new vy,Y=new Ey(ue),L=new B_(C,A,ut,et,p,l),ot=new Py(C,et,de),Tt=new ky(O,Ee,de,ut),q=new z_(O,ue,Ee),at=new tx(O,ue,Ee),Ee.programs=J.programs,C.capabilities=de,C.extensions=ue,C.properties=Rt,C.renderLists=ct,C.shadowMap=ot,C.state=ut,C.info=Ee}_!==li&&(R=new rx(_,e.width,e.height,a,n,r));let it=new Rh(C,O);this.xr=it,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){let w=ue.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=ue.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return mt},this.setPixelRatio=function(w){w!==void 0&&(mt=w,this.setSize(xt,Ct,!1))},this.getSize=function(w){return w.set(xt,Ct)},this.setSize=function(w,D,X=!0){if(it.isPresenting){wt("WebGLRenderer: Can't change size while VR device is presenting.");return}xt=w,Ct=D,e.width=Math.floor(w*mt),e.height=Math.floor(D*mt),X===!0&&(e.style.width=w+"px",e.style.height=D+"px"),R!==null&&R.setSize(e.width,e.height),this.setViewport(0,0,w,D)},this.getDrawingBufferSize=function(w){return w.set(xt*mt,Ct*mt).floor()},this.setDrawingBufferSize=function(w,D,X){xt=w,Ct=D,mt=X,e.width=Math.floor(w*X),e.height=Math.floor(D*X),this.setViewport(0,0,w,D)},this.setEffects=function(w){if(_===li){Pt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let D=0;D<w.length;D++)if(w[D].isOutputPass===!0){wt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(tt)},this.getViewport=function(w){return w.copy(It)},this.setViewport=function(w,D,X,F){w.isVector4?It.set(w.x,w.y,w.z,w.w):It.set(w,D,X,F),ut.viewport(tt.copy(It).multiplyScalar(yi()).round())},this.getScissor=function(w){return w.copy(te)},this.setScissor=function(w,D,X,F){w.isVector4?te.set(w.x,w.y,w.z,w.w):te.set(w,D,X,F),ut.scissor(bt.copy(te).multiplyScalar(yi()).round())},this.getScissorTest=function(){return re},this.setScissorTest=function(w){ut.setScissorTest(re=w)},this.setOpaqueSort=function(w){Bt=w},this.setTransparentSort=function(w){ve=w},this.getClearColor=function(w){return w.copy(L.getClearColor())},this.setClearColor=function(){L.setClearColor(...arguments)},this.getClearAlpha=function(){return L.getClearAlpha()},this.setClearAlpha=function(){L.setClearAlpha(...arguments)},this.clear=function(w=!0,D=!0,X=!0){let F=0;if(w){let k=!1;if(Q!==null){let ht=Q.texture.format;k=m.has(ht)}if(k){let ht=Q.texture.type,_t=g.has(ht),lt=L.getClearColor(),gt=L.getClearAlpha(),Mt=lt.r,Ft=lt.g,qt=lt.b;_t?(y[0]=Mt,y[1]=Ft,y[2]=qt,y[3]=gt,O.clearBufferuiv(O.COLOR,0,y)):(S[0]=Mt,S[1]=Ft,S[2]=qt,S[3]=gt,O.clearBufferiv(O.COLOR,0,S))}else F|=O.COLOR_BUFFER_BIT}D&&(F|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(F|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F!==0&&O.clear(F)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),U=w},this.dispose=function(){e.removeEventListener("webglcontextlost",At,!1),e.removeEventListener("webglcontextrestored",kt,!1),e.removeEventListener("webglcontextcreationerror",dt,!1),L.dispose(),ct.dispose(),Y.dispose(),Ot.dispose(),Rt.dispose(),A.dispose(),et.dispose(),B.dispose(),rt.dispose(),Tt.dispose(),J.dispose(),it.dispose(),it.removeEventListener("sessionstart",Mu),it.removeEventListener("sessionend",Su),Wn.stop()};function At(w){w.preventDefault(),Nr("WebGLRenderer: Context Lost."),P=!0}function kt(){Nr("WebGLRenderer: Context Restored."),P=!1;let w=Ee.autoReset,D=ot.enabled,X=ot.autoUpdate,F=ot.needsUpdate,k=ot.type;zt(),Ee.autoReset=w,ot.enabled=D,ot.autoUpdate=X,ot.needsUpdate=F,ot.type=k}function dt(w){Pt("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function ee(w){let D=w.target;D.removeEventListener("dispose",ee),Oe(D)}function Oe(w){wn(w),Rt.remove(w)}function wn(w){let D=Rt.get(w).programs;D!==void 0&&(D.forEach(function(X){J.releaseProgram(X)}),w.isShaderMaterial&&J.releaseShaderCache(w))}this.renderBufferDirect=function(w,D,X,F,k,ht){D===null&&(D=_i);let _t=k.isMesh&&k.matrixWorld.determinantAffine()<0,lt=Gp(w,D,X,F,k);ut.setMaterial(F,_t);let gt=X.index,Mt=1;if(F.wireframe===!0){if(gt=B.getWireframeAttribute(X),gt===void 0)return;Mt=2}let Ft=X.drawRange,qt=X.attributes.position,yt=Ft.start*Mt,Yt=(Ft.start+Ft.count)*Mt;ht!==null&&(yt=Math.max(yt,ht.start*Mt),Yt=Math.min(Yt,(ht.start+ht.count)*Mt)),gt!==null?(yt=Math.max(yt,0),Yt=Math.min(Yt,gt.count)):qt!=null&&(yt=Math.max(yt,0),Yt=Math.min(Yt,qt.count));let be=Yt-yt;if(be<0||be===1/0)return;rt.setup(k,F,lt,X,gt);let he,oe=q;if(gt!==null&&(he=M.get(gt),oe=at,oe.setIndex(he)),k.isMesh)F.wireframe===!0?(ut.setLineWidth(F.wireframeLinewidth*yi()),oe.setMode(O.LINES)):oe.setMode(O.TRIANGLES);else if(k.isLine){let Ge=F.linewidth;Ge===void 0&&(Ge=1),ut.setLineWidth(Ge*yi()),k.isLineSegments?oe.setMode(O.LINES):k.isLineLoop?oe.setMode(O.LINE_LOOP):oe.setMode(O.LINE_STRIP)}else k.isPoints?oe.setMode(O.POINTS):k.isSprite&&oe.setMode(O.TRIANGLES);if(k.isBatchedMesh)if(ue.get("WEBGL_multi_draw"))oe.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{let Ge=k._multiDrawStarts,vt=k._multiDrawCounts,Je=k._multiDrawCount,$t=gt?M.get(gt).bytesPerElement:1,Xn=Rt.get(F).currentProgram.getUniforms();for(let We=0;We<Je;We++)Xn.setValue(O,"_gl_DrawID",We),oe.render(Ge[We]/$t,vt[We])}else if(k.isInstancedMesh)oe.renderInstances(yt,be,k.count);else if(X.isInstancedBufferGeometry){let Ge=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,vt=Math.min(X.instanceCount,Ge);oe.renderInstances(yt,be,vt)}else oe.render(yt,be)};function bu(w,D,X,F){U!==null&&w.isNodeMaterial&&U.setObject(F,w),Te===!0&&K.setState(w,X,!1),w.transparent===!0&&w.side===$e&&w.forceSinglePass===!1?(w.side=Ve,w.needsUpdate=!0,yr(w,D,F),w.side=pi,w.needsUpdate=!0,yr(w,D,F),w.side=$e):yr(w,D,F)}this.compile=function(w,D,X=null){X===null&&(X=w),U!==null&&U.renderStart(w,D,X),E=Y.get(X),E.init(D),b.push(E),X.traverseVisible(function(k){k.isLight&&k.layers.test(D.layers)&&(E.pushLight(k),k.castShadow&&E.pushShadow(k))}),w!==X&&w.traverseVisible(function(k){k.isLight&&k.layers.test(D.layers)&&(E.pushLight(k),k.castShadow&&E.pushShadow(k))}),E.setupLights(),U!==null&&U.updateLights(E.state.lightsArray),ri=this.localClippingEnabled,Te=K.init(this.clippingPlanes,ri),Te===!0&&K.setGlobalState(this.clippingPlanes,D),U!==null&&ot.render(E.state.shadowsArray,X,D);let F=new Set;return w.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;let ht=k.material;if(ht)if(Array.isArray(ht))for(let _t=0;_t<ht.length;_t++){let lt=ht[_t];bu(lt,X,D,k),F.add(lt)}else bu(ht,X,D,k),F.add(ht)}),E=b.pop(),U!==null&&U.renderEnd(),F},this.compileAsync=function(w,D,X=null){let F=this.compile(w,D,X);return new Promise(k=>{function ht(){if(F.forEach(function(_t){let gt=Rt.get(_t).currentProgram;(gt===void 0||gt.isReady())&&F.delete(_t)}),F.size===0){k(w);return}setTimeout(ht,10)}ue.get("KHR_parallel_shader_compile")!==null?ht():setTimeout(ht,10)})};let ql=null;function Hp(w){ql&&ql(w)}function Mu(){Wn.stop()}function Su(){Wn.start()}let Wn=new Uf;Wn.setAnimationLoop(Hp),typeof self<"u"&&Wn.setContext(self),this.setAnimationLoop=function(w){ql=w,it.setAnimationLoop(w),w===null?Wn.stop():Wn.start()},it.addEventListener("sessionstart",Mu),it.addEventListener("sessionend",Su),this.render=function(w,D){if(D!==void 0&&D.isCamera!==!0){Pt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;U!==null&&U.renderStart(w,D);let X=it.enabled===!0&&it.isPresenting===!0,F=R!==null&&(Q===null||X)&&R.begin(C,Q);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),it.enabled===!0&&it.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(it.cameraAutoUpdate===!0&&it.updateCamera(D),D=it.getCamera()),w.isScene===!0&&w.onBeforeRender(C,w,D,Q),E=Y.get(w,b.length),E.init(D),E.state.textureUnits=Ot.getTextureUnits(),b.push(E),pe.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?ze.setFromArrayCamera(D):Xt.setFromProjectionMatrix(pe,Si,D.reversedDepth),ri=this.localClippingEnabled,Te=K.init(this.clippingPlanes,ri),T=ct.get(w,x.length),T.init(),x.push(T),this.info.render.frame++,it.enabled===!0&&it.isPresenting===!0){let _t=C.xr.getDepthSensingMesh();_t!==null&&Yl(_t,D,-1/0,C.sortObjects)}Yl(w,D,0,C.sortObjects),T.finish(),U!==null&&U.updateLights(E.state.lightsArray),C.sortObjects===!0&&T.sort(Bt,ve),xi=it.enabled===!1||it.isPresenting===!1||it.hasDepthSensing()===!1,xi&&L.addToRenderList(T,w),this.info.autoReset===!0&&this.info.reset(),Te===!0&&K.beginShadows();let k=E.state.shadowsArray;if(ot.render(k,w,D),Te===!0&&K.endShadows(),(F&&R.hasRenderPass())===!1){let _t=T.opaque,lt=T.transmissive;if(E.setupLights(),D.isArrayCamera){let gt=D.cameras;if(lt.length>0)for(let Mt=0,Ft=gt.length;Mt<Ft;Mt++){let qt=gt[Mt];Tu(_t,lt,w,qt)}xi&&L.render(w);for(let Mt=0,Ft=gt.length;Mt<Ft;Mt++){let qt=gt[Mt];wu(T,w,qt,qt.viewport)}}else lt.length>0&&Tu(_t,lt,w,D),xi&&L.render(w),wu(T,w,D)}Q!==null&&z===0&&(Ot.updateMultisampleRenderTarget(Q),Ot.updateRenderTargetMipmap(Q)),F&&R.end(C),w.isScene===!0&&w.onAfterRender(C,w,D),rt.resetDefaultState(),W=-1,Z=null,b.pop(),b.length>0?(E=b[b.length-1],Ot.setTextureUnits(E.state.textureUnits),Te===!0&&K.setGlobalState(C.clippingPlanes,E.state.camera)):E=null,x.pop(),x.length>0?T=x[x.length-1]:T=null,U!==null&&U.renderEnd()};function Yl(w,D,X,F){if(w.visible===!1)return;if(w.layers.test(D.layers)){if(w.isGroup)X=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(D);else if(w.isLight)E.pushLight(w),w.castShadow&&E.pushShadow(w);else if(w.isSprite){let _t=D.isArrayCamera?ze:Xt;if(!w.frustumCulled||w.intersectsFrustum(_t)){F&&Ne.setFromMatrixPosition(w.matrixWorld).applyMatrix4(pe);let lt=et.update(w),gt=w.material;gt.visible&&T.push(w,lt,gt,X,Ne.z,null,D)}}else if(w.isMesh||w.isLine||w.isPoints){let _t=D.isArrayCamera?ze:Xt;if(!w.frustumCulled||w.intersectsFrustum(_t)){let lt=et.update(w),gt=w.material;if(F&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Ne.copy(w.boundingSphere.center)):(lt.boundingSphere===null&&lt.computeBoundingSphere(),Ne.copy(lt.boundingSphere.center)),Ne.applyMatrix4(w.matrixWorld).applyMatrix4(pe)),Array.isArray(gt)){let Mt=lt.groups;for(let Ft=0,qt=Mt.length;Ft<qt;Ft++){let yt=Mt[Ft],Yt=gt[yt.materialIndex];Yt&&Yt.visible&&T.push(w,lt,Yt,X,Ne.z,yt,D)}}else gt.visible&&T.push(w,lt,gt,X,Ne.z,null,D)}}}let ht=w.children;for(let _t=0,lt=ht.length;_t<lt;_t++)Yl(ht[_t],D,X,F)}function wu(w,D,X,F){let{opaque:k,transmissive:ht,transparent:_t}=w;E.setupLightsView(X),Te===!0&&K.setGlobalState(C.clippingPlanes,X),F&&ut.viewport(tt.copy(F)),k.length>0&&To(k,D,X),ht.length>0&&To(ht,D,X),_t.length>0&&To(_t,D,X),ut.buffers.depth.setTest(!0),ut.buffers.depth.setMask(!0),ut.buffers.color.setMask(!0),ut.setPolygonOffset(!1)}function Tu(w,D,X,F){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[F.id]===void 0){let yt=ue.has("EXT_color_buffer_half_float")||ue.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[F.id]=new ei(1,1,{generateMipmaps:!0,type:yt?Di:li,minFilter:wi,samples:Math.max(4,de.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Vt.workingColorSpace})}let ht=E.state.transmissionRenderTarget[F.id],_t=F.viewport||tt;ht.setSize(_t.z*C.transmissionResolutionScale,_t.w*C.transmissionResolutionScale);let lt=C.getRenderTarget(),gt=C.getActiveCubeFace(),Mt=C.getActiveMipmapLevel();C.setRenderTarget(ht),C.getClearColor($),pt=C.getClearAlpha(),pt<1&&C.setClearColor(16777215,.5),C.clear(),xi&&L.render(X);let Ft=C.toneMapping;C.toneMapping=Yi;let qt=F.viewport;if(F.viewport!==void 0&&(F.viewport=void 0),E.setupLightsView(F),Te===!0&&K.setGlobalState(C.clippingPlanes,F),To(w,X,F),Ot.updateMultisampleRenderTarget(ht),Ot.updateRenderTargetMipmap(ht),ue.has("WEBGL_multisampled_render_to_texture")===!1){let yt=!1;for(let Yt=0,be=D.length;Yt<be;Yt++){let he=D[Yt],{object:oe,geometry:Ge,material:vt,group:Je}=he;if(vt.side===$e&&oe.layers.test(F.layers)){let $t=vt.side;vt.side=Ve,vt.needsUpdate=!0,Eu(oe,X,F,Ge,vt,Je),vt.side=$t,vt.needsUpdate=!0,yt=!0}}yt===!0&&(Ot.updateMultisampleRenderTarget(ht),Ot.updateRenderTargetMipmap(ht))}C.setRenderTarget(lt,gt,Mt),C.setClearColor($,pt),qt!==void 0&&(F.viewport=qt),C.toneMapping=Ft}function To(w,D,X){let F=D.isScene===!0?D.overrideMaterial:null;for(let k=0,ht=w.length;k<ht;k++){let _t=w[k],{object:lt,geometry:gt,group:Mt}=_t,Ft=_t.material;Ft.allowOverride===!0&&F!==null&&(Ft=F),lt.layers.test(X.layers)&&Eu(lt,D,X,gt,Ft,Mt)}}function Eu(w,D,X,F,k,ht){U!==null&&k.isNodeMaterial&&U.setObject(w,k),w.onBeforeRender(C,D,X,F,k,ht),w.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),k.onBeforeRender(C,D,X,F,w,ht),k.transparent===!0&&k.side===$e&&k.forceSinglePass===!1?(k.side=Ve,k.needsUpdate=!0,C.renderBufferDirect(X,D,F,k,w,ht),k.side=pi,k.needsUpdate=!0,C.renderBufferDirect(X,D,F,k,w,ht),k.side=$e):C.renderBufferDirect(X,D,F,k,w,ht),w.onAfterRender(C,D,X,F,k,ht)}function Au(w){let D=0;for(let X of w)X.texture!==null&&D++;return D}function yr(w,D,X){D.isScene!==!0&&(D=_i);let F=Rt.get(w),k=E.state.lights,ht=E.state.shadowsArray,_t=k.state.version,lt=J.getParameters(w,k.state,ht,D,X,E.state.lightProbeGridArray),gt=J.getProgramCacheKey(lt),Mt=F.programs;F.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?D.environment:null,F.fog=D.fog;let Ft=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;F.envMap=A.get(w.envMap||F.environment,Ft),F.envMapRotation=F.environment!==null&&w.envMap===null?D.environmentRotation:w.envMapRotation,Mt===void 0&&(w.addEventListener("dispose",ee),Mt=new Map,F.programs=Mt,F.programVariants=new Map);let qt=Mt.get(gt);if(qt!==void 0){if(F.currentProgram===qt&&F.lightsStateVersion===_t)return Ru(w,lt),qt}else lt.uniforms=J.getUniforms(w),U!==null&&w.isNodeMaterial&&U.build(w,X,lt),w.onBeforeCompile(lt,C),qt=J.acquireProgram(lt,gt),Mt.set(gt,qt),F.uniforms=lt.uniforms;let yt=F.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(yt.clippingPlanes=K.uniform),Ru(w,lt),F.needsLights=Xp(w),F.lightsStateVersion=_t,F.needsLights&&(yt.ambientLightColor.value=k.state.ambient,yt.lightProbe.value=k.state.probe,yt.sunLights.value=k.state.sun,yt.sunLightShadows.value=k.state.sunShadow,yt.directionalLights.value=k.state.directional,yt.directionalLightShadows.value=k.state.directionalShadow,yt.spotLights.value=k.state.spot,yt.spotLightShadows.value=k.state.spotShadow,yt.rectAreaLights.value=k.state.rectArea,yt.ltc_1.value=k.state.rectAreaLTC1,yt.ltc_2.value=k.state.rectAreaLTC2,yt.pointLights.value=k.state.point,yt.pointLightShadows.value=k.state.pointShadow,yt.hemisphereLights.value=k.state.hemi,yt.sunShadowMatrix.value=k.state.sunShadowMatrix,yt.sunShadowCascade.value=k.state.sunShadowCascade,yt.directionalShadowMatrix.value=k.state.directionalShadowMatrix,yt.spotLightMatrix.value=k.state.spotLightMatrix,yt.spotLightMap.value=k.state.spotLightMap,yt.pointShadowMatrix.value=k.state.pointShadowMatrix),F.numLightProbeGrids=Au(E.state.lightProbeGridArray),F.currentProgram=qt,F.uniformsList=null,qt}function Vp(w,D,X,F,k){let ht=Rt.get(w),_t=ht.currentProgram.id+","+F+","+k,lt=ht.programVariants.get(_t);return lt===void 0?(lt=yr(w,D,X),ht.programVariants.set(_t,lt)):(ht.currentProgram=lt,ht.uniformsList=null,ht.outputColorSpace=F,ht.toneMapping=k),lt}function Cu(w){if(w.uniformsList===null){let D=w.currentProgram.getUniforms();w.uniformsList=dr.seqWithValue(D.seq,w.uniforms)}return w.uniformsList}function Ru(w,D){let X=Rt.get(w);X.outputColorSpace=D.outputColorSpace,X.batching=D.batching,X.batchingColor=D.batchingColor,X.instancing=D.instancing,X.instancingColor=D.instancingColor,X.instancingMorph=D.instancingMorph,X.skinning=D.skinning,X.morphTargets=D.morphTargets,X.morphNormals=D.morphNormals,X.morphColors=D.morphColors,X.morphTargetsCount=D.morphTargetsCount,X.numClippingPlanes=D.numClippingPlanes,X.numIntersection=D.numClipIntersection,X.vertexAlphas=D.vertexAlphas,X.vertexTangents=D.vertexTangents,X.toneMapping=D.toneMapping}function Gp(w,D,X,F,k){D.isScene!==!0&&(D=_i),Ot.resetTextureUnits();let ht=D.fog,_t=F.isMeshStandardMaterial||F.isMeshLambertMaterial||F.isMeshPhongMaterial?D.environment:null,lt=Q===null?C.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:Vt.workingColorSpace,gt=F.isMeshStandardMaterial||F.isMeshLambertMaterial&&!F.envMap||F.isMeshPhongMaterial&&!F.envMap,Mt=A.get(F.envMap||_t,gt),Ft=F.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,qt=!!X.attributes.tangent&&(!!F.normalMap||F.anisotropy>0),yt=!!X.morphAttributes.position,Yt=!!X.morphAttributes.normal,be=!!X.morphAttributes.color,he=Yi;F.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(he=C.toneMapping);let oe=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Ge=oe!==void 0?oe.length:0,vt=Rt.get(F),Je=E.state.lights;if(Te===!0&&(ri===!0||w!==Z)){let me=w===Z&&F.id===W;K.setState(F,w,me)}let $t=!1,Xn=!1;F.version===vt.__version?vt.needsLights&&vt.lightsStateVersion!==Je.state.version||k.isBatchedMesh&&vt.batching===!1||!k.isBatchedMesh&&vt.batching===!0||k.isBatchedMesh&&vt.batchingColor===!0&&k._colorsTexture===null||k.isBatchedMesh&&vt.batchingColor===!1&&k._colorsTexture!==null||k.isInstancedMesh&&vt.instancing===!1||!k.isInstancedMesh&&vt.instancing===!0||k.isSkinnedMesh&&vt.skinning===!1||!k.isSkinnedMesh&&vt.skinning===!0||k.isInstancedMesh&&vt.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&vt.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&vt.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&vt.instancingMorph===!1&&k.morphTexture!==null||vt.envMap!==Mt||F.fog===!0&&vt.fog!==ht||vt.numClippingPlanes!==void 0&&(vt.numClippingPlanes!==K.numPlanes||vt.numIntersection!==K.numIntersection)||vt.vertexAlphas!==Ft||vt.vertexTangents!==qt||vt.morphTargets!==yt||vt.morphNormals!==Yt||vt.morphColors!==be||vt.morphTargetsCount!==Ge||vt.numLightProbeGrids!==Au(E.state.lightProbeGridArray)?$t=!0:(vt.outputColorSpace!==lt||vt.toneMapping!==he)&&(Xn=!0):($t=!0,vt.__version=F.version);let We=vt.currentProgram;($t===!0||Xn===!0)&&(We=Xn===!0?Vp(F,D,k,lt,he):yr(F,D,k),U&&F.isNodeMaterial&&U.onUpdateProgram(F,We,vt));let Eo=!1,Tn=!1,qn=!1,Zt=We.getUniforms(),He=vt.uniforms;if(ut.useProgram(We.program)&&(Eo=!0,Tn=!0,qn=!0),F.id!==W&&(W=F.id,Tn=!0),Eo||Z!==w){ut.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),Zt.setValue(O,"projectionMatrix",w.projectionMatrix),Zt.setValue(O,"viewMatrix",w.matrixWorldInverse);let Ue=Zt.map.cameraPosition;Ue!==void 0&&Ue.setValue(O,Oi.setFromMatrixPosition(w.matrixWorld)),de.logarithmicDepthBuffer&&Zt.setValue(O,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(F.isMeshPhongMaterial||F.isMeshToonMaterial||F.isMeshLambertMaterial||F.isMeshBasicMaterial||F.isMeshStandardMaterial||F.isShaderMaterial)&&Zt.setValue(O,"isOrthographic",w.isOrthographicCamera===!0),Z!==w&&(Z=w,Tn=!0,qn=!0)}if(vt.needsLights&&(Je.state.sunShadowMap.length>0&&Zt.setValue(O,"sunShadowMap",Je.state.sunShadowMap,Ot),Je.state.directionalShadowMap.length>0&&Zt.setValue(O,"directionalShadowMap",Je.state.directionalShadowMap,Ot),Je.state.spotShadowMap.length>0&&Zt.setValue(O,"spotShadowMap",Je.state.spotShadowMap,Ot),Je.state.pointShadowMap.length>0&&Zt.setValue(O,"pointShadowMap",Je.state.pointShadowMap,Ot)),k.isSkinnedMesh){Zt.setOptional(O,k,"bindMatrix"),Zt.setOptional(O,k,"bindMatrixInverse");let me=k.skeleton;me&&(me.boneTexture===null&&me.computeBoneTexture(),Zt.setValue(O,"boneTexture",me.boneTexture,Ot))}k.isBatchedMesh&&(Zt.setOptional(O,k,"batchingTexture"),Zt.setValue(O,"batchingTexture",k._matricesTexture,Ot),Zt.setOptional(O,k,"batchingIdTexture"),Zt.setValue(O,"batchingIdTexture",k._indirectTexture,Ot),Zt.setOptional(O,k,"batchingColorTexture"),k._colorsTexture!==null&&Zt.setValue(O,"batchingColorTexture",k._colorsTexture,Ot));let Ai=X.morphAttributes;if((Ai.position!==void 0||Ai.normal!==void 0||Ai.color!==void 0)&&j.update(k,X,We),(Tn||vt.receiveShadow!==k.receiveShadow)&&(vt.receiveShadow=k.receiveShadow,Zt.setValue(O,"receiveShadow",k.receiveShadow)),(F.isMeshStandardMaterial||F.isMeshLambertMaterial||F.isMeshPhongMaterial)&&F.envMap===null&&D.environment!==null&&(He.envMapIntensity.value=D.environmentIntensity),He.dfgLUT!==void 0&&(He.dfgLUT.value=Hy()),Tn){if(Zt.setValue(O,"toneMappingExposure",C.toneMappingExposure),vt.needsLights&&Wp(He,qn),ht&&F.fog===!0&&st.refreshFogUniforms(He,ht),st.refreshMaterialUniforms(He,F,mt,Ct,E.state.transmissionRenderTarget[w.id]),vt.needsLights&&vt.numLightProbeGrids>0){let me=v,Ue=0;for(let en of E.state.lightProbeGridArray)en.texture!==null&&(me.textures[Ue]=en.texture,me.min[Ue]=en.boundingBox.min,me.max[Ue]=en.boundingBox.max,me.resolution[Ue]=en.resolution,Ue++);for(let en in me)me[en].length=Ue;He.probesSH.value=me.textures,He.probesMin.value=me.min,He.probesMax.value=me.max,He.probesResolution.value=me.resolution}dr.upload(O,Cu(vt),He,Ot)}if(F.isShaderMaterial&&F.uniformsNeedUpdate===!0&&(dr.upload(O,Cu(vt),He,Ot),F.uniformsNeedUpdate=!1),F.isSpriteMaterial&&Zt.setValue(O,"center",k.center),Zt.setValue(O,"modelViewMatrix",k.modelViewMatrix),Zt.setValue(O,"normalMatrix",k.normalMatrix),Zt.setValue(O,"modelMatrix",k.matrixWorld),F.uniformsGroups!==void 0){let me=F.uniformsGroups;for(let Ue=0,en=me.length;Ue<en;Ue++){let Pu=me[Ue];Tt.update(Pu,We),Tt.bind(Pu,We)}}return We}function Wp(w,D){w.ambientLightColor.needsUpdate=D,w.lightProbe.needsUpdate=D,w.sunLights.needsUpdate=D,w.sunLightShadows.needsUpdate=D,w.directionalLights.needsUpdate=D,w.directionalLightShadows.needsUpdate=D,w.pointLights.needsUpdate=D,w.pointLightShadows.needsUpdate=D,w.spotLights.needsUpdate=D,w.spotLightShadows.needsUpdate=D,w.rectAreaLights.needsUpdate=D,w.hemisphereLights.needsUpdate=D}function Xp(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return G},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return Q},this.setRenderTargetTextures=function(w,D,X){let F=Rt.get(w);F.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,F.__autoAllocateDepthBuffer===!1&&(F.__useRenderToTexture=!1),Rt.get(w.texture).__webglTexture=D,Rt.get(w.depthTexture).__webglTexture=F.__autoAllocateDepthBuffer?void 0:X,F.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,D){let X=Rt.get(w);X.__webglFramebuffer=D,X.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(w,D=0,X=0){Q=w,G=D,z=X;let F=null,k=!1,ht=!1;if(w){let lt=Rt.get(w);if(lt.__useDefaultFramebuffer!==void 0){ut.bindFramebuffer(O.FRAMEBUFFER,lt.__webglFramebuffer),tt.copy(w.viewport),bt.copy(w.scissor),Ut=w.scissorTest,ut.viewport(tt),ut.scissor(bt),ut.setScissorTest(Ut),W=-1;return}else if(lt.__webglFramebuffer===void 0)Ot.setupRenderTarget(w);else if(lt.__hasExternalTextures)Ot.rebindTextures(w,Rt.get(w.texture).__webglTexture,Rt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let Ft=w.depthTexture;if(lt.__boundDepthTexture!==Ft){if(Ft!==null&&Rt.has(Ft)&&(w.width!==Ft.image.width||w.height!==Ft.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ot.setupDepthRenderbuffer(w)}}let gt=w.texture;(gt.isData3DTexture||gt.isDataArrayTexture||gt.isCompressedArrayTexture)&&(ht=!0);let Mt=Rt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Mt[D])?F=Mt[D][X]:F=Mt[D],k=!0):w.samples>0&&Ot.useMultisampledRTT(w)===!1?F=Rt.get(w).__webglMultisampledFramebuffer:Array.isArray(Mt)?F=Mt[X]:F=Mt,tt.copy(w.viewport),bt.copy(w.scissor),Ut=w.scissorTest}else tt.copy(It).multiplyScalar(mt).floor(),bt.copy(te).multiplyScalar(mt).floor(),Ut=re;if(X!==0&&(F=V),ut.bindFramebuffer(O.FRAMEBUFFER,F)&&ut.drawBuffers(w,F),ut.viewport(tt),ut.scissor(bt),ut.setScissorTest(Ut),k){let lt=Rt.get(w.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+D,lt.__webglTexture,X)}else if(ht){let lt=D;for(let gt=0;gt<w.textures.length;gt++){let Mt=Rt.get(w.textures[gt]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+gt,Mt.__webglTexture,X,lt)}}else if(w!==null&&X!==0){let lt=Rt.get(w.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,lt.__webglTexture,X)}W=-1};function Iu(w){let D=Rt.get(w);return(D.__readFormat!==w.format||D.__readType!==w.type)&&(D.__readFormat=w.format,D.__readType=w.type,D.__formatReadable=de.textureFormatReadable(w.format),D.__typeReadable=de.textureTypeReadable(w.type)),D}this.readRenderTargetPixels=function(w,D,X,F,k,ht,_t,lt=0){if(!(w&&w.isWebGLRenderTarget)){Pt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let gt=Rt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&_t!==void 0&&(gt=gt[_t],Array.isArray(gt)&&(gt=gt[0])),gt){ut.bindFramebuffer(O.FRAMEBUFFER,gt);try{let Mt=w.textures[lt],Ft=Mt.format,qt=Mt.type;w.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+lt);let yt=Iu(Mt);if(yt.__formatReadable===!1){Pt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(yt.__typeReadable===!1){Pt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=w.width-F&&X>=0&&X<=w.height-k&&O.readPixels(D,X,F,k,nt.convert(Ft),nt.convert(qt),ht)}finally{let Mt=Q!==null?Rt.get(Q).__webglFramebuffer:null;ut.bindFramebuffer(O.FRAMEBUFFER,Mt)}}},this.readRenderTargetPixelsAsync=async function(w,D,X,F,k,ht,_t,lt=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let gt=Rt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&_t!==void 0&&(gt=gt[_t],Array.isArray(gt)&&(gt=gt[0])),gt)if(D>=0&&D<=w.width-F&&X>=0&&X<=w.height-k){ut.bindFramebuffer(O.FRAMEBUFFER,gt);let Mt=w.textures[lt],Ft=Mt.format,qt=Mt.type;w.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+lt);let yt=Iu(Mt);if(yt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(yt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Yt=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,Yt),O.bufferData(O.PIXEL_PACK_BUFFER,ht.byteLength,O.STREAM_READ),O.readPixels(D,X,F,k,nt.convert(Ft),nt.convert(qt),0),O.bindBuffer(O.PIXEL_PACK_BUFFER,null);let be=Q!==null?Rt.get(Q).__webglFramebuffer:null;ut.bindFramebuffer(O.FRAMEBUFFER,be);let he=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await cf(O,he,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,Yt),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,ht),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),O.deleteBuffer(Yt),O.deleteSync(he),ht}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,D=null,X=0){let F=Math.pow(2,-X),k=Math.floor(w.image.width*F),ht=Math.floor(w.image.height*F),_t=D!==null?D.x:0,lt=D!==null?D.y:0;Ot.setTexture2D(w,0),O.copyTexSubImage2D(O.TEXTURE_2D,X,0,0,_t,lt,k,ht),ut.unbindTexture()},this.copyTextureToTexture=function(w,D,X=null,F=null,k=0,ht=0){let _t,lt,gt,Mt,Ft,qt,yt,Yt,be,he=w.isCompressedTexture?w.mipmaps[ht]:w.image;if(X!==null)_t=X.max.x-X.min.x,lt=X.max.y-X.min.y,gt=X.isBox3?X.max.z-X.min.z:1,Mt=X.min.x,Ft=X.min.y,qt=X.isBox3?X.min.z:0;else{let Zt=Math.pow(2,-k);_t=Math.floor(he.width*Zt),lt=Math.floor(he.height*Zt),w.isDataArrayTexture?gt=he.depth:w.isData3DTexture?gt=Math.floor(he.depth*Zt):gt=1,Mt=0,Ft=0,qt=0}F!==null?(yt=F.x,Yt=F.y,be=F.z):(yt=0,Yt=0,be=0);let oe=nt.convert(D.format),Ge=nt.convert(D.type),vt;D.isData3DTexture?(Ot.setTexture3D(D,0),vt=O.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(Ot.setTexture2DArray(D,0),vt=O.TEXTURE_2D_ARRAY):(Ot.setTexture2D(D,0),vt=O.TEXTURE_2D),ut.activeTexture(O.TEXTURE0),ut.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,D.flipY),ut.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),ut.pixelStorei(O.UNPACK_ALIGNMENT,D.unpackAlignment);let Je=ut.getParameter(O.UNPACK_ROW_LENGTH),$t=ut.getParameter(O.UNPACK_IMAGE_HEIGHT),Xn=ut.getParameter(O.UNPACK_SKIP_PIXELS),We=ut.getParameter(O.UNPACK_SKIP_ROWS),Eo=ut.getParameter(O.UNPACK_SKIP_IMAGES);ut.pixelStorei(O.UNPACK_ROW_LENGTH,he.width),ut.pixelStorei(O.UNPACK_IMAGE_HEIGHT,he.height),ut.pixelStorei(O.UNPACK_SKIP_PIXELS,Mt),ut.pixelStorei(O.UNPACK_SKIP_ROWS,Ft),ut.pixelStorei(O.UNPACK_SKIP_IMAGES,qt);let Tn=w.isDataArrayTexture||w.isData3DTexture,qn=D.isDataArrayTexture||D.isData3DTexture;if(w.isDepthTexture){let Zt=Rt.get(w),He=Rt.get(D),Ai=Rt.get(Zt.__renderTarget),me=Rt.get(He.__renderTarget);ut.bindFramebuffer(O.READ_FRAMEBUFFER,Ai.__webglFramebuffer),ut.bindFramebuffer(O.DRAW_FRAMEBUFFER,me.__webglFramebuffer);for(let Ue=0;Ue<gt;Ue++)Tn&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Rt.get(w).__webglTexture,k,qt+Ue),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Rt.get(D).__webglTexture,ht,be+Ue)),O.blitFramebuffer(Mt,Ft,Mt+_t,Ft+lt,yt,Yt,yt+_t,Yt+lt,O.DEPTH_BUFFER_BIT,O.NEAREST);ut.bindFramebuffer(O.READ_FRAMEBUFFER,null),ut.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(k!==0||w.isRenderTargetTexture||Rt.has(w)){let Zt=Rt.get(w),He=Rt.get(D);ut.bindFramebuffer(O.READ_FRAMEBUFFER,I),ut.bindFramebuffer(O.DRAW_FRAMEBUFFER,H);for(let Ai=0;Ai<gt;Ai++)Tn?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Zt.__webglTexture,k,qt+Ai):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Zt.__webglTexture,k),qn?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,He.__webglTexture,ht,be+Ai):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,He.__webglTexture,ht),k!==0?O.blitFramebuffer(Mt,Ft,Mt+_t,Ft+lt,yt,Yt,yt+_t,Yt+lt,O.COLOR_BUFFER_BIT,O.NEAREST):qn?O.copyTexSubImage3D(vt,ht,yt,Yt,be+Ai,Mt,Ft,_t,lt):O.copyTexSubImage2D(vt,ht,yt,Yt,Mt,Ft,_t,lt);ut.bindFramebuffer(O.READ_FRAMEBUFFER,null),ut.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else qn?w.isDataTexture||w.isData3DTexture?O.texSubImage3D(vt,ht,yt,Yt,be,_t,lt,gt,oe,Ge,he.data):D.isCompressedArrayTexture?O.compressedTexSubImage3D(vt,ht,yt,Yt,be,_t,lt,gt,oe,he.data):O.texSubImage3D(vt,ht,yt,Yt,be,_t,lt,gt,oe,Ge,he):w.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,ht,yt,Yt,_t,lt,oe,Ge,he.data):w.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,ht,yt,Yt,he.width,he.height,oe,he.data):O.texSubImage2D(O.TEXTURE_2D,ht,yt,Yt,_t,lt,oe,Ge,he);ut.pixelStorei(O.UNPACK_ROW_LENGTH,Je),ut.pixelStorei(O.UNPACK_IMAGE_HEIGHT,$t),ut.pixelStorei(O.UNPACK_SKIP_PIXELS,Xn),ut.pixelStorei(O.UNPACK_SKIP_ROWS,We),ut.pixelStorei(O.UNPACK_SKIP_IMAGES,Eo),ht===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&O.generateMipmap(vt),ut.unbindTexture()},this.initRenderTarget=function(w){Rt.get(w).__webglFramebuffer===void 0&&Ot.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Ot.setTextureCube(w,0):w.isData3DTexture?Ot.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Ot.setTexture2DArray(w,0):Ot.setTexture2D(w,0),ut.unbindTexture()},this.resetState=function(){G=0,z=0,Q=null,ut.reset(),rt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Si}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Vt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Vt._getUnpackColorSpace()}};var Yf={type:"change"},Ph={type:"start"},Kf={type:"end"},El=new zi,Zf=new ke,Vy=Math.cos(70*ur.DEG2RAD),Pe=new N,ci=2*Math.PI,jt={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Ih=1e-6,Al=class extends to{constructor(t,e=null){super(t,e),this.state=jt.NONE,this.target=new N,this.cursor=new N,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Bn.ROTATE,MIDDLE:Bn.DOLLY,RIGHT:Bn.PAN},this.touches={ONE:kn.ROTATE,TWO:kn.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new N,this._lastQuaternion=new Ye,this._lastTargetPosition=new N,this._quat=new Ye().setFromUnitVectors(t.up,new N(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new rr,this._sphericalDelta=new rr,this._scale=1,this._panOffset=new N,this._rotateStart=new St,this._rotateEnd=new St,this._rotateDelta=new St,this._panStart=new St,this._panEnd=new St,this._panDelta=new St,this._dollyStart=new St,this._dollyEnd=new St,this._dollyDelta=new St,this._dollyDirection=new N,this._mouse=new St,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Wy.bind(this),this._onPointerDown=Gy.bind(this),this._onPointerUp=Xy.bind(this),this._onContextMenu=Jy.bind(this),this._onMouseWheel=Zy.bind(this),this._onKeyDown=Ky.bind(this),this._onTouchStart=$y.bind(this),this._onTouchMove=jy.bind(this),this._onMouseDown=qy.bind(this),this._onMouseMove=Yy.bind(this),this._interceptControlDown=Qy.bind(this),this._interceptControlUp=tv.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(t){this._cursorStyle=t,t==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=jt.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Yf),this.update(),this.state=jt.NONE}pan(t,e){this._pan(t,e),this.update()}dollyIn(t){this._dollyIn(t),this.update()}dollyOut(t){this._dollyOut(t),this.update()}rotateLeft(t){this._rotateLeft(t),this.update()}rotateUp(t){this._rotateUp(t),this.update()}update(t=null){let e=this.object.position;Pe.copy(e).sub(this.target),Pe.applyQuaternion(this._quat),this._spherical.setFromVector3(Pe),this.autoRotate&&this.state===jt.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,n=this.maxAzimuthAngle;isFinite(i)&&isFinite(n)&&(i<-Math.PI?i+=ci:i>Math.PI&&(i-=ci),n<-Math.PI?n+=ci:n>Math.PI&&(n-=ci),i<=n?this._spherical.theta=Math.max(i,Math.min(n,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+n)/2?Math.max(i,this._spherical.theta):Math.min(n,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(Pe.setFromSpherical(this._spherical),Pe.applyQuaternion(this._quatInverse),e.copy(this.target).add(Pe),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=Pe.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new N(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new N(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=Pe.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(El.origin.copy(this.object.position),El.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(El.direction))<Vy?this.object.lookAt(this.target):(Zf.setFromNormalAndCoplanarPoint(this.object.up,this.target),El.intersectPlane(Zf,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Ih||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Ih||this._lastTargetPosition.distanceToSquared(this.target)>Ih?(this.dispatchEvent(Yf),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?ci/60*this.autoRotateSpeed*t:ci/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Pe.setFromMatrixColumn(e,0),Pe.multiplyScalar(-t),this._panOffset.add(Pe)}_panUp(t,e){this.screenSpacePanning===!0?Pe.setFromMatrixColumn(e,1):(Pe.setFromMatrixColumn(e,0),Pe.crossVectors(this.object.up,Pe)),Pe.multiplyScalar(t),this._panOffset.add(Pe)}_pan(t,e){let i=this.domElement;if(this.object.isPerspectiveCamera){let n=this.object.position;Pe.copy(n).sub(this.target);let r=Pe.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/i.clientHeight,this.object.matrix),this._panUp(2*e*r/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let i=this.domElement.getBoundingClientRect(),n=t-i.left,r=e-i.top,o=i.width,a=i.height;this._mouse.x=n/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientY),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(ci*this._rotateDelta.x/e.clientHeight),this._rotateUp(ci*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(ci*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-ci*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(ci*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-ci*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),n=.5*(t.pageY+e.y);this._rotateStart.set(i,n)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),n=.5*(t.pageY+e.y);this._panStart.set(i,n)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,n=t.pageY-e.y,r=Math.sqrt(i*i+n*n);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let i=this._getSecondPointerPosition(t),n=.5*(t.pageX+i.x),r=.5*(t.pageY+i.y);this._rotateEnd.set(n,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(ci*this._rotateDelta.x/e.clientHeight),this._rotateUp(ci*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),n=.5*(t.pageY+e.y);this._panEnd.set(i,n)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,n=t.pageY-e.y,r=Math.sqrt(i*i+n*n);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new St,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,i={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}};function Gy(s){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(s.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(s)&&(this._addPointer(s),s.pointerType==="touch"?this._onTouchStart(s):this._onMouseDown(s),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function Wy(s){this.enabled!==!1&&(s.pointerType==="touch"?this._onTouchMove(s):this._onMouseMove(s))}function Xy(s){switch(this._removePointer(s),this._pointers.length){case 0:this.domElement.releasePointerCapture(s.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Kf),this.state=jt.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function qy(s){let t;switch(s.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Bn.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(s),this.state=jt.DOLLY;break;case Bn.ROTATE:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=jt.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=jt.ROTATE}break;case Bn.PAN:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=jt.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=jt.PAN}break;default:this.state=jt.NONE}this.state!==jt.NONE&&this.dispatchEvent(Ph)}function Yy(s){switch(this.state){case jt.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(s);break;case jt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(s);break;case jt.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(s);break}}function Zy(s){this.enabled===!1||this.enableZoom===!1||this.state!==jt.NONE||(s.preventDefault(),this.dispatchEvent(Ph),this._handleMouseWheel(this._customWheelEvent(s)),this.dispatchEvent(Kf))}function Ky(s){this.enabled!==!1&&this._handleKeyDown(s)}function $y(s){switch(this._trackPointer(s),this._pointers.length){case 1:switch(this.touches.ONE){case kn.ROTATE:if(this.enableRotate===!1){this.state=jt.NONE;break}this._handleTouchStartRotate(s),this.state=jt.TOUCH_ROTATE;break;case kn.PAN:if(this.enablePan===!1){this.state=jt.NONE;break}this._handleTouchStartPan(s),this.state=jt.TOUCH_PAN;break;default:this.state=jt.NONE}break;case 2:switch(this.touches.TWO){case kn.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(s),this.state=jt.TOUCH_DOLLY_PAN;break;case kn.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(s),this.state=jt.TOUCH_DOLLY_ROTATE;break;default:this.state=jt.NONE}break;default:this.state=jt.NONE}this.state!==jt.NONE&&this.dispatchEvent(Ph)}function jy(s){switch(this._trackPointer(s),this.state){case jt.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(s),this.update();break;case jt.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(s),this.update();break;case jt.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(s),this.update();break;case jt.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(s),this.update();break;default:this.state=jt.NONE}}function Jy(s){this.enabled!==!1&&s.preventDefault()}function Qy(s){s.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function tv(s){s.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Lh(s,t){if(t===eh)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),s;if(t===hr||t===lo){let e=s.getIndex();if(e===null){let r=[],o=s.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);s.setIndex(r),e=s.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),s}let i=e.count-2,n=[];if(t===hr)for(let r=1;r<=i;r++)n.push(e.getX(0)),n.push(e.getX(r)),n.push(e.getX(r+1));else for(let r=0;r<i;r++)r%2===0?(n.push(e.getX(r)),n.push(e.getX(r+1)),n.push(e.getX(r+2))):(n.push(e.getX(r+2)),n.push(e.getX(r+1)),n.push(e.getX(r)));return n.length/3!==i&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),s.setIndex(n),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",t),s}function $f(s){let t=new Map,e=new Map,i=s.clone();return jf(s,i,function(n,r){t.set(r,n),e.set(n,r)}),i.traverse(function(n){if(!n.isSkinnedMesh)return;let r=n,o=t.get(n),a=o.skeleton.bones;r.skeleton=o.skeleton.clone(),r.bindMatrix.copy(o.bindMatrix),r.skeleton.bones=a.map(function(l){return e.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),i}function jf(s,t,e){e(s,t);for(let i=0;i<s.children.length;i++)jf(s.children[i],t.children[i],e)}var Cl=class extends qi{constructor(t){super(t),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new kh(e)}),this.register(function(e){return new zh(e)}),this.register(function(e){return new Hh(e)}),this.register(function(e){return new $h(e)}),this.register(function(e){return new jh(e)}),this.register(function(e){return new Jh(e)}),this.register(function(e){return new Gh(e)}),this.register(function(e){return new Wh(e)}),this.register(function(e){return new Xh(e)}),this.register(function(e){return new qh(e)}),this.register(function(e){return new Bh(e)}),this.register(function(e){return new Yh(e)}),this.register(function(e){return new Vh(e)}),this.register(function(e){return new Kh(e)}),this.register(function(e){return new Zh(e)}),this.register(function(e){return new Uh(e)}),this.register(function(e){return new Rl(e,Wt.EXT_MESHOPT_COMPRESSION)}),this.register(function(e){return new Rl(e,Wt.KHR_MESHOPT_COMPRESSION)}),this.register(function(e){return new Qh(e)})}load(t,e,i,n){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let c=bn.extractUrlBase(t);o=bn.resolveURL(c,this.path)}else o=bn.extractUrlBase(t);this.manager.itemStart(t);let a=function(c){n?n(c):console.error(c),r.manager.itemError(t),r.manager.itemEnd(t)},l=new er(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(t,function(c){try{r.parse(c,o,function(u){e(u),r.manager.itemEnd(t)},a)}catch(u){a(u)}},i,a)}setDRACOLoader(t){return this.dracoLoader=t,this}setKTX2Loader(t){return this.ktx2Loader=t,this}setMeshoptDecoder(t){return this.meshoptDecoder=t,this}register(t){return this.pluginCallbacks.indexOf(t)===-1&&this.pluginCallbacks.push(t),this}unregister(t){return this.pluginCallbacks.indexOf(t)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(t),1),this}parse(t,e,i,n){let r,o={},a={},l=new TextDecoder;if(typeof t=="string")r=JSON.parse(t);else if(t instanceof ArrayBuffer)if(l.decode(new Uint8Array(t,0,4))===ip){try{o[Wt.KHR_BINARY_GLTF]=new tu(t)}catch(d){n&&n(d);return}r=JSON.parse(o[Wt.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(t));else r=t;if(r.asset===void 0||r.asset.version[0]<2){n&&n(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new au(r,{path:e||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){let d=this.pluginCallbacks[u](c);d.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[d.name]=d,o[d.name]=!0}if(r.extensionsUsed)for(let u=0;u<r.extensionsUsed.length;++u){let d=r.extensionsUsed[u],h=r.extensionsRequired||[];switch(d){case Wt.KHR_MATERIALS_UNLIT:o[d]=new Fh;break;case Wt.KHR_DRACO_MESH_COMPRESSION:o[d]=new eu(r,this.dracoLoader);break;case Wt.KHR_TEXTURE_TRANSFORM:o[d]=new iu;break;case Wt.KHR_MESH_QUANTIZATION:o[d]=new nu;break;default:h.indexOf(d)>=0&&a[d]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+d+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(i,n)}parseAsync(t,e){let i=this;return new Promise(function(n,r){i.parse(t,e,n,r)})}};function ev(){let s={};return{get:function(t){return s[t]},add:function(t,e){s[t]=e},remove:function(t){delete s[t]},removeAll:function(){s={}}}}function ge(s,t,e){let i=s.json.materials[t];return i.extensions&&i.extensions[e]?i.extensions[e]:null}var Wt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Uh=class{constructor(t){this.parser=t,this.name=Wt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let t=this.parser,e=this.parser.json.nodes||[];for(let i=0,n=e.length;i<n;i++){let r=e[i];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&t._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(t){let e=this.parser,i="light:"+t,n=e.cache.get(i);if(n)return n;let r=e.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[t],c,u=new Et(16777215);l.color!==void 0&&u.setRGB(l.color[0],l.color[1],l.color[2],ti);let d=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new hs(u),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new cs(u),c.distance=d;break;case"spot":c=new Jr(u),c.distance=d,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),ji(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=e.createUniqueName(l.name||"light_"+t),n=Promise.resolve(c),e.cache.add(i,n),n}getDependency(t,e){if(t==="light")return this._loadLight(e)}createNodeAttachment(t){let e=this,i=this.parser,r=i.json.nodes[t],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return i._getNodeRef(e.cache,a,l)})}},Fh=class{constructor(){this.name=Wt.KHR_MATERIALS_UNLIT}getMaterialType(){return Kt}extendParams(t,e,i){let n=[];t.color=new Et(1,1,1),t.opacity=1;let r=e.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;t.color.setRGB(o[0],o[1],o[2],ti),t.opacity=o[3]}r.baseColorTexture!==void 0&&n.push(i.assignTexture(t,"map",r.baseColorTexture,xe))}return Promise.all(n)}},Bh=class{constructor(t){this.parser=t,this.name=Wt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(t,e){let i=ge(this.parser,t,this.name);return i===null||i.emissiveStrength!==void 0&&(e.emissiveIntensity=i.emissiveStrength),Promise.resolve()}},kh=class{constructor(t){this.parser=t,this.name=Wt.KHR_MATERIALS_CLEARCOAT}getMaterialType(t){return ge(this.parser,t,this.name)!==null?si:null}extendMaterialParams(t,e){let i=ge(this.parser,t,this.name);if(i===null)return Promise.resolve();let n=[];if(i.clearcoatFactor!==void 0&&(e.clearcoat=i.clearcoatFactor),i.clearcoatTexture!==void 0&&n.push(this.parser.assignTexture(e,"clearcoatMap",i.clearcoatTexture)),i.clearcoatRoughnessFactor!==void 0&&(e.clearcoatRoughness=i.clearcoatRoughnessFactor),i.clearcoatRoughnessTexture!==void 0&&n.push(this.parser.assignTexture(e,"clearcoatRoughnessMap",i.clearcoatRoughnessTexture)),i.clearcoatNormalTexture!==void 0&&(n.push(this.parser.assignTexture(e,"clearcoatNormalMap",i.clearcoatNormalTexture)),i.clearcoatNormalTexture.scale!==void 0)){let r=i.clearcoatNormalTexture.scale;e.clearcoatNormalScale=new St(r,r)}return Promise.all(n)}},zh=class{constructor(t){this.parser=t,this.name=Wt.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(t){return ge(this.parser,t,this.name)!==null?si:null}extendMaterialParams(t,e){let i=ge(this.parser,t,this.name);if(i===null)return Promise.resolve();let n=[];return e.diffuseRoughness=i.diffuseRoughnessFactor!==void 0?i.diffuseRoughnessFactor:0,i.diffuseRoughnessTexture!==void 0&&n.push(this.parser.assignTexture(e,"diffuseRoughnessMap",i.diffuseRoughnessTexture)),Promise.all(n)}},Hh=class{constructor(t){this.parser=t,this.name=Wt.KHR_MATERIALS_DISPERSION}getMaterialType(t){return ge(this.parser,t,this.name)!==null?si:null}extendMaterialParams(t,e){let i=ge(this.parser,t,this.name);return i===null||(e.dispersion=i.dispersion!==void 0?i.dispersion:0),Promise.resolve()}},Vh=class{constructor(t){this.parser=t,this.name=Wt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(t){return ge(this.parser,t,this.name)!==null?si:null}extendMaterialParams(t,e){let i=ge(this.parser,t,this.name);if(i===null)return Promise.resolve();let n=[];return i.iridescenceFactor!==void 0&&(e.iridescence=i.iridescenceFactor),i.iridescenceTexture!==void 0&&n.push(this.parser.assignTexture(e,"iridescenceMap",i.iridescenceTexture)),i.iridescenceIor!==void 0&&(e.iridescenceIOR=i.iridescenceIor),i.iridescenceThicknessMinimum!==void 0&&(e.iridescenceThicknessMinimum=i.iridescenceThicknessMinimum),i.iridescenceThicknessMaximum!==void 0&&(e.iridescenceThicknessMaximum=i.iridescenceThicknessMaximum),i.iridescenceThicknessTexture!==void 0&&n.push(this.parser.assignTexture(e,"iridescenceThicknessMap",i.iridescenceThicknessTexture)),Promise.all(n)}},Gh=class{constructor(t){this.parser=t,this.name=Wt.KHR_MATERIALS_SHEEN}getMaterialType(t){return ge(this.parser,t,this.name)!==null?si:null}extendMaterialParams(t,e){let i=ge(this.parser,t,this.name);if(i===null)return Promise.resolve();let n=[];if(e.sheenColor=new Et(0,0,0),e.sheenRoughness=0,e.sheen=1,i.sheenColorFactor!==void 0){let r=i.sheenColorFactor;e.sheenColor.setRGB(r[0],r[1],r[2],ti)}return i.sheenRoughnessFactor!==void 0&&(e.sheenRoughness=i.sheenRoughnessFactor),i.sheenColorTexture!==void 0&&n.push(this.parser.assignTexture(e,"sheenColorMap",i.sheenColorTexture,xe)),i.sheenRoughnessTexture!==void 0&&n.push(this.parser.assignTexture(e,"sheenRoughnessMap",i.sheenRoughnessTexture)),Promise.all(n)}},Wh=class{constructor(t){this.parser=t,this.name=Wt.KHR_MATERIALS_TRANSMISSION}getMaterialType(t){return ge(this.parser,t,this.name)!==null?si:null}extendMaterialParams(t,e){let i=ge(this.parser,t,this.name);if(i===null)return Promise.resolve();let n=[];return i.transmissionFactor!==void 0&&(e.transmission=i.transmissionFactor),i.transmissionTexture!==void 0&&n.push(this.parser.assignTexture(e,"transmissionMap",i.transmissionTexture)),Promise.all(n)}},Xh=class{constructor(t){this.parser=t,this.name=Wt.KHR_MATERIALS_VOLUME}getMaterialType(t){return ge(this.parser,t,this.name)!==null?si:null}extendMaterialParams(t,e){let i=ge(this.parser,t,this.name);if(i===null)return Promise.resolve();let n=[];e.thickness=i.thicknessFactor!==void 0?i.thicknessFactor:0,i.thicknessTexture!==void 0&&n.push(this.parser.assignTexture(e,"thicknessMap",i.thicknessTexture)),e.attenuationDistance=i.attenuationDistance||1/0;let r=i.attenuationColor||[1,1,1];return e.attenuationColor=new Et().setRGB(r[0],r[1],r[2],ti),Promise.all(n)}},qh=class{constructor(t){this.parser=t,this.name=Wt.KHR_MATERIALS_IOR}getMaterialType(t){return ge(this.parser,t,this.name)!==null?si:null}extendMaterialParams(t,e){let i=ge(this.parser,t,this.name);return i===null||(e.ior=i.ior!==void 0?i.ior:1.5,e.ior===0&&(e.ior=1e3)),Promise.resolve()}},Yh=class{constructor(t){this.parser=t,this.name=Wt.KHR_MATERIALS_SPECULAR}getMaterialType(t){return ge(this.parser,t,this.name)!==null?si:null}extendMaterialParams(t,e){let i=ge(this.parser,t,this.name);if(i===null)return Promise.resolve();let n=[];e.specularIntensity=i.specularFactor!==void 0?i.specularFactor:1,i.specularTexture!==void 0&&n.push(this.parser.assignTexture(e,"specularIntensityMap",i.specularTexture));let r=i.specularColorFactor||[1,1,1];return e.specularColor=new Et().setRGB(r[0],r[1],r[2],ti),i.specularColorTexture!==void 0&&n.push(this.parser.assignTexture(e,"specularColorMap",i.specularColorTexture,xe)),Promise.all(n)}},Zh=class{constructor(t){this.parser=t,this.name=Wt.EXT_MATERIALS_BUMP}getMaterialType(t){return ge(this.parser,t,this.name)!==null?si:null}extendMaterialParams(t,e){let i=ge(this.parser,t,this.name);if(i===null)return Promise.resolve();let n=[];return e.bumpScale=i.bumpFactor!==void 0?i.bumpFactor:1,i.bumpTexture!==void 0&&n.push(this.parser.assignTexture(e,"bumpMap",i.bumpTexture)),Promise.all(n)}},Kh=class{constructor(t){this.parser=t,this.name=Wt.KHR_MATERIALS_ANISOTROPY}getMaterialType(t){return ge(this.parser,t,this.name)!==null?si:null}extendMaterialParams(t,e){let i=ge(this.parser,t,this.name);if(i===null)return Promise.resolve();let n=[];return i.anisotropyStrength!==void 0&&(e.anisotropy=i.anisotropyStrength),i.anisotropyRotation!==void 0&&(e.anisotropyRotation=i.anisotropyRotation),i.anisotropyTexture!==void 0&&n.push(this.parser.assignTexture(e,"anisotropyMap",i.anisotropyTexture)),Promise.all(n)}},$h=class{constructor(t){this.parser=t,this.name=Wt.KHR_TEXTURE_BASISU}loadTexture(t){let e=this.parser,i=e.json,n=i.textures[t];if(!n.extensions||!n.extensions[this.name])return null;let r=n.extensions[this.name],o=e.options.ktx2Loader;if(!o){if(i.extensionsRequired&&i.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return e.loadTextureImage(t,r.source,o)}},jh=class{constructor(t){this.parser=t,this.name=Wt.EXT_TEXTURE_WEBP}loadTexture(t){let e=this.name,i=this.parser,n=i.json,r=n.textures[t];if(!r.extensions||!r.extensions[e])return null;let o=r.extensions[e],a=n.images[o.source],l=i.textureLoader;if(a.uri){let c=i.options.manager.getHandler(a.uri);c!==null&&(l=c)}return i.loadTextureImage(t,o.source,l)}},Jh=class{constructor(t){this.parser=t,this.name=Wt.EXT_TEXTURE_AVIF}loadTexture(t){let e=this.name,i=this.parser,n=i.json,r=n.textures[t];if(!r.extensions||!r.extensions[e])return null;let o=r.extensions[e],a=n.images[o.source],l=i.textureLoader;if(a.uri){let c=i.options.manager.getHandler(a.uri);c!==null&&(l=c)}return i.loadTextureImage(t,o.source,l)}},Rl=class{constructor(t,e){this.name=e,this.parser=t}loadBufferView(t){let e=this.parser.json,i=e.bufferViews[t];if(i.extensions&&i.extensions[this.name]){let n=i.extensions[this.name],r=this.parser.getDependency("buffer",n.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(e.extensionsRequired&&e.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let l=n.byteOffset||0,c=n.byteLength||0,u=n.count,d=n.byteStride,h=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(u,d,h,n.mode,n.filter).then(function(f){return f.buffer}):o.ready.then(function(){let f=new ArrayBuffer(u*d);return o.decodeGltfBuffer(new Uint8Array(f),u,d,h,n.mode,n.filter),f})})}else return null}},Qh=class{constructor(t){this.name=Wt.EXT_MESH_GPU_INSTANCING,this.parser=t}createNodeMesh(t){let e=this.parser.json,i=e.nodes[t];if(!i.extensions||!i.extensions[this.name]||i.mesh===void 0)return null;let n=e.meshes[i.mesh];for(let c of n.primitives)if(c.mode!==Ei.TRIANGLES&&c.mode!==Ei.TRIANGLE_STRIP&&c.mode!==Ei.TRIANGLE_FAN&&c.mode!==void 0)return null;let o=i.extensions[this.name].attributes,a=[],l={};for(let c in o)a.push(this.parser.getDependency("accessor",o[c]).then(u=>(l[c]=u,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(t)),Promise.all(a).then(c=>{let u=c.pop(),d=u.isGroup?u.children:[u],h=c[0].count,f=[];for(let p of d){let _=new Lt,m=new N,g=new Ye,y=new N(1,1,1),S=new pn(p.geometry,p.material,h);for(let T=0;T<h;T++)l.TRANSLATION&&m.fromBufferAttribute(l.TRANSLATION,T),l.ROTATION&&g.fromBufferAttribute(l.ROTATION,T),l.SCALE&&y.fromBufferAttribute(l.SCALE,T),S.setMatrixAt(T,_.compose(m,g,y));let v=null;for(let T in l)if(T==="_COLOR_0"){let E=l[T];S.instanceColor=new fn(E.array,E.itemSize,E.normalized)}else if(T!=="TRANSLATION"&&T!=="ROTATION"&&T!=="SCALE"){if(v===null){let x=S.geometry;v=new se,v.name=x.name;for(let b in x.attributes)v.setAttribute(b,x.attributes[b]);for(let b in x.morphAttributes)v.morphAttributes[b]=x.morphAttributes[b];x.index!==null&&v.setIndex(x.index),v.morphTargetsRelative=x.morphTargetsRelative;for(let b of x.groups)v.addGroup(b.start,b.count,b.materialIndex);x.boundingBox!==null&&(v.boundingBox=x.boundingBox.clone()),x.boundingSphere!==null&&(v.boundingSphere=x.boundingSphere.clone()),v.drawRange.start=x.drawRange.start,v.drawRange.count=x.drawRange.count,v.userData=Object.assign({},x.userData),S.geometry=v}let E=l[T];v.setAttribute(T,new fn(E.array,E.itemSize,E.normalized))}Qt.prototype.copy.call(S,p),this.parser.assignFinalMaterial(S),f.push(S)}return u.isGroup?(u.clear(),u.add(...f),u):f[0]}))}},ip="glTF",mo=12,Jf={JSON:1313821514,BIN:5130562},tu=class{constructor(t){this.name=Wt.KHR_BINARY_GLTF,this.content=null,this.body=null;let e=new DataView(t,0,mo),i=new TextDecoder;if(this.header={magic:i.decode(new Uint8Array(t.slice(0,4))),version:e.getUint32(4,!0),length:e.getUint32(8,!0)},this.header.magic!==ip)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let n=this.header.length-mo,r=new DataView(t,mo),o=0;for(;o<n;){let a=r.getUint32(o,!0);o+=4;let l=r.getUint32(o,!0);if(o+=4,l===Jf.JSON){let c=new Uint8Array(t,mo+o,a);this.content=i.decode(c)}else if(l===Jf.BIN){let c=mo+o;this.body=t.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},eu=class{constructor(t,e){if(!e)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Wt.KHR_DRACO_MESH_COMPRESSION,this.json=t,this.dracoLoader=e,this.dracoLoader.preload()}decodePrimitive(t,e){let i=this.json,n=this.dracoLoader,r=t.extensions[this.name].bufferView,o=t.extensions[this.name].attributes,a={},l={},c={};for(let u in o){let d=ru[u]||u.toLowerCase();a[d]=o[u]}for(let u in t.attributes){let d=ru[u]||u.toLowerCase();if(o[u]!==void 0){let h=i.accessors[t.attributes[u]],f=mr[h.componentType];c[d]=f.name,l[d]=h.normalized===!0}}return e.getDependency("bufferView",r).then(function(u){return new Promise(function(d,h){n.decodeDracoFile(u,function(f){for(let p in f.attributes){let _=f.attributes[p],m=l[p];m!==void 0&&(_.normalized=m)}d(f)},a,c,ti,h)})})}},iu=class{constructor(){this.name=Wt.KHR_TEXTURE_TRANSFORM}extendTexture(t,e){if((e.texCoord===void 0||e.texCoord===t.channel)&&e.offset===void 0&&e.rotation===void 0&&e.scale===void 0)return t;if(t=t.clone(),e.texCoord!==void 0&&(t.channel=e.texCoord),e.offset!==void 0&&t.offset.fromArray(e.offset),e.rotation!==void 0&&(t.rotation=e.rotation),e.scale!==void 0&&t.repeat.fromArray(e.scale),e.rotation!==void 0){let i=Math.cos(t.rotation),n=Math.sin(t.rotation);t.matrix.set(t.repeat.x*i,t.repeat.y*n,t.offset.x,-t.repeat.x*n,t.repeat.y*i,t.offset.y,0,0,1),t.matrixAutoUpdate=!1}return t.needsUpdate=!0,t}},nu=class{constructor(){this.name=Wt.KHR_MESH_QUANTIZATION}},Il=class extends Xi{constructor(t,e,i,n){super(t,e,i,n)}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=t*n*3+n;for(let o=0;o!==n;o++)e[o]=i[r+o];return e}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,u=n-e,d=(i-e)/u,h=d*d,f=h*d,p=t*c,_=p-c,m=-2*f+3*h,g=f-h,y=1-m,S=g-h+d;for(let v=0;v!==a;v++){let T=o[_+v+a],E=o[_+v+l]*u,x=o[p+v+a],b=o[p+v]*u;r[v]=y*T+S*E+m*x+g*b}return r}},iv=new Ye,su=class extends Il{interpolate_(t,e,i,n){let r=super.interpolate_(t,e,i,n);return iv.fromArray(r).normalize().toArray(r),r}},Ei={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},mr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Qf={9728:ye,9729:Ae,9984:Ua,9985:lr,9986:ms,9987:wi},tp={33071:Mi,33648:Ws,10497:Ln},Dh={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},ru={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Vn={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},nv={CUBICSPLINE:void 0,LINEAR:ns,STEP:is},Nh={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function sv(s){return s.DefaultMaterial===void 0&&(s.DefaultMaterial=new we({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:pi})),s.DefaultMaterial}function xs(s,t,e){for(let i in e.extensions)s[i]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[i]=e.extensions[i])}function ji(s,t){t.extras!==void 0&&(typeof t.extras=="object"?Object.assign(s.userData,t.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+t.extras))}function rv(s,t,e){let i=!1,n=!1,r=!1;for(let c=0,u=t.length;c<u;c++){let d=t[c];if(d.POSITION!==void 0&&(i=!0),d.NORMAL!==void 0&&(n=!0),d.COLOR_0!==void 0&&(r=!0),i&&n&&r)break}if(!i&&!n&&!r)return Promise.resolve(s);let o=[],a=[],l=[];for(let c=0,u=t.length;c<u;c++){let d=t[c];if(i){let h=d.POSITION!==void 0?e.getDependency("accessor",d.POSITION):s.attributes.position;o.push(h)}if(n){let h=d.NORMAL!==void 0?e.getDependency("accessor",d.NORMAL):s.attributes.normal;a.push(h)}if(r){let h=d.COLOR_0!==void 0?e.getDependency("accessor",d.COLOR_0):s.attributes.color;l.push(h)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){let u=c[0],d=c[1],h=c[2];return i&&(s.morphAttributes.position=u),n&&(s.morphAttributes.normal=d),r&&(s.morphAttributes.color=h),s.morphTargetsRelative=!0,s})}function ov(s,t){if(s.updateMorphTargets(),t.weights!==void 0)for(let e=0,i=t.weights.length;e<i;e++)s.morphTargetInfluences[e]=t.weights[e];if(t.extras&&Array.isArray(t.extras.targetNames)){let e=t.extras.targetNames;if(s.morphTargetInfluences.length===e.length){s.morphTargetDictionary={};for(let i=0,n=e.length;i<n;i++)s.morphTargetDictionary[e[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function av(s){let t,e=s.extensions&&s.extensions[Wt.KHR_DRACO_MESH_COMPRESSION];if(e?t="draco:"+e.bufferView+":"+e.indices+":"+Oh(e.attributes):t=s.indices+":"+Oh(s.attributes)+":"+s.mode,s.targets!==void 0)for(let i=0,n=s.targets.length;i<n;i++)t+=":"+Oh(s.targets[i]);return t}function Oh(s){let t="",e=Object.keys(s).sort();for(let i=0,n=e.length;i<n;i++)t+=e[i]+":"+s[e[i]]+";";return t}function ou(s){switch(s){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function lv(s){return s.search(/\.jpe?g($|\?)/i)>0||s.search(/^data\:image\/jpeg/)===0?"image/jpeg":s.search(/\.webp($|\?)/i)>0||s.search(/^data\:image\/webp/)===0?"image/webp":s.search(/\.ktx2($|\?)/i)>0||s.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var cv=new Lt,au=class{constructor(t={},e={}){this.json=t,this.extensions={},this.plugins={},this.options=e,this.cache=new ev,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let i=!1,n=-1,r=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;i=/^((?!chrome|android).)*safari/i.test(a)===!0;let l=a.match(/Version\/(\d+)/);n=i&&l?parseInt(l[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||i&&n<17||r&&o<98?(this.textureLoader=new Kr(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new Qr(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new er(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(t){this.extensions=t}setPlugins(t){this.plugins=t}parse(t,e){let i=this,n=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([i.getDependencies("scene"),i.getDependencies("animation"),i.getDependencies("camera")])}).then(function(o){let a={scene:o[0][n.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:n.asset,parser:i,userData:{}};return xs(r,a,n),ji(a,n),Promise.all(i._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(let l of a.scenes)l.updateMatrixWorld();t(a)})}).catch(e)}_markDefs(){let t=this.json.nodes||[],e=this.json.skins||[],i=this.json.meshes||[];for(let n=0,r=e.length;n<r;n++){let o=e[n].joints;for(let a=0,l=o.length;a<l;a++)t[o[a]].isBone=!0}for(let n=0,r=t.length;n<r;n++){let o=t[n];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(i[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(t,e){e!==void 0&&(t.refs[e]===void 0&&(t.refs[e]=t.uses[e]=0),t.refs[e]++)}_getNodeRef(t,e,i){if(t.refs[e]<=1)return i;let n=i.clone(),r=(o,a)=>{let l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(let[c,u]of o.children.entries())r(u,a.children[c])};return r(i,n),n.name+="_instance_"+t.uses[e]++,n}_invokeOne(t){let e=Object.values(this.plugins);e.push(this);for(let i=0;i<e.length;i++){let n=t(e[i]);if(n)return n}return null}_invokeAll(t){let e=Object.values(this.plugins);e.unshift(this);let i=[];for(let n=0;n<e.length;n++){let r=t(e[n]);r&&i.push(r)}return i}getDependency(t,e){let i=t+":"+e,n=this.cache.get(i);if(!n){switch(t){case"scene":n=this.loadScene(e);break;case"node":n=this._invokeOne(function(r){return r.loadNode&&r.loadNode(e)});break;case"mesh":n=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(e)});break;case"accessor":n=this.loadAccessor(e);break;case"bufferView":n=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(e)});break;case"buffer":n=this.loadBuffer(e);break;case"material":n=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(e)});break;case"texture":n=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(e)});break;case"skin":n=this.loadSkin(e);break;case"animation":n=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(e)});break;case"camera":n=this.loadCamera(e);break;default:if(n=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(t,e)}),!n)throw new Error("Unknown type: "+t);break}this.cache.add(i,n)}return n}getDependencies(t){let e=this.cache.get(t);if(!e){let i=this,n=this.json[t+(t==="mesh"?"es":"s")]||[];e=Promise.all(n.map(function(r,o){return i.getDependency(t,o)})),this.cache.add(t,e)}return e}loadBuffer(t){let e=this.json.buffers[t],i=this.fileLoader;if(e.type&&e.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+e.type+" buffer type is not supported.");if(e.uri===void 0&&t===0)return Promise.resolve(this.extensions[Wt.KHR_BINARY_GLTF].body);let n=this.options;return new Promise(function(r,o){i.load(bn.resolveURL(e.uri,n.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+e.uri+'".'))})})}loadBufferView(t){let e=this.json.bufferViews[t];return this.getDependency("buffer",e.buffer).then(function(i){let n=e.byteLength||0,r=e.byteOffset||0;return i.slice(r,r+n)})}loadAccessor(t){let e=this,i=this.json,n=this.json.accessors[t];if(n.bufferView===void 0&&n.sparse===void 0){let o=Dh[n.type],a=mr[n.componentType],l=n.normalized===!0,c=new a(n.count*o);return Promise.resolve(new _e(c,o,l))}let r=[];return n.bufferView!==void 0?r.push(this.getDependency("bufferView",n.bufferView)):r.push(null),n.sparse!==void 0&&(r.push(this.getDependency("bufferView",n.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",n.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],l=Dh[n.type],c=mr[n.componentType],u=c.BYTES_PER_ELEMENT,d=u*l,h=n.byteOffset||0,f=n.bufferView!==void 0?i.bufferViews[n.bufferView].byteStride:void 0,p=n.normalized===!0,_,m;if(f&&f!==d){let g=Math.floor(h/f),y="InterleavedBuffer:"+n.bufferView+":"+n.componentType+":"+g+":"+n.count,S=e.cache.get(y);S||(_=new c(a,g*f,n.count*f/u),S=new js(_,f/u),e.cache.add(y,S)),m=new Js(S,l,h%f/u,p)}else a===null?_=new c(n.count*l):_=new c(a,h,n.count*l),m=new _e(_,l,p);if(n.sparse!==void 0){let g=Dh.SCALAR,y=mr[n.sparse.indices.componentType],S=n.sparse.indices.byteOffset||0,v=n.sparse.values.byteOffset||0,T=new y(o[1],S,n.sparse.count*g),E=new c(o[2],v,n.sparse.count*l);a!==null&&(m=new _e(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let x=0,b=T.length;x<b;x++){let R=T[x];if(m.setX(R,E[x*l]),l>=2&&m.setY(R,E[x*l+1]),l>=3&&m.setZ(R,E[x*l+2]),l>=4&&m.setW(R,E[x*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=p}return m})}loadTexture(t){let e=this.json,i=this.options,r=e.textures[t].source,o=e.images[r],a=this.textureLoader;if(o.uri){let l=i.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(t,r,a)}loadTextureImage(t,e,i){let n=this,r=this.json,o=r.textures[t],a=r.images[e],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(e,i).then(function(u){u.flipY=!1,u.name=o.name||a.name||"",u.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(u.name=a.uri);let h=(r.samplers||{})[o.sampler]||{};return u.magFilter=Qf[h.magFilter]||Ae,u.minFilter=Qf[h.minFilter]||wi,u.wrapS=tp[h.wrapS]||Ln,u.wrapT=tp[h.wrapT]||Ln,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==ye&&u.minFilter!==Ae,n.associations.set(u,{textures:t}),u}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(t,e){let i=this,n=this.json,r=this.options;if(this.sourceCache[t]!==void 0)return this.sourceCache[t].then(h=>h.clone());let o=n.images[t],a=self.URL||self.webkitURL,l=o.uri||"",c=!1,u;if(e.isKTX2Loader===!0&&o.bufferView!==void 0)u=i.getDependency("bufferView",o.bufferView).then(function(h){return new Promise(function(f,p){e.parse(h,f,p)})});else{if(o.bufferView!==void 0)l=i.getDependency("bufferView",o.bufferView).then(function(h){c=!0;let f=new Blob([h],{type:o.mimeType});return l=a.createObjectURL(f),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+t+" is missing URI and bufferView");u=Promise.resolve(l).then(function(h){return new Promise(function(f,p){let _=f;e.isImageBitmapLoader===!0&&(_=function(m){let g=new Ce(m);g.needsUpdate=!0,f(g)}),e.load(bn.resolveURL(h,r.path),_,void 0,p)})})}let d=u.then(function(h){return c===!0&&a.revokeObjectURL(l),ji(h,o),h.userData.mimeType=o.mimeType||lv(o.uri),h}).catch(function(h){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),h});return this.sourceCache[t]=d,d}assignTexture(t,e,i,n){let r=this;return this.getDependency("texture",i.index).then(function(o){if(!o)return null;if(i.texCoord!==void 0&&i.texCoord>0&&(o=o.clone(),o.channel=i.texCoord),r.extensions[Wt.KHR_TEXTURE_TRANSFORM]){let a=i.extensions!==void 0?i.extensions[Wt.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let l=r.associations.get(o);o=r.extensions[Wt.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,l)}}return n!==void 0&&(o.colorSpace=n),t[e]=o,o})}assignFinalMaterial(t){let e=t.geometry,i=t.material,n=e.attributes.tangent===void 0,r=e.attributes.color!==void 0,o=e.attributes.normal===void 0;if(t.isPoints){let a="PointsMaterial:"+i.uuid,l=this.cache.get(a);l||(l=new Nn,ii.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,l.sizeAttenuation=!1,this.cache.add(a,l)),i=l}else if(t.isLine){let a="LineBasicMaterial:"+i.uuid,l=this.cache.get(a);l||(l=new Hi,ii.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,this.cache.add(a,l)),i=l}if(n||r||o){let a="ClonedMaterial:"+i.uuid+":";n&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=i.clone(),r&&(l.vertexColors=!0),o&&(l.flatShading=!0),n&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(i))),i=l}t.material=i}getMaterialType(){return we}loadMaterial(t){let e=this,i=this.json,n=this.extensions,r=i.materials[t],o,a={},l=r.extensions||{},c=[];if(l[Wt.KHR_MATERIALS_UNLIT]){let d=n[Wt.KHR_MATERIALS_UNLIT];o=d.getMaterialType(),c.push(d.extendParams(a,r,e))}else{let d=r.pbrMetallicRoughness||{};if(a.color=new Et(1,1,1),a.opacity=1,Array.isArray(d.baseColorFactor)){let h=d.baseColorFactor;a.color.setRGB(h[0],h[1],h[2],ti),a.opacity=h[3]}d.baseColorTexture!==void 0&&c.push(e.assignTexture(a,"map",d.baseColorTexture,xe)),a.metalness=d.metallicFactor!==void 0?d.metallicFactor:1,a.roughness=d.roughnessFactor!==void 0?d.roughnessFactor:1,d.metallicRoughnessTexture!==void 0&&(c.push(e.assignTexture(a,"metalnessMap",d.metallicRoughnessTexture)),c.push(e.assignTexture(a,"roughnessMap",d.metallicRoughnessTexture))),o=this._invokeOne(function(h){return h.getMaterialType&&h.getMaterialType(t)}),c.push(Promise.all(this._invokeAll(function(h){return h.extendMaterialParams&&h.extendMaterialParams(t,a)})))}r.doubleSided===!0&&(a.side=$e);let u=r.alphaMode||Nh.OPAQUE;if(u===Nh.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,u===Nh.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==Kt&&(c.push(e.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new St(1,1),r.normalTexture.scale!==void 0)){let d=r.normalTexture.scale;a.normalScale.set(d,d)}if(r.occlusionTexture!==void 0&&o!==Kt&&(c.push(e.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==Kt){let d=r.emissiveFactor;a.emissive=new Et().setRGB(d[0],d[1],d[2],ti)}return r.emissiveTexture!==void 0&&o!==Kt&&c.push(e.assignTexture(a,"emissiveMap",r.emissiveTexture,xe)),Promise.all(c).then(function(){let d=new o(a);return r.name&&(d.name=r.name),ji(d,r),e.associations.set(d,{materials:t}),r.extensions&&xs(n,d,r),d})}createUniqueName(t){let e=le.sanitizeNodeName(t||"");return e in this.nodeNamesUsed?e+"_"+ ++this.nodeNamesUsed[e]:(this.nodeNamesUsed[e]=0,e)}loadGeometries(t){let e=this,i=this.extensions,n=this.primitiveCache;function r(a){return i[Wt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,e).then(function(l){return ep(l,a,e)})}let o=[];for(let a=0,l=t.length;a<l;a++){let c=t[a],u=av(c),d=n[u];if(d)o.push(d.promise);else{let h;c.extensions&&c.extensions[Wt.KHR_DRACO_MESH_COMPRESSION]?h=r(c):h=ep(new se,c,e),c.mode===Ei.TRIANGLE_STRIP?h=h.then(f=>Lh(f,lo)):c.mode===Ei.TRIANGLE_FAN&&(h=h.then(f=>Lh(f,hr))),n[u]={primitive:c,promise:h},o.push(h)}}return Promise.all(o)}loadMesh(t){let e=this,i=this.json,n=this.extensions,r=i.meshes[t],o=r.primitives,a=[];for(let l=0,c=o.length;l<c;l++){let u=o[l].material===void 0?sv(this.cache):this.getDependency("material",o[l].material);a.push(u)}return a.push(e.loadGeometries(o)),Promise.all(a).then(async function(l){let c=l.slice(0,l.length-1),u=l[l.length-1],d=[];for(let f=0,p=u.length;f<p;f++){let _=u[f],m=o[f],g,y=c[f];if(m.mode===Ei.TRIANGLES||m.mode===Ei.TRIANGLE_STRIP||m.mode===Ei.TRIANGLE_FAN||m.mode===void 0){let S=r.isSkinnedMesh===!0,v=_.hasAttribute("skinIndex")&&_.hasAttribute("skinWeight");S&&v===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),g=S&&v?new Br(_,y):new Dt(_,y),g.isSkinnedMesh===!0&&g.normalizeSkinWeights()}else if(m.mode===Ei.LINES)g=new Vi(_,y);else if(m.mode===Ei.LINE_STRIP)g=new os(_,y);else if(m.mode===Ei.LINE_LOOP)g=new zr(_,y);else if(m.mode===Ei.POINTS)g=new as(_,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(g.geometry.morphAttributes).length>0&&ov(g,r),g.name=e.createUniqueName(r.name||"mesh_"+t),ji(g,r),m.extensions&&xs(n,g,m),e.assignFinalMaterial(g),d.push(g)}for(let f=0,p=d.length;f<p;f++)e.associations.set(d[f],{meshes:t,primitives:f});if(d.length===1)return r.extensions&&xs(n,d[0],r),d[0];let h=new ie;r.extensions&&xs(n,h,r),e.associations.set(h,{meshes:t});for(let f=0,p=d.length;f<p;f++)h.add(d[f]);return h})}loadCamera(t){let e,i=this.json.cameras[t],n=i[i.type];if(!n){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return i.type==="perspective"?e=new Se(ur.radToDeg(n.yfov),n.aspectRatio||1,n.znear||1,n.zfar||2e6):i.type==="orthographic"&&(e=new vn(-n.xmag,n.xmag,n.ymag,-n.ymag,n.znear,n.zfar)),i.name&&(e.name=this.createUniqueName(i.name)),ji(e,i),Promise.resolve(e)}loadSkin(t){let e=this.json.skins[t],i=[];for(let n=0,r=e.joints.length;n<r;n++)i.push(this._loadNodeShallow(e.joints[n]));return e.inverseBindMatrices!==void 0?i.push(this.getDependency("accessor",e.inverseBindMatrices)):i.push(null),Promise.all(i).then(function(n){let r=n.pop(),o=n,a=[],l=[];for(let c=0,u=o.length;c<u;c++){let d=o[c];if(d){a.push(d);let h=new Lt;r!==null&&h.fromArray(r.array,c*16),l.push(h)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',e.joints[c])}return new kr(a,l)})}loadAnimation(t){let e=this.json,i=this,n=e.animations[t],r=n.name?n.name:"animation_"+t,o=[],a=[],l=[],c=[],u=[];for(let d=0,h=n.channels.length;d<h;d++){let f=n.channels[d],p=n.samplers[f.sampler],_=f.target,m=_.node,g=n.parameters!==void 0?n.parameters[p.input]:p.input,y=n.parameters!==void 0?n.parameters[p.output]:p.output;_.node!==void 0&&(o.push(this.getDependency("node",m)),a.push(this.getDependency("accessor",g)),l.push(this.getDependency("accessor",y)),c.push(p),u.push(_))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(u)]).then(function(d){let h=d[0],f=d[1],p=d[2],_=d[3],m=d[4],g=[];for(let S=0,v=h.length;S<v;S++){let T=h[S],E=f[S],x=p[S],b=_[S],R=m[S];if(T===void 0)continue;T.updateMatrix&&T.updateMatrix();let C=i._createAnimationTracks(T,E,x,b,R);if(C)for(let P=0;P<C.length;P++)g.push(C[P])}let y=new Zr(r,void 0,g);return ji(y,n),y})}createNodeMesh(t){let e=this.json,i=this,n=e.nodes[t];return n.mesh===void 0?null:i.getDependency("mesh",n.mesh).then(function(r){let o=i._getNodeRef(i.meshCache,n.mesh,r);return n.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=n.weights.length;l<c;l++)a.morphTargetInfluences[l]=n.weights[l]}),o})}loadNode(t){let e=this.json,i=this,n=e.nodes[t],r=i._loadNodeShallow(t),o=[],a=n.children||[];for(let c=0,u=a.length;c<u;c++)o.push(i.getDependency("node",a[c]));let l=n.skin===void 0?Promise.resolve(null):i.getDependency("skin",n.skin);return Promise.all([r,Promise.all(o),l]).then(function(c){let u=c[0],d=c[1],h=c[2];h!==null&&u.traverse(function(f){f.isSkinnedMesh&&f.bind(h,cv)});for(let f=0,p=d.length;f<p;f++)u.add(d[f]);if(u.userData.pivot!==void 0&&d.length>0){let f=u.userData.pivot,p=d[0];u.pivot=new N().fromArray(f),u.position.x-=f[0],u.position.y-=f[1],u.position.z-=f[2],p.position.set(0,0,0),delete u.userData.pivot}return u})}_loadNodeShallow(t){let e=this.json,i=this.extensions,n=this;if(this.nodeCache[t]!==void 0)return this.nodeCache[t];let r=e.nodes[t],o=r.name?n.createUniqueName(r.name):"",a=[],l=n._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(t)});return l&&a.push(l),r.camera!==void 0&&a.push(n.getDependency("camera",r.camera).then(function(c){return n._getNodeRef(n.cameraCache,r.camera,c)})),n._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(t)}).forEach(function(c){a.push(c)}),this.nodeCache[t]=Promise.all(a).then(function(c){let u;if(r.isBone===!0?u=new Qs:c.length>1?u=new ie:c.length===1?u=c[0]:u=new Qt,u!==c[0])for(let d=0,h=c.length;d<h;d++)u.add(c[d]);if(r.name&&(u.userData.name=r.name,u.name=o),ji(u,r),r.extensions&&xs(i,u,r),r.matrix!==void 0){let d=new Lt;d.fromArray(r.matrix),u.applyMatrix4(d)}else r.translation!==void 0&&u.position.fromArray(r.translation),r.rotation!==void 0&&u.quaternion.fromArray(r.rotation),r.scale!==void 0&&u.scale.fromArray(r.scale);if(!n.associations.has(u))n.associations.set(u,{});else if(r.mesh!==void 0&&n.meshCache.refs[r.mesh]>1){let d=n.associations.get(u);n.associations.set(u,{...d})}return n.associations.get(u).nodes=t,u}),this.nodeCache[t]}loadScene(t){let e=this.extensions,i=this.json.scenes[t],n=this,r=new ie;i.name&&(r.name=n.createUniqueName(i.name)),ji(r,i),i.extensions&&xs(e,r,i);let o=i.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(n.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let u=0,d=l.length;u<d;u++){let h=l[u];h.parent!==null?r.add($f(h)):r.add(h)}let c=u=>{let d=new Map;for(let[h,f]of n.associations)(h instanceof ii||h instanceof Ce)&&d.set(h,f);return u.traverse(h=>{let f=n.associations.get(h);f!=null&&d.set(h,f)}),d};return n.associations=c(r),r})}_createAnimationTracks(t,e,i,n,r){let o=[],a=t.name?t.name:t.uuid,l=[];function c(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}Vn[r.path]===Vn.weights?(c(t),t.isGroup&&t.children.forEach(c)):l.push(a);let u;switch(Vn[r.path]){case Vn.weights:u=_n;break;case Vn.rotation:u=xn;break;case Vn.translation:case Vn.scale:u=Fn;break;default:i.itemSize===1?u=_n:u=Fn;break}let d=n.interpolation!==void 0?nv[n.interpolation]:ns,h=this._getArrayFromAccessor(i);for(let f=0,p=l.length;f<p;f++){let _=new u(l[f]+"."+Vn[r.path],e.array,h,d);n.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(_),o.push(_)}return o}_getArrayFromAccessor(t){let e=t.array;if(t.normalized){let i=ou(e.constructor),n=new Float32Array(e.length);for(let r=0,o=e.length;r<o;r++)n[r]=e[r]*i;e=n}return e}_createCubicSplineTrackInterpolant(t){t.createInterpolant=function(i){let n=this instanceof xn?su:Il;return new n(this.times,this.values,this.getValueSize()/3,i)},t.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function hv(s,t,e){let i=t.attributes,n=new Ze;if(i.POSITION!==void 0){let a=e.json.accessors[i.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(n.set(new N(l[0],l[1],l[2]),new N(c[0],c[1],c[2])),a.normalized){let u=ou(mr[a.componentType]);n.min.multiplyScalar(u),n.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=t.targets;if(r!==void 0){let a=new N,l=new N;for(let c=0,u=r.length;c<u;c++){let d=r[c];if(d.POSITION!==void 0){let h=e.json.accessors[d.POSITION],f=h.min,p=h.max;if(f!==void 0&&p!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(p[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(p[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(p[2]))),h.normalized){let _=ou(mr[h.componentType]);l.multiplyScalar(_)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}n.expandByVector(a)}s.boundingBox=n;let o=new oi;n.getCenter(o.center),o.radius=n.min.distanceTo(n.max)/2,s.boundingSphere=o}function ep(s,t,e){let i=t.attributes,n=[];function r(o,a){return e.getDependency("accessor",o).then(function(l){s.setAttribute(a,l)})}for(let o in i){let a=ru[o]||o.toLowerCase();a in s.attributes||n.push(r(i[o],a))}if(t.indices!==void 0&&!s.index){let o=e.getDependency("accessor",t.indices).then(function(a){s.setIndex(a)});n.push(o)}return Vt.workingColorSpace!==ti&&"COLOR_0"in i&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Vt.workingColorSpace}" not supported.`),ji(s,t),hv(s,t,e),Promise.all(n).then(function(){return t.targets!==void 0?rv(s,t.targets,e):s})}var Gn=class extends Qt{constructor(t=document.createElement("div")){super(),this.isCSS2DObject=!0,this.element=t,this.element.style.position="absolute",this.element.style.userSelect="none",this.element.setAttribute("draggable",!1),this.center=new St(.5,.5),this.rotation2D=0,this.addEventListener("removed",function(){this.traverse(function(e){e.element&&e.element instanceof e.element.ownerDocument.defaultView.Element&&e.element.parentNode!==null&&e.element.remove()})})}copy(t,e){return super.copy(t,e),this.element=t.element.cloneNode(!0),this.center=t.center,this.rotation2D=t.rotation2D,this}},gr=new N,np=new Lt,sp=new Lt,rp=new N,op=new N,Pl=class{constructor(t={}){let e=this,i,n,r,o,a={objects:new WeakMap},l=t.element!==void 0?t.element:document.createElement("div");l.style.overflow="hidden",this.domElement=l,this.sortObjects=!0,this.getSize=function(){return{width:i,height:n}},this.render=function(p,_){p.matrixWorldAutoUpdate===!0&&p.updateMatrixWorld(),_.parent===null&&_.matrixWorldAutoUpdate===!0&&_.updateMatrixWorld(),np.copy(_.matrixWorldInverse),sp.multiplyMatrices(_.projectionMatrix,np),u(p,p,_),this.sortObjects&&f(p)},this.setSize=function(p,_){i=p,n=_,r=i/2,o=n/2,l.style.width=p+"px",l.style.height=_+"px"};function c(p){p.isCSS2DObject&&(p.element.style.display="none");for(let _=0,m=p.children.length;_<m;_++)c(p.children[_])}function u(p,_,m){if(p.visible===!1){c(p);return}if(p.isCSS2DObject){gr.setFromMatrixPosition(p.matrixWorld),gr.applyMatrix4(sp);let g=gr.z>=-1&&gr.z<=1&&p.layers.test(m.layers)===!0,y=p.element;if(y.style.display=g===!0?"":"none",g===!0){p.onBeforeRender(e,_,m);let v=100*p.center.x,T=100*p.center.y;y.style.transformOrigin=`${v}% ${T}%`;let E=-p.rotation2D,x=gr.x*r+r,b=-gr.y*o+o;y.style.transform=`translate(${-v}%, ${-T}%) translate(${x}px, ${b}px) rotate(${E}rad)`,y.parentNode!==l&&l.appendChild(y),p.onAfterRender(e,_,m)}let S={distanceToCameraSquared:d(m,p)};a.objects.set(p,S)}for(let g=0,y=p.children.length;g<y;g++)u(p.children[g],_,m)}function d(p,_){return rp.setFromMatrixPosition(p.matrixWorld),op.setFromMatrixPosition(_.matrixWorld),rp.distanceToSquared(op)}function h(p){let _=[];return p.traverseVisible(function(m){m.isCSS2DObject&&_.push(m)}),_}function f(p){let _=h(p).sort(function(g,y){if(g.renderOrder!==y.renderOrder)return y.renderOrder-g.renderOrder;let S=a.objects.get(g).distanceToCameraSquared,v=a.objects.get(y).distanceToCameraSquared;return S-v}),m=_.length;for(let g=0,y=_.length;g<y;g++)_[g].element.style.zIndex=m-g}}};var Ll=class extends rs{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let t=new Ke;t.deleteAttribute("uv");let e=new we({side:Ve}),i=new we,n=new cs(16777215,900,28,2);n.position.set(.418,16.199,.3),this.add(n);let r=new Dt(t,e);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let o=new pn(t,i,6),a=new Qt;a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),a.updateMatrix(),o.setMatrixAt(0,a.matrix),a.position.set(-5.607,-.754,-.758),a.rotation.set(0,.994,0),a.scale.set(1.97,1.534,3.955),a.updateMatrix(),o.setMatrixAt(1,a.matrix),a.position.set(6.167,.857,7.803),a.rotation.set(0,.561,0),a.scale.set(3.927,6.285,3.687),a.updateMatrix(),o.setMatrixAt(2,a.matrix),a.position.set(-2.017,.018,6.124),a.rotation.set(0,.333,0),a.scale.set(2.002,4.566,2.064),a.updateMatrix(),o.setMatrixAt(3,a.matrix),a.position.set(2.291,-.756,-2.621),a.rotation.set(0,-.286,0),a.scale.set(1.546,1.552,1.496),a.updateMatrix(),o.setMatrixAt(4,a.matrix),a.position.set(-2.193,-.369,-5.547),a.rotation.set(0,.516,0),a.scale.set(3.875,3.487,2.986),a.updateMatrix(),o.setMatrixAt(5,a.matrix),this.add(o);let l=new Dt(t,_r(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let c=new Dt(t,_r(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let u=new Dt(t,_r(17));u.position.set(14.904,12.198,-1.832),u.scale.set(.15,4.265,6.331),this.add(u);let d=new Dt(t,_r(43));d.position.set(-.462,8.89,14.52),d.scale.set(4.38,5.441,.088),this.add(d);let h=new Dt(t,_r(20));h.position.set(3.235,11.486,-12.541),h.scale.set(2.5,2,.1),this.add(h);let f=new Dt(t,_r(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let t=new Set;this.traverse(e=>{e.isMesh&&(t.add(e.geometry),t.add(e.material))});for(let e of t)e.dispose()}};function _r(s){return new qr({color:0,emissive:16777215,emissiveIntensity:s})}function ap(s,t,e,i=!0){let n=Array.isArray(t)?t:[],r=n[0]?.points?.[0]?.join()??null,a=s&&r===s.first&&n.length>=s.seen.length&&s.seen.every((c,u)=>(n[u]?.points?.length??0)>=c)?s:{seen:[],first:r,last:null,pieces:[]},l=[];if(n.forEach((c,u)=>{let d=Array.isArray(c?.points)?c.points:[];for(let h=Math.max(1,a.seen[u]??0);h<d.length;h++)l.push({mode:c.mode??"vacuum",a:d[h-1],b:d[h]});a.seen[u]=d.length}),a.last===null){let c=i?e:-1/0;for(let u=l.length-1;u>=0;u--)l[u].t=c,c-=Math.hypot(l[u].b[0]-l[u].a[0],l[u].b[1]-l[u].a[1])/.3}else l.forEach((c,u)=>{c.t=a.last+(e-a.last)*(u+1)/l.length});return a.pieces.push(...l),a.last=e,a}function lp(s,t){let e=Math.min(1,Math.max(0,s/t));return 1-e*e}var Dl=s=>s==="vacuum"||s==="both",cp=s=>s==="mop"||s==="both";var uv=2,dv=2048,lu=280,fv=340,pv=2e4,mv=1e3,Ji=32,Nl=8,dp=48,Ol=class{constructor(t,e,i={matches:!1}){this.renderer=t,this.calm=i,this.group=new ie,this.robot=e,this.dryMs=10*6e4,this.trail=null,this.layers=null,this.gridSig="",this.dustSig="",this.cleaning=!1,this.mode=null,this.dustOpacity=0,this.drawnAt=0,this.full=!0,this.specks=gv(),this.specks.visible=!1,e.add(this.specks),this.shown={dust:!0,wet:!0},this.coverage=null}setCoverage(t){this.coverage=t,this._drawCoverage()}_drawCoverage(){if(!this.layers)return;let{ctx:t,canvas:e,tex:i,mesh:n}=this.layers.coverage;if(t.clearRect(0,0,e.width,e.height),n.visible=!!this.coverage?.length,n.visible){t.globalAlpha=.22,t.strokeStyle=this.theme.accent;for(let r of this.coverage)this._stroke(t,r.flatMap(({points:o=[]})=>o.slice(1).map((a,l)=>({a:o[l],b:a}))),lu);t.globalAlpha=1}i.needsUpdate=!0}setShown({dust:t=!0,wet:e=!0}){this.shown={dust:t,wet:e},this._applyShown()}_applyShown(){this.layers&&(this.layers.dust.mesh.visible=this.layers.glint.mesh.visible=this.shown.dust,this.layers.wet.mesh.visible=this.shown.wet)}setTheme(t){this.theme=t,this.specks.material.color.set(t.dark?"#d8cbb4":"#6b5a46"),this.layers&&(this.dustPattern=up(this.layers.dust.ctx,t.dark)),this.dustSig="",this.drawnAt=0,this.full=!0,this._drawCoverage()}setDryTime(t){this.dryMs=Math.max(.1,t)*6e4,this.drawnAt=0,this.full=!0}setCleaning(t){t!==this.cleaning&&(this.cleaning=t,this.map&&this._updateDust())}setMap(t,e){let i=t.grid;if(!i||!this.theme)return;let n=`${i.left},${i.top},${i.width},${i.height},${i.size}|${e.point(0,0)}|${e.heading(0)}|${e.floor}`;n!==this.gridSig&&(this.gridSig=n,this._build(i,e)),this.map=t,this.trail=ap(this.trail,t.path,performance.now(),this.cleaning);let r=this.trail.pieces[this.trail.pieces.length-1];this.mode=r?.mode??null,this._updateDust(),this.drawnAt=0}_updateDust(){let t=this.map,e=this.cleaning?t.active?.length?t.active.map(String):Object.keys(t.rooms??{}):[];this.dustRooms=e.filter(r=>t.cells?.[r]),this.dustZones=t.active?.length?[]:t.zones??[];let i=`${this.dustRooms.join()}|${this.dustZones.join()}`,n=this.trail.pieces.length;i!==this.dustSig||this.trail!==this.dustTrail?(this.dustSig=i,this._drawDust(t.cells)):n>this.dustDrawn&&this.dustRooms.length&&this._clearDust(this.trail.pieces.slice(this.dustDrawn)),this.dustTrail=this.trail,this.dustDrawn=n}_build(t,e){this.dispose(!1);let i=Math.min(uv,dv/Math.max(t.width,t.height)),n=Math.round(t.width*i),r=Math.round(t.height*i);this.scale=Math.min(n/(t.width*t.size),r/(t.height*t.size)),this.grid=t;let o=t.left+t.width*t.size,a=t.top+t.height*t.size,l=[[t.left,t.top],[o,t.top],[o,a],[t.left,a]].map(([d,h])=>e.point(d,h)),c=(d,h)=>{let f=document.createElement("canvas");f.width=n,f.height=r;let p=new Vr(f);p.flipY=!1,p.colorSpace=xe,h.map=p;let _=new se;_.setAttribute("position",new _e(new Float32Array(l.flatMap(([g,y])=>[g,e.floor+d,y])),3)),_.setAttribute("normal",new _e(new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0]),3)),_.setAttribute("uv",new _e(new Float32Array([0,0,1,0,1,1,0,1]),2)),_.setIndex([0,1,2,0,2,3]);let m=new Dt(_,h);return m.renderOrder=1,this.group.add(m),{canvas:f,ctx:f.getContext("2d"),tex:p,mesh:m}};this.env??=hp(this.renderer);let u={transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2};this.layers={coverage:c(.013,new Kt({...u})),wet:c(.015,new we({...u,roughness:.1,metalness:.35,envMap:this.env,envMapIntensity:1.6})),dust:c(.017,new Kt({...u,opacity:0})),glint:c(.019,new Kt({...u,blending:ds}))},this.dustPattern=up(this.layers.dust.ctx,this.theme.dark),this.dustSig="",this._applyShown(),this._drawCoverage()}_px([t,e]){return[(t-this.grid.left)*this.scale,(e-this.grid.top)*this.scale]}_stroke(t,e,i){if(e.length){t.lineWidth=i*this.scale,t.beginPath();for(let n of e)t.moveTo(...this._px(n.a)),t.lineTo(...this._px(n.b));t.stroke()}}_drawDust(t){let{ctx:e,canvas:i,tex:n}=this.layers.dust;if(!this.dustRooms.length)return;e.clearRect(0,0,i.width,i.height);let r=this.grid.size*this.scale;if(e.save(),this.dustZones.length){e.beginPath();for(let[o,a,l,c]of this.dustZones)e.rect(...this._px([o,a]),(l-o)*this.scale,(c-a)*this.scale);e.clip()}e.fillStyle=this.dustPattern;for(let o of this.dustRooms)for(let[a,l,c,u]of Mr(t[o]))e.fillRect(a*r,l*r,(c-a)*r,(u-l)*r);e.restore(),n.needsUpdate=!0,this._clearDust(this.trail.pieces)}_clearDust(t){let{ctx:e,tex:i}=this.layers.dust,n=t.filter(r=>Dl(r.mode));n.length&&(e.globalCompositeOperation="destination-out",e.lineCap=e.lineJoin="round",e.strokeStyle="#000",this._stroke(e,n,lu),e.globalCompositeOperation="source-over",i.needsUpdate=!0)}restore(){this.env&&(this.env.dispose(),this.env=hp(this.renderer),this.layers&&(this.layers.wet.mesh.material.envMap=this.env))}_drawDrying(t){let{wet:e,glint:i}=this.layers,n=this.trail?.pieces??[],r=!1,o=!1;for(let[a,l,c,u,d]of[[i,Dl,pv,lu,(h,f)=>(h.strokeStyle=`rgba(255,255,255,${.14*f})`,1)],[e,cp,this.dryMs,fv,(h,f)=>(h.strokeStyle=this.theme.dark?`rgba(6,14,24,${.7*f})`:`rgba(28,52,78,${.58*f})`,.55+.45*f)]]){let{ctx:h,canvas:f,tex:p}=a,_=new Map;for(let E of n){if(!l(E.mode)||t-E.t>=c)continue;let x=a===e?lp(t-E.t,c):1-(t-E.t)/c;x>0&&_.set(E,Math.min(Nl-1,Math.floor(x*Nl)))}r||=_.size>0;let m=Math.ceil(f.width/Ji),g=Math.ceil(f.height/Ji),y=u*this.scale/2+6,S=(E,x)=>{let[b,R]=this._px(E.a),[C,P]=this._px(E.b),U=Math.max(0,Math.floor((Math.min(b,C)-y)/Ji)),V=Math.min(m-1,Math.floor((Math.max(b,C)+y)/Ji)),I=Math.max(0,Math.floor((Math.min(R,P)-y)/Ji)),H=Math.min(g-1,Math.floor((Math.max(R,P)+y)/Ji));for(let G=I;G<=H;G++)for(let z=U;z<=V;z++)if(x(G*m+z))return!0;return!1},v=null;if(a.levels&&!this.full){v=new Set;let E=x=>S(x,b=>{v.add(b)});for(let[x,b]of _)a.levels.get(x)!==b&&E(x);for(let x of a.levels.keys())_.has(x)||E(x);if(!v.size)continue}if(a.levels=_,h.save(),v){h.beginPath();for(let E of v)h.rect(E%m*Ji,Math.floor(E/m)*Ji,Ji,Ji);h.clip()}h.clearRect(0,0,f.width,f.height),h.lineCap=h.lineJoin="round",h.filter="blur(1.5px)";let T=Array.from({length:Nl},()=>[]);for(let[E,x]of _)(!v||S(E,b=>v.has(b)))&&T[x].push(E);T.forEach((E,x)=>{if(!E.length)return;let b=(x+1)/Nl;this._stroke(h,E,u*d(h,b))}),h.restore(),p.needsUpdate=!0,o=!0}return this.full=!1,{busy:r,changed:o}}frame(t){if(!this.layers)return!1;let e=!1,i=this.dustRooms?.length?1:0,n=this.layers.dust.mesh.material;if(Math.abs(n.opacity-i)>.005&&(n.opacity+=(i-n.opacity)*.06,e=!0),t-this.drawnAt>=mv){let{busy:o,changed:a}=this._drawDrying(t);this.drawnAt=o?t:1/0,a&&(e=!0)}let r=this.cleaning&&Dl(this.mode)&&this.shown.dust&&!this.calm.matches;return this.specks.visible=r,r&&(_v(this.specks,t),e=!0),e}dispose(t=!0){if(this.layers){for(let{mesh:e,tex:i}of Object.values(this.layers))this.group.remove(e),e.geometry.dispose(),e.material.dispose(),i.dispose();this.layers=null}t&&(this.env?.dispose(),this.specks.geometry.dispose(),this.specks.material.dispose())}};function gv(){let s=new se;return s.setAttribute("position",new _e(new Float32Array(dp*3),3)),new as(s,new Nn({size:.018,transparent:!0,opacity:.85,depthWrite:!1}))}function _v(s,t){let e=s.geometry.attributes.position;for(let i=0;i<dp;i++){let n=-1.2+2.4*go(i*.381966),r=.22+.22*go(i*.7548),o=.01+.05*go(i*.5698),a=go(t/700+go(i*.618034)),l=a*a,c=Math.sin(n)*r,u=.12+Math.cos(n)*r*.8;e.setXYZ(i,c*(1-l),o*(1-l)+.01,u+(.1-u)*l)}e.needsUpdate=!0}var go=s=>s-Math.floor(s);function hp(s){let t=new fr(s),e=t.fromScene(new Ll,.04).texture;return t.dispose(),e}function up(s,t){let e=document.createElement("canvas");e.width=e.height=96;let i=e.getContext("2d"),n=t?"214,200,176":"110,92,70";i.fillStyle=`rgba(${n},0.16)`,i.fillRect(0,0,96,96);let r=7,o=()=>(r=r*16807%2147483647)/2147483647;for(let a=0;a<260;a++)i.fillStyle=`rgba(${n},${.25+o()*.45})`,i.beginPath(),i.arc(o()*96,o()*96,o()<.85?.6:1.3,0,Math.PI*2),i.fill();return s.createPattern(e,"repeat")}var xv=8*Math.PI/180,fp=([s,t])=>Math.hypot(t[0]-s[0],t[1]-s[1]),pp=([s,t])=>Math.atan2(t[1]-s[1],t[0]-s[0]),yv=s=>Math.atan2(Math.sin(s),Math.cos(s)),_o=s=>s.length>1?[(s[0][0]+s[1][0])/2,(s[0][1]+s[1][1])/2]:s[0];function vv(s,t){let[e,i]=[0,1].map(o=>[t[o][0]-s[o][0],t[o][1]-s[o][1]]),[n,r]=[Math.hypot(...e),Math.hypot(...i)];return Math.min(n,r)>.4*Math.max(n,r)&&e[0]*i[0]+e[1]*i[1]>.7*n*r}var Ul=class{constructor(t,e){this.el=t,this.on=e,this.at=new Map,this.moving=!1,this._begin(),this._down=i=>{i.pointerType==="touch"&&(this.at.set(i.pointerId,[i.clientX,i.clientY]),this._begin(),this.at.size>1&&e.pair())},this._move=i=>{this.at.has(i.pointerId)&&this.at.set(i.pointerId,[i.clientX,i.clientY])},this._up=i=>{this.at.has(i.pointerId)&&(this._move(i),i.type==="pointerup"&&this.step(),this.at.delete(i.pointerId),this._begin(),!this.at.size&&this.moving&&(this.moving=!1,e.end()))},this._keep=i=>{i.touches.length>1&&i.cancelable&&i.preventDefault()},t.addEventListener("pointerdown",this._down),t.addEventListener("pointermove",this._move),t.addEventListener("pointerup",this._up),t.addEventListener("pointercancel",this._up),t.addEventListener("touchstart",this._keep,{passive:!1}),t.addEventListener("touchmove",this._keep,{passive:!1})}_begin(){this.last=this._points(),this.does=null,this.twist=0,this.twisting=!1}_points(){return[...this.at.values()].slice(0,2).map(t=>[...t])}step(){let t=this._points(),{last:e,on:i}=this;if(!t.length||t.length!==e.length)return!1;if(!this.does)return Math.max(...t.map((o,a)=>Math.hypot(o[0]-e[a][0],o[1]-e[a][1])))<=(t.length>1?10:6)||t.length===1&&!i.one()?!1:(this.does=t.length>1&&i.full()&&vv(e,t)?"tilt":"move",this.last=t,this.moving||(this.moving=!0,i.start()),!0);if(t.every((r,o)=>r[0]===e[o][0]&&r[1]===e[o][1]))return!1;if(this.last=t,this.does==="tilt"){let[r,o]=[_o(e),_o(t)];return i.tilt(o[0]-r[0],o[1]-r[1]),!0}let n=0;return t.length>1&&(n=yv(pp(t)-pp(e)),this.twist+=n,this.twisting||(this.twisting=Math.abs(this.twist)>xv,n=0)),i.move(e,t,n),!0}dispose(){let{el:t}=this;t.removeEventListener("pointerdown",this._down),t.removeEventListener("pointermove",this._move),t.removeEventListener("pointerup",this._up),t.removeEventListener("pointercancel",this._up),t.removeEventListener("touchstart",this._keep),t.removeEventListener("touchmove",this._keep)}},mp=(s,t)=>s.length>1?fp(s)/Math.max(1,fp(t)):1;var gp={light:"#7350d8",dark:"#a68bf5"},Fl;function yo(s){if(/^#[0-9a-f]{6}$/i.test(s))return{r:parseInt(s.slice(1,3),16),g:parseInt(s.slice(3,5),16),b:parseInt(s.slice(5,7),16),a:1};Fl??=document.createElement("canvas").getContext("2d"),Fl.fillStyle="#010203",Fl.fillStyle=s;let t=Fl.fillStyle;if(t==="#010203"&&s.replace(/\s/g,"").toLowerCase()!=="#010203")return null;if(t.startsWith("#"))return{r:parseInt(t.slice(1,3),16),g:parseInt(t.slice(3,5),16),b:parseInt(t.slice(5,7),16),a:1};let[e,i,n,r=1]=t.match(/[\d.]+/g).map(Number);return{r:e,g:i,b:n,a:r}}var hu=({r:s,g:t,b:e})=>"#"+[s,t,e].map(i=>Math.round(i).toString(16).padStart(2,"0")).join("");function Qi(s,t,e){let i=s?yo(s):null;if(!i)return t;if(i.a>=1||!e)return hu(i);let n=yo(e);return hu({r:i.r*i.a+n.r*(1-i.a),g:i.g*i.a+n.g*(1-i.a),b:i.b*i.a+n.b*(1-i.a)})}function tn(s,t,e){let i=yo(s),n=yo(t);return hu({r:i.r+(n.r-i.r)*e,g:i.g+(n.g-i.g)*e,b:i.b+(n.b-i.b)*e})}function _p(s){let{r:t,g:e,b:i}=yo(s),[n,r,o]=[t,e,i].map(a=>{let l=a/255;return l<=.04045?l/12.92:((l+.055)/1.055)**2.4});return .2126*n+.7152*r+.0722*o}function cu(s,t){let[e,i]=[_p(s),_p(t)].sort((n,r)=>n-r);return(i+.05)/(e+.05)}function xo(s,t,e=4.5){let i=cu("#000000",t)>cu("#ffffff",t)?"#000000":"#ffffff";for(let n=0;n<1;n+=.04){let r=tn(s,i,n);if(cu(r,t)>=e)return r}return i}function xp(s){let{accent:t,error:e,bg:i,fg:n,fg2:r,onAccent:o}=s,a=tn(i,t,.04);return{"--dv-accent":xo(t,o),"--dv-accent-text":xo(t,i),"--dv-error":xo(e,"#ffffff"),"--dv-error-text":xo(e,tn(a,e,.1)),"--dv-soft":xo(r,tn(a,n,.07))}}function yp(s,t){let e=getComputedStyle(s),i=r=>e.getPropertyValue(r).trim(),n=Qi(i("--ha-card-background")||i("--card-background-color"),t?"#1c1c1c":"#ffffff");return{dark:t,bg:n,fg:Qi(i("--primary-text-color"),t?"#e1e1e1":"#212121",n),fg2:Qi(i("--secondary-text-color"),t?"#9b9b9b":"#727272",n),line:Qi(i("--divider-color"),t?"#2f2f2f":"#e0e0e0",n),accent:Qi(i("--primary-color"),"#03a9f4",n),onAccent:Qi(i("--text-primary-color"),"#ffffff",n),warning:Qi(i("--warning-color"),"#ffa600",n),error:Qi(i("--error-color"),"#db4437",n),model:t?gp.dark:gp.light}}var ys={shoes:{en:"Shoes",es:"Zapatos",icon:"\u{1F45F}",size:[.28,.1,.11]},sock:{en:"Sock",es:"Calcet\xEDn",icon:"\u{1F9E6}",size:[.22,.03,.09]},wire:{en:"Cable",es:"Cable",icon:"\u{1F50C}",size:[.5,.012,.012]},thread:{en:"Thread",es:"Hilo",icon:"\u{1F9F5}",size:[.3,.008,.008]},toy:{en:"Toy",es:"Juguete",icon:"\u{1F9F8}",size:[.15,.12,.15]},pet_waste:{en:"Pet waste",es:"Caca de mascota",icon:"\u{1F4A9}",size:[.08,.04,.06],warn:!0},trash_can:{en:"Bin",es:"Papelera",icon:"\u{1F5D1}\uFE0F",size:[.28,.35,.28],round:!0},fabric:{en:"Fabric",es:"Tela",icon:"\u{1F9FA}",size:[.45,.02,.3]},power_strip:{en:"Power strip",es:"Regleta",icon:"\u{1F50C}",size:[.3,.04,.06]},scale:{en:"Scale",es:"B\xE1scula",icon:"\u2696\uFE0F",size:[.3,.03,.3]},liquid_stain:{en:"Spill",es:"L\xEDquido",icon:"\u{1F4A7}",size:[.3,0,.25],flat:!0,warn:!0},stain:{en:"Stain",es:"Mancha",icon:"\u{1F7E4}",size:[.25,0,.2],flat:!0},pet:{en:"Pet",es:"Mascota",icon:"\u{1F43E}",size:[.5,.3,.22]},cleaning_tools:{en:"Cleaning tools",es:"\xDAtiles de limpieza",icon:"\u{1F9F9}",size:[.3,.1,.3]},leg:{en:"Furniture leg",es:"Pata de mueble",icon:"\u{1FA91}",size:[.06,.4,.06],round:!0},particles:{en:"Crumbs",es:"Migas",icon:"\u{1F36A}",size:[.2,0,.2],flat:!0},food_bowl:{en:"Food bowl",es:"Comedero",icon:"\u{1F963}",size:[.18,.06,.18],round:!0},pet_bed:{en:"Pet bed",es:"Cama de mascota",icon:"\u{1F415}",size:[.6,.15,.5]},hair:{en:"Hair",es:"Pelos",icon:"\u{1F9F6}",size:[.15,0,.15],flat:!0},paper:{en:"Paper",es:"Papel",icon:"\u{1F4C4}",size:[.21,0,.3],flat:!0},sundry:{en:"Things",es:"Objetos",icon:"\u{1F4E6}",size:[.2,.1,.2]},pedestal:{en:"Stand base",es:"Base de un soporte",icon:"\u{1F6DE}",size:[.3,.05,.3],round:!0},bottle:{en:"Bottle",es:"Botella",icon:"\u{1F37E}",size:[.08,.25,.08],round:!0},flower_pot:{en:"Flower pot",es:"Maceta",icon:"\u{1FAB4}",size:[.25,.3,.25],round:!0},yoga_mat:{en:"Yoga mat",es:"Esterilla",icon:"\u{1F9D8}",size:[.6,.01,1.7]},obstacle:{en:"Obstacle",es:"Obst\xE1culo",icon:"\u26A0\uFE0F",size:[.2,.12,.2]}},vp={single_bed:.5,double_bed:.5,armchair:.8,two_seat_sofa:.8,three_seat_sofa:.8,l_shaped_sofa:.8,dining_table:.75,table:.75,coffee_table:.45,nightstand:.55,toilet:.4,litter_box:.4,pet_bed:.15,food_bowl:.06,pet_toilet:.3,refrigerator:1.8,washing_machine:.85,air_conditioner:1.8,tv_cabinet:.5,bookshelf:1.8,shoe_cabinet:1,wardrobe:2,plant:.9,floor_mirror:1.6},bp=.12;function Bl(s,t){let e=ys[s];if(!e&&typeof s=="string"&&s.trim()&&!/^[a-z0-9_]+$/.test(s))return s.trim();let{en:i,[t]:n}=e??ys.obstacle;return n??i}var uu=s=>(ys[s]??ys.obstacle).icon,vo=(s,t)=>`${uu(s)} ${Bl(s,t)}`,Mp=(s,t)=>(Math.sin(s*12.9898+t*78.233)*43758.5453%1+1)%1*Math.PI;var Sp=/^(walls?|ceilings?|doors?|doorways?|windows?|curtains?|blinds?|skirtings?|baseboards?|chimneys?|fireplaces?|firebox(es)?|mantels?)(?![a-z])/i;function bv(s,t){for(let i=s;i&&i!==t;i=i.parent)if(Sp.test(i.name))return!0;let e=[].concat(s.material);return e.length>0&&e.every(i=>Sp.test(i?.name??""))}function wp(s){let t=[];s.traverse(i=>{i.isMesh&&t.push(i)});let e=new Set(t.filter(i=>bv(i,s)));for(let i of t)i.userData.part=e.size&&!e.has(i)?"furniture":"walls";return t}var Ni=512,Mv=300,Sv=.09,wv=.08,Tv=400,Ev=.1,Av=.45,vs=[50,64].flatMap(s=>[0,1,2,3,4,5,6,7].map(t=>({az:t*Math.PI/4,el:s*Math.PI/180}))),bo=({az:s,el:t})=>new N(Math.cos(t)*Math.sin(s),Math.sin(t),Math.cos(t)*Math.cos(s)),kl=(s,t)=>Math.atan2(Math.sin(t-s),Math.cos(t-s));function Cv(s,t=null){let e=Math.max(...s);if(t){let n=vs.findIndex(r=>Math.abs(kl(r.az,t.az))<Av&&Math.abs(r.el-t.el)<.13);if(n>=0&&s[n]>=e-Ev)return null}let i=({az:n,el:r},o)=>s[o]-.04*(Math.abs(kl(0,n))/Math.PI)-(r>1?.03:0);return vs.reduce((n,r,o)=>i(r,o)>i(n,vs.indexOf(n))?r:n,vs[0])}var zl=class{constructor(t){this.renderer=t,this.target=null,this.material=new ni({uniforms:{top:{value:1e6}},vertexShader:`
        varying float y;
        void main() {
          vec4 p = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            p = instanceMatrix * p;
          #endif
          p = modelMatrix * p;
          y = p.y;
          gl_Position = projectionMatrix * viewMatrix * p;
        }`,fragmentShader:`
        uniform float top;
        varying float y;
        void main() {
          if (y > top) discard;   // where the walls are cut
          vec3 d = fract(gl_FragCoord.z * vec3(1.0, 255.0, 65025.0));
          gl_FragColor = vec4(d - d.yzz * vec3(1.0 / 255.0, 1.0 / 255.0, 0.0), 1.0);
        }`}),this.busy=!1,this.reset()}reset(t=!1){t||(this.seen={}),this.fresh={},this.left=vs.map((e,i)=>i),this.points=null,this.rest=performance.now()+Tv}get done(){return!this.left.length}waiting(t){return!this.done&&!this.busy&&t>this.rest}async step(t){if(this.done||t.box.isEmpty())return;let{left:e}=this,i=e[0],n=this._camera(i,t),r=performance.now();this.busy=!0;try{let o=await this._draw(t,n,!0);e===this.left&&this._count(i,o,n,t)}catch{e===this.left&&this._in(i)}this.busy=!1,this.rest=Math.max(this.rest,2*performance.now()-r)}finish(t){if(!t.box.isEmpty())for(let e of[...this.left]){let i=this._camera(e,t);this._count(e,this._draw(t,i,!1),i,t)}}_camera(t,{box:e}){let i=e.getCenter(new N),n=e.getSize(new N).length()/2+.5,r=new vn(-n,n,n,-n,0,2*n);return r.position.copy(i).addScaledVector(bo(vs[t]),n),r.lookAt(i),r.updateMatrixWorld(),r}_in(t){this.left=this.left.filter(e=>e!==t),this.done&&(this.seen=this.fresh)}_count(t,e,i,{rooms:n,floor:r}){if(!this.points){this.points=n();for(let[a,l]of Object.entries(this.points)){let c=Math.max(1,Math.ceil(l.length/Mv));this.points[a]=l.filter((u,d)=>d%c===0),this.fresh[a]=vs.map(()=>0)}}let o=new N;for(let[a,l]of Object.entries(this.points)){let c=0;for(let[u,d]of l){o.set(u,r+Sv,d).project(i);let h=4*(Math.floor((o.y*.5+.5)*Ni)*Ni+Math.floor((o.x*.5+.5)*Ni));(e[h]/255+e[h+1]/65025+e[h+2]/16581375)*i.far>=(o.z*.5+.5)*i.far-wv&&(c+=1)}this.fresh[a][t]=l.length?c/l.length:0}this._in(t)}_draw({scene:t,house:e,tops:i},n,r){let{renderer:o}=this;this.target??=new ei(Ni,Ni);let a=t.children.filter(d=>d!==e&&d.visible),l=[];for(let d of a)d.visible=!1;e.traverse(d=>{if(!d.material)return;l.push([d,d.layers.mask]);let h=d.isMesh&&![].concat(d.material).every(f=>f.transparent);d.layers.set(h?d.userData.part==="furniture"?2:1:31)});let c=[o.getRenderTarget(),o.getClearColor(new Et),o.getClearAlpha(),t.overrideMaterial,o.autoClear],u=new Uint8Array(4*Ni*Ni);try{t.overrideMaterial=this.material,o.setClearColor(16777215,1),o.setRenderTarget(this.target),o.clear(),o.autoClear=!1;for(let[d,h]of[[1,i.walls],[2,i.furniture]])n.layers.set(d),this.material.uniforms.top.value=h,o.render(t,n);if(r)return o.readRenderTargetPixelsAsync(this.target,0,0,Ni,Ni,u);o.readRenderTargetPixels(this.target,0,0,Ni,Ni,u)}finally{t.overrideMaterial=c[3],o.setRenderTarget(c[0]),o.setClearColor(c[1],c[2]),o.autoClear=c[4];for(let d of a)d.visible=!0;for(let[d,h]of l)d.layers.mask=h}return u}best(t,e=null){return this.seen[t]?Cv(this.seen[t],e):null}dispose(){this.target?.dispose(),this.material.dispose()}};var Le=(s,t,e)=>new N(s,t,e),du="255",fu=40,bs=.175,Rv=.25,ui=.022,Tp=12e3,Iv=250,Pv=2e3,Lv=500,Ep=8,Ap=.2,Dv="#b44dff",pu=300,Nv=.2,Ov=14,Uv=6,Ms={fov:100,height:.09,tilt:-8},Fv=5,Bv=300,kv=.08,Cp=["#2a78d6","#eb6834","#1baf7a","#c84fb4","#d6a72a","#4fb6c8","#7a5fd6","#d65f5f","#5f9e3a","#8a8a8a"],zv={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]},Hv=250,Vv=50,Rp=1.2,Gv=.08,Ip=24,Wv=s=>s<.5?4*s*s*s:1-Math.pow(-2*s+2,3)/2,Xv=`
  varying vec3 vW, vN;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`,qv={vertexShader:Xv,fragmentShader:`
    uniform vec3 color, base;
    uniform float opacity, top;
    varying vec3 vW, vN;
    void main() {
      if (vW.y > top) discard;
      float rim = pow(1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vW))), 2.0);
      float a = 0.06 + 0.34 * rim;
      vec3 c = mix(base, color, 0.3 + 0.7 * rim);
      if (vN.y > 0.9) {
        vec2 q = vW.xz / 0.5, g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
        float line = 1.0 - min(min(g.x, g.y), 1.0);
        a += 0.22 * line;
        c = mix(c, color, line);
      }
      gl_FragColor = vec4(c, a * opacity);
      #include <colorspace_fragment>
    }`},Yv={vertexShader:`
    varying float vY;
    void main() {
      vec4 w = modelMatrix * vec4(position, 1.0);
      vY = w.y;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,fragmentShader:`
    uniform vec3 color;
    uniform float opacity, top;
    varying float vY;
    void main() {
      if (vY > top) discard;
      gl_FragColor = vec4(color, 0.5 * opacity);
      #include <colorspace_fragment>
    }`},Zv=28,mu=s=>{let t=e=>Array.isArray(e)&&e.length===3&&e.every(Number.isFinite);return!!s&&["3d","plan"].includes(s.view)&&t(s.pos)&&t(s.target)},Kv=4.5,$v=2500,jv=1,gu=new N(0,1,0),xr=1e6,Jv={walls:.1,furniture:.02},Hl=class{constructor(t,e=t.firstChild){this.container=t,this.renderer=new Sl({antialias:!0,alpha:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.setClearColor(0,0),t.insertBefore(this.renderer.domElement,e),this.labels=new Pl,this.labels.domElement.className="labels",t.appendChild(this.labels.domElement),this.scene=new rs,this.camera=new Se(fu,1,.05,300),this.controls=new Al(this.camera,this.renderer.domElement),this.calm=window.matchMedia("(prefers-reduced-motion: reduce)"),this.controls.maxPolarAngle=Math.PI*.49,this.controls.minDistance=.8,this.controls.maxDistance=80,this.controls.touches={ONE:-1,TWO:-1},this.renderer.domElement.style.touchAction="pan-y",this.cardAspect=null,this._onWheel=i=>{this.controls.enableZoom=this.cardAspect!=null||i.ctrlKey||i.metaKey},t.addEventListener("wheel",this._onWheel,{capture:!0,passive:!0}),this.controls.addEventListener("change",()=>{this.dirty=!0,this.handling&&(this.moved=!0,this.dragged&&this._letGo())}),this.controls.addEventListener("start",()=>{this.handling=!0,this.moved=!1,this.tween=null}),this.controls.addEventListener("end",()=>{this.handling=!1,this.settling||=this.moved}),this.scene.add(new $r(16777215,9080729,2)),this.sun=new hs(16777215,1.4),this.sun.position.set(-6,20,10),this.scene.add(this.sun),this.modelGroup=new ie,this.mapGroup=new ie,this.overlayGroup=new ie,this.thingGroup=new ie,this.stuckGroup=new ie,this.restrictGroup=new ie,this.marginGroup=new ie,this.showMargins=!1,this.marginSig="",this.marginOf=new Map,this.thingSig="",this.restrictSig="",this.lang="en",this.labelGroup=new ie,this.robot=Qv(),this.robot.visible=!1,this.effects=new Ol(this.renderer,this.robot,this.calm),this.badge=new Gn(document.createElement("div")),this.badge.element.className="thing badge",this.badge.position.y=.4,this.badge.visible=!1,this.robot.add(this.badge),this.scene.add(this.modelGroup,this.mapGroup,this.effects.group,this.overlayGroup,this.restrictGroup,this.thingGroup,this.marginGroup,this.stuckGroup,this.labelGroup,this.robot),this.path=null,this.model=null,this.modelError=null,this.modelSig="",this.modelBox=null,this.holo=null,this.shares={walls:1,furniture:1},this.cuts={walls:new ke(Le(0,-1,0),xr),furniture:new ke(Le(0,-1,0),xr)},this.parted=!1,this.onParts=null,this.renderer.localClippingEnabled=!1,this.map=null,this.xf=null,this.mapSig="",this.overlaySig="",this.theme=null,this.showLabels=!0,this.view="3d",this.follow=!1,this.turning=null,this.room={id:null,since:0,shown:null,looked:0},this.sight=new zl(this.renderer),this.onLetGo=null,this.framed=!1,this.kept=null,this.homes={},this.handling=!1,this.moved=!1,this.settling=!1,this.onCamera=null,this.onArrived=null,this.glide=null,this.queue=[],this.pathFirst=null,this.pathCount=0,this.batchGap=0,this.perBatch=1,this.inBatch=0,this.lastBatch=0,this.catchUpBy=0,this.selected=[],this.zoneMode=!1,this.restrictMode=null,this.restrictDraft=null,this.restrictPicked=null,this.onRestriction=null,this.onRestrictTap=null,this.zones=[],this.zoneGroup=new ie,this.draftGroup=new ie,this.cursorGroup=new ie,this.cursor=null,this.corner=null,this.keyed=!1,this.scene.add(this.zoneGroup,this.draftGroup,this.cursorGroup),this.onRoomTap=null,this.onZone=null,this.onPoint=null,this.onObstacleTap=null,this.onCursor=null,this.pointMode=!1,this.point=null,this.onModelError=null,this.raycaster=new sr,this._down=null,this._onDown=i=>{this._keys(!1),this._down=[i.clientX,i.clientY],this.dragged=!1,!(!this.zoneMode&&!this.restrictMode)&&(this._zoneFrom=this._floorAt(i),this._zoneFrom&&this.renderer.domElement.setPointerCapture(i.pointerId))},this._onMove=i=>{if(this._down&&Math.hypot(i.clientX-this._down[0],i.clientY-this._down[1])>6&&(this.dragged=!0),!this.zoneMode&&!this.restrictMode||!this._zoneFrom)return;let n=this._floorAt(i);n&&this.restrictMode?this._showDraft(this.restrictMode==="wall"?[...this._zoneFrom,...n]:Mo(this._zoneFrom,n)):n&&this.showZone(Mo(this._zoneFrom,n))},this._onUp=i=>{if(this.restrictMode){this._restrictUp(i);return}if(!this.zoneMode){this._tap(i);return}let n=this._zoneFrom,r=this._floorAt(i);this._zoneFrom=null,n&&r&&!this._drawn(n,r)&&this.showZone(null)},this._onFocus=()=>{this.renderer.domElement.matches(":focus-visible")&&this._keys(!0)},this._onBlur=()=>this._keys(!1),this._onKey=i=>{i.ctrlKey||i.metaKey||i.altKey||!this._key(i)||(i.preventDefault(),i.stopPropagation())},this.renderer.domElement.tabIndex=0,this.renderer.domElement.addEventListener("focus",this._onFocus),this.renderer.domElement.addEventListener("blur",this._onBlur),this.renderer.domElement.addEventListener("keydown",this._onKey),this.renderer.domElement.addEventListener("pointerdown",this._onDown),this.renderer.domElement.addEventListener("pointermove",this._onMove),this.renderer.domElement.addEventListener("pointerup",this._onUp),this.fingers=new Ul(this.renderer.domElement,{one:()=>this.cardAspect!=null&&!this.zoneMode&&!this.restrictMode,full:()=>this.cardAspect!=null,pair:()=>{this._down=this._zoneFrom=null,this.restrictMode?this._showDraft(null):this.zoneMode&&this.showZone(null)},start:()=>{this._still(),this.tween=null,this.handling=!0,this._letGo(),this.around=this._bounds().expandByScalar(1)},move:(i,n,r)=>this._drag(i,n,r),tilt:(i,n)=>this._tilt(i,n),end:()=>{this.handling=this.moved=!1,this.settling=!0}}),this.renderer.domElement.addEventListener("webglcontextrestored",()=>{this.effects.restore(),this.dirty=!0}),this.dirty=!0,this.ro=new ResizeObserver(()=>this._resize()),this.ro.observe(t),this._resize()}setTheme(t){JSON.stringify(t)!==JSON.stringify(this.theme)&&(this.theme=t,this.robot.userData.body.material.color.set(t.dark?"#d9dce1":"#f4f5f7"),this.robot.userData.mark.material.color.set(t.accent),this.robot.userData.ring.material.color.set(t.accent),this.robot.userData.ghost.material.color.set(t.accent),this.effects.setTheme(t),this.mapSig=this.overlaySig=this.thingSig=this.restrictSig=this.marginSig="",this._holoTheme(),this.map&&this.setMap(this.map),this.dirty=!0)}setLabels(t){this.showLabels=t,this.labelGroup.visible=t,this.dirty=!0}setModel(t){let e=JSON.stringify(t);if(e===this.modelSig)return;let i=this.modelBox&&t&&["url","scale","upRotX"].every(n=>t[n]===this.model[n]);this.modelSig=e,this.model=t,this.modelError=null,i||(this.modelBox=null,this.framed=!1,this.kept=null),this.holo=null,hi(this.modelGroup),this._modelChanged(),t&&tb(t.url).then(n=>{if(this.modelSig!==e||this.disposed){hi(n);return}let r=new ie;r.rotation.x=t.upRotX,r.scale.setScalar(t.scale),r.add(n),this.modelGroup.add(r);let o=wp(n);if(this.parted=o.some(a=>a.userData.part==="furniture"),t.style==="futuristic")this._holoModel(o,t.opacity);else for(let[a,l]of ib(o))eb(a,t.opacity,this.cuts[l]);this.modelGroup.updateMatrixWorld(!0),this.modelBox=new Ze().setFromObject(this.modelGroup),!i&&!this.kept&&(this.framed=!1),this._modelChanged(),this._cutHouse(),this.sight.reset(),this.onParts?.()}).catch(n=>{this.modelSig!==e||this.disposed||(this.modelError=n,this.kept||(this.framed=!1),this._modelChanged(),this.sight.reset(),this.onModelError?.())})}get bare(){return!this.model||!!this.modelError}_modelChanged(){this.xf=null,this.mapSig=this.overlaySig=this.thingSig=this.restrictSig=this.marginSig="",this.map&&this.setMap(this.map),this.dirty=!0}setMap(t){if(this.map=t,!t||!this.theme||this.model&&!t.dock)return;let e=String(t.dock);(!this.xf||this.xf.dockSig!==e)&&(this.xf={...Uu(t.dock??[0,0,0],this.model),dockSig:e},this.sight.reset(!0),this.mapSig=this.overlaySig=this.thingSig=this.restrictSig=this.marginSig="",this._buildStuck(),this.queue=[],this.glide=null,this.robot.visible=!1);let i=`${t.map_id}|${Object.entries(t.cells??{}).map(([l,c])=>`${l}:${c.length}`).join()}|${JSON.stringify(t.rooms)}`;i!==this.mapSig&&(this.mapSig=i,this._buildMap(),this._sizeRooms(t));let n=`${i}|${(t.active??[]).join()}|${this.selected.join()}`;n!==this.overlaySig&&(this.overlaySig=n,this._buildOverlay());let r=JSON.stringify(t.restrictions??null);r!==this.restrictSig&&(this.restrictSig=r,this._buildRestrictions());let o=JSON.stringify([t.obstacles,t.furniture,t.new_cells,this.lang]);o!==this.thingSig&&(this.thingSig=o,this._buildThings()),this._setPath(t.path),this._buildMargins();let a=t.robot??t.dock;a&&this._setPose(a,this._pathSince(t.path)),this.shownPoints=null,this._revealPath();for(let l of this.labelGroup.children)l.element.dataset.current=String(l.userData.id===t.room);this.framed||this.setView(this.view,!0),this.dirty=!0}_sizeRooms(t){let e={};for(let r of Object.keys(t.rooms??{})){e[r]=0;for(let o=2;o<(t.cells?.[r]?.length??0);o+=3)e[r]+=t.cells[r][o]}let i=this.sizes??{},n=Object.keys(e);n.length===Object.keys(i).length&&n.every(r=>Math.abs(e[r]-i[r])<=.1*i[r])||(this.sizes=e,this.sight.reset(!0))}setMargins(t){this.showMargins=!!t,this.marginSig=null,this._buildMargins()}_buildMargins(){let t=this.map,e=this.showMargins&&!!t&&!!this.xf&&!!this.theme,i=(t?.path??[]).reduce((r,o)=>r+(o.points?.length??0),0),n=e?`${JSON.stringify((t.obstacles??[]).map(r=>[r.x,r.y]))}|${i}`:"";if(n!==this.marginSig){if(this.marginSig=n,hi(this.marginGroup),this.marginOf=e?Lo(t.obstacles,t.path):new Map,e){let r=this.xf.floor,o=this.theme.accent;for(let[a,l]of this.marginOf){let[c,u]=this.xf.point(a.x,a.y),d=Math.max(.03,l/1e3),h=new Dt(new Gi(d,48),new Kt({color:o,transparent:!0,opacity:.12,depthWrite:!1})),f=new Dt(new Wi(d,d+.012,48),new Kt({color:o,transparent:!0,opacity:.9,depthWrite:!1}));for(let m of[h,f])m.rotation.x=-Math.PI/2,m.position.set(c,r+ui*2.5,u);let p=document.createElement("div");p.className="thing margin",p.textContent=`${Math.round(l/10)} cm`;let _=new Gn(p);_.position.set(c,r+.25,u),this.marginGroup.add(h,f,_)}}this.dirty=!0}}_buildRestrictions(){hi(this.restrictGroup);let t=this.restrictDraft??this.map?.restrictions;t&&this.xf&&this.theme&&this._drawRestrictions(this.restrictGroup,t,this.restrictPicked),this.dirty=!0}_drawRestrictions(t,e,i){let n=this.xf.floor+ui*2,r=([c,u],d=n)=>{let[h,f]=this.xf.point(c,u);return Le(h,d,f)},o=(c,u)=>new Kt({color:c,transparent:!0,opacity:u,depthWrite:!1,side:$e}),a=(c,u,d,h,f,p)=>{let _=i?.kind===f&&i.index===p,m=new Dt(new se().setFromPoints(c),o(_?this.theme.accent:d,_?h*2:h)),g=new Vi(new se().setFromPoints(u),new Hi({color:_?this.theme.accent:d}));m.userData.restriction=g.userData.restriction=f==="walls"?"wall":f,m.userData.index=g.userData.index=p,t.add(m,g)},l=(c,u,d,h)=>{if(!Array.isArray(c)||c.length<3)return;let f=c.map(_=>r(_)),p=[];for(let _=1;_+1<f.length;_++)p.push(f[0],f[_],f[_+1]);a(p,f.flatMap((_,m)=>[_,f[(m+1)%f.length]]),u,.22,d,h)};(e.no_go??[]).forEach((c,u)=>l(c,this.theme.error,"no_go",u)),(e.no_mop??[]).forEach((c,u)=>l(c,Dv,"no_mop",u)),(e.walls??[]).forEach((c,u)=>{if(!Array.isArray(c)||c.length!==4)return;let d=r([c[0],c[1]]),h=r([c[2],c[3]]),f=r([c[0],c[1]],n+Ap),p=r([c[2],c[3]],n+Ap);a([d,h,p,d,p,f],[d,h,f,p,d,f,h,p],this.theme.error,.35,"walls",u)})}setCleaning(t){this.robot.userData.cleaning=t,this.effects.setCleaning(t),this.dirty=!0}setBadge(t,e=!1){let i=this.badge.element;this.badge.visible=!!t,i.textContent=t??"",i.dataset.warn=String(e),this.dirty=!0}markStuck(t){let e=this.map?.robot??this.map?.dock;this.stuck=e?{at:e,text:t}:null,this._buildStuck()}_buildStuck(){if(hi(this.stuckGroup),!this.stuck||!this.xf)return;let{at:[t,e],text:i}=this.stuck,[n,r]=this.xf.point(t,e),o=this.xf.floor,a=this.theme?.error??"#db4437",l=new Dt(new Wi(.26,.32,48),new Kt({color:a,transparent:!0,opacity:.9,depthWrite:!1}));l.rotation.x=-Math.PI/2,l.position.set(n,o+ui*2,r);let c=document.createElement("div");c.className="thing",c.dataset.warn="true",c.textContent=`\u26A0\uFE0F ${i}`;let u=new Gn(c);u.position.set(n,o+.25,r),this.stuckGroup.add(l,u),this.dirty=!0}setCoverage(t){this.effects.setCoverage(t),this.dirty=!0}setEffects(t){this.effects.setShown(t),this.dirty=!0}setDryTime(t){this.effects.setDryTime(t)}setLanguage(t){t!==this.lang&&(this.lang=t,this.map&&this.setMap(this.map))}select(t){this.selected=(t==null?[]:[].concat(t)).map(String),this.map&&this.setMap(this.map)}_rectMesh(t,e,i,n){let{left:r,top:o,size:a}=this.map.grid,l=[];for(let[d,h,f,p]of Mr(t)){let _=[[d,h],[f,h],[f,p],[d,p]].map(([m,g])=>this.xf.point(r+m*a,o+g*a));l.push(..._[0],..._[1],..._[2],..._[0],..._[2],..._[3])}let c=new se,u=new Float32Array(l.length/2*3);for(let d=0,h=0;d<l.length;d+=2,h+=3)u[h]=l[d],u[h+1]=e,u[h+2]=l[d+1];return c.setAttribute("position",new ce(u,3)),new Dt(c,new Kt({color:i,transparent:n<1,opacity:n,depthWrite:n>=1}))}_wallMesh(t,e,i){let{left:n,top:r,size:o}=this.map.grid,a=Mr(t),l=new pn(new Ke(1,1,1),new we({color:i,roughness:.9}),a.length),c=new Qt;return a.forEach(([u,d,h,f],p)=>{let[_,m]=this.xf.point(n+u*o,r+d*o),[g,y]=this.xf.point(n+h*o,r+f*o),[S,v]=this.xf.point(n+h*o,r+d*o);c.position.set((_+g)/2,this.xf.floor+e/2,(m+y)/2),c.rotation.y=Math.atan2(-(v-m),S-_),c.scale.set(Math.hypot(S-_,v-m),e,Math.hypot(g-S,y-v)),c.updateMatrix(),l.setMatrixAt(p,c.matrix)}),l}_buildMap(){hi(this.mapGroup),hi(this.labelGroup);let{cells:t={},rooms:e={}}=this.map,i=this.theme;this.bare&&(Object.keys(t).filter(r=>r!==du).sort((r,o)=>r-o).forEach((r,o)=>{let a=e[r]?tn(i.bg,Cp[o%Cp.length],i.dark?.35:.28):tn(i.bg,i.fg2,.12);this.mapGroup.add(this._rectMesh(t[r],this.xf.floor,a,1))}),t[du]&&this.mapGroup.add(this._wallMesh(t[du],Rv,tn(i.bg,i.fg,i.dark?.55:.35))),this.map.dock&&this.mapGroup.add(this._dockMesh()));for(let[n,r]of Object.entries(e)){if(!r.name||!t[n])continue;let[o,a]=this.xf.point(r.x,r.y),l=document.createElement("div");l.className="room",l.textContent=r.name;let c=new Gn(l);c.position.set(o,this.xf.floor+.3,a),c.userData.id=Number(n),this.labelGroup.add(c)}this.labelGroup.visible=this.showLabels}_buildThings(){hi(this.thingGroup);let{obstacles:t=[],furniture:e=[],new_cells:i=[],grid:n}=this.map,r=this.theme,o=this.xf.floor;for(let a of t){let l=ys[a.type]??ys.obstacle,[c,u,d]=l.size,h=l.warn?r.error:r.warning,f=l.flat?new Gi(.5,32):l.round?new On(.5,.5,1,24):new Ke(1,1,1),p=new Dt(f,l.flat?new Kt({color:h,transparent:!0,opacity:.55,depthWrite:!1}):new we({color:h,roughness:.6})),[_,m]=this.xf.point(a.x,a.y);l.flat?(p.rotation.x=-Math.PI/2,p.scale.set(c,d,1),p.position.set(_,o+ui*3,m)):(p.scale.set(c,u,d),p.position.set(_,o+u/2,m),p.rotation.y=Mp(a.x,a.y));let g=new Dt(new Wi(.2,.24,40),new Kt({color:h,transparent:!0,opacity:.8,depthWrite:!1}));g.rotation.x=-Math.PI/2,g.position.set(_,o+ui*2,m);let y=document.createElement("div");y.className="thing",y.dataset.warn=String(!!l.warn),y.dataset.ignored=String(!!a.ignored),y.textContent=vo(a.type,this.lang);let S=new Gn(y);S.position.set(_,o+Math.max(.25,u+.15),m),(a.code!=null||a.photo)&&(S.userData.obstacle=a),this.thingGroup.add(p,g,S)}if(i.length&&n){let a=this._wallMesh(i,bp,r.warning);a.material.transparent=!0,a.material.opacity=.8,this.thingGroup.add(a)}if(this.bare){let a=new we({color:tn(r.bg,r.fg2,r.dark?.45:.35),roughness:.8,transparent:!0,opacity:.85});for(let l of e){let c=vp[l.type]??.6,[u,d]=this.xf.point(l.x0+l.width/2,l.y0+l.height/2),h=new Dt(new Ke(l.width/1e3,c,l.height/1e3),a);h.position.set(u,o+c/2,d),h.rotation.y=this.xf.heading(l.angle)-Math.PI/2,h.userData.solid=!0,this.thingGroup.add(h)}}this.dirty=!0}_dockMesh(){let[t,e,i]=this.map.dock,[n,r]=this.xf.point(t,e),o=this.xf.heading(i),a=new Dt(new Ke(.34,.45,.25),new we({color:this.theme.dark?"#3a3d44":"#2e3138",roughness:.6}));return a.position.set(n-.3*Math.sin(o),this.xf.floor+.225,r-.3*Math.cos(o)),a.rotation.y=o,a}_buildOverlay(){hi(this.overlayGroup);let{cells:t={},active:e=[]}=this.map,i=this.theme.accent,n=new Set([...e.map(String),...this.selected]);for(let r of n){if(!t[r])continue;let o=this.selected.includes(r);this.overlayGroup.add(this._rectMesh(t[r],this.xf.floor+ui,i,o?.45:.22))}}_setPath(t){this.path&&(this.scene.remove(this.path),this.path.geometry.dispose(),this.path.material.dispose(),this.path=null),this.segmentsAt=[0];for(let{points:r=[]}of t??[])r.forEach((o,a)=>this.segmentsAt.push(this.segmentsAt.at(-1)+(a?1:0)));if(!t?.length)return;let e=this.xf.floor+ui*1.5,i=([r,o])=>{let[a,l]=this.xf.point(r,o);return Le(a,e,l)},n=[];for(let{points:r=[]}of t)for(let o=1;o<r.length;o++)n.push(i(r[o-1]),i(r[o]));this.path=new Vi(new se().setFromPoints(n),new Hi({color:this.theme.accent,transparent:!0,opacity:.55})),this.scene.add(this.path)}_pathAhead(){let t=this.queue.reduce((i,n)=>i+n.via.filter(r=>!r.pose).length,0),e=this.glide;if(e&&e.points.length>2){let i=e.points.slice(1).map(([a,l],c)=>Math.hypot(a-e.points[c][0],l-e.points[c][1])),n=i.reduce((a,l)=>a+l,0),r=Math.min(1,(performance.now()-e.t0)/e.dur)*n,o=0;for(let a=0;a<e.points.length-2;a++)(o+=i[a])>r+1e-6&&!e.points[a+1].pose&&t++}return t}_revealPath(){let t=this.map?.path??[],e=Math.max(0,this.segmentsAt.length-1-this._pathAhead());if(e===this.shownPoints)return!1;this.shownPoints=e,this.path?.geometry.setDrawRange(0,this.segmentsAt[e]*2);let i=e,n=t.map(r=>{let o=(r.points??[]).slice(0,i);return i-=o.length,{...r,points:o}}).filter(r=>r.points.length);return this.effects.setMap({...this.map,path:n},this.xf),!0}_pathSince(t){let e=(t??[]).flatMap(o=>o.points??[]),i=e[0]?.join()??null,n=i!==null&&i===this.pathFirst&&e.length>=this.pathCount,r=n?e.slice(this.pathCount):[];return!n&&i!==this.pathFirst&&this.pathFirst!==null&&(this.stuck=null,hi(this.stuckGroup),this.queue=[],this.glide=null),this.pathFirst=i,this.pathCount=e.length,r}_setPose([t,e,i],n=[]){let[r,o]=this.xf.point(t,e),a={x:r,z:o,h:this.xf.heading(i),via:n.map(([d,h])=>this.xf.point(d,h))},l=performance.now(),c=this.robot;if(!c.visible){c.visible=!0,this._placeRobot(a),this.lastBatch=l;return}let u=this.queue.at(-1)??this.glide?.to??c.userData.pose;if(!(u.x===a.x&&u.z===a.z&&u.h===a.h)){if(l-this.lastBatch>Lv){let d=Math.min(Tp,l-this.lastBatch);this.batchGap=this.batchGap?this.batchGap*.7+d*.3:d,this.perBatch=this.perBatch*.7+Math.max(1,this.inBatch)*.3,this.inBatch=0,this.lastBatch=l,this.catchUpBy=l+Pv}if(this.inBatch+=1,this.queue.push(a),this.queue.length>Ep){let d=this.queue.splice(0,this.queue.length-Ep);this.queue[0].via=[...d.flatMap(h=>[...h.via,Object.assign([h.x,h.z],{pose:!0})]),...this.queue[0].via]}}}_nextGlide(t){let e=this.queue.shift(),i=this.robot.userData.pose,n=(e.h-i.h)%(2*Math.PI);n>Math.PI&&(n-=2*Math.PI),n<-Math.PI&&(n+=2*Math.PI);let r=(this.batchGap||1e3)/Math.max(1,this.perBatch),o=Math.min(Tp,Math.max(Iv,Math.min(r/Math.max(1,this.queue.length),(this.catchUpBy-t)/(this.queue.length+1))));this.glide={t0:t,dur:o,from:{...i},to:e,dh:n,points:[[i.x,i.z],...e.via,[e.x,e.z]]}}_placeRobot(t){this.robot.userData.pose=t,this.robot.position.set(t.x,this.xf.floor,t.z),this.robot.rotation.y=t.h}_holoModel(t,e){let i={color:{value:new Et},base:{value:new Et},opacity:{value:e}},n=()=>{let o={...i,top:{value:xr}},a={uniforms:o,transparent:!0,depthWrite:!1};return{uniforms:o,surface:new ni({...qv,...a,side:pi}),edge:new ni({...Yv,...a})}},r={walls:n(),furniture:n()};for(let o of t){let{surface:a,edge:l}=r[o.userData.part];[].concat(o.material).forEach(_u),o.material=a,o.add(new Vi(new Xr(o.geometry,Zv),l))}this.holo={uniforms:i,parts:r,materials:Object.values(r).flatMap(o=>[o.surface,o.edge])},this._holoTheme(),this._cutHouse()}_holoTheme(){if(!this.holo||!this.theme)return;let t=this.theme,e=this.holo.uniforms,i=Qi(this.model?.color,t.model,t.bg);e.color.value.set(i),e.base.value.set(tn(t.bg,i,t.dark?.25:.45));for(let n of this.holo.materials)n.blending=t.dark?ds:zn}_bounds(){if(this.modelBox&&!this.modelBox.isEmpty())return this.modelBox.clone();let t=new Ze().setFromObject(this.mapGroup);return t.isEmpty()&&this.robot.visible&&t.setFromCenterAndSize(this.robot.position,Le(4,1,4)),t}setView(t,e=!1){this._still(),this.view=t,this.kept=null;let i=this.homes[t];this._lens(!!i);let n,r;if(i)({pos:n,target:r}=this._place(i)),this.controls.maxDistance=Math.max(this.controls.maxDistance,n.distanceTo(r)*1.5);else{let o=this._bounds();if(o.isEmpty())return;r=o.getCenter(Le(0,0,0)).setY(this.xf?.floor??0);let a=o.getSize(Le(0,0,0)),l=Math.tan(fu/2*Math.PI/180),c=this.camera.aspect||1.6,u=Math.max((a.z/2+.5)/l,(a.x/2+.5)/(l*c)),d=t==="plan"?Le(0,1,1e-4):Le(0,.78,.62);n=r.clone().add(d.normalize().multiplyScalar(u*(t==="plan"?1:.95))),this.controls.maxDistance=Math.max(80,u*3)}this.framed=!0,e||this.calm.matches?(this.tween=null,this.camera.position.copy(n),this.controls.target.copy(r),this.controls.update(),this.onArrived?.()):this.tween={t0:performance.now(),dur:800,pos:n,target:r,fromPos:this.camera.position.clone(),fromTarget:this.controls.target.clone()},this.dirty=!0}setHeight(t,e){this.shares[t]=Math.min(1,Math.max(0,Number(e)||0)),this._cutHouse(),this.sight.reset()}_top(t){let e=this.modelBox,i=this.shares[t];if(i>=1||!e||e.isEmpty())return xr;let n=this.xf?.floor??e.min.y;return n+Math.max(Jv[t],(e.max.y-n)*i)}_cutHouse(t=!1){for(let[e,i]of Object.entries(this.cuts))i.constant=t?xr:this._top(e),this.holo&&(this.holo.parts[e].uniforms.top.value=i.constant);this.renderer.localClippingEnabled=Object.values(this.cuts).some(e=>e.constant<xr),this.dirty=!0}cameraAt(){return this._at(this.camera.position,this.controls.target)}restingAt(){return this.tween?this._at(this.tween.pos,this.tween.target):this.cameraAt()}_at(t,e){let i=r=>r.toArray().map(o=>Math.round(o*1e3)/1e3),n=Math.round(Math.atan2(t.x-e.x,t.z-e.z)*1e4)/1e4;return{view:this.view,pos:i(t),target:i(e),az:n}}_place(t){let e=Le(0,0,0).fromArray(t.pos),i=Le(0,0,0).fromArray(t.target);if(Number.isFinite(t.az)){let n=e.clone().sub(i),r=Math.max(Math.hypot(n.x,n.z),n.length()*1e-4);n.x=r*Math.sin(t.az),n.z=r*Math.cos(t.az),e.copy(i).add(n)}return{pos:e,target:i}}_still(){this.controls._sphericalDelta?.set(0,0,0),this.controls._panOffset?.set(0,0,0),this.settling=!1}setHomes(t){this.homes=Object.fromEntries(Object.entries(t??{}).filter(([e,i])=>mu(i)&&i.view===e))}isAt(t,e=this.cameraAt()){let i=(r,o)=>r.every((a,l)=>Math.abs(a-o[l])<.01),n=Math.abs(Math.atan2(Math.sin((t?.az??e.az)-e.az),Math.cos((t?.az??e.az)-e.az)));return mu(t)&&t.view===e.view&&i(t.pos,e.pos)&&i(t.target,e.target)&&n<.01}putCamera(t){if(!mu(t))return!1;this._still(),this.view=t.view,this.tween=null;let{pos:e,target:i}=this._place(t);return this.camera.position.copy(e),this.controls.target.copy(i),this.controls.maxDistance=Math.max(this.controls.maxDistance,this.camera.position.distanceTo(this.controls.target)*1.5),this.controls.update(),this.kept=this.cameraAt(),this.framed=!0,this._lens(!0),this.dirty=!0,!0}setFull(t){this.cardAspect=t,this._fingers(),this._resize()}_lens(t){let e=t&&this.cardAspect?Math.min(1,this.camera.aspect/this.cardAspect):1;e!==this.camera.zoom&&(this.camera.zoom=e,this.camera.updateProjectionMatrix(),this.dirty=!0)}_fingers(){let t=this.zoneMode||this.restrictMode||this.cardAspect!=null;this.renderer.domElement.style.touchAction=t?"none":"pan-y"}setFollow(t){if(this.follow=t,this.turning=null,t&&this.robot.visible){let e=this._robotRoom(),i=performance.now();this.room={id:e,since:i,shown:e,looked:i};let n=this.robot.position.clone();this._glideTo(n.clone().addScaledVector(this._from(e),Kv),n)}this.dirty=!0}_letGo(){this.follow&&(this.follow=!1,this.turning=null,this.onLetGo?.())}_glideTo(t,e){this._still(),this.tween={t0:performance.now(),dur:this.calm.matches?1:800,pos:t,target:e,fromPos:this.camera.position.clone(),fromTarget:this.controls.target.clone()},this.dirty=!0}_robotRoom(){let{x:t,z:e}=this.robot.position;return this.map?.grid&&this.xf?$n(this.map,...this.xf.toMap(t,e)):null}_from(t){this.view!=="plan"&&!this.sight.done&&!this.sight.seen[t]&&this._look(!0);let e=this.view==="plan"?null:this.sight.best(t);return e?bo(e):this.camera.position.clone().sub(this.controls.target).normalize()}_look(t=!1){if(!this.xf||!this.map?.grid||!this.bare&&!this.modelBox)return;let{left:e,top:i,size:n}=this.map.grid;this.sight[t?"finish":"step"]({scene:this.scene,house:this.bare?this.mapGroup:this.modelGroup,box:this._bounds(),floor:this.xf.floor,tops:{walls:this._top("walls"),furniture:this._top("furniture")},rooms:()=>Object.fromEntries(Object.keys(this.map.rooms??{}).filter(r=>this.map.cells?.[r]).map(r=>{let o=this.map.cells[r],a=[];for(let l=0;l+2<o.length;l+=3)for(let c=0;c<o[l+2];c++)a.push(this.xf.point(e+(o[l]+c+.5)*n,i+(o[l+1]+.5)*n));return[r,a]}))})}_turnWithRoom(t,e){let{room:i,view:n}=this;if(t-i.looked>500){i.looked=t;let _=this._robotRoom();if(_!==i.id)Object.assign(i,{id:_,since:t});else if(_!=null&&_!==i.shown&&t-i.since>$v&&n!=="plan"&&this.sight.seen[_]){let m=this.camera.position.clone().sub(this.controls.target),g=m.length(),y=this.sight.best(_,{az:Math.atan2(m.x,m.z),el:Math.asin(m.y/g)});i.shown=_,y&&(this.turning={...y,speed:0})}}if(!this.turning)return!1;let r=this.camera.position.clone().sub(this.controls.target),o=r.length(),a=Math.atan2(r.x,r.z),l=Math.asin(r.y/o),c=this.turning,[u,d]=[kl(a,c.az),c.el-l],h=Math.hypot(u,d),f=h<.01||this.calm.matches;c.speed=Math.min(c.speed+1.5*e,jv,1.8*h+.02);let p=f?1:Math.min(1,c.speed*e/h);return f&&(this.turning=null),this.camera.position.copy(this.controls.target).addScaledVector(bo({az:a+u*p,el:l+d*p}),o),!0}showRoom(t){let{map:e,xf:i}=this,n=e?.cells?.[t];if(!n?.length||!i)return!1;this._resize();let{left:r,top:o,size:a}=e.grid,l=[];for(let m=0;m+2<n.length;m+=3)for(let g of[n[m],n[m]+n[m+2]])for(let y of[n[m+1],n[m+1]+1])l.push(i.point(r+g*a,o+y*a));let c=m=>(Math.min(...l.map(g=>g[m]))+Math.max(...l.map(g=>g[m])))/2,u=Le(c(0),i.floor,c(1)),d=this._from(t);this._lens(!0);let h=gu.clone().cross(d).normalize(),f=d.clone().cross(h),p=Math.tan(fu/2*Math.PI/180)/this.camera.zoom*.85,_=Math.max(2.5,...l.flatMap(([m,g])=>[0,1].map(y=>{let S=Le(m,i.floor+y,g).sub(u);return S.dot(d)+Math.max(Math.abs(S.dot(h))/(p*this.camera.aspect),Math.abs(S.dot(f))/p)})));return this.controls.maxDistance=Math.max(this.controls.maxDistance,_*1.5),this.framed=!0,this.kept=this._at(u.clone().addScaledVector(d,_),u),this._glideTo(u.clone().addScaledVector(d,_),u),this.settling=!0,!0}_groundAt([t,e]){let i=this.renderer.domElement.getBoundingClientRect();this.camera.updateMatrixWorld(),this.raycaster.setFromCamera(new St((t-i.left)/i.width*2-1,-((e-i.top)/i.height)*2+1),this.camera);let n=this.raycaster.ray.intersectPlane(new ke(gu.clone(),-(this.xf?.floor??0)),Le(0,0,0));return n&&n.distanceTo(this.camera.position)<6*this.camera.position.distanceTo(this.controls.target)?n:null}_drag(t,e,i){let n=this._groundAt(_o(t));if(!n)return;let{controls:r}=this,{target:o}=r,{position:a}=this.camera,l=a.distanceTo(o),c=Math.min(r.maxDistance,Math.max(r.minDistance,l*mp(t,e)))/l;for(let d of[a,o])d.sub(n).multiplyScalar(c).applyAxisAngle(gu,i).add(n);r.update();let u=this._groundAt(_o(e));if(u){let d=n.sub(u).setY(0),h=o.clone().add(d),{min:f,max:p}=this.around;this.around.isEmpty()||d.add(h.clone().clamp(f,p).sub(h).setY(0)),a.add(d),o.add(d),r.update()}this.dirty=!0}_tilt(t,e){let{target:i,maxPolarAngle:n}=this.controls,r=this.camera.position.clone().sub(i),o=r.length(),a=Math.PI/this.container.clientHeight,l=Math.atan2(r.x,r.z)-t*a,c=Math.min(n,Math.max(1e-4,Math.acos(r.y/o)-e*a));this.camera.position.copy(i).addScaledVector(bo({az:l,el:Math.PI/2-c}),o),this.controls.update(),this.dirty=!0}setEyeCone(t,e=Ms.fov){let i=this.robot.userData.cone;if(t&&i.userData.fov!==e){i.geometry.dispose();let n=Math.min(170,Math.max(10,e))*Math.PI/180;i.geometry=new Gi(1.2,32,-Math.PI/2-n/2,n),i.userData.fov=e}i.material.color.set(this.theme?.accent??"#03a9f4"),i.visible=t,this.dirty=!0}drawEye(t,{fov:e=Ms.fov,height:i=Ms.height,tilt:n=Ms.tilt,walls:r=!1,picture:o=!1}={}){let a=t.canvas;t.clearRect(0,0,a.width,a.height);let l=this.renderer,c=l.domElement,u=c.width,d=c.height;if(!this.robot.visible||!this.xf||!u||!d)return!1;let h=a.width/a.height,f=Math.min(u,d*h),p=f/h,_=Math.atan(Math.tan(e*Math.PI/360)/h),m=this._eye??=new Se(60,1,.03,40);m.fov=2*Math.atan(Math.tan(_)*d/p)*180/Math.PI,m.aspect=u/d,m.updateProjectionMatrix();let g=this.robot.position,y=Math.sin(this.robot.rotation.y),S=Math.cos(this.robot.rotation.y);if(m.position.set(g.x+y*bs,g.y+i,g.z+S*bs),m.lookAt(m.position.x+y,m.position.y-Math.tan(n*Math.PI/180),m.position.z+S),this._cutHouse(!0),o){let b=[this.robot,this.labelGroup,this.marginGroup].filter(R=>R.visible);return b.forEach(R=>{R.visible=!1}),l.render(this.scene,m),b.forEach(R=>{R.visible=!0}),t.drawImage(c,(u-f)/2,(d-p)/2,f,p,0,0,a.width,a.height),this._cutHouse(),l.render(this.scene,this.camera),!0}let v=new Map(this.scene.children.map(b=>[b,b.visible])),T=b=>this.scene.children.forEach(R=>{R.visible=v.get(R)&&(R.isLight||b.includes(R))}),E=this.thingGroup.children.filter(b=>b.userData.solid&&b.visible),x=l.autoClear;return l.autoClear=!1,l.clear(),T([this.mapGroup,this.modelGroup]),this.scene.overrideMaterial=r?null:this._eyeDepth??=new Kt({colorWrite:!1,polygonOffset:!0,polygonOffsetFactor:2,polygonOffsetUnits:2}),l.render(this.scene,m),this.scene.overrideMaterial=null,T([this.restrictGroup,this.thingGroup,this.marginGroup,this.zoneGroup,this.stuckGroup,this.path].filter(Boolean)),E.forEach(b=>{b.visible=!1}),l.render(this.scene,m),E.forEach(b=>{b.visible=!0}),v.forEach((b,R)=>{R.visible=b}),l.autoClear=x,t.save(),r&&(t.globalAlpha=.6),t.drawImage(c,(u-f)/2,(d-p)/2,f,p,0,0,a.width,a.height),t.restore(),this._cutHouse(),l.render(this.scene,this.camera),this._eyeNames(t,m,b=>[((b.x+1)/2*u-(u-f)/2)*(a.width/f),((1-b.y)/2*d-(d-p)/2)*(a.height/p)]),!0}_eyeNames(t,e,i){let n=t.canvas,r=new N,o=n.width/640,a=performance.now(),l=[this.mapGroup,this.modelGroup].filter(d=>d.visible),c=this._eyeRay??=new sr;t.save(),t.font=`600 ${Math.round(24*o)}px system-ui, -apple-system, sans-serif`,t.textAlign="center",t.textBaseline="middle";let u=new N;for(let d of this.thingGroup.children){if(!d.isCSS2DObject)continue;u.copy(d.position).setY(this.xf.floor+kv);let h=u.distanceTo(e.position);if(r.copy(u).project(e),h>Fv||r.z>1||Math.abs(r.x)>1||Math.abs(r.y)>1)continue;let f=d.userData.eyeSeen;if((!f||a-f.at>Bv)&&(c.set(e.position,u.clone().sub(e.position).normalize()),c.far=h-.15,d.userData.eyeSeen={at:a,hidden:l.length>0&&c.intersectObjects(l,!0).length>0}),d.userData.eyeSeen.hidden)continue;let p=this.showMargins?this.marginOf?.get(d.userData.obstacle):null,_=d.element.textContent+(p!=null?` \xB7 ${Math.round(p/10)} cm`:""),m=d.element.dataset.warn==="true",g=t.measureText(_).width+26*o,y=36*o,[S,v]=i(r);S=Math.min(n.width-g/2,Math.max(g/2,S)),v=Math.min(n.height-y/2,Math.max(y/2+44*o,v-y)),t.globalAlpha=d.element.dataset.ignored==="true"?.55:.92,t.fillStyle=m?this.theme?.error??"#db4437":this.theme?.warning??"#ffa600",t.beginPath(),t.roundRect(S-g/2,v-y/2,g,y,y/2),t.fill(),t.globalAlpha=1,t.fillStyle="#fff",t.fillText(_,S,v+o)}t.restore()}zoom(t){this.tween=null;let e=this.camera.position.clone().sub(this.controls.target),i=Math.min(this.controls.maxDistance,Math.max(this.controls.minDistance,e.length()/t));this.camera.position.copy(this.controls.target).add(e.setLength(i)),this.controls.update(),this.settling=!0,this.dirty=!0}_tap(t){let e=this._down;if(this._down=null,!e||Math.hypot(t.clientX-e[0],t.clientY-e[1])>6||!this.map?.grid)return;let i=this.labelGroup.children.find(({element:o})=>{let a=o.getBoundingClientRect();return t.clientX>=a.left&&t.clientX<=a.right&&t.clientY>=a.top&&t.clientY<=a.bottom}),n=this.thingGroup.children.find(o=>o.isCSS2DObject&&o.userData.obstacle&&(()=>{let a=o.element.getBoundingClientRect();return t.clientX>=a.left&&t.clientX<=a.right&&t.clientY>=a.top&&t.clientY<=a.bottom})());if(n&&!this.pointMode){this.onObstacleTap?.(n.userData.obstacle);return}if(this.pointMode){let o=this._floorAt(t);o&&this.onPoint?.(o.map(Math.round));return}if(i){this.onRoomTap?.(i.userData.id);return}let r=this._floorAt(t);r&&this.onRoomTap?.($n(this.map,...r))}_floorAt(t){if(!this.xf)return null;let e=this.renderer.domElement.getBoundingClientRect(),i=new St((t.clientX-e.left)/e.width*2-1,-((t.clientY-e.top)/e.height)*2+1);this.raycaster.setFromCamera(i,this.camera);let n=this.raycaster.ray.intersectPlane(new ke(Le(0,1,0),-this.xf.floor),Le(0,0,0));return n?this.xf.toMap(n.x,n.z):null}setZoneMode(t){this._dropCorner(),this.zoneMode=t,this.controls.enableRotate=!t,this._fingers(),this.renderer.domElement.style.cursor=t?"crosshair":"",t||this.setZones([]),this._drawCursor()}setRestrictMode(t){this.corner=null,this.restrictMode=t,this.controls.enableRotate=!t,this._fingers(),this.renderer.domElement.style.cursor=t?"crosshair":"",this._showDraft(null),this._drawCursor()}setRestrictions(t,e=null){this.restrictDraft=t,this.restrictPicked=e,this._buildRestrictions()}_restrictUp(t){let e=this._zoneFrom,i=this._floorAt(t),n=this._down;if(this._zoneFrom=null,this._down=null,this._showDraft(null),!e||!i)return;n&&Math.hypot(t.clientX-n[0],t.clientY-n[1])<=6?this.onRestrictTap?.(i.map(Math.round)):this._drawn(e,i)}_drawn(t,e){if(this.restrictMode==="wall")return Math.hypot(e[0]-t[0],e[1]-t[1])<pu?!1:(this.onRestriction?.("wall",[...t,...e].map(Math.round)),!0);let i=Mo(t,e);return i[2]-i[0]<pu||i[3]-i[1]<pu?!1:(this.restrictMode?this.onRestriction?.(this.restrictMode,i):this.onZone?.(i),!0)}get drawing(){return!!(this.zoneMode||this.restrictMode||this.pointMode)}focus(){this.renderer.domElement.focus({preventScroll:!0})}_keys(t){t||this._dropCorner(),this.keyed=t,this.renderer.domElement.dataset.keys=String(t),this._drawCursor()}_key({key:t,shiftKey:e}){if(t==="Escape")return this._dropCorner();if(t==="+"||t==="="||t==="-"||t==="_")return this.zoom(t==="+"||t==="="?Rp:1/Rp),!0;let i=zv[t];if(this.drawing){if(this.keyed||this._keys(!0),i)this._moveCursor(i,e?Vv:Hv);else if(t==="Enter"||t===" ")this._set();else return!1;return!0}if(!i)return!1;if(this._still(),this.tween=null,this._letGo(),e)this._tilt(-i[0]*Ip,i[1]*Ip);else{let n=this.camera.position.clone().sub(this.controls.target);this._shift(this._across(i).multiplyScalar(n.length()*Gv))}return this.settling=!0,!0}_across([t,e]){let i=this.camera.position.clone().sub(this.controls.target),n=Math.atan2(i.x,i.z);return Le(t*Math.cos(n)-e*Math.sin(n),0,-t*Math.sin(n)-e*Math.cos(n))}_shift(t){let{target:e}=this.controls,i=this._bounds().expandByScalar(1),n=e.clone().add(t);i.isEmpty()||t.add(n.clone().clamp(i.min,i.max).sub(n).setY(0)),this.camera.position.add(t),e.add(t),this.controls.update(),this.dirty=!0}_moveCursor(t,e){if(this.cursor||this._centreCursor(),!this.cursor)return;let[i,n]=this.xf.point(...this.cursor),r=this._across([1,0]),[o,a]=this.xf.toMap(i+r.x,n+r.z).map((f,p)=>f-this.cursor[p]),[l,c]=Math.abs(o)>=Math.abs(a)?[Math.sign(o),0]:[0,Math.sign(a)],[u,d]=t[0]?[l*t[0],c*t[0]]:[-c*t[1],l*t[1]];this._putCursor([this.cursor[0]+u*e,this.cursor[1]+d*e]);let h=this._spot(this.cursor).project(this.camera);if(!this.tween&&Math.max(Math.abs(h.x),Math.abs(h.y))>.85){let f=this._spot(this.cursor).sub(this.controls.target).setY(0);this._glideTo(this.camera.position.clone().add(f),this.controls.target.clone().add(f))}this.onCursor?.({at:this.cursor,corner:this.corner})}_spot(t){let[e,i]=this.xf.point(...t);return Le(e,this.xf.floor,i)}_centreCursor(){this.xf&&this.map?.grid&&this._putCursor(this.xf.toMap(this.controls.target.x,this.controls.target.z))}_putCursor(t){let{left:e,top:i,size:n,width:r,height:o}=this.map.grid,a=[[e,r],[i,o]];this.cursor=t.map((l,c)=>Math.min(a[c][0]+a[c][1]*n,Math.max(a[c][0],Math.round(l/50)*50))),this.corner&&this.restrictMode?this._showDraft(this.restrictMode==="wall"?[...this.corner,...this.cursor]:Mo(this.corner,this.cursor)):this.corner&&this.showZone(Mo(this.corner,this.cursor)),this._drawCursor()}_set(){if(this.cursor||this._centreCursor(),!this.cursor)return;let{cursor:t,corner:e}=this;this.pointMode?this.onPoint?.(t.map(Math.round)):e?this.restrictMode&&e[0]===t[0]&&e[1]===t[1]?(this._dropCorner(),this.onRestrictTap?.(t.map(Math.round))):(this.corner=null,this._drawn(e,t)||(this.corner=e),this._drawCursor()):(this.corner=t,this._drawCursor(),this.onCursor?.({at:t,corner:t}))}_dropCorner(){return this.corner?(this.corner=null,this.restrictMode?this._showDraft(null):this.showZone(null),this._drawCursor(),!0):!1}_drawCursor(){if(hi(this.cursorGroup),this.dirty=!0,this.keyed&&this.drawing&&!this.cursor&&this._centreCursor(),!this.keyed||!this.drawing||!this.cursor||!this.theme||this.cursorGroup.children.length)return;let t=(e,i,n)=>{let r=new Dt(e,new Kt({color:this.theme.fg,transparent:!0,depthWrite:!1,depthTest:!1}));r.rotation.x=-Math.PI/2,r.position.copy(this._spot(i)).setY(this.xf.floor+n),r.renderOrder=12,this.cursorGroup.add(r)};t(new Wi(.17,.2,40),this.cursor,ui*3),t(new Un(.5,.025),this.cursor,ui*3),t(new Un(.025,.5),this.cursor,ui*3),this.corner&&t(new Gi(.07,24),this.corner,ui*3)}_showDraft(t){if(hi(this.draftGroup),t&&this.xf&&this.theme){let e=this.restrictMode,i=e==="wall"?{walls:[t],no_go:[],no_mop:[]}:{walls:[],no_go:[],no_mop:[],[e]:[Vl(t)]};this._drawRestrictions(this.draftGroup,i,null)}this.dirty=!0}setPointMode(t){this.pointMode=t,this.renderer.domElement.style.cursor=t?"crosshair":"",t||this.showPoint(null),this._drawCursor()}showPoint(t){this.point=t,this.showZone(null)}setZones(t){this.zones=t??[],this.showZone(null)}showZone(t){if(hi(this.zoneGroup),this.xf&&this.theme){let e=this.xf.floor+ui*2.5;for(let[i,n,r,o]of t?[...this.zones,t]:this.zones){let a=[[i,n],[r,n],[r,o],[i,o]].map(([u,d])=>{let[h,f]=this.xf.point(u,d);return Le(h,e,f)}),l=new Dt(new se().setFromPoints([a[0],a[1],a[2],a[0],a[2],a[3]]),new Kt({color:this.theme.accent,transparent:!0,opacity:.25,depthWrite:!1,side:$e})),c=new Vi(new se().setFromPoints([a[0],a[1],a[1],a[2],a[2],a[3],a[3],a[0]]),new Hi({color:this.theme.accent}));this.zoneGroup.add(l,c)}if(this.point){let[i,n]=this.xf.point(...this.point);for(let[r,o,a]of[[0,.07,1],[.22,.27,.9],[.27,.5,.18]]){let l=new Dt(r?new Wi(r,o,48):new Gi(o,32),new Kt({color:this.theme.accent,transparent:!0,opacity:a,depthWrite:!1}));l.rotation.x=-Math.PI/2,l.position.set(i,e,n),this.zoneGroup.add(l)}}}this.dirty=!0}start(){if(this.running)return;this.running=!0,this.dirty=!0;let t=()=>{this.running&&(this.raf=requestAnimationFrame(t),this._frame())};t()}stop(){this.running=!1,cancelAnimationFrame(this.raf)}dispose(){this.disposed=!0,this.stop(),this.ro.disconnect(),this.container.removeEventListener("wheel",this._onWheel,{capture:!0}),this.renderer.domElement.removeEventListener("pointerdown",this._onDown),this.renderer.domElement.removeEventListener("pointermove",this._onMove),this.renderer.domElement.removeEventListener("pointerup",this._onUp),this.renderer.domElement.removeEventListener("focus",this._onFocus),this.renderer.domElement.removeEventListener("blur",this._onBlur),this.renderer.domElement.removeEventListener("keydown",this._onKey),this.fingers.dispose(),this.controls.dispose(),this.effects.dispose(),this.sight.dispose(),this.scene.traverse(t=>{t.geometry?.dispose(),t.material&&[].concat(t.material).forEach(_u)}),hi(this.labelGroup),this.renderer.dispose(),this.renderer.forceContextLoss(),this.renderer.domElement.remove(),this.labels.domElement.remove()}_resize(){let t=this.container.clientWidth,e=this.container.clientHeight;!t||!e||(this.renderer.setSize(t,e),this.labels.setSize(t,e),this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this.framed&&!this.follow&&!this.kept?this.setView(this.view,!0):this._lens(!0),this.dirty=!0)}_frame(){let t=performance.now(),e=Math.min(.25,(t-(this.lastFrame??t))/1e3),i=this.fingers.step(),n=this.calm.matches;for(this.controls.enableDamping=!n;this.glide&&t-this.glide.t0>=this.glide.dur&&this.queue.length;){let d=this.glide.t0+this.glide.dur;this._placeRobot(this.glide.to),this.glide=null,this._nextGlide(d)}if(!this.glide&&this.queue.length&&this._nextGlide(t),this.glide){let d=this.glide,h=Math.min(1,(t-d.t0)/d.dur);if(h>=1)this._placeRobot(d.to),this.glide=null;else if(d.points.length>2){let f=Fu(d.points,h),p=this.robot.userData.pose.h,_=((f.dir??d.to.h)-p)%(2*Math.PI);_>Math.PI&&(_-=2*Math.PI),_<-Math.PI&&(_+=2*Math.PI),this._placeRobot({x:f.x,z:f.z,h:p+_*Nv})}else this._placeRobot({x:d.from.x+(d.to.x-d.from.x)*h,z:d.from.z+(d.to.z-d.from.z)*h,h:d.from.h+d.dh*h});i=!0,this._revealPath()}if(this.tween){let d=this.tween,h=Math.min(1,(t-d.t0)/d.dur),f=Wv(h);this.camera.position.lerpVectors(d.fromPos,d.pos,f),this.controls.target.lerpVectors(d.fromTarget,d.target,f),h>=1&&(this.tween=null,this.onArrived?.()),i=!0}else if(this.follow&&this.robot.visible){let d=this.robot.position.clone().sub(this.controls.target).multiplyScalar(.08);d.lengthSq()>1e-8&&(this.controls.target.add(d),this.camera.position.add(d),i=!0),this._turnWithRoom(t,e)&&(i=!0)}this.framed&&!this.tween&&!this.handling&&this.sight.waiting(t)&&this._look();let r=this.robot.userData.cleaning,{ring:o,brushes:a,mops:l}=this.robot.userData;o.visible=!!r;let c=this.map?.path?.at(-1)?.mode??"vacuum",u=Math.min(.1,(t-(this.lastFrame??t))/1e3);if(this.lastFrame=t,l.forEach(d=>{d.visible=c!=="vacuum"}),r&&!n&&(c!=="mop"&&a.forEach((d,h)=>{d.rotation.y+=(h?-1:1)*Ov*u}),c!=="vacuum"&&l.forEach((d,h)=>{d.rotation.y+=(h?-1:1)*Uv*u})),r){let d=n?0:t/1600%1;o.scale.setScalar(1+d*1.6),o.material.opacity=.55*(1-d),i||=!n}this.effects.frame(t)&&(i=!0),this.controls.update()?i=!0:this.settling&&!this.handling&&!this.tween&&(this.settling=!1,this.follow||(this.kept=this.cameraAt(),this.onCamera?.(this.kept))),!(!i&&!this.dirty)&&(this.dirty=!1,this.renderer.render(this.scene,this.camera),this.labels.render(this.scene,this.camera),this._declutter())}_declutter(){let t=i=>i.style.display!=="none",e=this.labelGroup.children.map(i=>i.element).filter(t).map(i=>i.getBoundingClientRect());for(let i of this.thingGroup.children){if(!i.isCSS2DObject)continue;let n=i.element;if(n.style.translate="",!t(n))continue;let r=n.getBoundingClientRect(),o=0;for(let a=!0;a;){a=!1;for(let l of e)r.left<l.right&&r.right>l.left&&r.top-o<l.bottom&&r.bottom-o>l.top&&(o=r.bottom-l.top+2,a=!0)}o&&(n.style.translate=`0 ${-o}px`),e.push(new DOMRect(r.x,r.y-o,r.width,r.height))}}};function Vl([s,t,e,i]){return[[s,t],[e,t],[e,i],[s,i]]}function Mo([s,t],[e,i]){return[Math.min(s,e),Math.min(t,i),Math.max(s,e),Math.max(t,i)].map(Math.round)}function Qv(){let s=new ie,t=new Dt(new On(bs,bs,.085,48),new we({color:"#f4f5f7",roughness:.45,metalness:.05}));t.position.y=.0425+.01;let e=new Dt(new On(.045,.045,.03,32),new we({color:"#2b2e33",roughness:.4}));e.position.set(0,.11,-.03);let i=new Dt(new Ke(.16,.02,.03),new Kt({color:"#03a9f4"}));i.position.set(0,.1,.14);let n=new Dt(new Wi(bs+.02,bs+.05,48),new Kt({color:"#03a9f4",transparent:!0,depthWrite:!1}));n.rotation.x=-Math.PI/2,n.position.y=ui*2;let r=new Dt(t.geometry,new Kt({color:"#03a9f4",transparent:!0,opacity:.7,depthWrite:!1,depthFunc:Gs}));r.position.copy(t.position),r.renderOrder=10;let o=new Kt({color:"#5a5f68"}),a=[-1,1].map(u=>{let d=new ie;for(let h=0;h<3;h++){let f=new Dt(new Ke(.008,.004,.07),o);f.position.z=.035;let p=new ie;p.rotation.y=h*2*Math.PI/3,p.add(f),d.add(p)}return d.position.set(u*.11,.008,.11),d}),l=[-1,1].map(u=>{let d=new Dt(new On(.085,.085,.012,32),new we({color:"#8fa3b8",roughness:.9}));d.position.set(u*.085,.008,-.1);let h=new Dt(new Ke(.16,.013,.008),new Kt({color:"#6c7f93"}));return d.add(h),d.visible=!1,d}),c=new Dt(new Gi(1.2,2),new Kt({color:"#03a9f4",transparent:!0,opacity:.16,depthWrite:!1,side:$e}));return c.rotation.x=-Math.PI/2,c.position.set(0,ui*2.5,bs*.6),c.visible=!1,s.add(t,e,i,n,r,c,...a,...l),s.userData={body:t,mark:i,ring:n,ghost:r,cone:c,brushes:a,mops:l,cleaning:!1},s}var So=new Map;function tb(s){So.has(s)||(So.set(s,fetch(s).then(e=>{if(!e.ok)throw new Error(`${e.status} ${e.statusText}`);return e.arrayBuffer()})),So.get(s).catch(()=>So.delete(s)));let t=s.slice(0,s.lastIndexOf("/")+1);return So.get(s).then(e=>new Cl().parseAsync(e,t)).then(e=>e.scene)}function eb(s,t,e){return s.side=pi,s.clippingPlanes=[e],t<1&&(s.transparent=!0,s.opacity*=t,s.depthWrite=!1),s}function ib(s){let t={walls:new Map,furniture:new Map},e=new Map;for(let i of s){let{part:n}=i.userData,r=o=>(e.has(o)||e.set(o,n),t[n].has(o)||t[n].set(o,e.get(o)===n?o:o.clone()),t[n].get(o));i.material=Array.isArray(i.material)?i.material.map(r):r(i.material)}return Object.entries(t).flatMap(([i,n])=>[...n.values()].map(r=>[r,i]))}function _u(s){s.map?.dispose(),s.dispose()}function hi(s){s.traverse(t=>{t.isCSS2DObject&&t.element.remove(),t!==s&&(t.isInstancedMesh&&t.dispose(),t.geometry?.dispose(),t.material&&[].concat(t.material).forEach(_u))}),s.clear()}var gi="dreame_vacuum_3d",nb=["room_edits","ai","views"],Pp=1.4,Lp=s=>`dreame-vacuum-3d:camera:${s}`,wo={walls:s=>`dreame-vacuum-3d:walls:${s}`,furniture:s=>`dreame-vacuum-3d:furniture:${s}`},xu=s=>`dreame-vacuum-3d:homes:${s}`,Dp=s=>`dreame-vacuum-3d:labels:${s}`,Np=20,sb=5,Op=10,Up={charging:"\u26A1",smart_charging:"\u26A1",washing:"\u{1FAE7}",washing_paused:"\u{1FAE7}",clean_add_water:"\u{1FAE7}",returning_to_wash:"\u{1FAE7}",drying:"\u{1F4A8}",auto_emptying:"\u{1F5D1}\uFE0F",emptying:"\u{1F5D1}\uFE0F",returning_auto_empty:"\u{1F5D1}\uFE0F",paused:"\u23F8\uFE0F",error:"\u26A0\uFE0F"},Xl={start:"M8,5.14V19.14L19,12.14L8,5.14Z",pause:"M14,19H18V5H14M6,19H10V5H6V19Z",dock:"M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z",zone:"M3,3H9V5H5V9H3V3M15,3H21V9H19V5H15V3M3,15H5V19H9V21H3V15M19,15H21V21H15V19H19V15M8,8H16V16H8V8Z",point:"M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M3.05,13H1V11H3.05C3.5,6.83 6.83,3.5 11,3.05V1H13V3.05C17.17,3.5 20.5,6.83 20.95,11H23V13H20.95C20.5,17.17 17.17,20.5 13,20.95V23H11V20.95C6.83,20.5 3.5,17.17 3.05,13M12,5A7,7 0 0,0 5,12A7,7 0 0,0 12,19A7,7 0 0,0 19,12A7,7 0 0,0 12,5Z",settings:"M3,17V19H9V17H3M3,5V7H13V5H3M13,21V19H21V17H13V15H11V21H13M7,9V11H3V13H7V15H9V9H7M21,13V11H11V13H21M15,9H17V7H21V5H17V3H15V9Z",station:"M8,2H16A2,2 0 0,1 18,4V11.5H6V4A2,2 0 0,1 8,2M10,5V7H14V5H10M12,13A4.5,4.5 0 0,1 16.5,17.5A4.5,4.5 0 0,1 12,22A4.5,4.5 0 0,1 7.5,17.5A4.5,4.5 0 0,1 12,13Z",camera:"M17,10.5V7A1,1 0 0,0 16,6H4A1,1 0 0,0 3,7V17A1,1 0 0,0 4,18H16A1,1 0 0,0 17,17V13.5L21,17.5V6.5L17,10.5Z",restrict:"M12 2C17.5 2 22 6.5 22 12S17.5 22 12 22 2 17.5 2 12 6.5 2 12 2M12 4C10.1 4 8.4 4.6 7.1 5.7L18.3 16.9C19.3 15.5 20 13.8 20 12C20 7.6 16.4 4 12 4M16.9 18.3L5.7 7.1C4.6 8.4 4 10.1 4 12C4 16.4 7.6 20 12 20C13.9 20 15.6 19.4 16.9 18.3Z",plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",minus:"M19,13H5V11H19V13Z",walls:"M3,16H12V21H3V16M2,10H8V15H2V10M9,10H15V15H9V10M16,10H22V15H16V10M13,16H21V21H13V16M3,4H11V9H3V4M12,4H21V9H12V4Z",furniture:"M21 9V7C21 5.35 19.65 4 18 4H14C13.23 4 12.53 4.3 12 4.78C11.47 4.3 10.77 4 10 4H6C4.35 4 3 5.35 3 7V9C1.35 9 0 10.35 0 12V17C0 18.65 1.35 20 3 20V22H5V20H19V22H21V20C22.65 20 24 18.65 24 17V12C24 10.35 22.65 9 21 9M14 6H18C18.55 6 19 6.45 19 7V9.78C18.39 10.33 18 11.12 18 12V14H13V7C13 6.45 13.45 6 14 6M5 7C5 6.45 5.45 6 6 6H10C10.55 6 11 6.45 11 7V14H6V12C6 11.12 5.61 10.33 5 9.78V7M22 17C22 17.55 21.55 18 21 18H3C2.45 18 2 17.55 2 17V12C2 11.45 2.45 11 3 11S4 11.45 4 12V16H20V12C20 11.45 20.45 11 21 11S22 11.45 22 12V17Z",look:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",full:"M5,5H10V7H7V10H5V5M14,5H19V10H17V7H14V5M17,14H19V19H14V17H17V14M10,17V19H5V14H7V17H10Z",unfull:"M14,14H19V16H16V19H14V14M5,14H10V19H8V16H5V14M8,5H10V10H5V8H8V5M19,8V10H14V5H16V8H19Z",download:"M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z",pin:"M16,12V4H17V2H7V4H8V12L6,14V16H11.2V22H12.8V16H18V14L16,12M8.8,14L10,12.8V4H14V12.8L15.2,14H8.8Z",label:"M16,17H5V7H16L19.55,12M17.63,5.84C17.27,5.33 16.67,5 16,5H5A2,2 0 0,0 3,7V17A2,2 0 0,0 5,19H16C16.67,19 17.27,18.66 17.63,18.15L22,12L17.63,5.84Z",history:"M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3"},De=s=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${Xl[s]}"></path></svg>`,rb=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill-rule='evenodd' d='M12,2A10,10 0 1,0 12,22A10,10 0 1,0 12,2ZM10,8V16L16,12Z'/%3E%3C/svg%3E")`,Fp=[{key:"cleaning_mode",label:"mode"},{key:"suction_level",label:"suction",level:!0,off:["mopping"]},{key:"water_volume",label:"water",level:!0,off:["sweeping"]}],Bp=["mopping","sweeping_and_mopping","mopping_after_sweeping"],ob=[{key:"empty",label:"empty",icon:"\u{1F5D1}\uFE0F"},{key:"wash_mop",label:"wash",icon:"\u{1FAE7}",stop:"stop_washing",stopLabel:"stopWash",busy:["washing","washing_paused","clean_add_water"]},{key:"dry_mop",label:"dry",icon:"\u{1F4A8}",stop:"stop_drying",stopLabel:"stopDry",busy:["drying"]}],yu={en:{noEntity:'Set "entity" to a vacuum from Dreame Vacuum 3D.',waiting:"Waiting for the map\u2026",noMap:"This version of the integration does not send the map yet.",noDock:"Waiting for the robot to say where its dock is: the 3D model is placed by it\u2026",noWebgl:"This browser cannot draw 3D (WebGL).",modelError:"Could not load the 3D model, so this is the robot's own map. {error}",view3d:"3D",plan:"Plan",follow:"Follow",look:"Look closer",download:"Download the robot's floor plan (JSON)",downloadFrames:"Download the robot's floor plan and its camera's frames, for a 3D model (zip)",clean:"Clean {room}",cancel:"Cancel",close:"Close",started:"Cleaning {room}",failed:"Could not start: {error}",zoomIn:"Zoom in",zoomOut:"Zoom out",full:"Full screen",unfull:"Leave full screen",walls:"Wall height",furniture:"Furniture height",pin3d:"Show 3D like this",pinPlan:"Show Plan like this",unpin3d:"3D frames the whole house again",unpinPlan:"Plan frames the whole house again",labelsOn:"Show the rooms' names",labelsOff:"Hide the rooms' names",missing:"Not on the map: {rooms}",start:"Start",pause:"Pause",dock:"Back to the dock",commandFailed:"The robot did not take it: {error}",zone:"Draw zones to clean",drawZone:"Drag on the floor to draw a zone; draw more to clean them all",zoneSize:"Zone of {w} \xD7 {h} m",cleanZone:"Clean the zone",theZone:"the zone",zones:"{n} zones: {sizes}",cleanZones:"Clean {n} zones",theZones:"{n} zones",photoOf:"The robot's photo of the {thing}",cameraMargins:"The room it left around obstacles",passedAt:"It went by {cm} cm from it.",aiLooking:"Looking at the photo\u2026",aiPickUp:"to pick up",aiPetWaste:"a pet's mess",aiGoOver:"it can go over it",aiSeenHere:"Seen here {when}",aiUnder:"under furniture",aiFrameOf:"What the robot saw in {room}",restrict:"No-go zones and virtual walls",no_go:"No-go zone",no_mop:"No-mop zone",wall:"Virtual wall",drawRestrict:"Drag on the floor to draw a {kind}; tap one to delete it",count_no_go:["{n} no-go","{n} no-go"],count_no_mop:["{n} no-mop","{n} no-mop"],count_walls:["{n} wall","{n} walls"],restrictPicked:"{kind} picked",deleteIt:"Delete",save:"Save to the robot",saved:"Saved: the robot keeps to them now",undoChange:"Undo",saveFailed:"Could not save them: {error}",merge:"Merge them",mergeHow:"{a} and {b} become one room, {a}",split:"Split it",splitHow:"Draw a line across {room}, from wall to wall",splitHere:"Split {room}",editFailed:"The robot could not do it: {error}",undo:"Undo the last zone",maxZones:"At most {n} zones",rooms:"In this order: {rooms}",cleanRooms:"Clean {n} rooms",history:"Past cleanings",noHistory:"No cleanings yet",lastCleanings:"Last cleanings: tap one to watch it again",coverage:"Coverage",live:"Live",replaying:"Replaying {when}, \xD7{speed}",replayed:"Replayed {when}",otherMap:"That cleaning was on another map",noReplay:"Could not get that cleaning: {error}",emptyReplay:"The robot kept no path of that cleaning",whole:"the whole house",settings:"Cleaning settings",mode:"Mode",suction:"Suction",water:"Water",repeats:"Passes",nextCleaning:"The mode changes on the next cleaning",fitMop:"Fit the mop pads to mop",noSettings:"This robot has no cleaning settings to change",station:"Dock: empty the bin, wash or dry the mop",stationTitle:"The dock",empty:"Empty the dust bin",wash:"Wash the mop",stopWash:"Stop washing the mop",dry:"Dry the mop",stopDry:"Stop drying the mop",sending:"{action}\u2026",sent:"{action}: sent to the dock",point:"Pick a spot: clean around it or send the robot there",pickPoint:"Tap the floor to pick a spot",spotPicked:"A spot in {room}",spotFloor:"A spot on the floor",spot:"Clean around it",goHere:"Go here",theSpot:"around the spot",going:"On its way to the spot",ignore:"Ignore it",avoid:"Avoid it again",ignored:"{thing}: the robot goes over it",avoided:"{thing}: the robot avoids it",camera:"The robot's camera, live",cameraLive:"Live",cameraExpand:"Enlarge",cameraShrink:"Make smaller",cameraMarks:"What the robot knows, over the picture",cameraConnecting:"Connecting to the camera\u2026",cameraLost:"The camera stopped; trying again\u2026",cameraOff:"Turn on the live camera in the integration's options.",cameraNoStream:"The robot's camera isn't streaming: turn it on in Valetudo (Robot settings \u2192 Misc \u2192 Camera).",cameraNotValetudo:"Only a robot on Valetudo has a live camera.",roomNames:"The rooms' names",places:"Rooms, and what the robot found",mapKeys:"Map of the house. The arrows move it, with Shift they turn it; + and \u2212 zoom.",pointKeys:"The arrows move the cursor over the floor, with Shift in small steps. Enter picks the spot.",zoneKeys:"The arrows move the cursor over the floor, with Shift in small steps. Enter sets one corner, then the other.",wallKeys:"The arrows move the cursor over the floor, with Shift in small steps. Enter sets one end, then the other.",tapKeys:"Enter twice on the same spot picks what is there.",fromHere:"From here: {place}"},es:{noEntity:'Pon en "entity" una aspiradora de Dreame Vacuum 3D.',waiting:"Esperando al mapa\u2026",noMap:"Esta versi\xF3n de la integraci\xF3n a\xFAn no env\xEDa el mapa.",noDock:"Esperando a que el robot diga d\xF3nde est\xE1 su base: el modelo 3D se coloca con ella\u2026",noWebgl:"Este navegador no puede dibujar en 3D (WebGL).",modelError:"No se pudo cargar el modelo 3D: se ve el plano del robot. {error}",view3d:"3D",plan:"Plano",follow:"Seguir",look:"Ver de cerca",download:"Descargar el plano del robot (JSON)",downloadFrames:"Descargar el plano del robot y las fotos de su c\xE1mara, para un modelo 3D (zip)",clean:"Limpiar {room}",cancel:"Cancelar",close:"Cerrar",started:"Limpiando {room}",failed:"No se pudo empezar: {error}",zoomIn:"Acercar",zoomOut:"Alejar",full:"Pantalla completa",unfull:"Salir de pantalla completa",walls:"Altura de las paredes",furniture:"Altura de los muebles",pin3d:"Que el 3D se vea as\xED",pinPlan:"Que el plano se vea as\xED",unpin3d:"Que el 3D vuelva a mostrar toda la casa",unpinPlan:"Que el plano vuelva a mostrar toda la casa",labelsOn:"Mostrar los nombres de los cuartos",labelsOff:"Ocultar los nombres de los cuartos",missing:["No est\xE1 en el mapa: {rooms}","No est\xE1n en el mapa: {rooms}"],start:"Empezar",pause:"Pausar",dock:"Volver a la base",commandFailed:"El robot no lo acept\xF3: {error}",zone:"Dibujar zonas para limpiar",drawZone:"Arrastra sobre el suelo para dibujar una zona; dibuja m\xE1s para limpiarlas todas",zoneSize:"Zona de {w} \xD7 {h} m",cleanZone:"Limpiar la zona",theZone:"la zona",zones:"{n} zonas: {sizes}",cleanZones:"Limpiar {n} zonas",theZones:"{n} zonas",photoOf:"La foto que hizo el robot: {thing}",cameraMargins:"El espacio que deja alrededor de los obst\xE1culos",passedAt:"Pas\xF3 a {cm} cm.",aiLooking:"Mirando la foto\u2026",aiPickUp:"para recoger",aiPetWaste:"caca de mascota",aiGoOver:"puede pasar por encima",aiSeenHere:"Visto aqu\xED {when}",aiUnder:"bajo un mueble",aiFrameOf:"Lo que vio el robot en {room}",restrict:"Zonas prohibidas y paredes virtuales",no_go:"Zona prohibida",no_mop:"Zona sin fregar",wall:"Pared virtual",drawRestrict:"Arrastra en el suelo para dibujar: {kind}; toca una para borrarla",count_no_go:["{n} prohibida","{n} prohibidas"],count_no_mop:["{n} sin fregar","{n} sin fregar"],count_walls:["{n} pared","{n} paredes"],restrictPicked:"{kind} seleccionada",deleteIt:"Borrar",save:"Guardar en el robot",saved:"Guardado: el robot ya las respeta",undoChange:"Deshacer",saveFailed:"No se han podido guardar: {error}",merge:"Unirlas",mergeHow:"{a} y {b} pasan a ser una sola habitaci\xF3n, {a}",split:"Dividirla",splitHow:"Dibuja una l\xEDnea que cruce {room} de pared a pared",splitHere:"Dividir {room}",editFailed:"El robot no ha podido: {error}",undo:"Deshacer la \xFAltima zona",maxZones:"Como mucho {n} zonas",rooms:"En este orden: {rooms}",cleanRooms:"Limpiar {n} habitaciones",history:"Limpiezas anteriores",noHistory:"A\xFAn no hay limpiezas",lastCleanings:"\xDAltimas limpiezas: toca una para verla otra vez",coverage:"Cobertura",live:"En directo",replaying:"Repitiendo {when}, \xD7{speed}",replayed:"Repetida {when}",otherMap:"Esa limpieza fue en otro mapa",noReplay:"No se pudo traer esa limpieza: {error}",emptyReplay:"El robot no guard\xF3 el recorrido de esa limpieza",whole:"toda la casa",settings:"Ajustes de limpieza",mode:"Modo",suction:"Succi\xF3n",water:"Agua",repeats:"Pasadas",nextCleaning:"El modo cambia en la pr\xF3xima limpieza",fitMop:"Pon las mopas para fregar",noSettings:"Este robot no tiene ajustes de limpieza que cambiar",station:"Base: vaciar el dep\xF3sito, lavar o secar la mopa",stationTitle:"La base",empty:"Vaciar el dep\xF3sito",wash:"Lavar la mopa",stopWash:"Parar el lavado de la mopa",dry:"Secar la mopa",stopDry:"Parar el secado de la mopa",sending:"{action}\u2026",sent:"{action}: enviado a la base",point:"Elegir un punto: limpiar alrededor o mandar el robot all\xED",pickPoint:"Toca el suelo para elegir un punto",spotPicked:"Un punto en {room}",spotFloor:"Un punto del suelo",spot:"Limpiar alrededor",goHere:"Ir aqu\xED",theSpot:"alrededor del punto",going:"De camino al punto",ignore:"Ignorarlo",avoid:"Volver a evitarlo",ignored:"{thing}: el robot pasa por encima",avoided:"{thing}: el robot lo evita",camera:"La c\xE1mara del robot, en directo",cameraLive:"En directo",cameraExpand:"Agrandar",cameraShrink:"Reducir",cameraMarks:"Lo que sabe el robot, sobre la imagen",cameraConnecting:"Conectando con la c\xE1mara\u2026",cameraLost:"La c\xE1mara se ha cortado; reintentando\u2026",cameraOff:"Activa la c\xE1mara en directo en las opciones de la integraci\xF3n.",cameraNoStream:"La c\xE1mara del robot no est\xE1 emitiendo: act\xEDvala en Valetudo (Ajustes del robot \u2192 Varios \u2192 C\xE1mara).",cameraNotValetudo:"Solo un robot con Valetudo tiene c\xE1mara en directo.",roomNames:"Los nombres de los cuartos",places:"Cuartos, y lo que ha encontrado el robot",mapKeys:"Mapa de la casa. Las flechas lo mueven, con May\xFAs lo giran; + y \u2212 acercan y alejan.",pointKeys:"Las flechas mueven el cursor por el suelo, con May\xFAs a pasos cortos. Intro elige el punto.",zoneKeys:"Las flechas mueven el cursor por el suelo, con May\xFAs a pasos cortos. Intro marca una esquina y despu\xE9s la otra.",wallKeys:"Las flechas mueven el cursor por el suelo, con May\xFAs a pasos cortos. Intro marca un extremo y despu\xE9s el otro.",tapKeys:"Intro dos veces en el mismo sitio elige lo que haya ah\xED.",fromHere:"Desde aqu\xED: {place}"}},ab=`
  /* Every colour comes from the Home Assistant theme: a surface, two neutral fills, a tint of the accent and a glass for
     what floats over the map. */
  :host { display: block;
    --dv-surface: var(--ha-card-background, var(--card-background-color, #fff));
    --dv-fill: color-mix(in srgb, var(--primary-text-color) 7%, transparent);
    --dv-fill-hover: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
    --dv-tonal: color-mix(in srgb, var(--primary-color) 16%, transparent);
    --dv-glass: color-mix(in srgb, var(--dv-surface) 80%, transparent);
    /* The accent, the red and the softer text as they can be read: the card works them out from the theme (readableColors). */
    --dv-accent: var(--primary-color); --dv-accent-text: var(--primary-color); --dv-soft: var(--secondary-text-color);
    --dv-error: var(--error-color, #db4437); --dv-error-text: var(--error-color, #db4437);
    --dv-ease: cubic-bezier(.2, .8, .2, 1); --dv-play: ${rb}; }
  ha-card { overflow: hidden; }
  /* Full screen: a popover over the whole page, whatever the dashboard puts around the card. The map takes the height the
     header, the drawer and the routines leave, and never less than a low card's. */
  ha-card[data-full] { position: fixed; inset: 0; z-index: 9; display: flex; flex-direction: column; box-sizing: border-box;
    width: auto; height: auto; max-width: none; max-height: none; margin: 0; border: 0; border-radius: 0; transition: none;
    color: var(--primary-text-color); background: var(--dv-surface); touch-action: none;
    padding: var(--safe-area-inset-top, env(safe-area-inset-top, 0px)) var(--safe-area-inset-right, env(safe-area-inset-right, 0px))
      var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)) var(--safe-area-inset-left, env(safe-area-inset-left, 0px)); }
  ha-card[data-full]::backdrop { background: var(--primary-background-color, #fff); }   /* under a see-through card */
  ha-card[data-full] > :is(.head, .note) { flex: none; }
  ha-card[data-full] > .viewport { flex: 1 0 200px; height: auto !important; }
  ha-card[data-full] > :is(.panel, .routines) { flex: 0 1 auto; max-height: 50%; box-sizing: border-box; overflow-y: auto;
    overscroll-behavior: contain; touch-action: pan-y; }
  /* A phone lying down: an open drawer needs the routines' height. */
  @media (max-height: 500px) { ha-card[data-full] > .panel:not([hidden]) ~ .routines { display: none; } }
  button { -webkit-tap-highlight-color: transparent; }
  :is(button, input, canvas, .panel):focus-visible { outline: 2px solid var(--dv-accent-text); outline-offset: 2px; }
  :is(canvas, .panel):focus-visible { outline-offset: -3px; }
  :is(canvas, .panel):focus:not(:focus-visible) { outline: none; }
  [hidden] { display: none !important; }
  .said { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }   /* for screen readers */

  /* The header: who and how it is on the left, what to tell it on the right. */
  .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 12px 12px 16px; min-height: 40px; }
  .about { display: grid; gap: 2px; min-width: 0; }
  .title { font-size: 16px; font-weight: 500; line-height: 1.3; color: var(--primary-text-color); min-width: 0; overflow: hidden;
    text-overflow: ellipsis; white-space: nowrap; }
  /* On a narrow card what it is doing ends in an ellipsis; the battery always shows. */
  .chip { display: flex; align-items: center; min-width: 0; white-space: nowrap; font-size: 13px; line-height: 1.4;
    color: var(--dv-soft); font-variant-numeric: tabular-nums; }
  .chip[hidden] { display: none; }
  .chip .what { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .chip .bat { flex: none; }
  .chip .bat:empty { display: none; }
  .chip .what:not(:empty) + .bat::before { content: "\xB7"; margin: 0 .4em; }
  .chip::before { content: ""; flex: none; margin-right: 7px; width: 8px; height: 8px; border-radius: 50%;
    background: var(--dv-soft); opacity: .6; }
  .chip[data-active="true"]::before { background: var(--primary-color); opacity: 1; animation: dv-pulse 2s ease-out infinite; }
  .chip[data-warn="true"] { color: var(--dv-error-text); }
  .chip[data-warn="true"]::before { background: var(--error-color, #db4437); opacity: 1; animation: none; }
  @keyframes dv-pulse { from { box-shadow: 0 0 0 0 color-mix(in srgb, var(--primary-color) 55%, transparent); }
    70%, to { box-shadow: 0 0 0 6px transparent; } }
  .ctl { display: flex; gap: 8px; flex: none; }
  .ctl button { display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 50%; cursor: pointer;
    color: var(--primary-text-color); background: var(--dv-fill); transition: background-color .15s, transform .15s var(--dv-ease); }
  .ctl button:hover { background: var(--dv-fill-hover); }
  /* Start or pause is the one thing most people come for: the filled button. */
  .ctl [data-cmd="toggle"] { color: var(--text-primary-color, #fff); background: var(--dv-accent); }
  .ctl [data-cmd="toggle"]:hover { background: color-mix(in srgb, var(--dv-accent) 88%, #000); }
  .ctl button:active { transform: scale(.94); }
  .ctl button:disabled { color: var(--disabled-text-color, #bdbdbd); cursor: default; background: var(--dv-fill); transform: none; }
  .ctl svg { width: 22px; height: 22px; fill: currentColor; }

  /* The map, and what floats over it. */
  .viewport { position: relative; border-top: 1px solid var(--divider-color); overflow: hidden;
    container: dv-map / size; --cam-bottom: 10px; --cam-width: 44cqw; }
  .viewport canvas { display: block; }
  .labels { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
  .room { font-size: 11px; font-weight: 500; line-height: 1.3; padding: 3px 8px; border-radius: 999px; white-space: nowrap;
    color: var(--primary-text-color); background: var(--dv-glass); box-shadow: 0 1px 3px rgba(0, 0, 0, .18); }
  .room[data-current="true"] { color: var(--text-primary-color, #fff); background: var(--dv-accent); }
  .thing { font-size: 11px; font-weight: 500; line-height: 1.3; padding: 3px 8px; border-radius: 999px; white-space: nowrap; color: #1a1a1a;
    background: color-mix(in srgb, var(--warning-color, #ffa600) 85%, white); box-shadow: 0 1px 3px rgba(0, 0, 0, .3); }
  .thing[data-warn="true"] { color: #fff; background: var(--dv-error); }
  .thing[data-ignored="true"] { opacity: .55; text-decoration: line-through; }
  /* How close the robot went (camera.margins): under the obstacle's own tag, in the ring's colour. */
  .thing.margin { margin-top: 24px; padding: 1px 7px; color: var(--dv-accent-text); background: var(--card-background-color, #fff);
    border: 1.5px solid currentColor; box-shadow: none; pointer-events: none; }
  .badge[data-warn="false"] { color: var(--primary-text-color); background: color-mix(in srgb, var(--dv-surface) 92%, transparent); }
  .status { position: absolute; inset: 0; z-index: 3; display: grid; place-content: center; justify-items: center; gap: 12px; padding: 24px;
    text-align: center; font-size: 14px; line-height: 1.4; color: var(--dv-soft);
    background: color-mix(in srgb, var(--dv-surface) 86%, transparent); }
  .status[data-wait="true"]::before { content: ""; width: 28px; height: 28px; border-radius: 50%; border: 3px solid var(--dv-fill-hover);
    border-top-color: var(--primary-color); animation: dv-spin .9s linear infinite; }
  @keyframes dv-spin { to { transform: rotate(1turn); } }
  .seg { position: absolute; z-index: 2; display: flex; gap: 2px; padding: 4px; border-radius: 14px; box-sizing: border-box;
    border: 1px solid var(--divider-color); background: var(--dv-glass); backdrop-filter: blur(12px) saturate(1.4);
    -webkit-backdrop-filter: blur(12px) saturate(1.4); box-shadow: 0 2px 8px rgba(0, 0, 0, .12); }
  .seg button { position: relative; display: grid; place-items: center; font: inherit; font-size: 13px; font-weight: 500; line-height: 1;
    color: var(--primary-text-color); background: none; border: 0; border-radius: 10px; padding: 0 12px; min-height: 36px; min-width: 36px;
    cursor: pointer; transition: background-color .15s, color .15s; }
  .seg button:hover { background: var(--dv-fill-hover); }
  .seg button[aria-pressed="true"] { color: var(--text-primary-color, #fff); background: var(--dv-accent); }
  .seg svg { width: 20px; height: 20px; fill: currentColor; }
  .views { top: 10px; right: 10px; }
  /* The model's walls and its furniture, lowered from full height down to the floor: sliders standing under the views, up is taller. */
  .heights { top: 64px; right: 10px; padding: 10px 4px 8px; height: min(186px, calc(100% - 74px)); }
  .heights label { display: flex; flex-direction: column; align-items: center; gap: 6px; height: 100%; color: var(--dv-soft); }
  .heights label[hidden] { display: none; }
  .heights svg { width: 18px; height: 18px; flex: none; }
  .heights input { writing-mode: vertical-lr; direction: rtl; width: 28px; flex: 1; min-height: 0; margin: 0;
    accent-color: var(--primary-color); cursor: pointer; }
  /* The tools, down the left: what to do on the map. On a low card they go on in another column, over the zoom's bar. */
  .tools { --tool: 40px; top: 10px; left: 10px; display: grid; grid-auto-flow: column; grid-template-rows: repeat(auto-fit, var(--tool));
    max-height: calc(100% - 76px); }
  .tools button { padding: 0; width: 40px; min-height: 0; }
  /* Moving about the map: small, under the tools, away from the dock (most docks sit by a wall, not under the tools). */
  .zoom { bottom: 10px; left: 10px; }
  .zoom button { padding: 0; width: 36px; color: var(--dv-soft); }
  .zoom button:hover { color: var(--primary-text-color); }
  /* The pin and the names: on, coloured, and their tip still says what a press does. */
  .zoom button[aria-pressed="true"] { color: var(--dv-accent-text); background: var(--dv-tonal); }
  /* What a tool is for, beside it: for a mouse over it or the keyboard on it. */
  .tools button::after, .zoom button::after { content: attr(aria-label); position: absolute; top: 50%; z-index: 1; width: max-content;
    max-width: 200px; padding: 6px 10px; border-radius: 8px; font-size: 12px; font-weight: 500; line-height: 1.35; text-align: left;
    color: var(--dv-surface); background: var(--primary-text-color); box-shadow: 0 2px 8px rgba(0, 0, 0, .2);
    pointer-events: none; opacity: 0; visibility: hidden; transform: translateY(-50%); transition: opacity .12s .25s, visibility 0s .25s; }
  .tools button::after { left: calc(100% + 12px); }
  .zoom button::after { top: auto; bottom: calc(100% + 12px); left: 0; transform: none; }
  .seg button[aria-pressed="true"]::after { display: none; }   /* its drawer says it now */
  .zoom button[aria-pressed]::after { display: block; content: attr(data-tip); }
  .tools button:focus-visible::after, .zoom button:focus-visible::after { opacity: 1; visibility: visible; }
  @media (hover: hover) { .tools button:hover::after, .zoom button:hover::after { opacity: 1; visibility: visible; } }
  :is(.tools, .zoom):is(:hover, :has(:focus-visible)) { z-index: 5; }   /* over the camera's window */

  /* The robot's camera: a window in the corner the other buttons leave free, never up to the views, or the whole map when enlarged. */
  .cam { position: absolute; right: 10px; bottom: var(--cam-bottom); z-index: 4; box-sizing: border-box; aspect-ratio: 4 / 3; overflow: hidden;
    width: min(44%, 340px); width: min(var(--cam-width), 340px, (100cqh - 64px - var(--cam-bottom)) * 4 / 3);
    border-radius: 12px; border: 1px solid var(--divider-color); background: #000; box-shadow: 0 4px 16px rgba(0, 0, 0, .3);
    transition: width .2s var(--dv-ease); }
  .cam[data-expanded="true"] { inset: 10px; width: auto; aspect-ratio: auto; }
  .viewport .cam canvas { width: 100%; height: 100%; object-fit: contain; }
  .viewport .cam canvas.cam-marks { position: absolute; inset: 0; pointer-events: none; }
  .cam-msg { position: absolute; inset: 0; display: grid; place-content: center; padding: 12px; text-align: center; font-size: 12px;
    line-height: 1.4; color: #fff; background: rgba(0, 0, 0, .55); }
  .cam-bar { position: absolute; top: 6px; left: 6px; right: 6px; display: flex; align-items: center; gap: 4px; }
  .cam-live { margin-right: auto; min-width: 0; overflow: hidden; display: flex; white-space: nowrap; align-items: center; gap: 5px; padding: 2px 8px; border-radius: 999px; font-size: 11px;
    font-weight: 600; color: #fff; background: rgba(0, 0, 0, .5); }
  .cam-live::before { content: ""; flex: none; width: 7px; height: 7px; border-radius: 50%; background: #9e9e9e; }
  .cam[data-state="live"] .cam-live::before { background: #e53935; animation: dv-blink 1.6s ease-in-out infinite; }
  @keyframes dv-blink { 50% { opacity: .35; } }
  .cam-bar button { flex: none; display: grid; place-items: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: 50%; font-size: 14px;
    line-height: 1; cursor: pointer; color: #fff; background: rgba(0, 0, 0, .5); }
  .cam-bar button:hover { background: rgba(0, 0, 0, .75); }

  /* Small cards. The camera goes beside the sliders where there is no room for it under them; on a narrow card it is wider, and
     leaves the zoom's bar below it. */
  @container dv-map (max-height: 530px) { .heights:not([hidden]) ~ .cam:not([data-expanded="true"]) { right: 78px; } }
  @container dv-map (max-width: 480px) {
    .cam { --cam-bottom: 64px; --cam-width: 60cqw; }
    .heights:not([hidden]) ~ .cam { --cam-width: min(60cqw, 100cqw - 146px); }
    .zoom button { position: static; }   /* its tips start where the bar does: a last button's would run off the card */
    .views button { padding: 0 10px; }
    .cam:not([data-expanded="true"]) .cam-live { padding: 6px; font-size: 0; gap: 0; }   /* its dot is enough */
  }
  @container dv-map (max-width: 330px) {
    .heights:not([hidden]) ~ .cam:not([data-expanded="true"]) .cam-live { display: none; }
    .cam-bar { gap: 2px; }
  }
  @container dv-map (max-height: 379px) { .tools { --tool: 36px; } }
  @container dv-map (max-width: 330px) and (max-height: 310px) {
    .heights { height: calc(100% - 128px); }
    .views button { padding: 0 4px; }   /* the tools may take three columns there */
  }
  /* No room for a window: the camera takes the map, as when enlarged. */
  @container dv-map (max-height: 259px) or ((max-width: 480px) and (max-height: 359px)) {
    .viewport .cam, .viewport .heights:not([hidden]) ~ .cam:not([data-expanded="true"]) { inset: 10px; width: auto; aspect-ratio: auto; }
    .cam-bar [data-cam="expand"] { display: none; }
  }
  /* By keyboard: what the keys do, while the map has them; and the rooms and what the robot found, as a list to pick from. */
  .keys { position: absolute; z-index: 5; left: 50%; bottom: 62px; transform: translateX(-50%); box-sizing: border-box; width: max-content;
    max-width: min(420px, calc(100% - 20px)); padding: 6px 10px; border-radius: 8px; font-size: 12px; font-weight: 500; line-height: 1.35;
    text-align: center; color: var(--dv-surface); background: var(--primary-text-color); box-shadow: 0 2px 8px rgba(0, 0, 0, .2);
    pointer-events: none; visibility: hidden; }
  canvas[data-keys="true"] + .keys { visibility: visible; }
  .places { top: 10px; left: 10px; right: 10px; z-index: 6; flex-wrap: wrap; max-height: calc(100% - 20px); overflow-y: auto;
    background: var(--dv-surface); }
  .places:not(:focus-within) { clip-path: inset(50%); pointer-events: none; }
  .places button { display: inline-flex; align-items: center; gap: 6px; }
  .places button:focus-visible { outline-offset: -2px; }
  .places button[aria-pressed="true"]:focus-visible { outline-color: var(--text-primary-color, #fff); outline-offset: -4px; }
  .note { padding: 10px 16px; border-top: 1px solid var(--divider-color); font-size: 13px; line-height: 1.4; overflow-wrap: anywhere;
    color: var(--primary-text-color); background: color-mix(in srgb, var(--warning-color, #ffa600) 16%, var(--dv-surface)); }

  /* The drawer: opens under the map, so the map and its buttons stay in view. Its head says what it is and closes it;
     an offer to clean has its buttons at the foot, the one that starts it filled. */
  .panel { container-type: inline-size; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: center;
    padding: 14px 16px 16px; border-top: 1px solid var(--divider-color);
    background: color-mix(in srgb, var(--primary-color) 4%, var(--dv-surface)); animation: dv-open .22s var(--dv-ease); }
  .panel > * { grid-column: 1 / -1; min-width: 0; }
  @keyframes dv-open { from { opacity: 0; transform: translateY(-6px); } }
  .panel .msg { font-size: 15px; font-weight: 600; line-height: 1.35; color: var(--primary-text-color); text-wrap: pretty; }
  .panel .msg:empty { display: none; }
  .panel .msg[data-error="true"] { display: flex; gap: 8px; font-size: 13px; font-weight: 500; color: var(--dv-error-text);
    padding: 10px 12px; border-radius: 12px; background: color-mix(in srgb, var(--error-color, #db4437) 10%, transparent); }
  .panel .msg[data-error="true"]::before { content: "!"; flex: none; display: grid; place-items: center; width: 18px; height: 18px;
    border-radius: 50%; font-size: 12px; font-weight: 700; color: var(--dv-surface); background: var(--dv-error-text); }
  .panel button { font: inherit; font-size: 14px; font-weight: 500; color: var(--primary-text-color); background: none; cursor: pointer;
    border: 0; border-radius: 999px; padding: 0 16px; min-height: 40px; transition: background-color .15s, color .15s, transform .15s var(--dv-ease); }
  .panel button:hover { background: var(--dv-fill); }
  .panel .photo { width: 100%; max-height: 260px; object-fit: contain; border-radius: 12px; background: #000; }
  .panel .ai { display: grid; gap: 6px; font-size: 14px; line-height: 1.4; color: var(--dv-soft); }
  .panel .ai b { color: var(--primary-text-color); font-weight: 500; }
  .panel .ai .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .panel .ai .chip { font-size: 12px; padding: 2px 10px; border-radius: 999px; background: var(--dv-fill); color: var(--primary-text-color); }
  .panel .ai .chip::before { display: none; }   /* the header's dot */
  .panel .ai .chip[data-warn="true"] { color: var(--primary-text-color); background: color-mix(in srgb, var(--error-color, #db4437) 18%, transparent); }
  .panel .ai ul { margin: 0; padding-left: 18px; }
  .panel .kinds { display: flex; flex-wrap: wrap; gap: 6px; }
  .panel .kinds button { display: inline-flex; align-items: center; gap: 8px; padding: 0 14px; background: var(--dv-fill); }
  .panel .kinds button::before { content: ""; width: 10px; height: 10px; border-radius: 3px; background: var(--kind); }
  .panel .kinds button[data-kind="wall"]::before { width: 3px; height: 14px; border-radius: 1px; }
  .panel .kinds button[aria-pressed="true"] { font-weight: 600; box-shadow: inset 0 0 0 2px var(--kind); }
  .panel .actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; }
  .panel .actions button { background: var(--dv-fill); }
  .panel .actions button:hover { background: var(--dv-fill-hover); }
  .panel .actions .undo { margin-right: auto; padding: 0 12px; color: var(--dv-soft); background: none; }
  .panel .actions .second { color: var(--primary-text-color); background: var(--dv-tonal); }
  .panel .actions .second:hover { background: color-mix(in srgb, var(--primary-color) 26%, transparent); }
  .panel .actions button.primary { min-height: 44px; padding: 0 24px; font-weight: 600; color: var(--text-primary-color, #fff);
    background: var(--dv-accent); }
  .panel .actions button.primary:hover { background: color-mix(in srgb, var(--dv-accent) 88%, #000); }
  .panel .actions button:active { transform: scale(.97); }
  .panel .actions button:disabled { opacity: .6; cursor: default; transform: none; }
  .panel .actions:has(.primary:not([hidden])) :is(.cancel, .second) { min-height: 44px; }
  /* On a phone the button that starts it takes the width; with a second thing to do, a row of its own. */
  @container (max-width: 420px) {
    .panel .actions button.primary { flex: 1 1 0; }
    .panel .actions:has(.second:not([hidden])) button { flex: 1 1 0; }
    .panel .actions:has(.second:not([hidden])) button.primary { flex-basis: 100%; order: -1; }
    .panel .actions .undo { flex: 1 1 100%; margin: 0; text-align: left; min-height: 36px; }
  }
  /* Nothing to start, only to close: Close sits in the drawer's head, beside what it says. */
  .panel:not(:has(.actions > :not(.cancel):not([hidden]))) > .msg { grid-column: 1; grid-row: 1; }
  .panel:not(:has(.actions > :not(.cancel):not([hidden]))) > .actions { grid-column: 2; grid-row: 1; align-self: start; }
  .panel:not(:has(.actions > :not(.cancel):not([hidden]))) .cancel { min-height: 36px; padding: 0 14px; font-size: 13px; }
  /* Past cleanings: rows to play again. */
  .panel .list { display: grid; gap: 6px; max-height: 232px; overflow-y: auto; }
  .panel .list button { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 12px; row-gap: 1px; align-items: center;
    text-align: left; border-radius: 12px; padding: 8px 14px 8px 8px; min-height: 52px; background: var(--dv-fill); }
  .panel .list button:hover { background: var(--dv-fill-hover); }
  .panel .list button[data-start]::before { content: ""; grid-row: 1 / 3; width: 36px; height: 36px;
    background: var(--primary-color); -webkit-mask: var(--dv-play) center / contain no-repeat; mask: var(--dv-play) center / contain no-repeat; }
  .panel .list button:disabled { color: var(--dv-soft); cursor: default; background: none; }
  .panel .list button:disabled::before { background: var(--disabled-text-color, #bdbdbd); }
  .panel .list .when { font-weight: 600; align-self: end; }
  .panel .list .when::first-letter { text-transform: uppercase; }
  .panel .list .what { font-size: 12px; color: var(--dv-soft); align-self: start; overflow: hidden; text-overflow: ellipsis;
    white-space: nowrap; }
  /* The dock's actions: tiles to tap, the icon above what it does. */
  .panel .list:has([data-station-entity]) { grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); gap: 8px; max-height: none; overflow: visible; }
  .panel .list [data-station-entity] { grid-template-columns: minmax(0, 1fr); justify-items: center; align-content: center; row-gap: 8px;
    text-align: center; min-height: 92px; padding: 12px 8px; border-radius: 16px; line-height: 1.25; background: var(--dv-fill); }
  .panel .list [data-station-entity][data-busy] { background: var(--dv-tonal); box-shadow: inset 0 0 0 1.5px var(--primary-color); }
  .panel .list [data-station-entity]:active { transform: scale(.97); }
  .panel .list .ico { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; font-size: 20px; line-height: 1;
    background: var(--dv-surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .12); }
  /* Chips: the coverage switch, and the settings an offer will clean with. */
  .panel :is(button.coverage, button.tune, button.look) { justify-self: start; display: inline-flex; align-items: center; gap: 8px; max-width: 100%;
    min-height: 36px; padding: 0 14px; font-size: 13px; background: var(--dv-fill); }
  .panel :is(button.coverage, button.tune, button.look):hover { background: var(--dv-fill-hover); }
  .panel button.coverage::before { content: ""; width: 14px; height: 14px; border-radius: 50%; box-sizing: border-box;
    border: 2px solid var(--dv-soft); }
  .panel button.coverage[aria-pressed="true"] { color: var(--text-primary-color, #fff); background: var(--dv-accent); }
  .panel button.coverage[aria-pressed="true"]::before { border-color: currentColor; background: currentColor; box-shadow: inset 0 0 0 2px var(--dv-accent); }
  .panel :is(.tune, .look) svg { width: 18px; height: 18px; fill: currentColor; flex: none; color: var(--dv-soft); }
  .panel .tune span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .panel .tune::after { content: ""; flex: none; width: 6px; height: 6px; margin: -3px 2px 0 0; border: solid var(--dv-soft);
    border-width: 0 2px 2px 0; transform: rotate(45deg); transition: transform .2s var(--dv-ease); }
  .panel .tune[aria-expanded="true"] { background: var(--dv-tonal); }
  .panel .tune[aria-expanded="true"]::after { transform: translateY(3px) rotate(225deg); }
  .panel .opts { display: grid; gap: 10px; }
  /* A setting: its name over its options, beside them when the card is wide. */
  .opts .field { display: grid; gap: 6px; }
  @container (min-width: 520px) { .opts .field { grid-template-columns: 88px 1fr; align-items: center; gap: 12px; } }
  .opts .name { font-size: 13px; font-weight: 500; color: var(--dv-soft); }
  /* The options: a track with a thumb that slides to the one picked, as on a dial. The thumb is a tint of the accent,
     so the picked option's name stays in the text colour: easy to read on any theme. */
  .opts .row { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; padding: 3px; border-radius: 14px;
    background: var(--dv-fill); isolation: isolate; }
  .opts .row::before { content: ""; position: absolute; z-index: -1; top: 3px; bottom: 3px; border-radius: 11px;
    background: color-mix(in srgb, var(--primary-color) 24%, var(--dv-surface));
    width: calc((100% - 6px) / var(--n, 1)); left: calc(3px + (100% - 6px) / var(--n, 1) * var(--i, 0));
    box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--primary-color) 70%, transparent), 0 1px 3px rgba(0, 0, 0, .14);
    transition: left .28s cubic-bezier(.3, 1.2, .4, 1); }
  .opts .row:not([style*="--i"])::before { opacity: 0; }
  .opts .row button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; min-width: 0; min-height: 44px;
    padding: 6px 4px; border-radius: 11px; font-size: 13px; font-weight: 500; color: var(--dv-soft); background: none; }
  .opts .row button:hover { background: none; }
  .opts .row button[aria-checked="true"] { color: var(--primary-text-color); font-weight: 600; }
  .opts .row button:disabled { opacity: .4; cursor: default; }
  .opts .row button:not(:disabled):not([aria-checked="true"]):hover { color: var(--primary-text-color); }
  .opts .row button:focus-visible { outline-offset: -2px; }
  .opts .row span { line-height: 1.2; text-align: center; overflow-wrap: anywhere; }
  /* The level meter: one bar per step up to this one, rising, so the steps read at a glance from across the room. */
  .opts .meter { display: flex; align-items: flex-end; gap: 3px; height: 14px; }
  .opts .meter i { width: 4px; border-radius: 2px; background: currentColor; opacity: .28; }
  .opts .meter i[data-on] { opacity: 1; }
  .opts [aria-checked="true"] .meter i[data-on] { background: var(--primary-color); }
  .opts .note { margin: 0; font-size: 12px; line-height: 1.4; color: var(--dv-soft); }

  /* The routines: one tap starts one. */
  .routines { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 16px; border-top: 1px solid var(--divider-color); }
  .routines button { display: inline-flex; align-items: center; gap: 8px; font: inherit; font-size: 13px; font-weight: 500;
    color: var(--primary-text-color); background: var(--dv-fill); border: 0; border-radius: 999px; padding: 0 16px 0 12px; min-height: 40px;
    cursor: pointer; transition: background-color .15s, transform .15s var(--dv-ease); }
  .routines button::before { content: ""; flex: none; width: 0; height: 0; border: solid transparent; border-width: 5px 0 5px 8px;
    border-left-color: var(--primary-color); }
  .routines button:hover { background: var(--dv-fill-hover); }
  .routines button:active { transform: scale(.97); }
  .routines button:disabled { color: var(--disabled-text-color, #bdbdbd); cursor: default; background: none; transform: none;
    box-shadow: inset 0 0 0 1px var(--divider-color); }
  .routines button:disabled::before { border-left-color: currentColor; }

  @media (prefers-reduced-motion: reduce) {
    .panel, .chip::before, .status::before, .cam-live::before { animation: none !important; }
    .cam { transition: none !important; }
    .opts .row::before, .panel .tune::after, button, .seg button::after { transition: none !important; }
    button:active { transform: none !important; }
  }
`,Gl=new Map;function lb(s){if(s===!1)return!1;if(s!==!0&&(typeof s!="object"||s===null||Array.isArray(s)))throw new Error(`"camera" must be true, false, or the camera's options: { fov, height, tilt, marks, margins }`);let t=s===!0?{}:s,e=(i,n,r)=>{let o=t[i]??Ms[i];if(typeof o!="number"||!(o>=n&&o<=r))throw new Error(`"camera.${i}" must be a number from ${n} to ${r}`);return o};for(let i of["marks","margins"])if(t[i]!=null&&typeof t[i]!="boolean")throw new Error(`"camera.${i}" must be true or false`);return{fov:e("fov",20,170),height:e("height",0,.5),tilt:e("tilt",-60,60),marks:t.marks!==!1,margins:t.margins===!0}}var Wl=s=>s.isConnected&&!s.disabled&&!s.closest("[hidden]");function kp(s,t){let e=[...t.querySelectorAll("button:not(:disabled)")],i=e.indexOf(s.target.closest("button")),n={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:-1}[s.key];n==null||i<0||s.ctrlKey||s.metaKey||s.altKey||(s.preventDefault(),e.at(n%e.length).focus())}function zp(s,t){if(s.nodeName!==t.nodeName||s.childNodes.length!==t.childNodes.length){s.replaceWith(t);return}if(s.nodeType===Node.TEXT_NODE){s.data!==t.data&&(s.data=t.data);return}for(let{name:e}of[...s.attributes])t.hasAttribute(e)||s.removeAttribute(e);for(let{name:e,value:i}of t.attributes)s.getAttribute(e)!==i&&s.setAttribute(e,i);[...t.childNodes].forEach((e,i)=>zp(s.childNodes[i],e))}var vu=class extends HTMLElement{constructor(){super(...arguments);vr(this,"_seq",0);vr(this,"_announced",null);vr(this,"_onFullKey",e=>{e.key==="Escape"&&!e.defaultPrevented&&this._setFull(!1)});vr(this,"_onFullChange",()=>{this._full?.page&&!document.fullscreenElement&&this._setFull(!1)})}static getStubConfig(e){return{entity:Object.keys(e?.states??{}).find(n=>n.startsWith("vacuum."))??""}}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");let i=Number(e.height??420);if(!Number.isFinite(i)||i<200)throw new Error('"height" must be a number of pixels, 200 or more');if(e.view&&!["3d","plan"].includes(e.view))throw new Error('"view" must be 3d or plan');let n=Number(e.dry_time??10);if(!Number.isFinite(n)||n<=0)throw new Error('"dry_time" must be the minutes the mopped floor takes to dry');let r=e.effects??!0;if(typeof r!="boolean"&&(typeof r!="object"||r===null||Array.isArray(r)))throw new Error('"effects" must be true, false, or which to show: { dust: false } or { wet: false }');let o=typeof r=="boolean"?{dust:r,wet:r}:{dust:r.dust!==!1,wet:r.wet!==!1};if(e.controls!=null&&typeof e.controls!="boolean")throw new Error('"controls" must be true or false');let a=lb(e.camera??!1),l=e.routines??[];if(!Array.isArray(l)||!l.every(u=>Array.isArray(u?.rooms)&&u.rooms.length&&u.rooms.every(d=>typeof d=="number"||typeof d=="string"&&d.trim())))throw new Error('"routines" must be a list, each with the "rooms" to clean: names or numbers');let c=this._config&&this._config.entity!==e.entity;this._config={...e,height:i,dryTime:n,routines:l,effects:o,camera:a,view:e.view||"3d",labels:e.labels!==!1,model:Ou(e.model)},this._sub&&this._subEntity!==e.entity&&this._unsubscribe(),c&&(this._els&&this._pick(null),this._map=this._cleanings=this._coverage=this._relatedOf=null,this._stuck=!1,this._repeats=1,this._scene?.setCoverage(null),this._camera?.restart()),this._root&&this._applyConfig(),c&&this._scene&&this._keptView()}set hass(e){let i=!this._hass;this._hass=e,this._config&&(this._root||this._build(),(i||this._themes!==e.themes||this._chosenTheme!==e.selectedTheme)&&(this._themes=e.themes,this._chosenTheme=e.selectedTheme,this._applyTheme(),requestAnimationFrame(()=>this._applyTheme())),this._subscribe(),this._scene?.setLanguage(this._lang()),this._shownLang!==this._lang()&&(this._shownLang&&this._pick(null),this._shownLang=this._lang(),this._renderButtons(),this._renderHeights(),this._labelRoutines(),this._els.status.dataset.wait==="true"&&this._mapStatus()),this._renderHead())}get hass(){return this._hass}getCardSize(){return Math.ceil((this._config?.height??420)/50)+1}connectedCallback(){this._full&&this._cover(),this._root&&this._hass&&this._applyTheme(),this._mountScene(),this._noWebgl&&this._camera?.setOnScreen(!0),this._hass&&this._subscribe()}disconnectedCallback(){this._unmountScene(),this._camera?.setOnScreen(!1),this._unsubscribe(),this._full&&setTimeout(()=>{this.isConnected||this._setFull(!1)},1e3)}_setFull(e){if(!!this._full===e)return;let{card:i,viewport:n}=this._els;if(e){this.style.minHeight=`${this.offsetHeight}px`;let r=this._full={aspect:n.clientWidth/n.clientHeight||null,page:!1};document.addEventListener("keydown",this._onFullKey),document.addEventListener("fullscreenchange",this._onFullChange),this._cover(),document.fullscreenElement||document.documentElement.requestFullscreen?.({navigationUI:"hide"})?.then(()=>{if(this._full!==r){document.exitFullscreen?.()?.catch(()=>{});return}r.page=!0,this._cover()},()=>{})}else{let{page:r}=this._full;this._full=null,document.removeEventListener("keydown",this._onFullKey),document.removeEventListener("fullscreenchange",this._onFullChange),i.removeAttribute("popover"),i.removeAttribute("data-full"),this.style.minHeight="",r&&document.fullscreenElement&&document.exitFullscreen().catch(()=>{})}this._scene?.setFull(this._full?.aspect??null),this._renderButtons()}_cover(){let{card:e}=this._els;e.setAttribute("data-full",""),e.showPopover&&(e.setAttribute("popover","manual"),e.matches(":popover-open")&&e.hidePopover(),e.showPopover())}_lang(){return(this._hass?.locale?.language??this._hass?.language??"en").split("-")[0]}_t(e,i={}){let n=(yu[this._lang()]??yu.en)[e]??yu.en[e];return(Array.isArray(n)?n[i.n===1?0:1]:n).replace(/\{(\w+)\}/g,(o,a)=>i[a]??"")}_build(){let e=this.attachShadow({mode:"open"});e.innerHTML=`
      <style>${ab}</style>
      <ha-card>
        <div class="head"><div class="about"><div class="title" role="heading" aria-level="2"></div><div class="chip" role="status"></div></div>
          <div class="ctl"><button type="button" data-cmd="toggle">${De("start")}</button>
          <button type="button" data-cmd="return_to_base">${De("dock")}</button></div></div>
        <div class="viewport">
          <div class="seg views">
            <button type="button" data-view="3d"></button>
            <button type="button" data-view="plan"></button>
            <button type="button" data-follow></button>
          </div>
          <div class="seg heights" hidden>
            <label><input type="range" min="0" max="100" step="1" value="100" data-height="walls">${De("walls")}</label>
            <label hidden><input type="range" min="0" max="100" step="1" value="100" data-height="furniture">${De("furniture")}</label>
          </div>
          <div class="seg zoom">
            <button type="button" data-zoom="in">${De("plus")}</button>
            <button type="button" data-zoom="out">${De("minus")}</button>
            <button type="button" data-full-screen>${De("full")}</button>
            <button type="button" data-pin aria-pressed="false">${De("pin")}</button>
            <button type="button" data-labels aria-pressed="true">${De("label")}</button>
            <button type="button" data-download>${De("download")}</button>
          </div>
          <div class="seg tools">
            <button type="button" data-zone>${De("zone")}</button>
            <button type="button" data-point>${De("point")}</button>
            <button type="button" data-restrict aria-pressed="false" hidden>${De("restrict")}</button>
            <button type="button" data-history aria-pressed="false">${De("history")}</button>
            <button type="button" data-station aria-pressed="false" hidden>${De("station")}</button>
            <button type="button" data-settings aria-pressed="false" hidden>${De("settings")}</button>
            <button type="button" data-camera aria-pressed="false" hidden>${De("camera")}</button>
          </div>
          <div class="keys" aria-hidden="true"></div>
          <div class="seg places" role="toolbar" hidden></div>
          <div class="status"></div>
        </div>
        <div class="said" role="status"></div>
        <div class="note" role="status" hidden></div>
        <div class="panel" role="group" aria-labelledby="dv-msg" tabindex="-1" hidden>
          <div class="msg" id="dv-msg"></div>
          <img class="photo" hidden alt="">
          <div class="ai" hidden></div>
          <div class="kinds" hidden></div>
          <div class="list" hidden></div>
          <button type="button" class="look" hidden>${De("look")}<span></span></button>
          <button type="button" class="tune" hidden>${De("settings")}<span></span></button>
          <div class="opts" hidden></div>
          <button type="button" class="coverage" hidden></button>
          <div class="actions">
            <button type="button" class="undo" hidden></button>
            <button type="button" class="cancel"></button>
            <button type="button" class="second" hidden></button>
            <button type="button" class="primary clean"></button>
          </div>
        </div>
        <div class="routines" hidden></div>
      </ha-card>`,this._root=e;let i=n=>e.querySelector(n);this._els={card:i("ha-card"),full:i("[data-full-screen]"),title:i(".title"),chip:i(".chip"),viewport:i(".viewport"),status:i(".status"),panel:i(".panel"),msg:i(".panel .msg"),clean:i(".panel .clean"),cancel:i(".panel .cancel"),undo:i(".panel .undo"),routines:i(".routines"),list:i(".panel .list"),coverage:i(".panel .coverage"),opts:i(".panel .opts"),tune:i(".panel .tune"),look:i(".panel .look"),settings:i("[data-settings]"),history:i("[data-history]"),station:i("[data-station]"),second:i(".panel .second"),camera:i("[data-camera]"),heights:i(".heights"),note:i(".note"),walls:i('[data-height="walls"]'),furniture:i('[data-height="furniture"]'),restrict:i("[data-restrict]"),kinds:i(".panel .kinds"),photo:i(".panel .photo"),ai:i(".panel .ai"),keys:i(".keys"),places:i(".places"),said:i(".said")},this._els.photo.addEventListener("error",()=>{this._els.photo.hidden=!0}),this._els.camera.addEventListener("click",()=>this._camera?.toggle()),e.querySelectorAll("[data-view]").forEach(n=>n.addEventListener("click",()=>{this._view=n.dataset.view,this._follow=!1,this._keepCamera(null),this._scene?.setFollow(!1),this._scene?.setView(this._view),this._renderButtons()})),e.querySelector("[data-pin]").addEventListener("click",()=>this._pinView()),e.querySelector("[data-labels]").addEventListener("click",()=>{this._keep(Dp,!this._labels()),this._scene?.setLabels(this._labels()),this._renderButtons()}),e.querySelector("[data-follow]").addEventListener("click",()=>{this._follow=!this._follow,this._scene?.setFollow(this._follow),this._renderButtons()}),e.querySelectorAll("[data-height]").forEach(n=>n.addEventListener("input",()=>{let{height:r}=n.dataset,o=Number(n.value)/100;this._scene?.setHeight(r,o),this._keep(wo[r],o<1?Math.round(o*100):null),n.setAttribute("aria-valuetext",`${n.value} %`)})),e.querySelectorAll("[data-zoom]").forEach(n=>n.addEventListener("click",()=>this._scene?.zoom(n.dataset.zoom==="in"?Pp:1/Pp))),this._els.full.addEventListener("click",()=>this._setFull(!this._full)),e.querySelector("[data-download]").addEventListener("click",()=>this._download()),e.querySelector("[data-zone]").addEventListener("click",()=>this._setZoneMode(!this._zoneMode)),e.querySelector("[data-point]").addEventListener("click",()=>this._setPointMode(!this._pointMode)),this._els.restrict.addEventListener("click",()=>this._setRestrictMode(!this._restrict)),e.querySelector(".tools").addEventListener("click",n=>{n.detail||!n.target.closest("button")||this._els.panel.hidden||(this._scene?.drawing?this._scene.focus():this._els.camera.contains(n.target)||this._els.panel.focus({preventScroll:!0}))}),this._els.places.addEventListener("keydown",n=>kp(n,this._els.places)),this._els.places.addEventListener("focusin",n=>{this._els.places.querySelectorAll("button").forEach(r=>{r.tabIndex=r===n.target?0:-1})}),this._followFocus(),this._els.kinds.addEventListener("click",n=>{let r=n.target.closest("button[data-kind]");r&&this._restrict&&(this._restrict.kind=r.dataset.kind,this._restrict.picked=null,this._renderRestrict())}),this._els.second.addEventListener("click",n=>{this._second?.(),this._split&&!n.detail&&this._scene?.focus()}),this._els.history.addEventListener("click",()=>{this._els.history.getAttribute("aria-pressed")==="true"&&!this._els.list.hidden?this._pick(null):this._showHistory()}),this._els.settings.addEventListener("click",()=>{this._els.settings.getAttribute("aria-pressed")==="true"?this._pick(null):this._showSettings()}),this._els.station.addEventListener("click",()=>{this._els.station.getAttribute("aria-pressed")==="true"?this._pick(null):this._showStation()}),this._els.look.addEventListener("click",()=>this._lookCloser()),this._els.tune.addEventListener("click",()=>{this._els.opts.hidden=!this._els.opts.hidden,this._renderSettings()}),this._els.opts.addEventListener("click",n=>{let r=n.target.closest("button[data-option]");r&&!r.disabled&&this._setOption(r.closest("[data-key]").dataset.key,r.dataset.option)}),this._els.opts.addEventListener("keydown",n=>{let r=n.target.closest(".row");r&&kp(n,r)}),this._els.list.addEventListener("click",n=>{let r=n.target.closest("button[data-station-entity]");if(r){this._stationAction(r);return}let o=n.target.closest("button[data-start]");o&&this._replay(Number(o.dataset.start))}),this._els.coverage.addEventListener("click",()=>this._toggleCoverage()),this._els.cancel.addEventListener("click",()=>this._pick(null)),this._els.undo.addEventListener("click",()=>this._restrict?this._undoRestrict():this._undoZone()),this._els.clean.addEventListener("click",()=>this._clean()),e.querySelectorAll("[data-cmd]").forEach(n=>n.addEventListener("click",()=>this._command(n.dataset.cmd))),this._els.routines.addEventListener("click",n=>{let r=n.target.closest("button[data-routine]");r&&this._runRoutine(Number(r.dataset.routine))}),this._applyConfig(),this._mountScene()}_followFocus(){let{card:e,panel:i}=this._els;e.addEventListener("keydown",n=>{if(n.key!=="Escape"||n.defaultPrevented)return;let r=this._camera?.open&&this._camera.el.contains(n.target)?this._camera:null;!r&&i.hidden||(n.preventDefault(),n.stopPropagation(),r?r.expanded?r.setExpanded(!1):r.toggle(!1):this._pick(null))}),e.addEventListener("focusin",n=>{this._inPanel=i.contains(n.target)?n.target:null,this._inPanel||(this._opener=n.target)}),e.addEventListener("focusout",n=>{Wl(n.target)&&(this._inPanel=null)}),new MutationObserver(()=>{let n=i.hidden?null:this._els.msg.textContent;n!==this._announced&&this._say((this._announced=n)??""),this._keepFocus()}).observe(i,{subtree:!0,childList:!0,characterData:!0,attributes:!0,attributeFilter:["hidden","disabled"]})}_say(e){this._els.said.textContent=e}_keepFocus(){let e=this._inPanel,i=this._root.activeElement;if(!e||i===e&&Wl(e)||i!==e&&(i||document.activeElement!==document.body)||e.disabled&&e.isConnected&&!e.closest("[hidden]"))return;(Wl(e)?e:this._els.panel.hidden?[this._opener,this._scene?.renderer.domElement].find(r=>r&&Wl(r)):this._els.cancel)?.focus({preventScroll:!0})}_sayCursor({at:e,corner:i}){let n=this._map?.rooms?.[$n(this._map,...e)]?.name??this._t("spotFloor"),r=o=>(Math.abs(o)/1e3).toLocaleString(this._lang(),{maximumFractionDigits:2});i===e?this._say(this._t("fromHere",{place:n})):i?this._say(`${r(e[0]-i[0])} \xD7 ${r(e[1]-i[1])} m, ${n}`):this._say(n)}_renderPlaces(){let{places:e}=this._els,i=this._map,n=this._lang(),r=i?.rooms??{},o=Object.entries(r).map(([l,c])=>({key:`room ${l}`,text:c.name??`#${l}`,act:()=>this._pick(l)}));for(let l of i?.obstacles??[]){if(l.code==null&&!l.photo)continue;let c=i.grid&&r[$n(i,l.x,l.y)]?.name;o.push({key:`thing ${l.photo??`${l.x},${l.y}`}`,icon:uu(l.type),text:[Bl(l.type,n),c].filter(Boolean).join(", "),act:()=>this._offerObstacle(l)})}e.hidden=!o.length||!!this._scene?.drawing,e.setAttribute("aria-label",this._t("places")),this._places=new Map(o.map(l=>[l.key,l.act]));let a=o.map(l=>`${l.key} ${l.text}`).join(`
`);if(a!==this._placesShown){this._placesShown=a;let l=e.contains(this._root.activeElement)?this._root.activeElement.dataset.place:null;e.replaceChildren(...o.map(({key:c,icon:u,text:d},h)=>{let f=document.createElement("button");return f.type="button",f.dataset.place=c,f.tabIndex=h?-1:0,u&&f.append(Object.assign(document.createElement("span"),{textContent:u,ariaHidden:"true"})),f.append(Object.assign(document.createElement("span"),{textContent:d})),f.addEventListener("click",()=>this._places.get(c)?.()),f})),l&&([...e.children].find(c=>c.dataset.place===l)??e.firstChild)?.focus({preventScroll:!0})}for(let l of e.children)l.dataset.place.startsWith("room ")&&l.setAttribute("aria-pressed",String((this._picked??[]).includes(l.dataset.place.slice(5))))}_mountScene(){if(this._scene||!this._root||!this.isConnected||this._noWebgl)return;try{this._scene=new Hl(this._els.viewport,this._els.keys),this._configMargins=void 0}catch{this._noWebgl=!0,this._status(this._t("noWebgl"));return}let e=this._scene;e.onRoomTap=i=>this._pick(i),e.onZone=i=>this._offerZone(i),e.onPoint=i=>this._offerPoint(i),e.onObstacleTap=i=>this._offerObstacle(i),e.onRestriction=(i,n)=>this._split?this._splitLine(n):this._addRestriction(i,n),e.onRestrictTap=i=>{this._split||this._pickRestriction(i)},e.onModelError=()=>this._renderHeights(),e.onCamera=i=>{this._keepCamera(i),this._renderButtons()},e.onArrived=()=>this._renderButtons(),e.onParts=()=>this._renderHeights(),e.onLetGo=()=>{this._follow=!1,this._renderButtons()},e.onCursor=i=>this._sayCursor(i),this._full&&e.setFull(this._full.aspect),this._configureScene(),this._keptView(),e.setFollow(!!this._follow),this._camera?.open&&e.setEyeCone(!0,this._config.camera?.fov),this._hass&&(this._applyTheme(),this._renderHead()),e.setCoverage(this._coverage),this._map&&e.setMap(this._map),this._io=new IntersectionObserver(([i])=>{i.isIntersecting?this._scene?.start():this._scene?.stop(),this._camera?.setOnScreen(i.isIntersecting)}),this._io.observe(this._els.viewport)}_kept(e){let i=this._config?.entity;if(!i)return null;if(Gl.has(e(i)))return Gl.get(e(i));try{return JSON.parse(localStorage.getItem(e(i)))}catch{return null}}_keep(e,i){let n=this._config?.entity;if(n)try{i!=null?localStorage.setItem(e(n),JSON.stringify(i)):localStorage.removeItem(e(n)),Gl.delete(e(n))}catch{Gl.set(e(n),i??null)}}_keptCamera(){return this._kept(Lp)}_keepCamera(e){this._keep(Lp,e)}_keptView(){let e=this._scene;e.setHomes(this._kept(xu));for(let i of Object.keys(wo))e.setHeight(i,this._height(i)/100);e.putCamera(this._keptCamera())?this._view=e.view:e.setView(this._view,!0),this._renderButtons()}_labels(){let e=this._kept(Dp);return typeof e=="boolean"?e:!!this._config?.labels}_pinView(){let e=this._scene;if(!e||this._follow)return;let i={...this._kept(xu)},n=e.restingAt();e.isAt(i[n.view],n)?delete i[n.view]:i[n.view]=n,this._keep(xu,Object.keys(i).length?i:null),e.setHomes(i),this._renderButtons()}_renderHeights(){let{heights:e,furniture:i,note:n}=this._els,r=this._scene?.modelError,o=r?this._t("modelError",{error:r.message}):"";e.hidden=!this._config.model||!!r,n.hidden=!r,n.textContent!==o&&(n.textContent=o),i.parentElement.hidden=!this._scene?.parted;for(let a of Object.keys(wo))this._els[a].value=String(this._height(a)),this._els[a].setAttribute("aria-valuetext",`${this._height(a)} %`)}_height(e){let i=this._kept(wo[e]);return Number.isFinite(i)?Math.min(100,Math.max(0,i)):100}_unmountScene(){this._io?.disconnect(),this._io=null,this._scene?.dispose(),this._scene=null,this._els&&this._pick(null)}_applyConfig(){let e=this._config;this._els.viewport.style.height=`${e.height}px`;let i=e.view!==this._configView;i&&(this._view=this._configView=e.view),this._els.title.hidden=e.title===!1||e.title==="",this._els.camera.hidden=!e.camera,e.camera&&!this._camera?(this._camera=new Po(this._els.viewport,{hass:()=>this._hass,entity:()=>this._config?.entity,t:n=>this._t(n),onToggle:n=>{this._scene?.setEyeCone(n,this._config.camera?.fov),this._renderButtons(),!n&&this._camera.el.contains(this._root.activeElement)&&this._els.camera.focus()},marks:n=>!!this._scene?.drawEye(n,this._config.camera),margins:{shown:()=>!!this._scene?.showMargins,set:n=>this._scene?.setMargins(n)}}),this._camera.setOnScreen(this.isConnected),this._camera.setShowMarks(e.camera.marks)):!e.camera&&this._camera&&(this._camera.dispose(),this._camera=null),this._renderButtons(),this._renderRoutines(),this._mapStatus(),this._configureScene(),i&&this._scene?.setView(this._view,!0)}_configureScene(){let e=this._scene,i=this._config;if(!e)return;e.setLabels(this._labels()),e.setLanguage(this._lang()),e.setDryTime(i.dryTime),e.setEffects(i.effects),e.setModel(i.model),this._renderHeights();let n=!!i.camera?.margins;n!==this._configMargins&&e.setMargins(this._configMargins=n)}_applyTheme(){if(!this.isConnected)return;let e=yp(this,!!this._hass.themes?.darkMode);for(let[i,n]of Object.entries(xp(e)))this.style.setProperty(i,n);this._scene?.setTheme(e)}_renderButtons(){let e=this._root;e.querySelector('[data-view="3d"]').textContent=this._t("view3d"),e.querySelector('[data-view="plan"]').textContent=this._t("plan"),e.querySelector("[data-follow]").textContent=this._t("follow"),e.querySelectorAll("[data-view]").forEach(c=>c.setAttribute("aria-pressed",String(!this._follow&&c.dataset.view===this._view))),e.querySelector("[data-follow]").setAttribute("aria-pressed",String(!!this._follow));let i=e.querySelector("[data-pin]"),n=this._scene,r=n?.view==="plan"?"Plan":"3d",o=!!n&&!this._follow&&n.isAt(n.homes[n.view]);i.setAttribute("aria-pressed",String(o)),i.setAttribute("aria-label",this._t(`pin${r}`)),i.dataset.tip=this._t(`${o?"unpin":"pin"}${r}`),i.disabled=!!this._follow;let a=e.querySelector("[data-labels]"),l=this._labels();a.setAttribute("aria-pressed",String(l)),a.setAttribute("aria-label",this._t("roomNames")),a.dataset.tip=this._t(l?"labelsOff":"labelsOn"),e.querySelector('[data-zoom="in"]').setAttribute("aria-label",this._t("zoomIn")),e.querySelector('[data-zoom="out"]').setAttribute("aria-label",this._t("zoomOut")),this._els.full.setAttribute("aria-label",this._t(this._full?"unfull":"full")),this._els.full.querySelector("path").setAttribute("d",Xl[this._full?"unfull":"full"]);for(let c of Object.keys(wo))this._els[c].setAttribute("aria-label",this._t(c)),this._els[c].parentElement.title=this._t(c);this._labelDownload(),e.querySelector("[data-history]").setAttribute("aria-label",this._t("history")),e.querySelector("[data-zone]").setAttribute("aria-label",this._t("zone")),e.querySelector("[data-zone]").setAttribute("aria-pressed",String(!!this._zoneMode)),e.querySelector("[data-point]").setAttribute("aria-label",this._t("point")),e.querySelector("[data-point]").setAttribute("aria-pressed",String(!!this._pointMode)),this._els.restrict.setAttribute("aria-label",this._t("restrict")),this._els.restrict.setAttribute("aria-pressed",String(!!this._restrict)),this._els.restrict.hidden=!this._map?.restrictions,this._els.camera.setAttribute("aria-label",this._t("camera")),this._els.camera.setAttribute("aria-pressed",String(!!this._camera?.open)),this._camera?.render(),this._labelMap(),this._renderPlaces(),e.querySelector("[data-station]").setAttribute("aria-label",this._t("station")),e.querySelector("[data-settings]").setAttribute("aria-label",this._t("settings")),e.querySelector('[data-cmd="return_to_base"]').setAttribute("aria-label",this._t("dock")),e.querySelector('[data-cmd="return_to_base"]').title=this._t("dock")}_labelMap(){let e=this._scene?.renderer.domElement;if(!e)return;let i=this._pointMode?"pointKeys":this._zoneMode?"zoneKeys":this._split||this._restrict?.kind==="wall"?"wallKeys":this._restrict?"zoneKeys":"mapKeys",n=this._t(i)+(this._restrict?` ${this._t("tapKeys")}`:"");e.setAttribute("role","application"),e.setAttribute("aria-label",n),this._els.keys.textContent=n}_renderHead(){let e=this._hass,i=e.states[this._config.entity];this._els.title.textContent=this._config.title||i?.attributes.friendly_name||"Dreame Vacuum 3D";let n=this._related("state"),r=this._related("error"),o=y=>e.formatEntityState?.(y)??y.state,a=!!r&&!["no_error","unknown","unavailable"].includes(r.state),l=a||i?.state==="error"?Up.error:Up[n?.state]??null,c=a?o(r):null,u=c??(l&&n?o(n):null),d=[];i&&d.push(u??o(i));let h=this._map?.rooms?.[this._map.room]?.name;h&&d.push(h);let f=i?.attributes.battery_level!=null?`${i.attributes.battery_level} %`:"",p=this._els.chip;p.firstChild||p.append(Object.assign(document.createElement("span"),{className:"what"}),Object.assign(document.createElement("span"),{className:"bat"})),p.firstChild.textContent=d.join(" \xB7 "),p.lastChild.textContent=f,p.setAttribute("aria-label",[...d,f].filter(Boolean).join(", ")),p.hidden=!d.length&&!f,this._els.chip.dataset.active=String(["cleaning","returning"].includes(i?.state)),this._els.chip.dataset.warn=String(a||i?.state==="error"),this._scene?.setCleaning(i?.state==="cleaning"),this._scene?.setBadge(l&&u?`${l} ${u}`:null,a||i?.state==="error");let _=i?.state==="error"||a&&!["cleaning","returning","docked"].includes(i?.state);_&&!this._stuck&&this._scene?.markStuck(c??o(i)),this._stuck=_;let m=["cleaning","returning"].includes(i?.state),g=this._root.querySelector('[data-cmd="toggle"]');g.querySelector("path").setAttribute("d",m?Xl.pause:Xl.start),g.setAttribute("aria-label",this._t(m?"pause":"start")),g.title=this._t(m?"pause":"start"),g.disabled=!i,this._root.querySelector('[data-cmd="return_to_base"]').disabled=!i||i.state==="docked"||i.state==="returning",this._els.settings.hidden=this._config.controls===!1||!Fp.some(y=>this._related(y.key)),this._els.station.hidden=this._config.controls===!1||!this._stationActions().length,this._renderSettings(),this._stationOpen&&this._renderStation()}_stationActions(){let e=this._related("state")?.state;return ob.flatMap(i=>{let n=i.stop&&i.busy.includes(e)?this._related(i.stop):null,r=n??this._related(i.key);return r?[{...i,entity:r.entity_id,label:n?i.stopLabel:i.label,running:!!n}]:[]})}_showStation(){this._pick(null);let{panel:e,msg:i,clean:n,cancel:r}=this._els;e.hidden=!1,n.hidden=!0,i.textContent=this._t("stationTitle"),r.textContent=this._t("close"),this._els.station.setAttribute("aria-pressed","true"),this._stationOpen=!0,this._renderStation()}_renderStation(){let{list:e}=this._els,i=this._stationActions(),n=[...e.querySelectorAll("button[data-station-entity]")].map(r=>r.dataset.stationEntity).join();!e.hidden&&n===i.map(r=>r.entity).join()||(e.replaceChildren(...i.map(r=>{let o=document.createElement("button");o.type="button",o.dataset.stationEntity=r.entity,o.dataset.label=r.label;let a=Object.assign(document.createElement("span"),{className:"ico",textContent:r.icon});return a.setAttribute("aria-hidden","true"),o.append(a," ",Object.assign(document.createElement("span"),{textContent:this._t(r.label)})),r.running&&(o.dataset.busy=""),o})),e.hidden=!i.length)}async _stationAction(e){let{msg:i}=this._els,n=this._seq,r=this._t(e.dataset.label);e.disabled=!0,i.dataset.error="false",i.textContent=this._t("sending",{action:r});try{if(await this._hass.callService("button","press",{},{entity_id:e.dataset.stationEntity}),n!==this._seq)return;i.textContent=this._t("sent",{action:r})}catch(o){let a=await this._why(o);if(n!==this._seq)return;i.dataset.error="true",i.textContent=this._t("commandFailed",{error:a})}finally{e.disabled=!1}}async _why(e){let{translation_domain:i,translation_key:n,translation_placeholders:r}=e??{};if(i&&n)try{let a=(await this._hass.loadBackendTranslation("exceptions",i))(`component.${i}.exceptions.${n}.message`,r);if(a)return a}catch{}return e?.message??String(e)}_showSettings(){this._pick(null);let{panel:e,msg:i,clean:n,cancel:r,opts:o}=this._els;e.hidden=!1,n.hidden=!0,o.hidden=!1,i.textContent=this._t("settings"),r.textContent=this._t("close"),this._els.settings.setAttribute("aria-pressed","true"),this._renderSettings()}_renderSettings(){let{opts:e,tune:i}=this._els;if(!e||this._config.controls===!1||e.hidden&&i.hidden)return;let n=this._hass,r=n.states[this._config.entity],o=(p,_)=>n.formatEntityState?.(p,_)??_.replace(/_/g," "),a=this._related("cleaning_mode")?.state,l=this._related("mop_attached"),c=["cleaning","returning","paused"].includes(r?.state),u=[],d=[];for(let p of Fp){let _=this._related(p.key),m=_?.attributes.options;if(!m?.length)continue;p.off?.includes(a)||d.push(o(_,_.state));let g=this._radioRow(p.key,this._t(p.label),m.map((y,S)=>({value:y,text:o(_,y),level:p.level?[S+1,m.length]:null,disabled:p.key==="cleaning_mode"&&(c||l?.state==="off"&&Bp.includes(y))||!!p.off?.includes(a),title:p.key==="cleaning_mode"&&l?.state==="off"&&Bp.includes(y)?this._t("fitMop"):""})),_.state);u.push(g)}if(u.length){let p=[1,2,3].map(_=>({value:String(_),text:`\xD7${_}`,disabled:c}));u.push(this._radioRow("repeats",this._t("repeats"),p,String(this._repeats??1))),(this._repeats??1)>1&&d.push(`\xD7${this._repeats}`),c&&u.push(Object.assign(document.createElement("p"),{className:"note",textContent:this._t("nextCleaning")}))}else u.push(Object.assign(document.createElement("p"),{className:"note",textContent:this._t("noSettings")}));let h=this._root.activeElement?.closest?.("[data-option]"),f=h&&[h.closest("[data-key]").dataset.key,h.dataset.option];e.childNodes.length===u.length?u.forEach((p,_)=>zp(e.childNodes[_],p)):e.replaceChildren(...u),f&&!h.isConnected&&e.querySelector(`[data-key="${f[0]}"] [data-option="${f[1]}"]`)?.focus(),i.querySelector("span").textContent=d.join(" \xB7 ")||this._t("settings"),i.setAttribute("aria-expanded",String(!e.hidden)),i.setAttribute("aria-label",`${this._t("settings")}: ${d.join(", ")}`)}_radioRow(e,i,n,r){let o=`opt-${e}`,a=Object.assign(document.createElement("span"),{className:"name",id:o,textContent:i}),l=document.createElement("div");l.className="row",l.dataset.key=e,l.setAttribute("role","radiogroup"),l.setAttribute("aria-labelledby",o);let c=(n.find(h=>h.value===r&&!h.disabled)??n.find(h=>!h.disabled))?.value,u=n.findIndex(h=>h.value===r);l.style.setProperty("--n",String(n.length)),u>=0&&l.style.setProperty("--i",String(u)),l.append(...n.map(h=>{let f=document.createElement("button");if(f.type="button",f.dataset.option=h.value,f.setAttribute("role","radio"),f.setAttribute("aria-checked",String(h.value===r)),f.tabIndex=h.value===c?0:-1,f.disabled=h.disabled,h.title&&(f.title=h.title),h.level){let p=document.createElement("span");p.className="meter",p.setAttribute("aria-hidden","true");for(let _=1;_<=h.level[1];_++){let m=document.createElement("i");m.style.height=`${_/h.level[1]*100}%`,_<=h.level[0]&&(m.dataset.on=""),p.append(m)}f.append(p)}return f.append(Object.assign(document.createElement("span"),{textContent:h.text})),f}));let d=document.createElement("div");return d.className="field",d.append(a,l),d}async _setOption(e,i){if(e==="repeats"){this._repeats=Number(i),this._renderSettings();return}let n=this._related(e);if(!n)return;let{msg:r}=this._els,o=this._seq;try{if(await this._hass.callService("select","select_option",{option:i},{entity_id:n.entity_id}),o!==this._seq)return;this._beforeError!=null&&r.dataset.error==="true"&&(r.dataset.error="false",r.textContent=this._beforeError),this._beforeError=null}catch(a){if(o!==this._seq)return;r.dataset.error!=="true"&&(this._beforeError=r.textContent),r.dataset.error="true",r.textContent=this._t("commandFailed",{error:a?.message??String(a)})}}_related(e){let i=this._hass,n=i.entities??{},r=n[this._config.entity]?.device_id;if(!r)return null;this._relatedOf!==n&&(this._relatedOf=n,this._relatedIds={});let o=this._relatedIds[e]??=Object.keys(n).find(a=>n[a].device_id===r&&n[a].platform===gi&&n[a].translation_key===e)??null;return o?i.states[o]??null:null}async _command(e){let i=this._hass.states[this._config.entity],n=e==="toggle"?["cleaning","returning"].includes(i?.state)?"pause":"start":e;try{await this._hass.callService("vacuum",n,{},{entity_id:this._config.entity}),n==="start"&&(this._repeats=1)}catch(r){this._pick(null);let{panel:o,msg:a,clean:l,cancel:c}=this._els;o.hidden=!1,l.hidden=!0,c.textContent=this._t("close"),a.dataset.error="true",a.textContent=this._t("commandFailed",{error:r?.message??String(r)})}}_status(e,i=!1){this._els.status.textContent=e,this._els.status.hidden=!e,this._els.status.dataset.wait=String(i),e&&!i&&this._say(e)}_mapStatus(){let{entity:e,model:i}=this._config;this._noWebgl?this._status(this._t("noWebgl")):e?this._map?i&&!this._map.dock?this._status(this._t("noDock"),!0):this._status(""):this._status(this._t("waiting"),!0):this._status(this._t("noEntity"))}_subscribe(){let e=this._config?.entity;this._sub||!e||!this._hass?.connection||!this.isConnected||(this._subEntity=e,this._sub=this._hass.connection.subscribeMessage(i=>e===this._config.entity&&this._onMap(i),{type:`${gi}/map/subscribe`,entity_id:e}).catch(i=>{this._sub=null,this._status(i?.code==="unknown_command"?this._t("noMap"):String(i?.message??i))}))}_unsubscribe(){let e=this._sub;this._sub=null,e?.then(i=>i?.()).catch(()=>{})}_onMap({path_tail:e,...i}){let n=!this._map,r=this._map&&"rooms"in i?Object.fromEntries(Object.entries(this._map).filter(([o])=>!nb.includes(o))):this._map;!i.dock&&this._map?.dock&&(i.map_id??this._map.map_id)===this._map.map_id&&delete i.dock,this._map={...r,...i},e&&(this._map.path=Bu(this._map.path,e)),this._mapStatus(),this._replaying||this._scene?.setMap(this._map),(n||"rooms"in i)&&this._labelRoutines(),"rooms"in i&&this._dropLostRooms(),this._els&&(n||"rooms"in i||"obstacles"in i)&&this._renderPlaces(),this._root&&(n||"rooms"in i)&&this._labelDownload(),this._els&&(n||"restrictions"in i)&&(this._els.restrict.hidden=!this._map.restrictions),this._hass&&this._renderHead()}_renderRoutines(){let e=this._els.routines;e.replaceChildren(...this._config.routines.map((i,n)=>{let r=document.createElement("button");return r.type="button",r.dataset.routine=String(n),r})),e.hidden=!this._config.routines.length,this._labelRoutines()}_labelRoutines(){let e=this._map?.rooms??{};this._els.routines.querySelectorAll("button").forEach(i=>{let n=this._config.routines[i.dataset.routine],r=jl(this._map?.rooms,n.rooms);i.textContent=n.name||n.rooms.map((a,l)=>e[r[l]]?.name??a).join(" + "),i.disabled=!this._map||r.includes(null);let o=n.rooms.filter((a,l)=>r[l]==null);i.title=i.disabled&&this._map?this._t("missing",{n:o.length,rooms:o.join(", ")}):""})}async _runRoutine(e){let i=this._config.routines[e],n=jl(this._map?.rooms,i.rooms);if(!this._map||n.includes(null))return;let r={segments:n};for(let u of["repeats","suction_level","water_volume"])i[u]!=null&&(r[u]=i[u]);let o=this._els.routines.querySelector(`[data-routine="${e}"]`).textContent;this._pick(null);let{panel:a,clean:l,cancel:c}=this._els;a.hidden=!1,l.hidden=!0,c.textContent=this._t("close"),await this._start(r,o)}_labelDownload(){this._root.querySelector("[data-download]").setAttribute("aria-label",this._t(this._map?.views?"downloadFrames":"download"))}async _download(){if(!this._map?.grid)return;if(this._map.views){let c=this._config.camera||Ms,u=new URLSearchParams({fov:c.fov,height:c.height,tilt:c.tilt});try{let{path:d}=await this._hass.callWS({type:"auth/sign_path",path:`/api/${gi}/house/${this._config.entity}?${u}`,expires:60}),h=document.createElement("a");h.href=d,h.download=`house-${this._map.map_id}.zip`,h.click()}catch(d){this._status(String(d?.message??d))}return}let{map_id:e,grid:i,cells:n,rooms:r,dock:o}=this._map,a=new Blob([JSON.stringify({map_id:e,grid:i,cells:n,rooms:r,dock:o})],{type:"application/json"}),l=document.createElement("a");l.href=URL.createObjectURL(a),l.download=`floor-plan-${e}.json`,l.click(),setTimeout(()=>URL.revokeObjectURL(l.href),0)}_setZoneMode(e){if(this._pick(null),this._zoneMode=e,this._scene?.setZoneMode(e),this._renderButtons(),!e)return;let{panel:i,msg:n,clean:r,cancel:o}=this._els;i.hidden=!1,r.hidden=!0,n.textContent=this._t("drawZone"),o.textContent=this._t("cancel")}_setRestrictMode(e){if(this._pick(null),!e||!this._map?.restrictions)return;let i=this._map.restrictions,n=o=>{let a=o.map(c=>c[0]),l=o.map(c=>c[1]);return[Math.min(...a),Math.min(...l),Math.max(...a),Math.max(...l)]},r={walls:(i.walls??[]).map(o=>[...o]),no_go:(i.no_go??[]).map(n),no_mop:(i.no_mop??[]).map(n)};this._restrict={kind:"no_go",draft:r,done:[],picked:null},this._scene?.setRestrictMode("no_go"),this._renderButtons(),this._renderRestrict()}_changeRestrictions(e){let i=this._restrict;i.done.push(structuredClone(i.draft)),e(i.draft),i.picked=null,i.saved=!1,this._renderRestrict()}_addRestriction(e,i){this._restrict&&this._changeRestrictions(n=>n[e==="wall"?"walls":e].push(i))}_pickRestriction([e,i]){let n=this._restrict;if(!n)return;let r=null;if(n.draft.walls.forEach(([a,l,c,u],d)=>{let h=c-a,f=u-l,p=Math.max(0,Math.min(1,((e-a)*h+(i-l)*f)/(h*h+f*f||1))),_=Math.hypot(e-(a+p*h),i-(l+p*f));_<=250&&(!r||_<r.d)&&(r={kind:"walls",index:d,d:_})}),!r)for(let a of["no_go","no_mop"])n.draft[a].forEach(([l,c,u,d],h)=>{let f=(u-l)*(d-c);e>=l&&e<=u&&i>=c&&i<=d&&(!r||f<r.area)&&(r={kind:a,index:h,area:f})});let o=r&&n.picked?.kind===r.kind&&n.picked.index===r.index;n.picked=r&&!o?{kind:r.kind,index:r.index}:null,this._renderRestrict()}_deleteRestriction(){let e=this._restrict?.picked;e&&this._changeRestrictions(i=>i[e.kind].splice(e.index,1))}_undoRestrict(){let e=this._restrict;e?.done.length&&(e.draft=e.done.pop(),e.picked=null,this._renderRestrict())}async _saveRestrictions(){let e=this._restrict;if(!e)return;let{msg:i,clean:n}=this._els,r=e.done.length;n.disabled=!0;try{if(await this._hass.callService(gi,"vacuum_set_restricted_zone",{walls:e.draft.walls,zones:e.draft.no_go,no_mops:e.draft.no_mop},{entity_id:this._config.entity}),this._restrict!==e)return;e.done=e.done.slice(r),e.saved=!e.done.length,this._renderRestrict()}catch(o){if(this._restrict!==e)return;i.dataset.error="true",i.textContent=this._t("saveFailed",{error:o?.message??String(o)})}finally{this._restrict===e&&(n.disabled=!1)}}_renderRestrict(){let e=this._restrict;if(!e)return;let{draft:i,kind:n,picked:r}=e;this._scene?.setRestrictMode(n),this._scene?.setRestrictions({walls:i.walls,no_go:i.no_go.map(Vl),no_mop:i.no_mop.map(Vl)},r);let{panel:o,msg:a,kinds:l,clean:c,cancel:u,undo:d,second:h}=this._els,f={no_go:"var(--error-color, #db4437)",no_mop:"#b44dff",wall:"var(--error-color, #db4437)"};o.hidden=!1,l.hidden=!1,l.firstChild||(l.innerHTML=Object.keys(f).map(m=>`<button type="button" data-kind="${m}" style="--kind: ${f[m]}"></button>`).join(""));for(let m of l.children)m.textContent=this._t(m.dataset.kind),m.setAttribute("aria-pressed",String(m.dataset.kind===n));this._labelMap();let p=["no_go","no_mop","walls"].map(m=>this._t(`count_${m}`,{n:i[m].length})).join(", ");a.dataset.error="false";let _=r&&this._t(r.kind==="walls"?"wall":r.kind);a.textContent=e.saved?this._t("saved"):r?this._t("restrictPicked",{kind:_}):`${this._t("drawRestrict",{kind:this._t(n).toLowerCase()})} \xB7 ${p}`,d.hidden=!e.done.length,d.textContent=this._t("undoChange"),h.hidden=!r,h.textContent=this._t("deleteIt"),this._second=()=>this._deleteRestriction(),c.hidden=!e.done.length,c.textContent=this._t("save"),u.textContent=this._t(e.done.length?"cancel":"close")}_setPointMode(e){if(this._pick(null),this._pointMode=e,this._scene?.setPointMode(e),this._renderButtons(),!e)return;let{panel:i,msg:n,clean:r,cancel:o}=this._els;i.hidden=!1,r.hidden=!0,n.textContent=this._t("pickPoint"),o.textContent=this._t("cancel")}_offerPoint(e){this._seq++,this._point=e,this._scene?.showPoint(e);let{msg:i,clean:n,cancel:r,second:o}=this._els;n.disabled=o.disabled=!1;let a=this._map?.rooms?.[$n(this._map,...e)]?.name;i.dataset.error="false",i.textContent=a?this._t("spotPicked",{room:a}):this._t("spotFloor"),r.textContent=this._t("cancel"),n.hidden=!1,n.textContent=this._t("spot"),o.hidden=!1,o.textContent=this._t("goHere"),this._second=()=>this._goHere(),this._offerSettings()}async _goHere(){if(!this._point)return;let[e,i]=this._point,{msg:n,cancel:r,second:o}=this._els,a=this._seq;o.disabled=!0;try{if(await this._hass.callService(gi,"vacuum_goto",{x:e,y:i},{entity_id:this._config.entity}),a!==this._seq)return;n.dataset.error="false",n.textContent=this._t("going"),r.textContent=this._t("close")}catch(l){if(a!==this._seq)return;n.dataset.error="true",n.textContent=this._t("failed",{error:l?.message??String(l)})}finally{a===this._seq&&(o.disabled=!1)}}_offerObstacle(e){this._pick(null);let{panel:i,msg:n,clean:r,cancel:o}=this._els,a=vo(e.type,this._lang());i.hidden=!1,n.dataset.error="false",n.textContent=this._t(e.ignored?"ignored":"avoided",{thing:a});let l=Lo([e],this._map?.path).get(e);l!=null&&(n.textContent+=`. ${this._t("passedAt",{cm:Math.round(l/10)})}`),o.textContent=this._t("close"),r.hidden=e.code==null,r.textContent=this._t(e.ignored?"avoid":"ignore"),this._obstacle=e,e.photo&&(this._showPhoto(e),this._describe(e))}async _describe(e){if(!this._map?.ai)return;let i=this._seq,n=this._els.ai;n.replaceChildren(Object.assign(document.createElement("span"),{textContent:this._t("aiLooking")})),n.hidden=!1;let r;try{r=await this._hass.callWS({type:`${gi}/ai/obstacle`,entity_id:this._config.entity,photo:e.photo})}catch{r=null}if(i!==this._seq||this._obstacle!==e)return;if(!r){n.hidden=!0;return}let o=document.createElement("div");o.append(Object.assign(document.createElement("b"),{textContent:r.thing}),r.description?` \u2014 ${r.description}`:"");let a=document.createElement("div");a.className="chips";let l=(c,u=!1)=>{let d=Object.assign(document.createElement("span"),{className:"chip",textContent:c});d.dataset.warn=String(u),a.append(d)};r.pet_waste&&l(this._t("aiPetWaste"),!0),r.pick_up&&l(this._t("aiPickUp")),r.avoid===!1&&l(this._t("aiGoOver")),n.replaceChildren(o,...a.childNodes.length?[a]:[]),this._say([o,...a.childNodes].map(c=>c.textContent).join(". "))}async _showRoomThings(e){if(!this._map?.ai)return;let i=this._seq,{ai:n,photo:r}=this._els,o;try{o=await this._hass.callWS({type:`${gi}/ai/room`,entity_id:this._config.entity,room:Number(e)})}catch{return}if(i!==this._seq||!o?.things?.length)return;let a=o.when?new Date(o.when*1e3).toLocaleString(this._lang(),{weekday:"short",hour:"2-digit",minute:"2-digit"}):"",l=document.createElement("ul");for(let c of o.things){let u=document.createElement("li");u.append(Object.assign(document.createElement("b"),{textContent:c.thing}),c.where?` \u2014 ${c.where}`:""),c.under_furniture&&u.append(` (${this._t("aiUnder")})`),l.append(u)}if(n.replaceChildren(Object.assign(document.createElement("span"),{textContent:this._t("aiSeenHere",{when:a})}),l),n.hidden=!1,this._say([...n.querySelectorAll("span, li")].map(c=>c.textContent).join(". ")),o.picture)try{let{path:c}=await this._hass.callWS({type:"auth/sign_path",path:o.picture,expires:60});if(i!==this._seq)return;r.alt=this._t("aiFrameOf",{room:this._map.rooms?.[e]?.name??`#${e}`}),r.src=c,r.hidden=!1}catch{}}async _showPhoto(e){let i=this._seq,n=this._els.photo;try{let{path:r}=await this._hass.callWS({type:"auth/sign_path",path:`/api/${gi}/obstacle_photo/${this._config.entity}/${encodeURIComponent(e.photo)}`,expires:60});if(i!==this._seq||this._obstacle!==e)return;n.alt=this._t("photoOf",{thing:Bl(e.type,this._lang())}),n.src=r,n.hidden=!1}catch{}}async _ignoreObstacle(){let e=this._obstacle;if(!e)return;let{msg:i,clean:n}=this._els,r=this._seq;n.disabled=!0;try{if(await this._hass.callService(gi,"vacuum_set_obstacle_ignore",{x:Math.trunc(e.x),y:Math.trunc(e.y),obstacle_ignored:!e.ignored},{entity_id:this._config.entity}),e.ignored=!e.ignored,this._map&&!this._replaying&&this._scene?.setMap({...this._map,obstacles:[...this._map.obstacles??[]]}),r!==this._seq)return;i.dataset.error="false",i.textContent=this._t(e.ignored?"ignored":"avoided",{thing:vo(e.type,this._lang())}),n.textContent=this._t(e.ignored?"avoid":"ignore")}catch(o){if(r!==this._seq)return;i.dataset.error="true",i.textContent=this._t("commandFailed",{error:o?.message??String(o)})}finally{r===this._seq&&(n.disabled=!1)}}_offerZone(e){let i=this._zones??[];if(i.length>=Op){this._scene.setZones(i),this._els.msg.dataset.error="true",this._els.msg.textContent=this._t("maxZones",{n:Op});return}this._zones=[...i,e],this._renderZones()}_undoZone(){this._zones=(this._zones??[]).slice(0,-1),this._renderZones()}_renderZones(){let e=this._zones??[];this._scene?.setZones(e);let{panel:i,msg:n,clean:r,cancel:o,undo:a}=this._els,l=d=>(d/1e3).toLocaleString(this._lang(),{maximumFractionDigits:1}),c=d=>`${l(d[2]-d[0])} \xD7 ${l(d[3]-d[1])} m`;if(i.hidden=!1,n.dataset.error="false",o.textContent=this._t("cancel"),a.textContent=this._t("undo"),a.hidden=!e.length,!e.length){n.textContent=this._t("drawZone"),r.hidden=!0,this._els.tune.hidden=!0,this._els.opts.hidden=!0;return}let[u]=e;n.textContent=e.length===1?this._t("zoneSize",{w:l(u[2]-u[0]),h:l(u[3]-u[1])}):this._t("zones",{n:e.length,sizes:e.map(c).join(" \xB7 ")}),r.hidden=!1,r.textContent=e.length===1?this._t("cleanZone"):this._t("cleanZones",{n:e.length}),this._offerSettings()}async _showHistory(){this._pick(null);let{panel:e,msg:i,list:n,coverage:r,clean:o,cancel:a}=this._els;e.hidden=!1,o.hidden=!0,a.textContent=this._t("close"),this._els.history.setAttribute("aria-pressed","true");let l=this._seq,c;try{({cleanings:c}=await this._hass.callWS({type:`${gi}/history`,entity_id:this._config.entity}))}catch(h){if(l!==this._seq)return;i.dataset.error="true",i.textContent=this._t("noReplay",{error:h?.message??String(h)});return}if(l!==this._seq)return;this._cleanings=c,i.textContent=this._t(c.length?"lastCleanings":"noHistory");let u=this._map?.rooms??{},d=h=>new Date(h*1e3).toLocaleString(this._lang(),{weekday:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});n.replaceChildren(...c.slice(0,10).map(h=>{let f=document.createElement("button");f.type="button",f.dataset.start=String(h.start),f.disabled=!h.has_map;let p=h.rooms.length?h.rooms.map(m=>u[m]?.name??`#${m}`).join(", "):this._t("whole"),_=[h.duration!=null&&`${h.duration} min`,h.area!=null&&`${h.area} m\xB2`,p].filter(Boolean).join(", ");return f.append(Object.assign(document.createElement("span"),{className:"when",textContent:d(h.start)})," ",Object.assign(document.createElement("span"),{className:"what",textContent:_})),f})),n.hidden=!c.length,r.hidden=!c.some(h=>h.has_map),r.textContent=this._t("coverage"),r.setAttribute("aria-pressed",String(!!this._coverage))}async _path(e){return this._hass.callWS({type:`${gi}/history/path`,entity_id:this._config.entity,start:e})}async _replay(e){let{msg:i,list:n,cancel:r}=this._els,o=new Date(e*1e3).toLocaleString(this._lang(),{weekday:"long",hour:"2-digit",minute:"2-digit"}),a=++this._seq,l;try{l=await this._path(e)}catch(p){if(a!==this._seq)return;i.dataset.error="true",i.textContent=this._t("noReplay",{error:p?.message??String(p)});return}if(a!==this._seq)return;if(this._map&&l.map_id!==this._map.map_id){i.dataset.error="true",i.textContent=this._t("otherMap");return}let c=l.path.flatMap(p=>p.points.map(_=>[..._,p.mode]));if(c.length<2){i.dataset.error="true",i.textContent=this._t("emptyReplay");return}this._stopReplay(),n.hidden=!0,i.dataset.error="false",i.textContent=this._t("replaying",{when:o,speed:Np}),r.textContent=this._t("live");let u=c.slice(1).reduce((p,_,m)=>p+Math.hypot(_[0]-c[m][0],_[1]-c[m][1]),0),d=Math.min(9e4,Math.max(8e3,u/.3/Np)),h=performance.now(),f=()=>{let p=Math.min(1,(performance.now()-h)/d),_=Math.max(2,Math.round(p*c.length)),m=[];for(let[v,T,E]of c.slice(0,_))m.at(-1)?.mode!==E&&m.push({mode:E,points:m.length?[m.at(-1).points.at(-1)]:[]}),m.at(-1).points.push([v,T]);let[g,y]=[c[_-2],c[_-1]],S=Math.round(Math.atan2(y[1]-g[1],y[0]-g[0])*180/Math.PI);this._scene?.setMap({...this._map,path:m,robot:[y[0],y[1],S],active:l.rooms,room:null,obstacles:[],new_cells:[]}),p>=1&&(clearInterval(this._replaying),this._replaying=-1,i.textContent=this._t("replayed",{when:o}))};this._replaying=setInterval(f,120),f()}_stopReplay(){this._replaying&&(clearInterval(this._replaying),this._replaying=null,this._map&&this._scene?.setMap(this._map))}async _toggleCoverage(){let{coverage:e}=this._els;if(!this._coverageBusy){if(this._coverage)this._coverage=null,this._scene?.setCoverage(null);else{let i=(this._cleanings??[]).filter(o=>o.has_map&&o.map_id===this._map?.map_id).slice(0,sb),n=[],{entity:r}=this._config;this._coverageBusy=!0;try{for(let o of i)n.push((await this._path(o.start).catch(()=>null))?.path??[])}finally{this._coverageBusy=!1}if(r!==this._config.entity)return;this._coverage=n,this._scene?.setCoverage(n)}e.setAttribute("aria-pressed",String(!!this._coverage))}}_pick(e){this._seq++,this._stopReplay(),this._els&&(this._els.photo.hidden=!0,this._els.photo.removeAttribute("src"),this._els.ai.hidden=!0,this._els.ai.replaceChildren(),this._els.list.hidden=!0,this._els.coverage.hidden=!0,this._els.opts.hidden=!0,this._els.tune.hidden=!0,this._els.look.hidden=!0,this._els.settings.setAttribute("aria-pressed","false"),this._els.station.setAttribute("aria-pressed","false"),this._els.history.setAttribute("aria-pressed","false"),this._stationOpen=!1),e==null&&this._zoneMode&&(this._zoneMode=!1,this._zones=[],this._scene?.setZoneMode(!1),this._root&&this._renderButtons()),this._split&&(this._split=null,this._scene?.setRestrictMode(null),this._scene?.setRestrictions(null),this._root&&this._labelMap()),e==null&&this._restrict&&(this._restrict=null,this._scene?.setRestrictMode(null),this._scene?.setRestrictions(null),this._els&&(this._els.kinds.hidden=!0),this._root&&this._renderButtons()),e==null&&this._pointMode&&(this._pointMode=!1,this._point=null,this._scene?.setPointMode(!1),this._root&&this._renderButtons()),this._second=null,this._obstacle=null,this._beforeError=null,this._els&&(this._els.undo.hidden=!0,this._els.second.hidden=!0,this._els.clean.disabled=this._els.second.disabled=!1);let i=this._map?.rooms??{},n=(this._picked??[]).filter(o=>i[o]),r=e!=null&&i[e]?String(e):null;this._picked=r==null?[]:n.includes(r)?n.filter(o=>o!==r):[...n,r],this._offerRooms()}_offerRooms(){let e=this._map?.rooms??{};this._scene?.select(this._picked),this._els&&this._renderPlaces();let{panel:i,msg:n,clean:r,cancel:o}=this._els;if(i.hidden=!this._picked.length,n.dataset.error="false",n.textContent="",!this._picked.length)return;let a=l=>e[l]?.name??`#${l}`;r.hidden=!1,this._picked.length===1?r.textContent=this._t("clean",{room:a(this._picked[0])}):(n.textContent=this._t("rooms",{rooms:this._picked.map(a).join(" \u2192 ")}),r.textContent=this._t("cleanRooms",{n:this._picked.length})),o.textContent=this._t("cancel"),this._offerSettings(),this._offerRoomEdits(),this._picked.length===1&&(this._els.look.hidden=!this._scene,this._els.look.lastElementChild.textContent=this._t("look"),this._showRoomThings(this._picked[0]))}_keepPicked(e){this._pick(null),this._picked=e,e.length&&this._offerRooms()}_dropLostRooms(){if(this._editing)return;let e=this._picked??[],i=e.filter(n=>this._map.rooms?.[n]);i.length<e.length&&this._keepPicked(this._split?[]:i)}_lookCloser(){let[e]=this._picked??[];this._opener=this._scene?.renderer.domElement,this._pick(null),e!=null&&(this._follow=!1,this._scene?.setFollow(!1),this._scene?.showRoom(e),this._renderButtons())}_offerRoomEdits(){let e=this._picked??[],{second:i,msg:n}=this._els;if(!this._map?.room_edits||!e.length||e.length>2)return;let r=o=>this._map.rooms[o]?.name??`#${o}`;i.hidden=!1,i.disabled=!1,e.length===2?(i.textContent=this._t("merge"),this._second=()=>{n.textContent=this._t("mergeHow",{a:r(e[0]),b:r(e[1])}),this._roomEdit("vacuum_merge_segments",{segments:e.map(Number)})}):(i.textContent=this._t("split"),this._second=()=>this._startSplit(e[0]))}_startSplit(e){let{msg:i,clean:n,second:r}=this._els,o=this._map.rooms[e]?.name??`#${e}`;this._split={room:e,line:null},this._scene?.setRestrictMode("wall"),this._labelMap(),this._renderPlaces(),i.textContent=this._t("splitHow",{room:o}),n.textContent=this._t("splitHere",{room:o}),this._els.look.hidden=!0,n.disabled=!0,r.hidden=!0,this._els.tune.hidden=!0,this._els.opts.hidden=!0}_splitLine(e){this._split.line=e,this._scene?.setRestrictions({walls:[e],no_go:[],no_mop:[]}),this._els.clean.disabled=!1}async _roomEdit(e,i){let{msg:n,clean:r,second:o}=this._els,a=this._seq;r.disabled=o.disabled=!0,this._editing=!0;try{await this._hass.callService(gi,e,i,{entity_id:this._config.entity}),a===this._seq&&this._pick(null)}catch(l){if(a!==this._seq)return;n.dataset.error="true",n.textContent=this._t("editFailed",{error:l?.message??String(l)}),r.disabled=o.disabled=!1}finally{this._editing=!1,this._dropLostRooms()}}_offerSettings(){let{tune:e,settings:i}=this._els;e.hidden=i.hidden,this._renderSettings()}async _clean(){if(this._split){this._split.line&&await this._roomEdit("vacuum_split_segments",{segment:Number(this._split.room),line:this._split.line});return}if(this._restrict){await this._saveRestrictions();return}if(this._obstacle){await this._ignoreObstacle();return}if(this._point){await this._cleanSpot();return}let e=this._picked??[],i=this._zones??[];if(!e.length&&!i.length)return;let{clean:n}=this._els,r=this._seq;n.disabled=!0;try{let o=(this._repeats??1)>1?{repeats:this._repeats}:{},a=c=>this._map.rooms[c]?.name??`#${c}`,l=i.length?await this._start({zone:i,...o},i.length===1?this._t("theZone"):this._t("theZones",{n:i.length}),"vacuum_clean_zone"):await this._start({segments:e.map(Number),...o},e.map(a).join(", "));if(l&&r!==this._seq){let c=this._picked.filter(u=>!e.includes(u));c.length<this._picked.length&&this._keepPicked(c)}else l&&(this._picked=[],this._zones=[],n.hidden=!0,this._els.undo.hidden=!0,this._els.tune.hidden=this._els.look.hidden=!0,this._els.opts.hidden=!0)}finally{r===this._seq&&(n.disabled=!1)}}async _cleanSpot(){let{clean:e,second:i}=this._els,n=this._seq;e.disabled=!0;try{let r=(this._repeats??1)>1?{repeats:this._repeats}:{};await this._start({points:[this._point],...r},this._t("theSpot"),"vacuum_clean_spot")&&n===this._seq&&(e.hidden=!0,i.hidden=!0,this._els.tune.hidden=!0,this._els.opts.hidden=!0)}finally{n===this._seq&&(e.disabled=!1)}}async _start(e,i,n="vacuum_clean_segment"){let{msg:r,cancel:o}=this._els,a=this._seq;try{return await this._hass.callService(gi,n,e,{entity_id:this._config.entity}),this._repeats=1,a!==this._seq||(r.dataset.error="false",r.textContent=this._t("started",{room:i}),o.textContent=this._t("close")),!0}catch(l){return a!==this._seq||(r.dataset.error="true",r.textContent=this._t("failed",{error:l?.message??String(l)})),!1}}};customElements.get("dreame-vacuum-3d-card")||(customElements.define("dreame-vacuum-3d-card",vu),window.customCards=window.customCards||[],window.customCards.push({type:"dreame-vacuum-3d-card",name:"Dreame Vacuum 3D Card",description:"The robot moving through a 3D model of your house",preview:!1,documentationURL:"https://github.com/dortizesquivel/dreame-vacuum-3d"}),console.info("%c DREAME-VACUUM-3D-CARD ","color:#fff;background:#03a9f4;font-weight:700"));
