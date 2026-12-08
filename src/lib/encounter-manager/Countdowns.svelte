<script>
  import { resolve } from '$app/paths';
  import { browseUrl } from '#lib/catalogue.js';
  import Icon from '#lib/components/Icon.svelte';
  import { countdownKinds, maxCounter, newCountdown, nextId, readNumber } from './encounter.js';
  import Stepper from './Stepper.svelte';

  let { items = $bindable(), live = false, locale, words } = $props();
  const heading = $props.id();

  function addCountdown() {
    const timer = newCountdown(nextId(items));
    items.push(live ? { ...timer, remaining: null } : timer);
  }
</script>

{#snippet fields(timer)}
  <div class="encounter-fields">
    <label class="encounter-field"><span>{words.countdownName}</span><input bind:value={timer.name} /></label>
    <label class="encounter-field"><span>{words.type}</span>
      <select bind:value={timer.kind}>
        {#each countdownKinds as kind (kind)}<option value={kind}>{words.countdownKinds[kind]}</option>{/each}
      </select>
    </label>
    <label class="encounter-field"><span>{words.startAt}</span>
      <input type="number" min="1" max={maxCounter} value={timer.start}
        onchange={(event) => { timer.start = readNumber(event.currentTarget, timer.start, 1, maxCounter); }} />
    </label>
    <label class="encounter-field"><span>{words.trigger}</span><input bind:value={timer.trigger} /></label>
    <label class="encounter-field"><span>{words.effect}</span><input bind:value={timer.effect} /></label>
  </div>
{/snippet}

<section class="encounter-panel" aria-labelledby={heading}>
  <header class="panel-heading">
    <h2 id={heading}>{words.countdowns}</h2>
    <button class="encounter-button" type="button" onclick={addCountdown}>{words.addCountdown}</button>
  </header>
  {#if items.length}
    <ul class="card-stack" role="list">
      {#each items as timer, index (timer.id)}
        {@const name = timer.name.trim() || `${words.countdown} ${index + 1}`}
        <li class={['card-row', { triggered: live && timer.remaining === 0 }]}>
          <div class="panel-heading">
            <h3>{name}</h3>
            <div class="toolbar">
              {#if live && timer.remaining === null}
                <button class="encounter-button primary" type="button" aria-label={`${words.start} · ${name}`}
                  onclick={() => { timer.remaining = timer.start; }}>{words.start} {timer.start}</button>
              {:else if live}
                <Stepper label={words.remaining(name)} value={timer.remaining} max={maxCounter} {words} onchange={(value) => { timer.remaining = value; }} />
                <button class="encounter-button" type="button" aria-label={`${words.reset} · ${name}`}
                  onclick={() => { timer.remaining = timer.start; }}>{words.reset}</button>
              {/if}
              <button class="encounter-button icon-only" type="button" aria-label={`${words.remove} · ${name}`}
                onclick={() => items.splice(index, 1)}><Icon name="x" size={15} /></button>
            </div>
          </div>
          {#if live}
            {#if timer.remaining === 0}<p class="accent small" role="status">{words.ready}</p>{/if}
            <div class="small muted timer-note">
              <span>{words.countdownKinds[timer.kind]}</span>
              {#if timer.trigger}<p>{timer.trigger}</p>{/if}
              {#if timer.effect}<p><strong>{words.effect}</strong> · {timer.effect}</p>{/if}
            </div>
            <details><summary>{words.countdownName} · {words.startAt}</summary><div class="expanded">{@render fields(timer)}</div></details>
          {:else}
            {@render fields(timer)}
          {/if}
        </li>
      {/each}
    </ul>
  {:else}
    <p class="small muted">{words.noCountdowns}</p>
  {/if}
  <a class="encounter-link" href={resolve(browseUrl(locale, 'gm', { entry: 'rule--countdowns' }))}>{words.countdownRules}</a>
</section>

<style>
  .triggered { border-color: var(--accent); background: var(--accent-soft); }
  .timer-note { display: grid; gap: .22rem; overflow-wrap: anywhere; }
  h3 { overflow-wrap: anywhere; }
</style>
