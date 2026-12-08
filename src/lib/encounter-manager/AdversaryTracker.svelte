<script>
  import { entryStats } from '#lib/entry-labels.js';
  import CardHeading from './CardHeading.svelte';
  import CardOverview from './CardOverview.svelte';
  import NamedCounters from './NamedCounters.svelte';
  import Stepper from './Stepper.svelte';
  import { actorStatuses, maxCounter, readNumber, trackedStats } from './encounter.js';

  let { roster = $bindable(), positions, card, words, locale, inspectCard, gmTurn } = $props();
  const actors = $derived(positions.map((position) => roster[position]));
  const name = $derived(card?.title ?? actors[0].cardId);
  const minions = $derived(card?.meta.role === 'minion' && actors.length > 1);
  const instance = $derived(!minions && roster.some((actor) => actor.id !== actors[0].id && actor.cardId === actors[0].cardId)
    ? actors[0].id : undefined);
  const actorName = $derived(instance ? `${name} #${instance}` : name);
  const defeated = $derived(actors.every(({ status }) => status === 'defeated' || status === 'withdrawn'));
  const statLabels = $derived({ ...words, hp: words.maximumHp, stress: words.maximumStress });
  const groupStats = $derived(minions ? card?.meta : { ...card?.meta, ...actors[0].stats });
  const summaryStats = $derived(entryStats({ kind: 'adversary', meta: groupStats }, locale)
    .filter(({ field }) => field !== 'hp' && field !== 'stress'));
  const statuses = actorStatuses.filter((status) => status !== 'reserve');

  function updateStat(input, actor, field, range) {
    if (!input.value.trim() && (input.type !== 'number' || !input.validity.badInput)) {
      delete actor.stats[field];
      return;
    }
    actor.stats[field] = range ? readNumber(input, actor.stats[field] ?? card?.meta[field] ?? range[0], ...range) : input.value;
  }
</script>

{#snippet marks(actor, label)}
  {@const stats = { ...card?.meta, ...actor.stats }}
  <div class="marks toolbar">
    <div><span>{words.hp}</span>
      <Stepper label={`${words.hp} · ${label}`} value={actor.hp} max={stats.hp ?? maxCounter} total={stats.hp != null}
        {words} onchange={(value) => { actor.hp = value; }} />
    </div>
    <div><span>{words.stress}</span>
      <Stepper label={`${words.stress} · ${label}`} value={actor.stress} max={stats.stress ?? maxCounter} total={stats.stress != null}
        {words} onchange={(value) => { actor.stress = value; }} />
    </div>
    {#if gmTurn || actor.spotlights}
      <div><span>{words.spotlights}</span>
        <Stepper label={`${words.spotlights} · ${label}`} value={actor.spotlights} max={maxCounter}
          {words} onchange={(value) => { actor.spotlights = value; }} />
      </div>
    {/if}
  </div>
  {#if actor.status === 'active' && stats.hp > 0 && actor.hp >= stats.hp}<p class="accent small">{words.hpFull}</p>{/if}
  {#if actor.status === 'active' && stats.stress > 0 && actor.stress >= stats.stress}<p class="accent small">{words.vulnerable}</p>{/if}
  <div class="encounter-fields">
    <label class="encounter-field"><span>{words.conditions}</span><input bind:value={actor.conditions} aria-label={`${words.conditions} · ${label}`} /></label>
    <label class="encounter-field"><span>{words.status}</span>
      <select bind:value={actor.status} aria-label={`${words.status} · ${label}`}>
        {#each statuses as status (status)}
          <option value={status}>{words.statuses[status]}</option>
        {/each}
      </select>
    </label>
  </div>
  <details>
    <summary>{words.stats}{actor.evolved ? ' ✓' : ''}</summary>
    <div class="expanded">
      <label class="check"><input type="checkbox" bind:checked={actor.evolved} />{words.evolved}</label>
      <div class="encounter-fields">
        {#each Object.entries(trackedStats) as [field, range] (field)}
          <label class="encounter-field"><span>{statLabels[field]}</span>
            <input type={range ? 'number' : 'text'} min={range?.[0]} max={range?.[1]}
              placeholder={String(card?.meta[field] ?? '')} value={actor.stats[field] ?? ''}
              onchange={(event) => updateStat(event.currentTarget, actor, field, range)} />
          </label>
        {/each}
      </div>
      <NamedCounters bind:items={actor.tokens} heading={words.tokens} addLabel={words.addToken} {words} />
    </div>
  </details>
{/snippet}

<article class={['card-row', { defeated }]} aria-label={actorName}>
  <header class="panel-heading">
    <CardHeading {card} fallback={actors[0].cardId} {instance} {words} {locale} />
    {#if card}<button type="button" class="encounter-button" aria-haspopup="dialog" aria-label={`${words.statBlock} · ${actorName}`}
      onclick={() => inspectCard(card)}>{words.statBlock}</button>{/if}
  </header>
  {#if summaryStats.length}
    <div class="stat-line" aria-label={words.stats}>
      {#each summaryStats as { field, value } (field)}<span>{words[field]} <strong>{value}</strong></span>{/each}
    </div>
  {/if}
  {#if groupStats?.standardAttack}<p class="small"><strong>{words.standardAttack}</strong> · {groupStats.standardAttack}</p>{/if}
  {#if groupStats?.experience}<p class="small muted"><strong>{words.experience}</strong> · {groupStats.experience}</p>{/if}
  <CardOverview {card} {locale} />

  {#if minions}
    <ul class="minions" role="list" aria-label={name}>
      {#each actors as actor (actor.id)}
        {@const label = `${name} ${actor.id}`}
        <li>
          <div class="panel-heading">
            <span class="small">{label}</span>
            <button type="button" class="encounter-button" aria-pressed={actor.status === 'defeated'}
              aria-label={`${words.statuses.defeated} · ${label}`}
              onclick={() => { actor.status = actor.status === 'defeated' ? 'active' : 'defeated'; }}>{words.statuses.defeated}</button>
          </div>
          <details><summary>{words.counters}</summary><div class="expanded">{@render marks(actor, label)}</div></details>
        </li>
      {/each}
    </ul>
  {:else}
    {@render marks(actors[0], actorName)}
  {/if}
</article>

<style>
  .defeated { background: var(--muted-surface); }
  .stat-line { display: flex; flex-wrap: wrap; gap: .3rem .9rem; color: var(--muted); font-size: .82rem; }
  .stat-line strong { color: var(--text); }
  .marks { align-items: end; gap: .5rem .7rem; }
  .marks > div { display: grid; gap: .19rem; }
  .marks span { color: var(--muted); font-size: .8rem; }
  .minions { display: grid; gap: .4rem; margin: 0; padding: 0; list-style: none; }
  .minions li { display: grid; gap: .3rem; padding-block-start: .4rem; border-top: 1px solid var(--border); }
</style>
