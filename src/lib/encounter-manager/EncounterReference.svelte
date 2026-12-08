<script>
  import { resolve } from '$app/paths';
  import { browseUrl } from '#lib/catalogue.js';
  import Icon from '#lib/components/Icon.svelte';

  let { words, locale } = $props();
  const rules = [
    ['rules', 'rule--action-roll-overview', 'actionRules'],
    ['gm', 'rule--using-fear', 'fearRules'],
    ['gm', 'rule--adversary-attacks', 'attackRules'],
    ['rules', 'rule--hit-points-damage-thresholds', 'damageRules'],
  ];
</script>

<details class="encounter-panel reference">
  <summary><Icon name="book" size={17} />{words.reference}</summary>
  <div class="expanded reference-copy">
    <p>{words.referenceStart}</p>
    <p>{words.referenceMoves}</p>
    <p>{words.referenceAdversary}</p>
    <p>{words.referenceAttacks}</p>
    <p>{words.referenceReactions}</p>
    <p>{words.referenceTimers}</p>
    <div class="outcome-table">
      <table>
        <thead><tr><th>{words.outcome}</th><th>{words.response}</th><th>{words.progress}</th><th>{words.consequence}</th></tr></thead>
        <tbody>
          {#each words.outcomes as [outcome, response, progress, consequence] (outcome)}
            <tr><th scope="row">{outcome}</th><td>{response}</td><td>{progress}</td><td>{consequence}</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
    <div class="toolbar rule-links">
      {#each rules as [category, entry, label] (entry)}
        <a class="encounter-link" href={resolve(browseUrl(locale, category, { entry }))}>{words[label]}</a>
      {/each}
    </div>
  </div>
</details>

<style>
  .reference { display: block; margin-block: .75rem; }
  .reference summary { font-size: .93rem; }
  .reference summary :global(svg) { vertical-align: -.2rem; margin-inline: .27rem .42rem; }
  .reference-copy { font-size: .87rem; line-height: 1.52; }
  .outcome-table { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: .36rem .45rem; border: 1px solid var(--border); text-align: start; }
  th { background: var(--muted-surface); }
  td:nth-last-child(-n + 2) { text-align: center; font-variant-numeric: tabular-nums; }
  .rule-links { gap: .4rem .8rem; }

  @media (width <= 520px) { table { min-width: 26rem; } }
</style>
