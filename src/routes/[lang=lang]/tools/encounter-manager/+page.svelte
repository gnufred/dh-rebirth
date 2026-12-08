<script>
  import { onMount } from 'svelte';
  import CardPicker from '#lib/components/CardPicker.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import PrepareEncounter from '#lib/encounter-manager/PrepareEncounter.svelte';
  import RunEncounter from '#lib/encounter-manager/RunEncounter.svelte';
  import { maxFear, maxQuantity, newActor, newEncounter, nextId, riverEncounter, startEncounter } from '#lib/encounter-manager/encounter.js';
  import { encounterFilename, readEncounter, restoreEncounter, writeEncounter } from '#lib/encounter-manager/encounter-file.js';
  import { encounterText, encounterTitle } from '#lib/encounter-manager/text.js';
  import { downloadYaml, isYamlFile, maxYamlBytes, pickYamlFile, writePickedYaml } from '#lib/yaml-file.js';
  import '#lib/encounter-manager/encounter.css';

  let { data } = $props();
  const draftKey = 'dh-rebirth-encounter-drafts';
  const fearKey = 'dh-rebirth-table-fear';
  const blank = JSON.stringify(newEncounter());

  let scenes = $state([{ id: 1, encounter: newEncounter(), filename: '', mode: 'prepare' }]);
  let activeId = $state(1);
  let fear = $state(null);
  let ready = $state(false);
  let storageIssue = $state(false);
  let saving = $state(false);
  let opening = $state(false);
  let fileInput = $state();
  let picker = $state();
  let message = $state('');

  const locale = $derived(data.locale);
  const words = $derived(encounterText(locale));
  const title = $derived(encounterTitle(locale));
  const catalogue = $derived(new Map(data.cards.map((card) => [card.id, card])));
  const current = $derived(scenes.find(({ id }) => id === activeId) ?? scenes[0]);

  function parseFear(stored) {
    if (stored === null) return null;
    const value = Number(stored);
    return Number.isInteger(value) && value >= 0 && value <= maxFear ? value : null;
  }

  onMount(() => {
    try { fear = parseFear(localStorage.getItem(fearKey)); }
    catch { storageIssue = true; }
    try {
      const draft = JSON.parse(localStorage.getItem(draftKey) ?? 'null');
      if (draft?.scenes?.length) {
        const restored = draft.scenes.map(({ encounter, filename, mode }, index) => {
          const scene = restoreEncounter(encounter);
          return { id: index + 1, encounter: scene, filename, mode: mode === 'run' && scene.run ? 'run' : 'prepare' };
        });
        scenes = restored;
        activeId = (restored[draft.activeIndex] ?? restored[0]).id;
      }
    } catch { storageIssue = true; }
    ready = true;
  });

  $effect(() => {
    if (!ready) return;
    const draft = { scenes, activeIndex: scenes.indexOf(current) };
    try { localStorage.setItem(draftKey, JSON.stringify(draft)); }
    catch { storageIssue = true; }
  });

  function setFear(value) {
    fear = value;
    try { localStorage.setItem(fearKey, String(value)); }
    catch { storageIssue = true; }
  }

  function updateTableFear(event) {
    if (event.key === fearKey) fear = parseFear(event.newValue);
  }

  function sceneName(scene) {
    return scene.encounter.name.trim() || scene.filename?.replace(/\.ya?ml$/iu, '') || words.untitled;
  }

  function openScene(encounter, filename = '') {
    const scene = { id: nextId(scenes), encounter, filename, mode: encounter.run ? 'run' : 'prepare' };
    const blankTab = scenes.length === 1 && !scenes[0].filename && JSON.stringify(scenes[0].encounter) === blank;
    if (blankTab) scenes = [scene];
    else scenes.push(scene);
    activeId = scene.id;
    message = '';
  }

  function duplicatePrep() {
    const encounter = $state.snapshot(current.encounter);
    openScene({ ...encounter, name: words.copied(sceneName(current)), run: null });
  }

  async function loadFile(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    opening = true;
    message = '';
    try {
      if (!isYamlFile(file.name) || file.size > maxYamlBytes) throw new Error('Invalid encounter file');
      openScene(readEncounter(await file.text()), file.name);
      message = 'loaded';
    } catch { message = 'fileError'; }
    finally { opening = false; }
  }

  async function saveFile() {
    const scene = current;
    const name = scene.filename || encounterFilename(scene.encounter.name);
    saving = true;
    message = '';
    try {
      const yaml = writeEncounter($state.snapshot(scene.encounter));
      const file = await pickYamlFile(name, words.yamlFiles, 'dh-rebirth-encounters');
      if (file === null) return;
      if (file) {
        await writePickedYaml(file, yaml);
        scene.filename = file.name;
        message = 'saved';
      } else {
        downloadYaml(name, yaml);
        message = 'downloaded';
      }
    } catch { message = 'saveError'; }
    finally { saving = false; }
  }

  function runScene() {
    current.encounter.run ??= startEncounter(current.encounter);
    current.mode = 'run';
  }

  function inspectCard(card) {
    void picker?.inspect(card);
  }

  function chooseCard(kind, label, apply, excluded = []) {
    const options = data.cards.filter((card) => card.kind === kind && !excluded.includes(card.id));
    void picker?.open({ label, value: '', options, facets: kind, tier: current.encounter.tier, apply });
  }

  function pickAdversary() {
    const roster = current.encounter.adversaries;
    chooseCard('adversary', words.addAdversary, (cardId) => {
      const row = roster.find((item) => item.cardId === cardId && !item.reserve && item.quantity < maxQuantity);
      if (row) row.quantity++;
      else roster.push({ id: nextId(roster), cardId, quantity: 1, reserve: false });
    });
  }

  function pickReinforcement() {
    const actors = current.encounter.run.actors;
    chooseCard('adversary', words.addReinforcement, (cardId) => actors.push(newActor(nextId(actors), cardId)));
  }

  function pickEnvironment() {
    const scene = current.mode === 'run' ? current.encounter.run : current.encounter;
    chooseCard('environment', words.addEnvironment, (id) => scene.environments.push(id), scene.environments);
  }
