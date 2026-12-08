<script>
  let { label, value, min = 0, max, words, onchange, total = false } = $props();
</script>

<div class="stepper" role="group" aria-label={label}>
  <button type="button" aria-label={`${words.decrease} ${label}`} disabled={value <= min} onclick={() => onchange(value - 1)}>−</button>
  <output aria-label={label}>{value}{#if total}<small> / {max}</small>{/if}</output>
  <button type="button" aria-label={`${words.increase} ${label}`} disabled={value >= max} onclick={() => onchange(value + 1)}>+</button>
</div>

<style>
  .stepper {
    display: inline-flex; align-items: stretch; background: var(--page); border: 1px solid var(--border);
    border-radius: 7px; color: var(--text); font-variant-numeric: tabular-nums; white-space: nowrap;
  }
  output { display: grid; place-content: center; grid-auto-flow: column; align-items: baseline; min-width: 2rem; padding: 0 .36rem; font-weight: 720; }
  small { margin-inline-start: .2rem; color: var(--muted); font-size: .73rem; font-weight: 550; }
  button { min-width: 2.15rem; min-height: 2.15rem; padding: 0; border: 0; border-radius: 6px; background: transparent; font-size: 1.12rem; }
  button:disabled { color: var(--faint); cursor: default; opacity: .48; }
  button:hover:not(:disabled) { background: var(--accent-soft); color: var(--accent-strong); }
</style>
