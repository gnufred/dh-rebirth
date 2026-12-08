<script>
  import ArtworkThumbnail from '#lib/components/ArtworkThumbnail.svelte';
  import Icon from '#lib/components/Icon.svelte';

  let { label, card, value, options, hint = '', invalid = false, error = '', compact = false, words, onPick, apply } = $props();
  const descriptionId = $props.id();
</script>

<div class={['build-slot', { filled: Boolean(value), invalid, compact }]}>
  <button type="button" aria-label={label} aria-describedby={descriptionId} aria-haspopup="dialog" disabled={!options.length}
    onclick={() => onPick({ label, value, options, apply })}>
    {#if card?.art?.thumbnail}
      <ArtworkThumbnail src={card.art.thumbnail} />
    {:else}
      <span class="slot-icon"><Icon name="cards" size={21} /></span>
    {/if}
    <span class="slot-copy">
      {#if !compact}<small>{label}</small>{/if}
      <strong id={descriptionId}>{card?.title ?? (value || (compact && !options.length ? words.emptySlot : words.chooseCard))}</strong>
      {#if hint || (!compact && !options.length)}<small>{hint || words.unavailable}</small>{/if}
      {#if invalid}<small class="review">{error || words.invalid}</small>{/if}
    </span>
  </button>
  {#if value}
    <button type="button" class="remove" aria-label={`${words.remove} · ${label}`} onclick={() => apply('')}>
      <Icon name="x" size={15} />
    </button>
  {/if}
</div>

<style>
  .build-slot {
    --thumbnail-width: 2.45rem; --thumbnail-height: 3.18rem;

    display: flex; min-width: 0; align-items: stretch; border: 1px dashed var(--strong-border);
    border-radius: 9px; background: var(--page);
  }
  .build-slot.filled { border-style: solid; border-color: var(--border); }
  .build-slot.invalid { border-style: solid; border-color: var(--accent); }
  .build-slot:hover:has(button:enabled) { border-color: var(--accent); }

  button:disabled { cursor: default; }

  .build-slot > button:first-child {
    display: flex; flex: 1; min-width: 0; text-align: start; gap: .65rem; align-items: center;
    min-height: 4.65rem; padding: .5rem .6rem; background: transparent; border: 0; border-radius: inherit;
  }

  .slot-icon {
    display: grid; flex: 0 0 var(--thumbnail-width); height: var(--thumbnail-height); place-items: center;
    color: var(--accent-strong); background: var(--muted-surface); border-radius: 5px;
  }
  .slot-copy strong, .slot-copy small { display: block; overflow-wrap: anywhere; }
  .slot-copy strong { margin-block: .1rem; line-height: 1.24; }
  .slot-copy small { color: var(--muted); font-size: .76rem; }
  .slot-copy .review { color: var(--accent-strong); font-weight: 720; }

  .remove {
    display: grid; place-items: center; flex: 0 0 2.12rem; margin: .32rem .25rem .32rem 0;
    padding: .2rem; border: 0; border-radius: 6px; background: transparent; color: var(--muted);
  }
  .remove:hover { color: var(--text); background: var(--muted-surface); }
  .compact { --thumbnail-width: 1.65rem; --thumbnail-height: 2.45rem; }
  .compact > button:first-child { min-height: 3.15rem; padding: .3rem .45rem; gap: .45rem; font-size: .86rem; }
  .compact:not(.filled) > button:disabled { color: var(--muted); }
  .compact .remove { flex-basis: 1.9rem; margin: .2rem .15rem .2rem 0; }
</style>
