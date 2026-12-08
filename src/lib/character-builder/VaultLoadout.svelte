<script>
  import ArtworkThumbnail from '#lib/components/ArtworkThumbnail.svelte';
  import BuildSlot from './BuildSlot.svelte';
  import { isVaultOnly, loadoutSize, planLoadout } from './loadout.js';

  let { level, loadout, acquired, cards, words, onPick, onSelect } = $props();
  const view = $derived(planLoadout(acquired, loadout));
</script>

<section class="vault-loadout" aria-label={`${words.vaultLoadout} · ${words.level} ${level}`}>
  <h3>{words.vaultLoadout}</h3>
  <div class="sides">
    <div>
      <h4>{words.loadedCards} <span>{view.count} / {loadoutSize}</span></h4>
      <div class="slots">
        {#each view.slots as { value, options, invalid }, index (index)}
          <BuildSlot compact label={words.loadoutSlot(index + 1)} card={cards.get(value)}
            {value} {options} {invalid} error={isVaultOnly(value) ? words.vaultOnly : words.loadoutUnavailable}
            {words} {onPick} apply={(id) => onSelect(index, id)} />
        {/each}
      </div>
    </div>
    <div>
      <h4>{words.vault}</h4>
      {#if view.vault.length}
        <ul aria-label={words.vault}>
          {#each view.vault as card (card.id)}
            <li>
              {#if card.art?.thumbnail}<ArtworkThumbnail src={card.art.thumbnail} />{/if}
              <span>{card.title}{#if isVaultOnly(card.id)}<small>{words.vaultOnly}</small>{/if}</span>
            </li>
          {/each}
        </ul>
      {:else}
        <p>{words.emptyVault}</p>
      {/if}
    </div>
  </div>
</section>

<style>
  .vault-loadout { margin-block-start: .9rem; padding-block-start: .85rem; border-top: 1px solid var(--border); }

  .sides {
    display: grid; gap: .85rem 1.15rem; margin-block-start: .65rem;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  }
  h4 { display: flex; align-items: baseline; gap: .5rem; margin: 0 0 .4rem; font-size: .87rem; font-weight: 650; }
  h4 span, small, p { color: var(--muted); font-size: .78rem; font-weight: 400; }
  p { margin: 0; }
  .slots, ul { display: grid; gap: .4rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr)); }
  ul { margin: 0; padding: 0; list-style: none; }

  li {
    --thumbnail-width: 1.45rem; --thumbnail-height: 2.15rem;

    display: flex; align-items: center; gap: .45rem; padding: .2rem 0;
    font-size: .85rem; line-height: 1.25; overflow-wrap: anywhere;
  }
  small { display: block; }
</style>
