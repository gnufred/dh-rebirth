<script>
  import { resolve } from '$app/paths';
  import { browseUrl } from '#lib/catalogue.js';
  import Icon from '#lib/components/Icon.svelte';
  import CardHeading from './CardHeading.svelte';
  import Countdowns from './Countdowns.svelte';
  import EnvironmentCards from './EnvironmentCards.svelte';
  import { battleBudget, battleLengths, damageAdjustments, maxQuantity, readNumber, roleCosts, tiers } from './encounter.js';

  let { encounter = $bindable(), catalogue, locale, words, pickAdversary, pickEnvironment, inspectCard } = $props();
  const budget = $derived(battleBudget(encounter, catalogue));
</script>

<div class="scene-columns">
  <div class="scene-column">
    <section class="encounter-panel" aria-labelledby="encounter-scene-title">
      <h2 id="encounter-scene-title">{words.scene}</h2>
      <label class="encounter-field"><span>{words.name}</span><input type="text" bind:value={encounter.name} /></label>
      <div class="encounter-fields">
        <label class="encounter-field"><span>{words.partySize}</span>
          <input type="number" min="1" max={maxQuantity} value={encounter.partySize}
            onchange={(event) => { encounter.partySize = readNumber(event.currentTarget, encounter.partySize, 1, maxQuantity); }} />
        </label>
        <label class="encounter-field"><span>{words.partyTier}</span>
          <select bind:value={encounter.tier}>
            {#each tiers as tier (tier)}<option value={tier}>{words.tier} {tier}</option>{/each}
          </select>
        </label>
      </div>
      <label class="encounter-field"><span>{words.objective}</span>
        <textarea bind:value={encounter.objective} placeholder={words.objectiveHint} rows="2"></textarea>
      </label>
      <label class="encounter-field"><span>{words.stakes}</span>
        <textarea bind:value={encounter.stakes} placeholder={words.stakesHint} rows="2"></textarea>
      </label>
    </section>

    <section class="encounter-panel" aria-labelledby="encounter-roster-title">
      <header class="panel-heading">
        <h2 id="encounter-roster-title">{words.adversaries}</h2>
        <button class="encounter-button primary" type="button" aria-haspopup="dialog" onclick={pickAdversary}>
          <Icon name="paw" size={15} />{words.addAdversary}
        </button>
      </header>
      {#if encounter.adversaries.length}
        <ul class="card-stack" role="list" aria-label={words.enemies}>
          {#each encounter.adversaries as row, index (row.id)}
            {@const card = catalogue.get(row.cardId)}
            {@const name = card?.title ?? row.cardId}
            <li class="card-row">
              <div class="panel-heading">
                <CardHeading {card} fallback={row.cardId} {locale} {words} />
                <div class="toolbar">
                  {#if card}
                    <button class="encounter-button" type="button" aria-haspopup="dialog" aria-label={`${words.statBlock} · ${name}`}
                      onclick={() => inspectCard(card)}>{words.statBlock}</button>
                  {/if}
                  <button class="encounter-button icon-only" type="button" aria-label={`${words.remove} · ${name}`}
                    onclick={() => encounter.adversaries.splice(index, 1)}><Icon name="x" size={15} /></button>
                </div>
              </div>
              {#if card?.meta.role === 'minion'}
                <p class="muted small">{words.minionCost(encounter.partySize)}</p>
              {:else if roleCosts[card?.meta.role]}
                <p class="muted small">{words.roleCost(roleCosts[card.meta.role], row.quantity)}</p>
              {/if}
              <div class="encounter-fields">
                <label class="encounter-field"><span>{words.quantity}</span>
                  <input type="number" min="1" max={maxQuantity} value={row.quantity} aria-label={`${words.quantity} · ${name}`}
                    onchange={(event) => { row.quantity = readNumber(event.currentTarget, row.quantity, 1, maxQuantity); }} />
                </label>
                <label class="encounter-field"><span>{words.startingGroup}</span>
                  <select bind:value={row.reserve} aria-label={`${words.startingGroup} · ${name}`}>
                    <option value={false}>{words.opening}</option><option value={true}>{words.reserve}</option>
                  </select>
                </label>
              </div>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="muted small">{words.noAdversaries}</p>
      {/if}
    </section>
  </div>

  <div class="scene-column">
    <section class="encounter-panel" aria-labelledby="encounter-budget-title">
      <h2 id="encounter-budget-title">{words.battlePoints}</h2>
      <div class="budget-summary">
        <strong>{words.budgetTotal(budget.total, budget.budget)}</strong>
        {#if budget.total > budget.budget}<span class="small accent">{words.overBudget}</span>{/if}
      </div>
      <dl class="budget-breakdown">
        <div><dt>{words.opening}</dt><dd>{budget.opening}</dd></div>
        <div><dt>{words.reserve}</dt><dd>{budget.reserves}</dd></div>
        <div><dt>{words.baseBudget}</dt><dd>{budget.base}</dd></div>
        {#each budget.adjustments as [key, amount] (key)}
          <div><dt>{words.adjustments[key]}</dt><dd>{amount > 0 ? `+${amount}` : amount}</dd></div>
        {/each}
      </dl>
      {#if budget.partialMinions}<p class="small muted">{words.partialMinions}</p>{/if}
      {#if !budget.complete}<p class="small accent">{words.incompleteBudget}</p>{/if}
      <details>
        <summary>{words.combat}</summary>
        <div class="expanded">
          <label class="encounter-field"><span>{words.length}</span>
            <select bind:value={encounter.length}>
              {#each battleLengths as length (length)}<option value={length}>{words.lengths[length]}</option>{/each}
            </select>
          </label>
          <label class="encounter-field"><span>{words.boostedDamage}</span>
            <select bind:value={encounter.damage}>
              {#each damageAdjustments as damage (damage)}<option value={damage}>{words.damage[damage]}</option>{/each}
            </select>
          </label>
        </div>
      </details>
      <a class="encounter-link" href={resolve(browseUrl(locale, 'gm', { entry: 'rule--building-balanced-encounters' }))}>{words.battleRules}</a>
    </section>

    <EnvironmentCards entries={encounter.environments} {catalogue} {locale} {words} onInspect={inspectCard} onAdd={pickEnvironment}
      onRemove={(id) => { encounter.environments = encounter.environments.filter((entry) => id !== entry); }} />
    <Countdowns bind:items={encounter.countdowns} {locale} {words} />
  </div>
</div>

<style>
  .budget-summary { display: flex; flex-wrap: wrap; align-items: baseline; gap: .45rem .8rem; }
  .budget-summary strong { font-size: 1.1rem; color: var(--accent-strong); font-variant-numeric: tabular-nums; }
  .budget-breakdown { display: grid; gap: .3rem; margin: 0; font-size: .84rem; }
  .budget-breakdown div { display: flex; align-items: baseline; justify-content: space-between; gap: .65rem; }
  .budget-breakdown dt { color: var(--muted); }
  .budget-breakdown dd { margin: 0; font-variant-numeric: tabular-nums; }
</style>
