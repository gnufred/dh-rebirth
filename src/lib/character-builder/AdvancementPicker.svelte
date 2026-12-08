<script>
  import { tick } from 'svelte';
  import Icon from '#lib/components/Icon.svelte';
  import { groupAdvancements, previewAdvancement } from './advancement-edit.js';
  import AdvancementChoice from './AdvancementChoice.svelte';
  import { newAdvancement } from './plan.js';

  let { plan, progress, catalogue, locale, words, slot, onApply } = $props();
  let dialog = $state();
  let heading = $state();
  let detailsHeading = $state();
  let target = $state(null);
  let draft = $state(newAdvancement());
  const original = $derived(target && plan.levels[target.level].advancements[target.index]);
  const preview = $derived(target && previewAdvancement(plan, catalogue, progress, target, draft));
  const experiences = $derived(target ? progress.levels[target.level - 2].experiences : []);
  const groups = $derived(preview ? groupAdvancements(preview.options) : []);
  const selected = $derived(preview?.view.options.find(({ type, tier }) => type === draft.type && tier === draft.tier));
  const canApply = $derived(Boolean(preview?.view.selected && !preview.conflict));

  export async function open(level, index) {
    target = { level, index };
    draft = $state.snapshot(plan.levels[level].advancements[index]);
    await tick();
    dialog.showModal();
    heading?.focus();
  }

  async function pick(option) {
    draft = original.type === option.type && original.tier === option.tier
      ? $state.snapshot(original) : newAdvancement(option.type, option.tier);
    if (draft.type === 'subclass' && !draft.subclass && preview.view.improvements.length === 1) {
      draft.subclass = preview.view.improvements[0].card.id;
    }
    await tick();
    detailsHeading?.focus();
  }

  async function chooseAnother() {
    draft = newAdvancement();
    await tick();
    heading?.focus();
  }

  async function finish(advancements) {
    const level = target.level;
    onApply(level, advancements);
    dialog.close();
    await tick();
    if (document.activeElement === document.body) {
      document.getElementById(`plan-level-${level}-title`)?.focus({ preventScroll: true });
    }
  }

  function apply() {
    if (canApply) void finish(preview.advancements.map((choice) => $state.snapshot(choice)));
  }

  function remove() {
    const advancements = [...plan.levels[target.level].advancements];
    advancements[target.index] = newAdvancement();
    void finish(advancements);
  }
</script>

