(()=>{'use strict';
const $=x=>document.getElementById(x),view=$('view'),voice=$('voice');
const cues=[{id:'cue6',time:1,text:'There is a blue cup on the table.',audio:'cue6'},{id:'cue10',time:10,text:'The blue cup rests on a wooden table.',audio:'cue10'}];
const presentation=new URLSearchParams(location.search).get('mode')!=='studio';
document.body.classList.toggle('presentation',presentation);
document.body.classList.toggle('studio-mode',!presentation);
document.body.dataset.appBuild='syncast-v032';
const issueNames={detail:'Not enough detail or unclear',accuracy:'Possibly inaccurate'};
const S={task:'t1',view:'home',on:false,sound:true,paused:true,current:null,history:[],selected:null,returnTime:0,issue:'',note:'',busy:false,saved:false,lastSpoken:null,frame:null,original:false,replay:false};
const clip=document.createElement('video');clip.id='clip';clip.src='assets/tabletop.mp4';clip.poster='assets/blue-cup.jpg';clip.preload='auto';clip.muted=true;clip.playsInline=true;clip.setAttribute('aria-hidden','true');clip.tabIndex=-1;
const player=document.createElement('div');player.id='player';player.innerHTML=`<p class="kicker">EVERYDAY STORIES</p><h2 tabindex="-1">A quiet moment</h2><div class="video-wrap"><div id="mediaSlot"></div><span class="state-pill" id="playState" aria-hidden="true"></span></div><div class="timeline"><b id="clock">00:00</b><span>00:18</span></div><progress id="progress" max="18" value="0" aria-label="Video progress"></progress><section class="narration" aria-label="Visual narration"><div class="narration-head"><b>VISUAL NARRATION <span id="onState">OFF</span></b><button data-action="toggle" id="narrationToggle" aria-pressed="false">Turn on</button></div><p id="narrationText"></p></section><div class="two-buttons"><button class="button" data-action="playpause" id="playToggle">Pause video</button><button class="button" data-action="history">Recent narrations</button></div><button class="button primary" data-action="details">Hear frame details</button><button class="button" data-action="report">Report narration issue</button><p class="footnote" id="playerHint">Details pause the video. Resume when you choose.</p>`;
player.querySelector('#mediaSlot').append(clip);
const panels=document.createElement('div');panels.id='panels';view.append(player,panels);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=t=>{t=Math.max(0,Math.floor(t||0));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');};
const duration=()=>Number.isFinite(clip.duration)?clip.duration:18;
const atTime=t=>[...cues].reverse().find(c=>t>=c.time)||null;
let speechToken=0,queuedCue=null,activeCue=null;
const helpText='Syncast is for blind and low-vision viewers. With your screen reader, move through controls to hear their names, then activate the control you want. With a keyboard, use Tab and Shift+Tab to move, Enter or Space to activate buttons, and arrow keys to choose radio options. Start watching opens a paused video. Turn visual narration on to hear scene descriptions. Hear frame details pauses the video. Close details keeps it paused. Report narration issue lets you choose a current or earlier line without providing the correct answer. Escape closes details or cancels a report. App audio controls our speech; it does not mute your screen reader. Some descriptions are preset and need verification against your video.';
const cue=id=>cues.find(c=>c.id===id)||cues[0];
function status(t){$('live').textContent='';requestAnimationFrame(()=>{$('live').textContent=t;});}
function restoreVolume(){clip.volume=1;}
function stopSpeech(){speechToken++;queuedCue=null;activeCue=null;voice.pause();voice.removeAttribute('src');voice.load();if('speechSynthesis'in window)window.speechSynthesis.cancel();restoreVolume();}
function error(t){$('errorBanner').hidden=!t;$('errorBanner').textContent=t;}
function sound(name,automatic=false){
 if(!S.sound)return;
 if(automatic&&activeCue){queuedCue=name;return;}
 stopSpeech();const token=speechToken;activeCue=name;clip.volume=.2;
 voice.src='assets/'+name+'.m4a';voice.play().catch(e=>{if(token!==speechToken)return;activeCue=null;queuedCue=null;restoreVolume();if(e.name!=='AbortError')error('App audio could not play. Read the visible description with your screen reader, or try again.');});
}
voice.addEventListener('ended',()=>{activeCue=null;restoreVolume();const next=queuedCue;queuedCue=null;if(next&&S.view==='player'&&!S.paused&&S.on)sound(next,true);});
function syncCue(){const c=atTime(clip.currentTime);S.current=c?.id||null;for(const past of cues)if(past.time<=clip.currentTime&&!S.history.includes(past.id))S.history.push(past.id);return c;}
function captureFrame(){try{if(clip.readyState<2)return null;const c=document.createElement('canvas');c.width=clip.videoWidth;c.height=clip.videoHeight;c.getContext('2d').drawImage(clip,0,0);return c.toDataURL('image/jpeg',.8);}catch{return null;}}
function refreshAudioLabels(){const b=$('soundToggle');b.textContent='App speech '+(S.sound?'on':'off');b.setAttribute('aria-pressed',String(S.sound));b.setAttribute('aria-label','App spoken descriptions. '+(S.sound?'On':'Off')+'. Does not control your screen reader.');const o=$('originalToggle');o.textContent='Video sound '+(S.original?'on':'off');o.setAttribute('aria-pressed',String(S.original));clip.muted=!S.original;}
function focus(action){const scope=S.view==='player'?player:panels;const target=action==='chosenIssue'?scope.querySelector('input[name="issue"]:checked'):action?scope.querySelector(`[data-action="${action}"]`):scope.querySelector('h2');if(target)target.focus();}
function updatePlayer(){
 if(!player.isConnected)return;
 const current=S.current?cue(S.current):null;player.querySelector('#clock').textContent=fmt(clip.currentTime);player.querySelector('#progress').max=duration();player.querySelector('#progress').value=clip.currentTime;player.querySelector('.timeline > span').textContent=fmt(duration());
 player.querySelector('#progress').setAttribute('aria-valuetext',`${fmt(clip.currentTime)} of ${fmt(duration())}`);
 player.querySelector('#playState').textContent=S.paused?'PAUSED':'PLAYING';player.querySelector('#playToggle').textContent=S.paused?(S.replay?'Replay video':'Resume playback'):'Pause video';
 player.querySelector('#onState').textContent=S.on?'ON':'OFF';const toggle=player.querySelector('#narrationToggle');toggle.textContent=S.on?'Turn off':'Turn on';toggle.setAttribute('aria-label','Visual narration');toggle.setAttribute('aria-pressed',String(S.on));
 const text=player.querySelector('#narrationText');text.textContent=S.on?(current?current.text:(S.paused?'Visual narration is on. Resume playback to hear descriptions.':'Visual narration is on.')):'Hear the visual details of this moment.';text.className=S.on?'':'off-copy';
 player.querySelector('#playerHint').textContent=S.paused?`Video is paused at ${fmt(clip.currentTime)}. Resume playback when you choose.`:'Details pause the video. Resume when you choose.';
}
function button(label,act,primary=false,disabled=false){return `<button class="button${primary?' primary':''}" data-action="${act}"${disabled?' disabled':''}>${label}</button>`;}
function quote(c){return `<div class="quote"><p class="timestamp">NARRATION AT ${fmt(c.time)}</p><span class="label">ORIGINAL NARRATION</span><blockquote>“${esc(c.text)}”</blockquote></div>`;}
function pausedInfo(){return `<p class="info-strip">Video stays paused at ${fmt(S.returnTime)}.</p>`;}
function render(action,announce){
 refreshAudioLabels();
 player.hidden=S.view!=='player';panels.hidden=S.view==='player';
 if(S.view==='player'){updatePlayer();}
 else if(S.view==='home')panels.innerHTML=`<p class="kicker">MORE CONTEXT. YOUR CONTROL.</p><h2 tabindex="-1">Every story.<br>Within reach.</h2><p class="sub">Visual narration for blind and low-vision short-video viewers.</p><img class="hero-image" src="assets/blue-cup.jpg" alt="Sample video thumbnail">${button('Start watching','watch',true)}${button('How to use Syncast','help')}<p class="home-note">Use your screen reader to hear control names. Keyboard: Tab to move; Enter to activate. The video starts paused.</p>${presentation?'':`<details><summary>Demo task shortcuts</summary><div class="task-list"><button class="button" data-task="t1">T1 · Turn narration on</button><button class="button" data-task="t2">T2 · Hear details, then resume</button><button class="button" data-task="t3">T3 · Report an earlier narration</button></div></details>`}`;
 else if(S.view==='help')panels.innerHTML=`<p class="kicker">ACCESS AND CONTROLS</p><h2 tabindex="-1">How to use Syncast</h2><p class="sub">${esc(helpText)}</p>${button('Read these instructions aloud','readHelp')}${button('Return to previous screen','closeHelp',true)}`;
 else if(S.view==='details')panels.innerHTML=`<p class="kicker">FRAME DETAILS / ${fmt(S.returnTime)}</p><h2 tabindex="-1">A closer look</h2>${S.frame?`<img class="frame-image" src="${S.frame}" alt="Captured video frame at ${fmt(S.returnTime)}">`:'<p class="info-strip">Frame preview unavailable. The video position is preserved.</p>'}<p class="footnote">Preset sample description below; not generated from this frame. Verify it against your clip.</p>${pausedInfo()}<dl class="details-list"><div><dt>OBJECT</dt><dd>One blue cup</dd></div><div><dt>POSITION</dt><dd>Center of the table</dd></div><div><dt>DIRECTION</dt><dd>Handle points right</dd></div></dl><p class="detail-tail">Nothing blocks the view behind the cup.</p>${button('Replay frame description','replay',false)}${button('Close details — stay paused','closeDetails',true)}<p class="footnote">Narration stays ${S.on?'on':'off'}. Playback resumes only when you choose.</p>`;
 else if(S.view==='target'||S.view==='history'){
 const reporting=S.view==='target';const latest=S.history[S.history.length-1];
 panels.innerHTML=`<p class="stepper">${reporting?'01 / 03 · CHOOSE NARRATION':'RECENT NARRATIONS'}</p><h2 tabindex="-1">${reporting?'Which narration?':'Listen to a recent line'}</h2><p class="sub">${reporting?'Report the current line or an earlier one.':'Listening here does not move your video.'}</p>${pausedInfo()}<fieldset><legend>Narration to ${reporting?'report':'hear'}</legend>${S.history.length?'':'<p>No narration is available yet. Return to the video and continue playback.</p>'}${[...S.history].reverse().map(id=>{const c=cue(id);return `<label class="option"><input type="radio" name="target" value="${c.id}" ${S.selected===id?'checked':''}><span><b>${id===latest?'Current':'Previous'} · ${fmt(c.time)}</b><small>${esc(c.text)}</small></span></label>`;}).join('')}</fieldset>${button('Hear selected narration','listenTarget',false,!S.history.length)}${button(reporting?'Continue to report':'Report this narration','toIssue',true,!S.history.length)}${button(reporting?'Cancel and return to video':'Back to video','cancel')}<p class="footnote">The original line and its time will stay visible for review.</p>`;
 }
 else if(S.view==='issue')panels.innerHTML=`<p class="stepper">02 / 03 · DESCRIBE THE ISSUE</p><h2 tabindex="-1">What was the issue?</h2>${quote(cue(S.selected))}<p class="sub">You can report missing detail. You do not need to verify the image or provide a correction.</p><fieldset><legend>Choose one issue</legend><label class="option"><input type="radio" name="issue" value="detail" ${S.issue==='detail'?'checked':''}><span><b>Not enough detail or unclear</b><small>Something you wanted to know was missing.</small></span></label><label class="option"><input type="radio" name="issue" value="accuracy" ${S.issue==='accuracy'?'checked':''}><span><b>Possibly inaccurate</b><small>Report a concern without proving what is correct.</small></span></label></fieldset><label class="field-label" for="note">What would you like to add? <span>(optional)</span></label><textarea id="note" maxlength="300" placeholder="For example: Which way does the handle point?">${esc(S.note)}</textarea><p class="count"><span id="noteCount">${S.note.length}</span> / 300</p>${button('Review report','review',true,!S.issue)}${button('Back to narration selection','backTarget')}<button class="text-link" data-action="cancel">Cancel and return to video</button>`;
 else if(S.view==='review')panels.innerHTML=`<p class="stepper">03 / 03 · REVIEW</p><h2 tabindex="-1">Check your report</h2>${quote(cue(S.selected))}<div class="review-item"><p class="label">ISSUE</p><p>${esc(issueNames[S.issue])}</p></div><div class="review-item"><p class="label">OPTIONAL NOTE</p><p>${S.note.trim()?esc(S.note.trim()):'No additional note.'}</p></div><p class="info-strip" style="margin-top:16px">Reporting ${fmt(cue(S.selected).time)}. Return to your paused video at ${Math.floor(S.returnTime)} seconds.</p>${button('Hear report summary','hearSummary')}${button('Submit report','submit',true)}${button('Edit report','edit')}<button class="text-link" data-action="cancel">Cancel and return to video</button>`;
 else if(S.view==='receipt')panels.innerHTML=`<div class="receipt-icon" aria-hidden="true">${S.saved?'✓':'!'}</div><p class="kicker">${S.saved?'REPORT SAVED ON THIS DEVICE':'REPORT NOT SAVED'}</p><h2 class="receipt-title" tabindex="-1">${S.saved?'Thank you for<br>speaking up.':'Your report<br>is still here.'}</h2><p class="sub">${S.saved?'Your feedback helps make visual stories more accessible.':'Local storage is unavailable. You can try again or return without saving.'}</p><div class="receipt-panel"><h3>${S.saved?'Saved on this device':'Could not save locally'}</h3><p><b>A quiet moment · ${fmt(cue(S.selected).time)}</b></p><p>${esc(issueNames[S.issue])}</p><p>${S.saved?'This demo saved your report in this browser only. Nothing was sent to a real reviewer.':'No report was saved or sent.'}</p></div>${!S.saved?button('Try saving again','submit',true):''}${button('Return to video — stays paused','return',true)}<p class="footnote">Return to ${fmt(S.returnTime)}. Narration stays ${S.on?'on':'off'}; the reported line has not changed.</p>`;
 if(S.view==='player')panels.replaceChildren();focus(action);if(announce)status(announce);
}
function waitForMedia(events,predicate,timeout=10000){return new Promise((resolve,reject)=>{let timer;const clean=()=>{clearTimeout(timer);events.forEach(e=>clip.removeEventListener(e,check));clip.removeEventListener('error',fail);};const fail=()=>{clean();reject(new Error('Video unavailable. Check assets/tabletop.mp4 and use python3 serve.py.'));};const check=()=>{if(clip.error)return fail();if(predicate()){clean();resolve();}};events.forEach(e=>clip.addEventListener(e,check));clip.addEventListener('error',fail);timer=setTimeout(()=>{clean();reject(new Error('Video loading timed out. Check the assets folder, then select Reload video.'));},timeout);check();});}
async function seekTo(t){
 await waitForMedia(['loadedmetadata','loadeddata','canplay','progress'],()=>clip.readyState>=1);
 t=Math.max(0,Math.min(t,duration()));
 if(Math.abs(clip.currentTime-t)<.025)return;
 await waitForMedia(['progress','loadeddata','canplay','durationchange'],()=>Array.from({length:clip.seekable.length},(_,i)=>[clip.seekable.start(i),clip.seekable.end(i)]).some(([a,b])=>t>=a&&t<=b));
 const pending=waitForMedia(['seeked','timeupdate'],()=>!clip.seeking&&Math.abs(clip.currentTime-t)<.08,5000);clip.currentTime=t;await pending;
}
async function start(task){
 stopSpeech();clip.pause();error('');S.task=task;S.on=task==='t2'||task==='t3';S.paused=true;S.replay=false;S.issue='';S.note='';S.history=[];S.returnTime=task==='t3'?10:task==='watch'?0:cues[0].time;S.current=null;S.lastSpoken=null;S.view='player';render();
 await seekTo(S.returnTime);$('retryMedia').hidden=true;syncCue();S.selected=S.current;updatePlayer();focus();status('Video ready and paused. Use Resume playback to start. Visual narration '+(S.on?'on':'off')+'.');
}
function freeze(){S.returnTime=clip.currentTime;S.paused=true;clip.pause();stopSpeech();}
async function returnPlayer(action,message){stopSpeech();clip.pause();await seekTo(S.returnTime);syncCue();S.paused=true;S.view='player';render(action,message);}
function summary(){return `Report about ${cue(S.selected).time} seconds. Original narration: ${cue(S.selected).text} Issue: ${issueNames[S.issue]}. ${S.note.trim()?'Additional note: '+S.note.trim(): 'No additional note.'} You will return to your paused video at ${Math.floor(S.returnTime)} seconds.`;}
async function act(a){
 if(a==='watch'){await start('watch');return;}
 if(a==='help'){
  if(S.view==='help')return;
  S.helpReturn=S.view;S.helpFromHeader=document.activeElement===$('helpButton');
  stopSpeech();if(S.view==='player')freeze();S.view='help';render(null,'How to use Syncast. Navigate the instructions using your screen reader.');return;
 }
 if(a==='closeHelp'){
  stopSpeech();S.view=S.helpReturn||'home';render(S.helpFromHeader?null:'help','Instructions closed.');
  if(S.helpFromHeader)$('helpButton').focus();return;
 }
 if(a==='readHelp'){stopSpeech();if(!S.sound){status(helpText);return;}if(!('speechSynthesis'in window)){error('Spoken help unavailable. Instructions are shown as text.');return;}const u=new SpeechSynthesisUtterance(helpText);u.lang='en-US';u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))error('Spoken help could not play. Use the text instructions.');};window.speechSynthesis.speak(u);return;}
 if(a==='retryMedia'){stopSpeech();clip.load();await start(S.task);return;}
 if(a==='toggle'){S.on=!S.on;updatePlayer();focus('toggle');status(`Visual narration is ${S.on?'on':'off'}.`);if(S.on){S.lastSpoken=S.current;if(S.current)sound(S.current);}else stopSpeech();return;}
 if(a==='playpause'){
  if(S.paused){stopSpeech();if(S.replay){S.returnTime=0;S.replay=false;S.history=[];S.lastSpoken=null;}await seekTo(S.returnTime);syncCue();S.paused=false;await clip.play();updatePlayer();focus('playpause');status(`Playback resumed from ${fmt(S.returnTime)}. Narration ${S.on?'on':'off'}.`);if(S.on&&S.current&&S.lastSpoken!==S.current){S.lastSpoken=S.current;sound(S.current,true);}}
  else{freeze();updatePlayer();focus('playpause');status(`Video paused at ${fmt(S.returnTime)}. Hear frame details or resume playback.`);}return;
 }
 if(a==='details'){freeze();syncCue();S.frame=captureFrame();S.view='details';render(null,`Video paused at ${fmt(S.returnTime)}. Preset sample description follows; it is not generated from the frame. Use Replay frame description to hear it.`);return;}
 if(a==='replay'){sound('details');return;}
 if(a==='closeDetails'){await returnPlayer('playpause','Details closed. Video is still paused. Resume playback when you are ready.');return;}
 if(a==='history'||a==='report'){freeze();syncCue();S.selected=S.current||S.history[S.history.length-1]||null;S.issue='';S.note='';S.view=a==='history'?'history':'target';render(null,`Video paused at ${fmt(S.returnTime)}. Choose a narration.`);return;}
 if(a==='listenTarget'){sound(S.selected);status(`Narration at ${fmt(cue(S.selected).time)}. ${cue(S.selected).text} Video stays paused.`);return;}
 if(a==='toIssue'){if(!S.history.includes(S.selected))return;stopSpeech();S.view='issue';render(null,`Reporting narration at ${fmt(cue(S.selected).time)}. Choose an issue. Adding a note is optional.`);return;}
 if(a==='backTarget'){stopSpeech();S.view='target';render(null,'Choose a narration. Your issue and note are retained.');return;}
 if(a==='review'){if(!S.issue)return;stopSpeech();S.view='review';render(null,'Review your report before submitting.');return;}
 if(a==='edit'){stopSpeech();S.view='issue';render('chosenIssue','Edit report. Your issue and optional note are retained.');return;}
 if(a==='hearSummary'){
  stopSpeech();if(!S.sound){status(summary());return;}
  if(!('speechSynthesis'in window)){error('Spoken readback is unavailable in this browser. The complete summary is shown above for your screen reader.');return;}
  const u=new SpeechSynthesisUtterance(summary());u.lang='en-US';u.rate=1;u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))error('Spoken readback could not start. The complete summary is shown as text.');};window.speechSynthesis.speak(u);status('Reading your report summary.');return;
 }
 if(a==='submit'){
  if(S.view==='receipt'&&S.saved)return;if(!S.issue||!S.history.includes(S.selected))return;
  stopSpeech();S.saved=false;try{const key='syncast-final-reports',data=JSON.parse(localStorage.getItem(key)||'[]');data.push({clip:'A quiet moment',narrationTime:cue(S.selected).time,original:cue(S.selected).text,issue:S.issue,issueLabel:issueNames[S.issue],note:S.note.trim(),returnTime:S.returnTime,status:'saved locally',createdAt:new Date().toISOString()});localStorage.setItem(key,JSON.stringify(data));S.saved=true;}catch{}
  S.view='receipt';render(null,S.saved?'Report saved on this device. Nothing was sent to a reviewer. Your video stays paused.':'Report could not be saved in this browser. No report was sent.');return;
 }
 if(a==='return'||a==='cancel'){stopSpeech();await returnPlayer(a==='return'?'playpause':'report',`Returned to video, still paused at ${fmt(S.returnTime)}. Narration ${S.on?'on':'off'}.`);return;}
}
async function run(fn){if(S.busy)return;S.busy=true;view.setAttribute('aria-busy','true');try{await fn();}catch(e){S.paused=true;clip.pause();stopSpeech();updatePlayer();error(e.message||'The media could not open. Please use the local preview server.');$('retryMedia').hidden=false;status('Media unavailable. Read the opening instructions above.');}finally{S.busy=false;view.setAttribute('aria-busy','false');}}
function home(){freeze();S.view='home';render(null,'Welcome to Syncast. Start watching, or open How to use Syncast.');}
document.addEventListener('click',e=>{const task=e.target.closest('[data-task]');if(task){run(()=>start(task.dataset.task));return;}const b=e.target.closest('[data-action]');if(b&&!b.disabled)run(()=>act(b.dataset.action));});
document.addEventListener('change',e=>{if(e.target.name==='target'){stopSpeech();S.selected=e.target.value;status(`Selected narration at ${fmt(cue(S.selected).time)}. ${cue(S.selected).text}`);}if(e.target.name==='issue'){S.issue=e.target.value;const b=view.querySelector('[data-action="review"]');if(b)b.disabled=false;status(issueNames[S.issue]+' selected. Review report is available.');}});
document.addEventListener('input',e=>{if(e.target.id==='note'){S.note=e.target.value;$('noteCount').textContent=S.note.length;}});
for(const id of ['brand','reset','homeBrand','homeButton'])$(id).addEventListener('click',e=>{e.preventDefault();run(async()=>home());});
$('soundToggle').onclick=()=>{S.sound=!S.sound;stopSpeech();refreshAudioLabels();status('App speech '+(S.sound?'on':'off')+'. Screen reader audio is controlled separately.');};
$('originalToggle').onclick=()=>{S.original=!S.original;refreshAudioLabels();status('Original video sound '+(S.original?'on':'off')+'.');};
$('helpButton').onclick=()=>run(()=>act('help'));
$('retryMedia').onclick=()=>run(()=>act('retryMedia'));
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(S.view==='help'){e.preventDefault();run(()=>act('closeHelp'));}else if(S.view==='details'){e.preventDefault();run(()=>act('closeDetails'));}else if(['target','issue','review','history'].includes(S.view)){e.preventDefault();run(()=>act('cancel'));}});
clip.addEventListener('timeupdate',()=>{const current=syncCue();updatePlayer();if(S.view==='player'&&S.on&&!S.paused&&current&&S.lastSpoken!==current.id){S.lastSpoken=current.id;sound(current.audio,true);}});
clip.addEventListener('ended',()=>{stopSpeech();S.paused=true;S.returnTime=clip.currentTime;S.replay=true;updatePlayer();status('Video ended. Choose Replay video to start from the beginning.');});
clip.addEventListener('error',()=>{S.paused=true;stopSpeech();updatePlayer();error('Video unavailable. Check assets/tabletop.mp4. Select Reload video after restoring the file.');$('retryMedia').hidden=false;});
render(null,'Welcome to Syncast. Start watching, or open How to use Syncast.');
})();
