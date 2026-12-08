<script>
  import ArtworkThumbnail from '#lib/components/ArtworkThumbnail.svelte';
  import { roleLabel } from '#lib/entry-labels.js';

  let { card, fallback, instance, locale, words } = $props();
</script>

<div class="card-heading">
  {#if card?.art?.thumbnail}<ArtworkThumbnail src={card.art.thumbnail} />{/if}
  <div class="card-copy">
    <h3>{card?.title ?? fallback}{instance ? ` #${instance}` : ''}</h3>
    {#if card}
      <span class="card-context">{words.tier} {card.meta.tier} · {roleLabel(card.meta.role, locale)}</span>
    {:else}
      <span class="card-context">{words.missingCard}</span>
    {/if}
  </div>
</div>
