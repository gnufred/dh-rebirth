<script>
  let { label, value, options, apply, placeholder, disabled = false, hint = '' } = $props();
  const unavailable = $derived(Boolean(value) && !options.some(({ id }) => id === value));
</script>

<label class="build-field">
  <span>{label}</span>
  <select value={value ?? ''} disabled={disabled || (!options.length && !value)} aria-invalid={unavailable || undefined}
    onchange={(event) => apply(event.currentTarget.value)}>
    <option value="">{placeholder}</option>
    {#if unavailable}<option {value}>{value}</option>{/if}
    {#each options as { id, name } (id)}
      <option value={id}>{name}</option>
    {/each}
  </select>
  {#if hint}<small>{hint}</small>{/if}
</label>