</script>

<svelte:head>
  <title>{title} · DH Rebirth</title>
  <meta name="description" content={words.intro} />
</svelte:head>

<svelte:window onstorage={updateTableFear} />

<div class="encounter-manager">
  <header class="manager-header">
    <div><h1>{title}</h1><p class="muted">{words.intro}</p></div>
    <div class="toolbar">
      <button class="encounter-button" type="button" disabled={opening} onclick={() => fileInput?.click()}><Icon name="library" size={15} />{words.open}</button>
      <button class="encounter-button primary" type="button" disabled={saving} onclick={saveFile}><Icon name="book" size={15} />{words.save}</button>
      <input type="file" accept=".yaml,.yml,application/yaml" bind:this={fileInput} onchange={loadFile} hidden />
    </div>
  </header>
  <p class="file-message small" role="status">{message ? words[message] : ''}</p>
  {#if storageIssue}<p class="file-message small" role="status">{words.storageError}</p>{/if}

  <div class="scene-bar">
    <label class="encounter-field"><span>{words.openScenes}</span>
      <select bind:value={activeId} onchange={() => { message = ''; }}>
        {#each scenes as scene (scene.id)}<option value={scene.id}>{sceneName(scene)}</option>{/each}
      </select>
    </label>
    <div class="toolbar">
      <button class="encounter-button" type="button" onclick={() => openScene(newEncounter())}>{words.newScene}</button>
      <button class="encounter-button" type="button" onclick={() => openScene(riverEncounter(words.river))}>{words.sample}</button>
      {#if current.encounter.run}<button class="encounter-button" type="button" onclick={duplicatePrep}>{words.copy}</button>{/if}
    </div>
  </div>

  <div class="toolbar mode-bar" role="group" aria-label={words.scene}>
    <button class="encounter-button" type="button" aria-pressed={current.mode === 'prepare'} onclick={() => { current.mode = 'prepare'; }}>{words.prepare}</button>
    <button class="encounter-button" type="button" aria-pressed={current.mode === 'run'} onclick={runScene}>
      {current.encounter.run?.finished ? words.review : current.encounter.run && current.mode !== 'run' ? words.resume : words.run}
      <Icon name="arrow" size={14} />
    </button>
  </div>

  {#if current.mode === 'run' && current.encounter.run}
    <RunEncounter encounter={current.encounter} bind:run={current.encounter.run} {catalogue} {words} {locale} {fear} {setFear}
      {inspectCard} {pickReinforcement} {pickEnvironment} />
  {:else}
    <PrepareEncounter bind:encounter={current.encounter} {catalogue} {words} {locale} {inspectCard} {pickAdversary} {pickEnvironment} />
  {/if}
</div>

<CardPicker bind:this={picker} {locale} />
