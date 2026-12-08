<script>
  let { card, locale } = $props();
</script>

{#if card?.overview?.length}
  <div class="catalogue-overview" lang={locale}>
    {#each card.overview as paragraph (paragraph)}
      <p>{#if paragraph.label}<strong>{paragraph.label}</strong>{` · ${paragraph.text}`}{:else}{paragraph.text}{/if}</p>
    {/each}
  </div>
{/if}
