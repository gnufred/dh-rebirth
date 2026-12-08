<script>
  import Icon from '#lib/components/Icon.svelte';
  import CardHeading from './CardHeading.svelte';
  import CardOverview from './CardOverview.svelte';

  let { entries, catalogue, locale, words, onInspect, onAdd, onRemove } = $props();
  const heading = $props.id();
</script>

<section class="encounter-panel" aria-labelledby={heading}>
  <header class="panel-heading">
    <h2 id={heading}>{words.environments}</h2>
    {#if onAdd}<button class="encounter-button" type="button" aria-haspopup="dialog" onclick={onAdd}>{words.addEnvironment}</button>{/if}
  </header>
  {#if entries.length}
    <ul class="card-stack" role="list">
      {#each entries as id (id)}
        {@const card = catalogue.get(id)}
        <li class="card-row">
          <div class="panel-heading">
            <CardHeading {card} fallback={id} {locale} {words} />
            <div class="toolbar">
              {#if card}
                <button class="encounter-button" type="button" aria-haspopup="dialog" aria-label={`${words.statBlock} · ${card.title}`}
                  onclick={() => onInspect(card)}><Icon name="book" size={14} />{words.statBlock}</button>
              {/if}
              {#if onRemove}
                <button class="encounter-button icon-only" type="button" aria-label={`${words.remove} · ${card?.title ?? id}`}
                  onclick={() => onRemove(id)}><Icon name="x" size={15} /></button>
              {/if}
            </div>
          </div>
          <CardOverview {card} {locale} />
        </li>
      {/each}
    </ul>
  {:else}
    <p class="muted small">{words.noEnvironments}</p>
  {/if}
</section>
