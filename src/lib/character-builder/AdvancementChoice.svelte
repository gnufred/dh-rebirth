<script>
  import { domainLabel, traitLabel } from '#lib/entry-labels.js';

  let { choice = $bindable(), view, domainCards, multiclassOptions, catalogue, experiences, locale, words, slot } = $props();
  const addedClass = $derived(multiclassOptions.find(({ id }) => id === choice.class));
  const addedSubclasses = $derived(catalogue.subclasses(addedClass?.id));
  const domains = $derived((addedClass?.meta.domains ?? []).map((id) => ({ id, name: domainLabel(id, locale) })));
  const traitOptions = $derived(view.availableTraits.map((id) => ({ id, name: traitLabel(id, locale) })));
  const upgrades = $derived(view.improvements.map(({ card, stage }) => ({ id: card.id, name: `${card.title} · ${words[stage]}` })));

  function selectClass(id) {
    if (choice.class === id) return;
    choice.class = id;
    choice.subclass = '';
    choice.domain = '';
  }

  function togglePair(field, current, id) {
    const next = current.includes(id) ? current.filter((value) => value !== id) : [...current, id];
    choice[field] = [...next, '', ''].slice(0, 2);
  }
</script>

{#snippet choices(label, options, selected, apply, pair = false)}
  <div class="choices" role="group" aria-label={label}>
    {#each options as { id, name } (id)}
      {@const pressed = selected.includes(id)}
      <button type="button" aria-pressed={pressed} disabled={pair && selected.length === 2 && !pressed}
        onclick={() => apply(id)}>{name}</button>
    {/each}
  </div>
{/snippet}

{#if choice.type === 'traits' || choice.type === 'experiences'}
  {@const field = choice.type}
  {@const options = field === 'traits' ? traitOptions : experiences}
  {@const current = choice[field].filter((value) => options.some(({ id }) => id === value))}
  {@render choices(field === 'traits' ? words.chooseTraits : words.chooseExperiences, options, current,
    (id) => togglePair(field, current, id), true)}
{:else if choice.type === 'domainCard'}
  {@render slot(words.extraCard, choice.card, domainCards, (id) => { choice.card = id; },
    words.extraCap(view.options.find(({ type, tier }) => type === choice.type && tier === choice.tier)?.cardLimit),
    Boolean(choice.card && !domainCards.some(({ id }) => id === choice.card)))}
{:else if choice.type === 'subclass'}
  {@render choices(words.subclassPath, upgrades, [choice.subclass], (id) => { choice.subclass = id; })}
  {#if view.upgrade?.card.features[view.upgrade.stage]?.length}
    <p class="unlock">{view.upgrade.card.features[view.upgrade.stage].join(' · ')}</p>
  {/if}
{:else if choice.type === 'multiclass'}
  <div class="class-cards">
    {@render slot(words.addedClass, choice.class, multiclassOptions, selectClass)}
    {@render slot(words.subclass, choice.subclass, addedSubclasses, (id) => { choice.subclass = id; },
      addedClass ? '' : words.requiresClass, Boolean(choice.subclass && !addedSubclasses.some(({ id }) => id === choice.subclass)))}
  </div>
  {#if addedClass}
    <p class="domain-help"><strong>{words.addedDomain}</strong> · {words.multiclassHelp}</p>
    {@render choices(words.addedDomain, domains, [choice.domain], (id) => { choice.domain = id; })}
  {/if}
{/if}

<style>
  .choices { display: flex; flex-wrap: wrap; gap: .45rem; }

  .choices button {
    padding: .5rem .72rem; color: var(--text); background: var(--page); border: 1px solid var(--border);
    border-radius: 7px; min-height: 2.6rem; text-align: start; overflow-wrap: anywhere;
  }
  .choices button[aria-pressed='true'] { background: var(--accent-soft); color: var(--accent-strong); }
  .choices button:disabled { opacity: .46; }
  .choices button:is(:hover:enabled, [aria-pressed='true']) { border-color: var(--accent); }
  .class-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: .6rem; }
  .unlock { margin: 0; color: var(--forest); }
  .domain-help { margin: .25rem 0 0; color: var(--muted); font-size: .86rem; }
  .domain-help strong { color: var(--text); }
</style>
