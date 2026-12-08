<script>
  import Icon from '#lib/components/Icon.svelte';
  import AdversaryTracker from './AdversaryTracker.svelte';
  import CardHeading from './CardHeading.svelte';
  import Countdowns from './Countdowns.svelte';
  import EncounterReference from './EncounterReference.svelte';
  import EnvironmentCards from './EnvironmentCards.svelte';
  import NamedCounters from './NamedCounters.svelte';
  import Stepper from './Stepper.svelte';
  import { finishEncounter, groupActors, maxFear, passSpotlight } from './encounter.js';

  let { encounter, run = $bindable(), catalogue, words, locale, fear, setFear, pickReinforcement, pickEnvironment, inspectCard } = $props();
  const roster = $derived(groupActors(run.actors, catalogue));
  const reserves = $derived(groupActors(run.actors, catalogue, true));
  const startingFear = $derived(Math.min(maxFear, encounter.partySize));
</script>

<div class="run-bar encounter-panel">
  <div class="scene-objective">
    <h2>{encounter.name || words.untitled}</h2>
    {#if encounter.objective}<p class="small"><strong>{words.objective}</strong> · {encounter.objective}</p>{/if}
    {#if encounter.stakes}<p class="small muted"><strong>{words.stakes}</strong> · {encounter.stakes}</p>{/if}
  </div>
  <div class="run-controls toolbar">
    <div class="fear-control">
      <strong>{words.fear}</strong>
      <Stepper label={words.fear} value={fear ?? 0} max={maxFear} {words} onchange={setFear} total />
    </div>
    {#if fear === null}<button class="encounter-button" type="button" onclick={() => setFear(startingFear)}>{words.startingFear(startingFear)}</button>{/if}
    {#if run.finished}
      <strong class="small muted">{words.finished}</strong>
      <button class="encounter-button" type="button" onclick={() => { run.finished = false; }}>{words.resume}</button>
    {:else}
      <button type="button" class={['encounter-button', { primary: run.spotlight === 'gm' }]}
        onclick={() => { if (run.spotlight === 'gm') passSpotlight(run); else run.spotlight = 'gm'; }}>
        <Icon name="eye" size={15} />{run.spotlight === 'gm' ? words.passSpotlight : words.takeSpotlight}
      </button>
      <span class="spotlight small muted">{words.spotlight} · {words[run.spotlight]}</span>
    {/if}
  </div>
</div>

<EncounterReference {words} {locale} />

<div class="scene-columns">
  <div class="scene-column">
    <section class="encounter-panel" aria-labelledby="running-roster-title">
      <header class="panel-heading">
        <h2 id="running-roster-title">{words.adversaries}</h2>
        <button class="encounter-button" type="button" aria-haspopup="dialog" onclick={pickReinforcement}>
          <Icon name="paw" size={15} />{words.addReinforcement}
        </button>
      </header>
      {#if run.damage !== 'standard'}<p class="small accent">{words.boostedDamage} · {words.damage[run.damage]}</p>{/if}
      {#each roster as { key, card, positions } (key)}
        <AdversaryTracker bind:roster={run.actors} {positions} {card} {words} {locale} {inspectCard} gmTurn={run.spotlight === 'gm'} />
      {:else}
        <p class="small muted">{words.noAdversaries}</p>
      {/each}
    </section>

    {#if reserves.length}
      <section class="encounter-panel" aria-labelledby="encounter-reserves-title">
        <h2 id="encounter-reserves-title">{words.reserve}</h2>
        <ul class="card-stack" role="list">
          {#each reserves as { key, card, positions } (key)}
            {@const name = card?.title ?? run.actors[positions[0]].cardId}
            <li class="card-row">
              <div class="panel-heading">
                <CardHeading {card} fallback={name} {words} {locale} />
                <div class="toolbar">
                  {#if card}<button type="button" class="encounter-button" aria-haspopup="dialog" aria-label={`${words.statBlock} · ${name}`}
                    onclick={() => inspectCard(card)}>{words.statBlock}</button>{/if}
                  <button type="button" class="encounter-button primary" aria-label={`${words.bringIn} · ${name}`}
                    onclick={() => { for (const position of positions) run.actors[position].status = 'active'; }}>
                    {words.bringIn}{positions.length > 1 ? ` ×${positions.length}` : ''}
                  </button>
                </div>
              </div>
            </li>
          {/each}
        </ul>
      </section>
    {/if}
  </div>

  <div class="scene-column">
    <EnvironmentCards entries={run.environments} {catalogue} {words} {locale} onInspect={inspectCard} onAdd={pickEnvironment}
      onRemove={(id) => { run.environments = run.environments.filter((entry) => id !== entry); }} />
    <Countdowns bind:items={run.countdowns} {words} {locale} live />
    <section class="encounter-panel" aria-label={words.pools}>
      <NamedCounters bind:items={run.pools} heading={words.pools} addLabel={words.addPool} {words} />
    </section>
  </div>
</div>

{#if !run.finished}
  <div class="end-scene"><button type="button" class="encounter-button" onclick={() => finishEncounter(run)}>{words.finish}</button></div>
{/if}

<style>
  .run-bar.encounter-panel {
    position: sticky; top: var(--mast-height); z-index: 3; grid-template-columns: minmax(0, 1fr) auto;
    align-items: center; padding: .68rem .82rem; background: var(--surface-raised);
  }
  .scene-objective { display: grid; min-width: 0; gap: .22rem; overflow-wrap: anywhere; }
  .run-controls { justify-content: end; }
  .fear-control { display: inline-flex; align-items: center; gap: .45rem; color: var(--accent-strong); }
  .spotlight { flex-basis: 100%; text-align: end; }
  .end-scene { display: flex; justify-content: end; margin-block-start: .85rem; }

  @media (width <= 960px) {
    .run-bar.encounter-panel { grid-template-columns: minmax(0, 1fr); }
    .run-controls { justify-content: start; }
    .spotlight { flex-basis: auto; text-align: start; }
  }

  @media (width <= 680px) {
    .run-bar.encounter-panel { display: contents; }

    .scene-objective, .run-controls {
      padding: .56rem .67rem; border: 1px solid var(--border); border-radius: 8px; background: var(--surface-raised);
    }
    .scene-objective { margin-block-end: .4rem; }
    .run-controls { position: sticky; top: var(--mast-height); z-index: 3; }
  }
</style>
