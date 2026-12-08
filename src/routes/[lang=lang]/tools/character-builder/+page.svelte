<script>
  import { asset } from '$app/paths';
  import { onDestroy, onMount, tick } from 'svelte';
  import CharacterPlan from '#lib/character-builder/CharacterPlan.svelte';
  import { isPlanFile, maxPlanBytes, readPlan, restorePlan, writePlan } from '#lib/character-builder/plan-file.js';
  import { newPlan, planFilename } from '#lib/character-builder/plan.js';
  import { bundledPortrait, findPortrait, isPortraitFile, portraitAccept } from '#lib/character-builder/portrait-files.js';
  import { readStoredPortrait, removeStoredPortrait, storePortrait } from '#lib/character-builder/portrait-storage.js';
  import { builderText, builderTitle } from '#lib/character-builder/text.js';
  import Icon from '#lib/components/Icon.svelte';
  import { downloadYaml, pickYamlFile, writePickedYaml } from '#lib/yaml-file.js';

  let { data } = $props();
  const words = $derived(builderText(data.locale));
  const title = $derived(builderTitle(data.locale));
  const draftKey = 'dh-rebirth-character-draft';
  const blankPlan = JSON.stringify(newPlan());
  let nextId = 0;
  let destroyed = false;
  let members = $state([newMember()]);
  let activeId = $state(0);
  let ready = $state(false);
  let opening = $state(false);
  let saving = $state(false);
  let fileInput = $state();
  let folderInput = $state();
  let message = $state('');
  let opened = $state(0);
  let rejected = $state([]);
  const active = $derived(members.find(({ id }) => id === activeId));
  const feedback = $derived([
    message ? words[message] : '',
    opened ? words.loaded(opened) : '',
    rejected.length ? words.invalidFiles(rejected.join(', ')) : '',
  ].filter(Boolean).join(' '));

  function newMember({
    plan = newPlan(), fileName = '', saved = JSON.stringify(plan), portraitKey = '',
  } = {}) {
    return { id: nextId++, plan, fileName, saved, portraitKey, attached: null };
  }

  function restoreMember(member) {
    let saved = member.saved;
    if (saved) {
      try { saved = JSON.stringify(restorePlan(JSON.parse(saved))); }
      catch { /* An unreadable snapshot leaves the restored draft available. */ }
    }
    return newMember({ ...member, plan: restorePlan(member.plan), saved });
  }

  function nameOf(member) {
    return member.plan.name.trim() || member.fileName.replace(/\.ya?ml$/iu, '') || words.unnamed;
  }

  function dirty(member) {
    return JSON.stringify(member.plan) !== member.saved;
  }

  onMount(() => {
    try {
      const draft = JSON.parse(localStorage.getItem(draftKey) ?? 'null');
      if (draft?.members?.length) {
        members = draft.members.map(restoreMember);
        activeId = (members[draft.activeIndex] ?? members[0]).id;
      } else if (draft?.plan) {
        // A single-character draft is the first tab when upgrading the planner.
        members = [restoreMember(draft)];
        activeId = members[0].id;
      }
    } catch { message = 'fileError'; }
    ready = true;
    for (const member of members) void restorePortrait(member);
  });

  $effect(() => {
    if (!ready) return;
    const stored = members.map(({ plan, saved, fileName, portraitKey }) =>
      ({ plan, saved, fileName, portraitKey }));
    try { localStorage.setItem(draftKey, JSON.stringify({ members: stored, activeIndex: members.findIndex(({ id }) => id === activeId) })); }
    catch { /* YAML remains available if browser storage is disabled. */ }
  });

  onDestroy(() => {
    destroyed = true;
    for (const { attached } of members) {
      if (attached) URL.revokeObjectURL(attached.url);
    }
  });

  function resetFeedback() {
    message = '';
    opened = 0;
    rejected = [];
  }

  async function createCharacter() {
    const member = newMember();
    members.push(member);
    activeId = member.id;
    resetFeedback();
    await tick();
    document.getElementById('plan-level-1')?.scrollIntoView();
  }

  function closeCharacter() {
    if (!active || dirty(active) && !window.confirm(words.discard(nameOf(active)))) return;
    const index = members.indexOf(active);
    if (active.attached) URL.revokeObjectURL(active.attached.url);
    if (active.portraitKey) void removeStoredPortrait(active.portraitKey);
    members.splice(index, 1);
    if (!members.length) members.push(newMember());
    activeId = members[Math.min(index, members.length - 1)].id;
    resetFeedback();
  }

  function tabKeys(event, position) {
    const count = members.length;
    const target = { ArrowRight: (position + 1) % count, ArrowLeft: (position - 1 + count) % count, Home: 0, End: count - 1 }[event.key];
    if (!Number.isInteger(target)) return;
    event.preventDefault();
    activeId = members[target].id;
    document.getElementById(`character-tab-${activeId}`)?.focus();
  }

  function portraitSource({ plan, attached }) {
    if (attached?.path === plan.portrait) return attached.url;
    const bundled = bundledPortrait(plan.portrait);
    return bundled ? asset(bundled) : '';
  }

  function setPortrait(member, file) {
    if (member.attached) URL.revokeObjectURL(member.attached.url);
    member.attached = file ? { path: member.plan.portrait, url: URL.createObjectURL(file) } : null;
  }

  function rememberPortrait(member, file) {
    setPortrait(member, file);
    member.portraitKey ||= crypto.randomUUID?.() ?? '';
    if (member.portraitKey) void storePortrait(member.portraitKey, member.plan.portrait, file);
  }

  async function restorePortrait(member) {
    const reference = member.plan.portrait;
    const previous = member.attached;
    if (!reference || previous?.path === reference || bundledPortrait(reference)) return;
    const file = await readStoredPortrait(member.portraitKey, reference);
    if (file && !destroyed && members.includes(member) && member.plan.portrait === reference && member.attached === previous) {
      setPortrait(member, file);
    }
  }

  function attachPortrait(member, file) {
    resetFeedback();
    if (!isPortraitFile(file)) {
      message = 'invalidPortrait';
      return;
    }
    if (!findPortrait(member.plan.portrait, file, [file])) member.plan.portrait = file.name;
    rememberPortrait(member, file);
  }

  async function loadFiles(event) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    if (!files.length) return;
    resetFeedback();
    const plans = files.filter(({ name }) => isPlanFile(name));
    if (!plans.length) {
      message = 'noYaml';
      return;
    }
    opening = true;
    const images = files.filter(isPortraitFile);
    const additions = [];
    for (const file of plans) {
      try {
        if (file.size > maxPlanBytes) throw new Error('Character plan is too large');
        const bytes = await file.arrayBuffer();
        const plan = readPlan(new TextDecoder().decode(bytes));
        const member = newMember({ plan, fileName: file.name });
        const portrait = findPortrait(plan.portrait, file, images);
        if (portrait) rememberPortrait(member, portrait);
        additions.push(member);
      } catch {
        rejected.push(file.webkitRelativePath || file.name);
      }
    }
    if (additions.length) {
      const empty = members.length === 1 && !members[0].fileName && JSON.stringify(members[0].plan) === blankPlan;
      members = empty ? additions : [...members, ...additions];
      activeId = additions[0].id;
      opened = additions.length;
    }
    opening = false;
  }

  function downloadFile(member) {
    const { plan, fileName } = member;
    downloadYaml(fileName || planFilename(plan.name), writePlan(plan));
    member.saved = JSON.stringify(plan);
    resetFeedback();
    message = 'saved';
  }

  async function savePickedFile(member, file) {
    const plan = $state.snapshot(member.plan);
    const yaml = writePlan(plan);
    await writePickedYaml(file, yaml);
    member.saved = JSON.stringify(plan);
    member.fileName = file.name;
    message = 'savedLocally';
  }

  async function saveFile() {
    if (!active || saving) return;
    const member = active;
    const name = member.fileName || planFilename(member.plan.name);
    saving = true;
    resetFeedback();
    try {
      const file = await pickYamlFile(name, words.yamlFiles, 'dh-rebirth-characters');
      if (file) {
        await savePickedFile(member, file);
        return;
      }
      if (file !== null) downloadFile(member);
    } catch {
      message = 'saveFailed';
    } finally {
      saving = false;
    }
  }
