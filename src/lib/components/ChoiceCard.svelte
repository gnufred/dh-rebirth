<script>
  import ArtworkFrame from './ArtworkFrame.svelte';
  import Icon from './Icon.svelte';

  let { card, picked = false, disabled = false, onclick, ondragstart, ondragend, children } = $props();
</script>

<button type="button" class="choice-card" aria-pressed={picked} {disabled} draggable={Boolean(ondragstart) && !disabled}
  {onclick} {ondragstart} {ondragend}>
  <span class="card-art">
    {#if card.art}<ArtworkFrame art={card.art} />{/if}
    {#if picked}<span class="picked" aria-hidden="true"><Icon name="star" size={14} /></span>{/if}
  </span>
  <span class="caption"><strong>{card.title}</strong>{@render children?.()}</span>
</button>

<style>
  .choice-card {
    display: block; position: relative; width: 100%; height: 100%; padding: 0; overflow: hidden; user-select: none;
    border: 1px solid var(--border); border-radius: 7px; text-align: start; background: var(--surface);
    cursor: grab; transition: transform .18s, box-shadow .18s, border-color .18s;
  }
  .choice-card:active { cursor: grabbing; }
  .choice-card:disabled { cursor: default; }
  .choice-card:hover:enabled { transform: translateY(-2px); border-color: var(--strong-border); box-shadow: var(--shadow); }
  .choice-card[aria-pressed="true"] { border-color: var(--accent); background: var(--accent-soft); box-shadow: 0 0 0 1px var(--accent); }
  .card-art { position: relative; display: block; aspect-ratio: 2 / 3; background: var(--muted-surface); pointer-events: none; }
  .caption { display: block; padding: .52rem .55rem; line-height: 1.23; overflow-wrap: anywhere; }
  .picked { position: absolute; top: .38rem; right: .38rem; display: grid; place-items: center; width: 1.65rem; height: 1.65rem; border-radius: 50%; background: #f3c389; color: #482d19; box-shadow: 0 2px 6px #0008; }
</style>
