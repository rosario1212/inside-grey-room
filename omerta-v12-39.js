/* Inside Grey Room — OMERTÀ v12.39
   HQ posters · safer scenario detection · universal choice-status card · fuller red cell theme. */
(() => {
  'use strict';

  const OMERTA_IDS = new Set(['021','022','023','024','025']);
  const ART = Object.freeze({
    '021':'assets/omerta-021-l-enveloppe.webp?v=omerta-021-rain-v758-20261117',
    '022':'assets/omerta-022-omerta.webp?v=omerta-posters-v757-20261117',
    '023':'assets/omerta-023-la-table.webp?v=omerta-posters-v757-20261117',
    '024':'assets/omerta-024-il-pentito.webp?v=omerta-posters-v757-20261117',
    '025':'assets/omerta-025-il-don.webp?v=omerta-posters-v757-20261117'
  });

  const DRAW_MIN_MS = 620;
  const DRAW_RESULT_MS = 760;

  const ROLE_COPY = Object.freeze({
    enqueteur:{body:'Tu conduis les interrogatoires, décides certaines orientations de l’enquête et portes la reconstruction finale. Dans OMERTÀ, tu dois distinguer aveu sincère, peur et calcul.'},
    analyste:{body:'Tu repères les contradictions, les changements de version et les liens discrets entre les faits. Tu aides l’Enquêteur à remonter la chaîne des responsabilités.'},
    suspect:{label:'Mis en cause',body:'Tu protèges ta position selon ce que ton identité permet : nier, minimiser, négocier, accuser ou coopérer. Sauver ta peau peut exposer quelqu’un d’autre.'},
    maitre:{body:'Tu protèges ton client, contestes les accusations fragiles et limites les conséquences d’un aveu. Une bonne intervention peut modifier l’équilibre de l’enquête.'},
    procureur:{body:'Tu exploites les contradictions et la coopération pour transformer des déclarations en charges solides. Ton objectif est de faire remonter les responsabilités.'},
    juge:{body:'Tu arbitres les décisions qui exigent une autorité neutre. Tu dois séparer preuves, versions intéressées et pression de la Famiglia.'},
    informateur:{label:'Informateur',win:'Livre les bonnes informations sans te condamner inutilement.',body:'Tu possèdes des informations utiles mais leur valeur dépend du moment où tu les livres. Coopérer peut te sauver autant que te condamner.'},
    associato:{body:'Tu es encore à la périphérie de la Famiglia. Tu peux nier, coopérer ou protéger les autres, mais chaque détail livré peut te rendre utile à la justice — et visible pour le crew.'},
    uomo_onore:{body:'Ton statut repose sur la loyauté et le silence. Tu peux reconnaître certains faits, mais tu dois décider jusqu’où parler sans exposer la structure que tu protèges.'},
    contabile:{body:'Tu sais ce que les flux d’argent prouvent réellement et ce qu’ils ne prouvent pas. Expliquer un compte peut innocenter un homme, en compromettre un autre ou révéler qui avait accès aux chiffres.'},
    pentito:{body:'Tu coopères pour réduire ta peine et obtenir une protection. Chaque information confirmée t’aide devant la justice mais augmente le risque que la Famiglia identifie la source.'},
    caporegime:{body:'Tu dois protéger ton crew et identifier les fuites sans frapper à l’aveugle. Une sanction contre un loyal affaiblit ta position autant qu’une trahison non détectée.'},
    consigliere:{body:'Tu lis les rapports de force, les silences et les conséquences indirectes. Ton rôle est de protéger l’équilibre de la Famiglia sans confondre peur, manipulation et trahison.'},
    sottocapo:{body:'Tu te situes juste sous le sommet et dois préserver la continuité du commandement. Chaque choix de succession ou de protection peut éviter une guerre interne — ou l’accélérer.'},
    don:{body:'Tu es au sommet, mais tu ne contrôles pas chaque acte commis en ton nom. Tu dois distinguer ce que tu as réellement ordonné, ce que tes hommes ont interprété et qui reste loyal.'}
  });

  const ROLE_PREVIEWS_FR = Object.freeze({
    enqueteur:'Interroge et démêle les secrets de la Famiglia.',
    analyste:'Recoupe les versions et repère les loyautés.',
    suspect:'Dissimule, négocie et défends tes intérêts.',
    maitre:'Protège ton client face aux accusations.',
    procureur:'Négocie les aveux et prépare les poursuites.',
    juge:'Arbitre la procédure et préside le tribunal.',
    informateur:'Échange tes renseignements contre ta sécurité.',
    associato:'Négocie ta place au sein de la Famiglia.',
    uomo_onore:'Protège les secrets et la loyauté du clan.',
    contabile:'Analyse les comptes et garde tes secrets.',
    pentito:'Négocie des révélations contre ta protection.',
    caporegime:'Surveille ton équipe et décide des sanctions.',
    consigliere:'Conseille le Don et déjoue les trahisons.',
    sottocapo:'Coordonne la Famiglia et protège sa succession.',
    don:'Dirige la Famiglia et éprouve les loyautés.'
  });
  const ROLE_PREVIEWS_EN = Object.freeze({
    enqueteur:'Lead interrogations and expose the family secrets.',
    analyste:'Cross-check accounts and identify conflicting loyalties.',
    suspect:'Negotiate and defend your version of events.',
    maitre:'Defend your client against the charges.',
    procureur:'Negotiate testimony and build the prosecution.',
    juge:'Rule on procedure and preside over the trial.',
    informateur:'Trade your information for protection.',
    associato:'Negotiate your place within the family.',
    uomo_onore:'Protect the clan’s secrets and loyalties.',
    contabile:'Examine accounts and protect what you know.',
    pentito:'Trade disclosures for legal protection.',
    caporegime:'Watch your crew and decide sanctions.',
    consigliere:'Advise the Don and uncover betrayal.',
    sottocapo:'Coordinate the family and protect succession.',
    don:'Lead the family and test loyalties.'
  });

  const isOmerta = id => OMERTA_IDS.has(String(id || ''));
  const readSelectedScenarioId = () => String(STATE?.selectedScenario || STATE?.scenarioId || '');
  const readRoomScenarioId = () => String(
    (STATE?.view === 'lobby' ? document.querySelector('.lobby-v11[data-igr-scenario-id]')?.dataset.igrScenarioId : '') ||
    STATE?.sync?.room?.scenario_id || ''
  );
  const readTextScenarioId = text => {
    const match = String(text || '').match(/\bdossier\s*(\d{3})\b/i);
    return match ? match[1] : '';
  };
  function isRenderedNode(node){
    if(!node || !node.isConnected) return false;
    if(node.closest?.('[hidden],[aria-hidden="true"]')) return false;
    try{
      const style = getComputedStyle(node);
      if(style.display === 'none' || style.visibility === 'hidden') return false;
    }catch{}
    return node.getClientRects?.().length > 0;
  }
  function visibleScenarioId(){
    const view = String(STATE?.view || '');
    if(['home','profile','rules','join','create-list'].includes(view)) return '';
    // The create confirmation must always follow the freshly selected scenario,
    // never a room that is still cached in STATE.sync from a previous session.
    if(view === 'create-confirm') return readSelectedScenarioId();
    if(view === 'lobby' || view === 'briefing' || view === 'game' || view === 'role') return readRoomScenarioId();

    const attrSelector = '[data-active-scenario-id],[data-selected-scenario-id],[data-scenario-id],[data-igr-scenario-id].selected,[data-igr-scenario-id][aria-current="true"]';
    const attrCandidates = [...document.querySelectorAll(attrSelector)].filter(isRenderedNode).reverse();
    for(const node of attrCandidates){
      const id = node.dataset?.activeScenarioId || node.dataset?.selectedScenarioId || node.dataset?.scenarioId || node.dataset?.igrScenarioId || '';
      if(id) return String(id);
    }

    const textSelector = [
      '#app .page-confirm-v10-13','#app .page-lobby','#app .page-room','#app .page-scenario-detail',
      '#app .scenario-detail','#app .scenario-hero','#app .scenario-hero-art','#app .section-cover',
      '#app .confirm-art','#app .briefing-poster','#app main','#app > div'
    ].join(',');
    const textCandidates = [...document.querySelectorAll(textSelector)].filter(isRenderedNode).reverse();
    for(const node of textCandidates){
      const id = readTextScenarioId(node.textContent);
      if(id) return id;
    }

    // Outside a live room, a fresh scenario selection is more authoritative than
    // a stale sync payload left by the previous room.
    return readSelectedScenarioId() || readRoomScenarioId();
  }

  const previousThumb = scenarioThumbArt;
  const previousArt = scenarioArt;
  scenarioThumbArt = function(id){ return isOmerta(id) ? ART[String(id)] : previousThumb(id); };
  scenarioArt = function(id){ return isOmerta(id) ? ART[String(id)] : previousArt(id); };

  const HERO_IMAGE_SELECTOR = '.scenario-thumb img,.scenario-hero img,.scenario-hero-art img,.confirm-art img,.section-cover img,.briefing-poster img';
  function findOmertaImageId(img){
    // A lobby avatar lives under .lobby-v11[data-igr-scenario-id],
    // but is NEVER the scenario poster. Do not rewrite personal photos.
    if(img.closest?.('.avatar,.player-ident,.lobby-player-live,.game-player-ident')
       || !img.matches?.(HERO_IMAGE_SELECTOR))return null;
    const closestCard = img.closest?.('[id^="scenario-"]');
    if(closestCard){
      const id = String(closestCard.id || '').replace('scenario-','');
      return isOmerta(id) ? id : null;
    }
    const explicit = img.closest?.('[data-igr-scenario-id]')?.dataset?.igrScenarioId;
    if(explicit) return isOmerta(explicit) ? String(explicit) : null;

    // For a hero/confirmation image, the currently rendered scenario is the
    // source of truth. Never infer ownership from a stale image src.
    if(img.matches?.(HERO_IMAGE_SELECTOR)){
      const sid = visibleScenarioId();
      return isOmerta(sid) ? sid : null;
    }
    return null;
  }

  function restoreNonOmertaArtwork(root, sid){
    if(!sid || isOmerta(sid) || !root?.querySelectorAll) return;
    const expected = previousArt(sid);
    if(!expected) return;
    root.querySelectorAll(HERO_IMAGE_SELECTOR).forEach(img => {
      const src = String(img.getAttribute('src') || '');
      const staleOmerta = img.dataset.omertaHq === '1' || /assets\/omerta-02[1-5]-/i.test(src);
      if(!staleOmerta) return;
      img.setAttribute('src', expected);
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      img.removeAttribute('data-omerta-hq');
      img.style.removeProperty('image-rendering');
    });
  }

  function repairArtwork(root=document){
    if(!root?.querySelectorAll) return;
    const sid = visibleScenarioId();
    restoreNonOmertaArtwork(root, sid);
    root.querySelectorAll('img').forEach(img => {
      const id = findOmertaImageId(img);
      if(!id) return;
      const src = ART[id];
      if(img.getAttribute('src') !== src) img.setAttribute('src', src);
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      img.decoding = 'async';
      img.style.imageRendering = 'auto';
      img.dataset.omertaHq = '1';
    });
  }

  const previousRoleInfo = roleInfo;
  roleInfo = function(id){
    const base = previousRoleInfo(id);
    if(!isOmerta(visibleScenarioId())) return base;
    const patch = ROLE_COPY[id];
    const short = (window.IGR_LOCALE === 'en' ? ROLE_PREVIEWS_EN : ROLE_PREVIEWS_FR)[id];
    const resolved = patch ? {...base, ...patch, ...(short ? {short} : {})} : (short ? {...base, short} : base);
    if(id === 'suspect' && window.IGR_LOCALE === 'en') resolved.label = 'Person of interest';
    return resolved;
  };

  function secureIndex(length){
    if(!Number.isInteger(length) || length < 1) throw new Error('invalid_random_range');
    if(!crypto?.getRandomValues) throw new Error('secure_random_unavailable');
    const max = 0x100000000;
    const limit = max - (max % length);
    const buffer = new Uint32Array(1);
    do { crypto.getRandomValues(buffer); } while(buffer[0] >= limit);
    return buffer[0] % length;
  }

  function roleLabel(id){
    try { return publicRoleLabel(id) || roleInfo(id)?.label || id; } catch { return id; }
  }

  function availableRoleTypes(data){
    const sid = String(data?.room?.scenario_id || visibleScenarioId());
    const sc = scenario(sid);
    const players = Array.isArray(data?.players) ? data.players : [];
    const meId = String(data?.player?.id || STATE.playerId || '');
    const listed = players.find(p => String(p?.id || '') === meId) || {};
    const me = {...listed, ...(data?.player || {})};
    const rows = roleChoiceSummary(sc, players.length, players) || [];
    const unique = [];
    for(const row of rows){
      if(!row?.id) continue;
      const cap = Number(row.cap), taken = Number(row.taken);
      if(!Number.isFinite(cap) || cap < 1 || !Number.isFinite(taken)) continue;
      if(taken < cap || me.preferred_role === row.id){
        const id = String(row.id);
        if(!unique.includes(id)) unique.push(id);
      }
    }
    const alternatives = me.preferred_role ? unique.filter(id => id !== me.preferred_role) : unique;
    return alternatives.length ? alternatives : unique;
  }

  async function freshSync(){
    const fresh=await syncNow(true,true);
    if(!drawIsCurrent())return null;
    return fresh?.room?.status==='lobby'&&String(fresh.room.code||'').toUpperCase()===String(visual.room||'').toUpperCase()?fresh:null;
  }

  function ownPreference(data){
    const own=data?.player;
    const id=own?.id||STATE.playerId;
    return own?.preferred_role ?? data?.players?.find(p=>String(p.id)===String(id))?.preferred_role ?? null;
  }

  // An explicit successful reservation response is already authoritative.
  // Apply it immediately even if the next read is delayed; never invent a role
  // from the rolling labels and never retry a write whose success is known.
  function applyServerReceipt(picked){
    if(!drawIsCurrent())return false;
    const data=STATE.sync;
    if(!data||data.room?.status!=='lobby'||String(data.room.code||'').toUpperCase()!==String(visual.room||'').toUpperCase())return false;
    const id=data.player?.id||STATE.playerId;
    if(!id)return false;
    if(data.player)data.player.preferred_role=picked;
    const me=data.players?.find(p=>String(p.id)===String(id));
    if(me)me.preferred_role=picked;
    drawReceipt={room:visual.room,token:visual.token,role:picked};
    // Force the existing keyed renderer, not a second navigation.
    try{renderLobby(data)}catch(e){console.warn('role receipt render',e)}
    ensureChoiceStatusCard();
    return true;
  }

  async function chooseRoleOnServer(role, sid){
    const rpcName = isOmerta(sid) ? 'igr_omerta_choose_role' : 'igr_v4_choose_role';
    return rpc(rpcName, {p_code:STATE.room, p_player_token:STATE.token, p_role:role});
  }

  function concurrencyError(error){
    return /taken|pris|unavailable|indisponible|already|composition|capacity|capacit|concurrent|conflict|full|complet/i.test(String(error?.message || error || ''));
  }

  const visual = {active:false, labels:[], raf:0, last:0, index:0, reset:0, room:null, token:null};
  const drawIsCurrent=()=>STATE.view==='lobby'&&STATE.room===visual.room&&STATE.token===visual.token;
  const drawCopy=(fr,en)=>window.IGR_LOCALE==='en'?en:fr;
  function stopDrawVisual(){
    visual.active=false;
    clearTimeout(visual.reset);
    if(visual.raf){cancelAnimationFrame(visual.raf);visual.raf=0;}
    if(drawIsCurrent())applyVisual(drawCopy('TIRER','DRAW'));
  }
  function randomButton(){ return document.querySelector('.role-choice-zone .igr-random-role-cta,.role-choice-zone .random-role-card'); }
  function applyVisual(text){
    if(!drawIsCurrent())return;
    const button = randomButton(); if(!button) return;
    const target = button.querySelector('em') || button.querySelector('strong');
    button.disabled = visual.active;
    button.classList.toggle('is-rolling', visual.active);
    if(visual.active) button.setAttribute('aria-busy','true'); else button.removeAttribute('aria-busy');
    if(target && text) target.textContent = text;
  }
  function tick(now){
    if(!visual.active||!drawIsCurrent()){visual.raf=0;visual.active=false;return;}
    if(visual.labels.length && now - visual.last >= 72){
      visual.last = now;
      visual.index = (visual.index + 1) % visual.labels.length;
      applyVisual(String(roleLabel(visual.labels[visual.index]) || '').toUpperCase());
    }
    visual.raf = requestAnimationFrame(tick);
  }
  function startVisual(labels){
    clearTimeout(visual.reset);
    visual.active = true;
    visual.labels = [...new Set(labels || [])];
    visual.index = 0;
    visual.last = 0;
    applyVisual(drawCopy('TIRAGE…','DRAWING…'));
    if(!visual.raf) visual.raf = requestAnimationFrame(tick);
  }
  function finishVisual(label){
    visual.active = false;
    if(visual.raf){ cancelAnimationFrame(visual.raf); visual.raf = 0; }
    applyVisual(label || drawCopy('TIRER','DRAW'));
    clearTimeout(visual.reset);
    visual.reset = setTimeout(() => { if(!visual.active) applyVisual(drawCopy('TIRER','DRAW')); }, DRAW_RESULT_MS);
  }

  // V851: a successful draw belongs to the current public role and room only.
  let drawReceipt = null;
  let randomBusy = false;
  chooseRandomLobbyRole = async function(){
    if(randomBusy||STATE.view!=='lobby'||!STATE.room||!STATE.token) return;
    randomBusy = true;
    visual.room=STATE.room;visual.token=STATE.token;
    const started = performance.now();
    const drawRoom=STATE.room,drawToken=STATE.token;
    drawReceipt=null;
    try {
      const initial = STATE.sync;
      startVisual(initial ? availableRoleTypes(initial) : []);
      let data = await freshSync();
      if(!drawIsCurrent())return;
      if(!data)throw new Error('no_sync');
      let available = availableRoleTypes(data);
      visual.labels = available;
      for(let attempt = 0; attempt < 4; attempt++){
        if(!drawIsCurrent())return;
        if(!available.length){
          const wait = Math.max(0, DRAW_MIN_MS - (performance.now() - started));
          if(wait) await new Promise(r => setTimeout(r, wait));
          if(!drawIsCurrent())return;
          finishVisual(drawCopy('AUCUN','NONE'));
          toast('Aucun rôle disponible.');
          return;
        }
        const picked = available[secureIndex(available.length)];
        const sid = String(data.room?.scenario_id || visibleScenarioId());
        try {
          const receipt=await chooseRoleOnServer(picked, sid);
          if(!drawIsCurrent())return;
          if(receipt?.ok!==true||receipt.role!==picked)throw new Error('draw_not_confirmed');
          applyServerReceipt(picked);
          // A delayed or unavailable read is not a reason to reserve a second role.
          // If a new authoritative read arrives, respect it rather than overwrite it.
          const confirmed=await freshSync().catch(()=>null);
          if(!drawIsCurrent())return;
          if(confirmed&&ownPreference(confirmed)!==picked){
            drawReceipt=null;ensureChoiceStatusCard();
            finishVisual(drawCopy('TIRER','DRAW'));
            toast(drawCopy('Le choix a changé. Vérifie ton rôle.','Your choice changed. Check your role.'));
            return;
          }
          if(confirmed){drawReceipt={room:drawRoom,token:drawToken,role:picked};ensureChoiceStatusCard();}
          const wait = Math.max(0, DRAW_MIN_MS - (performance.now() - started));
          if(wait) await new Promise(r => setTimeout(r, wait));
          if(!drawIsCurrent())return;
          finishVisual(drawCopy('TIRER','DRAW'));
          if(STATE.room===drawRoom&&STATE.token===drawToken) ensureChoiceStatusCard();
          return;
        } catch(error){
          if(!drawIsCurrent())return;
          if(!concurrencyError(error) || attempt === 3) throw error;
          data = await freshSync();
          if(!drawIsCurrent())return;
          if(!data)throw new Error('no_sync');
          available = availableRoleTypes(data);
          visual.labels = available;
        }
      }
    } catch(error){
      if(!drawIsCurrent())return;
      console.error('secure random role', error);
      const wait = Math.max(0, DRAW_MIN_MS - (performance.now() - started));
      if(wait) await new Promise(r => setTimeout(r, wait));
      if(!drawIsCurrent())return;
      finishVisual(drawCopy('RÉESSAYER','RETRY'));
      toast(String(error?.message || '').includes('secure_random_unavailable') ? 'Le tirage sécurisé n’est pas disponible sur cet appareil.' : 'Le tirage a été resynchronisé. Réessaie.');
    } finally {
      if(visual.active||!drawIsCurrent())stopDrawVisual();
      randomBusy = false;
      queueMicrotask(refreshOmertaUi);
    }
  };

  const beforeManualChoice=chooseLobbyRole;
  chooseLobbyRole=async function(role){
    if(randomBusy){toast(drawCopy('Tirage en cours.','Draw in progress.'));return;}
    stopDrawVisual();
    const result=await beforeManualChoice.apply(this,arguments);
    drawReceipt=null;ensureChoiceStatusCard();
    return result;
  };

  function removeChoiceControl(){
    const candidates = [...document.querySelectorAll('button,a,[role="button"]')];
    return candidates.find(el => !el.classList?.contains('igr-remove-role-cta') && !el.classList?.contains('igr-choice-status-button') && /retirer mon choix|remove my choice/i.test(el.textContent || '')) || null;
  }

  function selectedRoleLabel(zone,role){
    const selected = role ? [...(zone?.querySelectorAll('.role-choice-card[data-role-id]')||[])].find(el=>el.dataset.roleId===role)
      : zone?.querySelector('.role-choice-card.selected,.role-choice-card[aria-pressed="true"],.role-choice-card.is-selected');
    if(!selected) return '';
    const labelNode = selected.querySelector('b,strong,h3,h4,.role-name');
    const raw = String(labelNode?.textContent || selected.getAttribute('aria-label') || selected.textContent || '').trim();
    return raw.replace(/\bchoisi\b/i,'').split(/\n+/)[0].replace(/\s{2,}/g,' ').trim();
  }

  function ensureChoiceStatusCard(){
    const button = randomButton();
    const zone = button?.closest('.role-choice-zone') || button?.parentElement;
    if(!button || !zone) return;
    zone.querySelectorAll('.igr-remove-role-cta').forEach(el => el.remove());
    const own=STATE.sync?.player;
    const role=own?.preferred_role ?? STATE.sync?.players?.find(p=>String(p.id)===String(own?.id))?.preferred_role;
    if(drawReceipt&&(drawReceipt.room!==STATE.room||drawReceipt.token!==STATE.token||drawReceipt.role!==role))drawReceipt=null;
    const drawn=!!drawReceipt;
    const english = window.IGR_LOCALE === 'en';
    const drawText=english?'Assigned by random draw':'Attribué par tirage aléatoire';
    const omertaCard=zone.querySelector('.omerta-role-status');
    if(omertaCard){
      zone.querySelector('.igr-choice-status')?.remove();
      omertaCard.classList.toggle('igr851-drawn',drawn);
      let receipt=omertaCard.querySelector('.igr851-draw-note');
      if(drawn&&!receipt){receipt=document.createElement('small');receipt.className='igr851-draw-note';receipt.setAttribute('role','status');receipt.textContent=drawText;omertaCard.append(receipt)}
      else if(!drawn&&receipt)receipt.remove();
      return;
    }
    let card = zone.querySelector('.igr-choice-status');
    if(!card){
      card = document.createElement('div');
      card.className = 'igr-choice-status';
      card.innerHTML = '<div class="igr-choice-status-copy"><span class="igr-choice-status-kicker">TON CHOIX</span><strong class="igr-choice-status-title">Aucun rôle choisi</strong><small class="igr-choice-status-note">Un rôle sera attribué au lancement.</small></div><div class="igr-choice-status-actions"><button type="button" class="igr-choice-status-button">Retirer</button></div>';
      const intro = zone.querySelector('.role-choice-help') || zone.querySelector('.section-title');
      if(intro) intro.insertAdjacentElement('afterend', card);
      else zone.insertBefore(card, zone.firstChild);
    }
    const lowerControl = removeChoiceControl();
    const clearRole = typeof window.igrClearLobbyRole === 'function' ? window.igrClearLobbyRole : null;
    const chosen = role ? (selectedRoleLabel(zone,role)||roleLabel(role)) : '';
    const removable = !!chosen && (!!clearRole || (!!lowerControl && !lowerControl.matches('[disabled],[aria-disabled="true"]')));
    card.classList.toggle('has-choice', !!chosen);
    const title = card.querySelector('.igr-choice-status-title');
    card.classList.toggle('igr851-drawn',drawn);
    const titleText = chosen || (english ? 'No role selected' : 'Aucun rôle choisi');
    if(title && title.textContent !== titleText) title.textContent = titleText;
    const note = card.querySelector('.igr-choice-status-note');
    const noteText = chosen
      ? (drawn ? drawText : (english ? 'Role selected manually.' : 'Rôle choisi manuellement.'))
      : (english ? 'A role will be assigned at launch.' : 'Un rôle sera attribué au lancement.');
    if(note && note.textContent !== noteText) note.textContent = noteText;
    if(note&&drawn)note.setAttribute('role','status');else if(note)note.removeAttribute('role');
    const kicker = card.querySelector('.igr-choice-status-kicker');
    const kickerText = english ? 'YOUR CHOICE' : 'TON CHOIX';
    if(kicker && kicker.textContent !== kickerText) kicker.textContent = kickerText;
    const btn = card.querySelector('.igr-choice-status-button');
    if(btn){
      const buttonText = english ? 'Remove' : 'Retirer';
      if(btn.textContent !== buttonText) btn.textContent = buttonText;
      if(btn.hidden !== !removable) btn.hidden = !removable;
      if(btn.disabled !== !removable) btn.disabled = !removable;
      const disabled = removable ? 'false' : 'true';
      if(btn.getAttribute('aria-disabled') !== disabled) btn.setAttribute('aria-disabled', disabled);
      btn.onclick = (event) => {
        event.preventDefault();
        if(randomBusy){toast(drawCopy('Tirage en cours.','Draw in progress.'));return;}
        stopDrawVisual();
        if(clearRole) return clearRole();
        const target = removeChoiceControl();
        if(target && !target.matches('[disabled],[aria-disabled="true"]')) target.click();
        else toast('Aucun rôle à retirer.');
      };
    }
  }

  function markOmertaCells(root=document){
    const active = isOmerta(visibleScenarioId());
    document.body?.classList.toggle('igr-omerta-active', active);
    document.body?.classList.toggle('igr-theme-omerta', active);
    if(!root?.querySelectorAll) return;
    if(!active) root.querySelectorAll('.igr-omerta-cell').forEach(el => el.classList.remove('igr-omerta-cell'));
    const selectors = [
      '.role-choice-card','.igr-random-role-cta','.omerta-tree-open','.omerta-role-status','.igr-choice-status',
      '.roles-row','.omerta-objective-card','.omerta-private-role','.omerta-decision-dock',
      '.omerta-family-node','.omerta-tree-current','.player','.mini','.event'
    ].join(',');
    root.querySelectorAll(selectors).forEach(el => el.classList.toggle('igr-omerta-cell', active));
  }

  function refreshOmertaUi(){
    repairArtwork(document);
    ensureChoiceStatusCard();
    markOmertaCells(document);
    const button = randomButton();
    if(button){
      button.classList.toggle('is-omerta', isOmerta(visibleScenarioId()));
      button.classList.toggle('is-base', !isOmerta(visibleScenarioId()));
    }
  }

  let refreshQueued = false;
  function queueRefreshOmertaUi(){
    if(refreshQueued) return;
    refreshQueued = true;
    requestAnimationFrame(() => {refreshQueued = false;refreshOmertaUi()});
  }
  // Do not rescan the page after styling classes/badges change. Actual
  // element mounts and image-source replacements still refresh artwork.
  const observer = new MutationObserver(mutations => {
    if(mutations.some(m => m.type==='attributes'
      ? m.attributeName==='src'&&m.target?.tagName==='IMG'
      : [...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1)
    )) queueRefreshOmertaUi();
  });
  observer.observe(document.documentElement, {childList:true, subtree:true, attributes:true, attributeFilter:['src']});
  // One owner for the draw UI. The older artwork controller must not reset it.
  window.IGR_ROLE_DRAW_V855=true;
  window.addEventListener('igr:sync',queueRefreshOmertaUi);
  document.addEventListener('DOMContentLoaded', refreshOmertaUi, {once:true});
  window.addEventListener('pageshow', refreshOmertaUi, {passive:true});
  setTimeout(refreshOmertaUi, 0);
})();
