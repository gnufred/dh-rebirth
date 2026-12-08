<script>
  import Icon from '#lib/components/Icon.svelte';
  import { maxCounter, nextId } from './encounter.js';
  import Stepper from './Stepper.svelte';

  let { items = $bindable(), heading, addLabel, words } = $props();
</script>

<div class="counter-list" role="group" aria-label={heading}>
  <div class="panel-heading">
    <strong>{heading}</strong>
    <button class="encounter-button" type="button" onclick={() => items.push({ id: nextId(items), name: '', value: 0 })}>{addLabel}</button>
  </div>
  {#each items as item, index (item.id)}
    {@const label = item.name.trim() || `${heading} ${index + 1}`}
    <div class="counter-row">
      <label class="encounter-field"><span>{words.counterName}</span><input bind:value={item.name} /></label>
      <Stepper {label} value={item.value} max={maxCounter} {words} onchange={(value) => { item.value = value; }} />
      <button class="encounter-button icon-only" type="button" aria-label={`${words.remove} · ${label}`}
        onclick={() => items.splice(index, 1)}><Icon name="x" size={15} /></button>
    </div>
  {/each}
</div>

<style>
  .counter-list { display: grid; gap: .45rem; }
  .counter-list strong { font-size: .85rem; }
  .counter-row { display: flex; flex-wrap: wrap; align-items: end; gap: .4rem; }
  .counter-row label { flex: 1 1 8rem; }
</style>