<dialog bind:this={dialog} class={{ configuring: draft.type }} aria-labelledby="advancement-picker-title" onclose={() => { target = null; }}>
  {#if preview}
    <div class="picker">
      <header>
        <div>
          <h2 id="advancement-picker-title" bind:this={heading} tabindex="-1">{words.advancementTitle(target.level)}</h2>
          <p>{words.picksAvailable(preview.budget)}</p>
        </div>
        <button type="button" class="quiet icon-button" aria-label={words.close} onclick={() => dialog.close()}><Icon name="x" size={20} /></button>
      </header>
      <div class="picker-body">
        {#if draft.type}
          <div class="details">
            <button type="button" class="quiet back" onclick={chooseAnother}>{words.allAdvancements}</button>
            <div class="choice-heading">
              <h3 bind:this={detailsHeading} tabindex="-1">{words.option[draft.type] ?? words.advancement}</h3>
              {#if selected}<span class="cost">{words.advancementCost(selected.cost)} · {words.tier} {selected.tier}</span>{/if}
            </div>
            {#if words.effect[draft.type]}<p class="muted">{words.effect[draft.type]}</p>{/if}
            {#if selected}
              <AdvancementChoice bind:choice={draft} view={preview.view} domainCards={preview.domainCards}
                multiclassOptions={progress.multiclassOptions} {catalogue} {experiences}
                {locale} {words} {slot} />
            {/if}
            {#if preview.view.invalid}<p class="issue" role="status">{words[preview.view.invalid]}</p>{/if}
            {#if preview.conflict}<p class="issue" role="status">{words.advancementConflict(preview.conflict)}</p>{/if}
          </div>
        {:else}
          <p class="intro">{preview.budget === 1 ? words.onePickHelp : words.pickHelp}</p>
          <div class="options">
            {#each groups as group (group.type)}
              <article class="option">
                <div class="choice-heading">
                  <h3>{words.option[group.type]}</h3><span class="cost">{words.advancementCost(group.cost)}</span>
                </div>
                <p>{words.effect[group.type]}</p>
                <div class="option-actions">
                  {#each group.choices as option (option.id)}
                    {@const tier = `${words.tier} ${option.tier}`}
                    {@const label = option.cardLimit ? words.extraCap(option.cardLimit)
                      : group.type === 'subclass' || group.type === 'multiclass' ? tier : words.chooseAdvancement}
                    <button type="button" class="select" aria-label={`${words.option[group.type]} · ${option.cardLimit ? label : tier}`}
                      onclick={() => pick(option)}>{label}</button>
                  {/each}
                  {#if !group.choices[0].cardLimit && group.type !== 'subclass' && group.type !== 'multiclass'}
                    <small>{words.advancementUses(group.usesLeft)}</small>
                  {/if}
                </div>
              </article>
            {:else}
              <p class="muted">{words.noAdvancements}</p>
            {/each}
          </div>
          {#if experiences.length < 2}<p class="option-hint">{words.experienceEligibility}</p>{/if}
          {#if preview.view.availableTraits.length < 2}<p class="option-hint">{words.traitEligibility}</p>{/if}
        {/if}
      </div>
      {#if draft.type || original.type}
        <footer>
          {#if original.type}<button type="button" class="quiet" onclick={remove}>{words.removeAdvancement}</button>{/if}
          {#if draft.type}<button type="button" class="select apply" disabled={!canApply} onclick={apply}>{words.applyAdvancement}</button>{/if}
        </footer>
      {/if}
    </div>
  {/if}
</dialog>

<style>
  dialog {
    width: min(59rem, calc(100vw - 1.25rem)); max-width: none; max-height: min(90dvh, 48rem);
    padding: 0; color: var(--text); background: var(--surface); border: 1px solid var(--strong-border);
    border-radius: 12px; box-shadow: var(--shadow); overflow: hidden;
  }
  dialog.configuring { width: min(39rem, calc(100vw - 1.25rem)); }
  dialog::backdrop { background: #10100ec4; }
  .picker { display: flex; flex-direction: column; max-height: inherit; }

  header, footer {
    display: flex; align-items: center; justify-content: space-between; gap: .6rem;
    padding: .8rem 1rem; border-bottom: 1px solid var(--border);
  }
  footer { justify-content: flex-end; flex-wrap: wrap; border-bottom: 0; border-top: 1px solid var(--border); }
  h2 { font: 400 var(--section-title-size)/1.08 var(--heading-font); }
  h2, h3, p { margin: 0; }
  header p { color: var(--accent-strong); font-size: .83rem; margin-top: .24rem; }
  .picker-body { min-height: 0; padding: .9rem 1rem 1rem; overflow: auto; overscroll-behavior: contain; }
  .options { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: .55rem; }
  .intro, .muted, .option p, .option small, .option-hint { color: var(--muted); font-size: .88rem; line-height: 1.4; }
  .intro { margin-bottom: .7rem; }
  .option-hint { margin-top: .55rem; }
  .option, .details { display: grid; align-content: start; gap: .55rem; }
  .option { grid-template-rows: auto 1fr auto; background: var(--page); border: 1px solid var(--border); border-radius: 8px; padding: .68rem; }
  .choice-heading, .option-actions { display: flex; flex-wrap: wrap; align-items: baseline; gap: .25rem .55rem; }
  .choice-heading { justify-content: space-between; }
  .choice-heading h3 { font: inherit; font-weight: 720; }
  .cost { color: var(--accent-strong); font-size: .77rem; white-space: nowrap; }

  .quiet, .select {
    min-height: 2.45rem; padding: .4rem .63rem; background: transparent; border: 1px solid var(--border);
    border-radius: 7px; color: var(--text); font-size: .85rem;
  }
  .icon-button { display: grid; padding: .42rem; place-items: center; }
  .select { color: var(--accent-strong); background: var(--accent-soft); font-weight: 680; }
  .select:disabled { opacity: .46; }
  .quiet:hover:enabled, .select:hover:enabled { border-color: var(--accent); }
  .back { justify-self: start; }
  .issue { font-size: .86rem; color: var(--accent-strong); }

  @media (width <= 430px) {
    header, footer, .picker-body { padding-inline: .7rem; }
  }
</style>
