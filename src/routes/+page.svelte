<script>
  import { asset, resolve } from '$app/paths';
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { preferredLocale } from '#lib/catalogue.js';

  onMount(() => { void goto(resolve(`/${preferredLocale()}/`), { replace: true }); });
</script>

<svelte:head><title>DH Rebirth</title></svelte:head>

<main>
  <img src={asset('/mark.svg')} width="56" height="56" alt="" />
  <h1>DH Rebirth</h1>
  <nav aria-label="Language / Langue"><a href={resolve('/en/')} lang="en">English</a><a href={resolve('/fr/')} lang="fr">Français</a></nav>
</main>

<style>
  main { text-align: center; width: min(94%, 680px); margin: min(9vh, 6rem) auto; }
  h1 { font: 400 var(--page-title-size)/1.02 var(--heading-font); margin: .55em 0; }
  nav { display:flex; gap: 1rem; justify-content: center; }
  a { border: 1px solid var(--border); border-radius: 8px; padding: .6rem 1rem; text-decoration: none; background: var(--surface); }
</style>
