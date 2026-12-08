<script>
  import Icon from './Icon.svelte';

  let { filters, facets, words, placeholder, countText, filtersActive, onChange, onClear } = $props();
</script>

<div class="filters">
  <label class="query">
    <span><Icon name="search" size={17} /></span>
    <input type="search" value={filters.query} aria-label={words.filter} {placeholder}
      autocomplete="off" oninput={(event) => onChange({ query: event.currentTarget.value })} />
  </label>
  {#if facets.length}
    <div class="facets">
      {#each facets as { key, choices, disabled } (key)}
        <label>
          <span>{words[key]}</span>
          <select aria-label={words[key]} value={filters[key]} {disabled} onchange={(event) => onChange({ [key]: event.currentTarget.value })}>
            <option value="">{words.all}</option>
            {#each choices as choice (choice.value)}<option value={choice.value}>{choice.label}</option>{/each}
          </select>
        </label>
      {/each}
    </div>
  {/if}
  <div class="results-meta">
    <p aria-live="polite">{countText}</p>
    {#if filtersActive}<button class="clear" type="button" onclick={onClear}>{words.clear}</button>{/if}
  </div>
</div>

<style>
  .filters {
    padding: 0.85rem 0.85rem 0.68rem;
    border-bottom: 1px solid var(--border, #ded3c6);
  }

  .query {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0 0.7rem;
    border: 1px solid var(--border, #ded3c6);
    border-radius: 0.38rem;
    background: var(--page, #fbf5eb);
  }

  .query > span {
    display: flex;
    flex: 0 0 auto;
    color: var(--muted, #6c5a50);
  }

  .query:focus-within {
    outline: 2px solid var(--accent, #88462f);
    outline-offset: -1px;
  }

  .query input {
    appearance: none;
    width: 100%;
    min-width: 0;
    padding: 0.63rem 0;
    border: 0;
    outline: 0;
    color: var(--text, #29231d);
    background: transparent;
    font: inherit;
    font-size: 0.87rem;
  }

  .query input::placeholder {
    color: var(--muted, #6c5a50);
  }

  .facets {
    display: flex;
    flex-wrap: wrap;
    gap: 0.57rem;
    margin-block: 0.65rem 0.42rem;
  }

  .facets > label {
    display: grid;
    flex: 1 1 max(42%, 5rem);
    min-width: 0;
    gap: 0.22rem;
    color: var(--muted, #6c5a50);
    font-size: 0.75rem;
    font-weight: 620;
  }

  .facets select {
    width: 100%;
    min-width: 0;
    border: 1px solid var(--border, #ded3c6);
    border-radius: 0.36rem;
    padding: 0.37rem 0.42rem;
    color: var(--text, #29231d);
    background: var(--page, #fbf5eb);
    font: inherit;
    font-weight: 540;
  }

  .facets select:disabled {
    color: var(--faint);
    background: var(--muted-surface);
    cursor: not-allowed;
  }

  .results-meta {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.25rem;
    flex-wrap: wrap;
    margin-top: 0.56rem;
  }

  .results-meta p {
    margin: 0;
    color: var(--muted, #6c5a50);
    font-size: 0.76rem;
    font-variant-numeric: tabular-nums;
  }

  .clear {
    padding: 0.2rem 0.3rem;
    background: transparent;
    border: 0;
    border-radius: 0.25rem;
    color: var(--accent, #88462f);
    font: inherit;
    font-size: 0.78rem;
    font-weight: 650;
    cursor: pointer;
  }

  .clear:hover {
    text-decoration: underline;
  }
</style>
