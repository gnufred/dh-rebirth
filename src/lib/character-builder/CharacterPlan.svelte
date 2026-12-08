<script>
  import { resolve } from '$app/paths';
  import { browseUrl } from '#lib/catalogue.js';
  import ArtworkFrame from '#lib/components/ArtworkFrame.svelte';
  import ArtworkThumbnail from '#lib/components/ArtworkThumbnail.svelte';
  import CardPicker from '#lib/components/CardPicker.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import { domainLabel, traitLabel } from '#lib/entry-labels.js';
  import { guideUrl } from '#lib/guide.js';
  import AdvancementPicker from './AdvancementPicker.svelte';
  import BuildSelect from './BuildSelect.svelte';
  import BuildSlot from './BuildSlot.svelte';
  import { levelNumbers, traitChoices, traits } from './plan.js';
  import { portraitAccept } from './portrait-files.js';
  import { indexBuildCards, planProgression } from './progression.js';
  import { builderText } from './text.js';
  import VaultLoadout from './VaultLoadout.svelte';
  import './planner.css';

  let { plan = $bindable(), data, portrait, onPortrait, onPortraitPathChange } = $props();
  let picker = $state();
  let advancementPicker = $state();
  let portraitInput = $state();
  const locale = $derived(data.locale);
  const words = $derived(builderText(locale));
  const catalogue = $derived(indexBuildCards(data.cards));
  const ancestry = $derived(new Map(data.ancestries.map((item) => [`ancestry--${item.id}`, item])));
  const progress = $derived(planProgression(plan, catalogue));
  const start = $derived(plan.level1);
  const first = $derived(progress.starting);
  const startingAncestry = $derived(ancestry.get(start.ancestry));
  const secondAncestry = $derived(ancestry.get(start.mixedAncestry) ?? startingAncestry);
  const hasCombatTraining = $derived(first.primaryClass?.id === 'class--warrior');
  const secondaryBlocked = $derived(!hasCombatTraining && catalogue.all.get(start.primaryWeapon)?.meta.burden === 'Two-Handed');
  const secondaryOptions = $derived(secondaryBlocked ? [] : catalogue.secondaryWeapons.filter(({ meta }) =>
    hasCombatTraining || meta.burden === 'One-Handed'));
  const identityArt = $derived(first.foundation?.art ?? first.primaryClass?.art ?? startingAncestry?.art);

  function openCardPicker(choice) {
    picker?.open(choice);
  }

  function choosePortrait(event) {
    const file = event.currentTarget.files?.[0];
    if (file) onPortrait(file);
    event.currentTarget.value = '';
  }

  function advancementDetails(choice, view, experiences) {
    if (view.invalid) return words[view.invalid];
    switch (choice.type) {
      case 'traits': return choice.traits.map((trait) => traitLabel(trait, locale)).join(' · ');
      case 'experiences': return experiences.filter(({ id }) => choice.experiences.includes(id)).map(({ name }) => name).join(' · ');
      case 'domainCard': return view.domainCard?.selected?.title;
      case 'subclass': {
        const { card, stage } = view.upgrade;
        return card.features[stage]?.join(' · ') || `${card.title} · ${words[stage]}`;
      }
      case 'multiclass': return `${catalogue.all.get(choice.class)?.title} · ${domainLabel(choice.domain, locale)}`;
    }
  }
</script>

