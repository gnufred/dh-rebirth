<script>
  let { name, size = 20, stroke = 1.65 } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={stroke} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {#if name === 'star'}
    <path d="M12 2.5 14.4 9.6 21.5 12 14.4 14.4 12 21.5 9.6 14.4 2.5 12 9.6 9.6z"/><circle cx="12" cy="12" r="1.2"/>
  {:else if name === 'home'}
    <path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>
  {:else if name === 'book'}
    <path d="M12 5C9.5 3.5 6 3.4 3 4v15c3-.6 6.5-.5 9 1 2.5-1.5 6-1.6 9-1V4c-3-.6-6.5-.5-9 1v15"/>
  {:else if name === 'library'}
    <path d="M3 20h18M4 20V5h4v15m3 0V4h4v16m0-14 3-.8 4 14.5"/>
  {:else if name === 'person'}
    <circle cx="12" cy="7" r="3"/><path d="M5 20v-1a7 7 0 0 1 14 0v1M3 20h18"/>
  {:else if name === 'cards'}
    <rect x="8" y="4" width="12" height="16" rx="2"/><path d="M5 17 2.7 7.8a1.8 1.8 0 0 1 1.4-2.2l1-.3M14 8l2.5 4-2.5 4-2.5-4z"/>
  {:else if name === 'sword'}
    <path d="m7 17 12-12 3-2-2 5L8.7 19M5 15l4 4m-2-2-4 4m-.5.5 1-1"/>
  {:else if name === 'paw'}
    <path d="M12 11c-2.6 0-3.1 2.4-5.3 4.1-3.5 2.7-1 5.3 1.5 4.8 1.4-.3 2.4-1.2 3.8-1.2s2.4.9 3.8 1.2c2.5.5 5-2.1 1.5-4.8C15.1 13.4 14.6 11 12 11z"/><ellipse cx="4" cy="9" rx="1.5" ry="2.1" transform="rotate(-22 4 9)"/><ellipse cx="9" cy="5.6" rx="1.45" ry="2.05" transform="rotate(-8 9 5.6)"/><ellipse cx="15" cy="5.6" rx="1.45" ry="2.05" transform="rotate(8 15 5.6)"/><ellipse cx="20" cy="9" rx="1.5" ry="2.1" transform="rotate(22 20 9)"/>
  {:else if name === 'mountain'}
    <path d="m2 20 7-13 3.5 6L16 4l6 16zM7 11h4m3-2 3 1 1.6-1.4"/>
  {:else if name === 'eye'}
    <path d="M2 12s3.7-6 10-6 10 6 10 6-3.7 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/>
  {:else if name === 'compass'}
    <circle cx="12" cy="12" r="9"/><path d="m15.4 8.6-2 4.8-4.8 2 2-4.8 4.8-2z"/>
  {:else if name === 'map'}
    <path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>
  {:else if name === 'search'}
    <circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.4 15.4 4.4 4.4"/>
  {:else if name === 'keyboard'}
    <rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M6.5 9.5h.01m3.65 0h.01m3.66 0h.01m3.65 0h.01M6.5 14.5h.01m3.66 0h7.32"/>
  {:else if name === 'arrow'}
    <path d="M4 12h15m-6-6 6 6-6 6"/>
  {:else if name === 'diagonal'}
    <path d="M7 17 17 7M7 7h10v10"/>
  {:else if name === 'dice'}
    <path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>
  {:else if name === 'shield'}
    <path d="m12 3 8 3v5c0 4.3-3.1 7.9-8 10-4.9-2.1-8-5.7-8-10V6z"/><path d="M12 8v7m-3.5-3.5h7"/>
  {:else if name === 'moon'}
    <path d="M20.2 15.5C11.3 18.6 6.3 10.1 10 3.2a9 9 0 1 0 10.2 12.3z"/><path d="M17 3v5m-2.5-2.5h5"/>
  {:else if name === 'globe'}
    <circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>
  {:else if name === 'x'}
    <path d="m6 6 12 12M18 6 6 18"/>
  {/if}
</svg>