</script>

<svelte:head>
  <title>{title} · DH Rebirth</title>
  <meta name="description" content={words.intro} />
</svelte:head>

<div class="character-builder">
  <header class="builder-header">
    <div><h1>{title}</h1><p>{words.intro}</p></div>
    <div class="file-actions">
      <button type="button" disabled={!ready || opening} onclick={() => fileInput?.click()}><Icon name="library" size={16} />{words.open}</button>
      <button type="button" disabled={!ready || opening} onclick={() => folderInput?.click()}><Icon name="map" size={16} />{words.openFolder}</button>
      <button type="button" class="primary" disabled={!ready || saving} onclick={saveFile}><Icon name="book" size={16} />{words.save}</button>
      <input type="file" accept={`.yaml,.yml,${portraitAccept}`} multiple bind:this={fileInput} onchange={loadFiles} hidden />
      <input type="file" webkitdirectory bind:this={folderInput} onchange={loadFiles} hidden />
    </div>
  </header>
  <p class="file-message" role="status">{feedback}</p>
  <div class="party-bar">
    <span id="party-unsaved" hidden>{words.unsaved}</span>
    <div class="party-tabs" role="tablist" aria-label={words.partyTabs}>
      {#each members as member, index (member.id)}
        {@const selected = member.id === activeId}
        {@const hasChanges = dirty(member)}
        <button type="button" role="tab" id={`character-tab-${member.id}`} aria-controls={`character-panel-${member.id}`}
          aria-selected={selected} tabindex={selected ? 0 : -1} aria-describedby={hasChanges ? 'party-unsaved' : undefined}
          onclick={() => { activeId = member.id; }} onkeydown={(event) => tabKeys(event, index)}>
          <span>{nameOf(member)}</span>
          {#if hasChanges}<i aria-hidden="true"></i>{/if}
        </button>
      {/each}
    </div>
    <button class="party-action" type="button" aria-label={words.newCharacter} title={words.newCharacter} disabled={!ready}
      onclick={createCharacter}><span aria-hidden="true">+</span><span>{words.newCharacter}</span></button>
    <button class="party-action close-character" type="button" aria-label={words.closeCharacter} title={words.closeCharacter}
      disabled={!ready} onclick={closeCharacter}><Icon name="x" size={17} /></button>
  </div>
  {#each members as member (member.id)}
    <div role="tabpanel" id={`character-panel-${member.id}`} aria-labelledby={`character-tab-${member.id}`}
      hidden={member.id !== activeId}>
      {#if member.id === activeId}
        <CharacterPlan bind:plan={member.plan} {data} portrait={portraitSource(member)} onPortrait={(file) => attachPortrait(member, file)}
          onPortraitPathChange={() => restorePortrait(member)} />
      {/if}
    </div>
  {/each}
</div>