{#snippet slot(label, value, options, apply, hint = '', invalid = Boolean(value && !options.some(({ id }) => id === value)))}
  <BuildSlot {label} {value} {options} {apply} {hint} {invalid} {words} card={catalogue.all.get(value)}
    onPick={openCardPicker} />
{/snippet}

{#snippet vaultLoadout(level, row, acquired)}
  <VaultLoadout {level} loadout={row.loadout} {acquired} cards={catalogue.all} {words} onPick={openCardPicker}
    onSelect={(index, id) => { row.loadout[index] = id; }} />
{/snippet}

<nav class="level-jumps" aria-label={words.levels}>
  <span>{words.levels}</span>
  <ol>
    {#each levelNumbers as level (level)}
      <li><a href={`#plan-level-${level}`} aria-label={`${words.level} ${level}`}>{level}</a></li>
    {/each}
  </ol>
</nav>

<section class="level-panel" id="plan-level-1" aria-labelledby="plan-level-1-title">
  <header class="level-heading">
    <div><p>{words.tier} 1</p><h2 id="plan-level-1-title">{words.level} 1 <span>{words.creation}</span></h2></div>
    <a class="rules-link" href={resolve(guideUrl(locale, 'character-creation'))}><Icon name="book" size={16} />{words.creationRules}</a>
  </header>

  <div class="identity-board">
    <figure class="identity-portrait">
      {#if portrait}
        <img src={portrait} alt={words.portraitAlt} decoding="async" />
      {:else if identityArt}
        <ArtworkFrame art={identityArt} />
      {:else}
        <div class="portrait-empty"><Icon name="person" size={37} /></div>
      {/if}
      <button type="button" class="label-button" onclick={() => portraitInput?.click()}>{words.chooseImage}</button>
      <input type="file" accept={portraitAccept} bind:this={portraitInput} onchange={choosePortrait} hidden />
    </figure>

    <div class="identity-fields">
      <div class="build-fields">
        <label class="build-field"><span>{words.name}</span><input type="text" bind:value={plan.name} /></label>
        <label class="build-field"><span>{words.pronouns}</span><input type="text" bind:value={plan.pronouns} /></label>
      </div>
      <div class="build-fields">
        <label class="build-field"><span>{words.campaign}</span><input type="text" bind:value={plan.campaign} /></label>
        <label class="build-field">
          <span>{words.portraitPath}</span>
          <input type="text" placeholder="portraits/character.webp" bind:value={plan.portrait} onchange={onPortraitPathChange} />
          <small>{words.portraitHint}</small>
        </label>
      </div>
    </div>
  </div>

  <section class="build-section">
    <h3>{words.classHeritage}</h3>
    <div class="build-slots">
      {@render slot(words.class, start.class, catalogue.ofKind('class'), (id) => { start.class = id; },
        first.domains.map((domain) => domainLabel(domain, locale)).join(' · '))}
      {@render slot(words.subclass, start.subclass, catalogue.subclasses(first.primaryClass?.id), (id) => { start.subclass = id; },
        first.primaryClass ? '' : words.requiresClass)}
      {@render slot(words.ancestry, start.ancestry, catalogue.ofKind('ancestry'), (id) => { start.ancestry = id; })}
      {@render slot(words.mixedAncestry, start.mixedAncestry, startingAncestry ? catalogue.ofKind('ancestry').filter(({ id }) => id !== start.ancestry) : [],
        (id) => { start.mixedAncestry = id; }, startingAncestry ? '' : words.requiresAncestry)}
      {@render slot(words.community, start.community, catalogue.ofKind('community'), (id) => { start.community = id; })}
      {@render slot(words.transformation, start.transformation, catalogue.ofKind('transformation'), (id) => { start.transformation = id; })}
    </div>
    {#if startingAncestry && secondAncestry}
      <div class="ancestry-features">
        {#each [startingAncestry, secondAncestry] as owner, position (position)}
          <div>
            <small>{position === 0 ? words.firstAncestryFeature : words.secondAncestryFeature}</small>
            <strong>{owner.features[position].title}</strong>
          </div>
        {/each}
      </div>
    {/if}
  </section>

  <section class="build-section">
    <h3>{words.startingTraits}</h3>
    <p>{words.traitHelp}</p>
    <div class="trait-fields">
      {#each traits as trait (trait)}
        <BuildSelect label={traitLabel(trait, locale)} value={start.traits[trait]?.toString() ?? ''} placeholder="—"
          options={traitChoices(start.traits, trait).map((value) => ({ id: String(value), name: value > 0 ? `+${value}` : String(value) }))}
          apply={(value) => { start.traits[trait] = value === '' ? null : Number(value); }} />
      {/each}
    </div>
  </section>

  <section class="build-section">
    <h3>{words.equipment}</h3>
    <div class="build-slots">
      {@render slot(words.primaryWeapon, start.primaryWeapon, catalogue.primaryWeapons, (id) => { start.primaryWeapon = id; })}
      {@render slot(words.secondaryWeapon, start.secondaryWeapon, secondaryOptions,
        (id) => { start.secondaryWeapon = id; }, secondaryBlocked ? words.twoHanded : '')}
      {@render slot(words.armor, start.armor, catalogue.ofKind('armor'), (id) => { start.armor = id; })}
      {@render slot(words.potion, start.potion, catalogue.ofKind('consumable'), (id) => { start.potion = id; })}
    </div>
    <div class="build-fields">
      {#if first.primaryClass?.classItems.length}
        <BuildSelect label={words.classItem} value={start.classItem} options={first.primaryClass.classItems} placeholder={words.chooseOption}
          apply={(id) => { start.classItem = id; }} />
      {:else if first.primaryClass}
        <label class="build-field"><span>{words.classItem}</span><input type="text" bind:value={start.classItem} /></label>
      {/if}
      {#if first.foundation?.meta.spellcastTrait || start.spellContainer}
        <label class="build-field"><span>{words.spellContainer}</span><input type="text" bind:value={start.spellContainer} /></label>
      {/if}
      <label class="build-field"><span>{words.inventory}</span><input type="text" bind:value={start.inventory} /></label>
    </div>
    <p>{words.supplies}</p>
  </section>

  <section class="build-section">
    <h3>{words.startingExperiences}</h3>
    <div class="build-fields">
      {#each [0, 1] as index (index)}
        <label class="build-field">
          <span>{words.experience} {index + 1} (+2)</span><input type="text" bind:value={start.experiences[index]} />
        </label>
      {/each}
    </div>
  </section>

  <section class="build-section">
    <h3>{words.domainCards}</h3>
    <p>{words.startingCardHelp}</p>
    <div class="build-slots">
      {#each first.domainCards as card, index (index)}
        {@render slot(`${words.domainCard} ${index + 1}`, start.domainCards[index], card.options,
          (id) => { start.domainCards[index] = id; }, first.primaryClass ? '' : words.requiresClass, card.invalid)}
      {/each}
      {#each first.bonusCards as card, index (index)}
        {@render slot(words.bonusCard, start.bonusCards[index], card.options,
          (id) => { start.bonusCards[index] = id; }, '', card.invalid)}
      {/each}
    </div>
  </section>
  {@render vaultLoadout(1, start, first.acquired)}
</section>

<section class="progression" aria-labelledby="progression-heading">
  <div class="progression-heading">
    <h2 id="progression-heading">{words.progression}</h2>
    <a class="rules-link" href={resolve(guideUrl(locale, 'advancement'))}><Icon name="book" size={16} />{words.levelRules}</a>
  </div>
  <p class="progression-help">{words.progressionHelp}</p>
  {#each progress.levels as view (view.level)}
    {@const { level, tier, achievement, resetTraits } = view}
    {@const row = plan.levels[level]}
    {@const next = row.advancements.findIndex(({ type }) => !type)}
    <section class={['level-panel', { milestone: achievement }]} id={`plan-level-${level}`} aria-labelledby={`plan-level-${level}-title`}>
      <header class="level-heading">
        <div><p>{words.tier} {tier}</p><h2 id={`plan-level-${level}-title`} tabindex="-1">{words.level} {level}</h2></div>
        <small class="choices-spent">{words.picksAvailable(view.remaining)}</small>
      </header>
      {#if achievement}
        <div class="tier-achievement">
          <div><h3>{words.tierAchievement}</h3><p>{words.automaticProficiency}{resetTraits ? ` · ${words.clearTraits}` : ''}</p></div>
          <label class="build-field"><span>{words.newExperience}</span><input type="text" bind:value={row.experience} /></label>
        </div>
      {/if}
      <section class="build-section">
        <h3>{words.choices}</h3>
        <div class="build-fields advancement-grid">
          {#each view.advancements as choiceView, index (index)}
            {@const choice = row.advancements[index]}
            {#if choice.type}
              {@const title = words.option[choice.type] ?? words.advancement}
              {@const details = advancementDetails(choice, choiceView, view.experiences)}
              <button type="button" class={['advancement-summary', { invalid: choiceView.invalid }]} aria-haspopup="dialog"
                aria-label={`${words.editAdvancement} · ${title}`} onclick={() => advancementPicker?.open(level, index)}>
                <span>
                  <strong>{title}</strong>
                  {#if details}<small>{details}</small>{/if}
                </span>
                <small class="advancement-cost">{choiceView.selected ? `${words.tier} ${choice.tier} · ${words.advancementCost(choiceView.selected.cost)}` : words.invalid}</small>
              </button>
            {/if}
          {/each}
          {#if view.remaining && next >= 0}
            <button type="button" class="advancement-summary add-advancement" aria-haspopup="dialog"
              onclick={() => advancementPicker?.open(level, next)}>
              <Icon name="star" size={18} /><strong>{words.newAdvancement}</strong>
            </button>
          {/if}
        </div>
      </section>
      <div class="build-slots level-cards">
        {@render slot(words.levelCard, row.domainCard, view.domainCard.options, (id) => { row.domainCard = id; },
          first.primaryClass ? words.extraCap(level) : words.requiresClass, view.domainCard.invalid)}
        {#each view.bonusCards as card, index (index)}
          {@render slot(view.bonusCards.length > 1 ? `${words.bonusCard} ${index + 1}` : words.bonusCard,
            row.bonusCards[index], card.options, (id) => { row.bonusCards[index] = id; }, '', card.invalid)}
        {/each}
      </div>
      <div class="level-extras">
        <details>
          <summary>{words.swap}{row.exchange.to ? ' ✓' : ''}</summary>
          <p>{words.exchangeHelp}</p>
          <div class="build-slots">
            {@render slot(words.exchangeFrom, row.exchange.from, view.previouslyOwned,
              (id) => { row.exchange.from = id; row.exchange.to = ''; }, view.invalidExchange ? words.exchangeInvalid : '', view.invalidExchange)}
            {@render slot(words.exchangeTo, row.exchange.to, view.exchange?.options ?? [],
              (id) => { row.exchange.to = id; }, '', view.exchange?.invalid ?? Boolean(row.exchange.to))}
          </div>
        </details>
      </div>
      {@render vaultLoadout(level, row, view.acquired)}
    </section>
  {/each}
</section>

<section class="level-panel acquired">
  <h2>{words.cardsAcquired}</h2>
  {#if progress.acquired.length}
    <ul class="build-slots">
      {#each progress.acquired as card (card.id)}
        <li>
          <a href={resolve(browseUrl(locale, card.category, { entry: card.id }))}>
            {#if card.art?.thumbnail}<ArtworkThumbnail src={card.art.thumbnail} />{/if}
            <span><strong>{card.title}</strong><small>{domainLabel(card.meta.domain, locale)} · {words.level} {card.meta.level}</small></span>
          </a>
        </li>
      {/each}
    </ul>
  {:else}
    <p>{words.noCards}</p>
  {/if}
</section>

<AdvancementPicker bind:this={advancementPicker} {plan} {progress} {catalogue} {locale} {words} {slot}
  onApply={(level, advancements) => { plan.levels[level].advancements = advancements; }} />
<CardPicker bind:this={picker} {locale} />
