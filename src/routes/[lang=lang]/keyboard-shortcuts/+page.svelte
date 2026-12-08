<script>
  import { shortcutsTitle } from '#lib/shortcuts.js';

  let { data } = $props();
  const fr = $derived(data.locale === 'fr');
  const title = $derived(shortcutsTitle[data.locale]);
  const groups = $derived(fr ? [
    { title: 'Recherche et aide', bindings: [
      ['Ouvrir la recherche du guide', ['Ctrl + K', '⌘ + K']],
      ['Ouvrir cette page', ['Ctrl + /', '⌘ + /']],
    ] },
    { title: 'Dans la fenêtre de recherche', bindings: [
      ['Se déplacer dans les résultats', ['↑', '↓']],
      ['Ouvrir le résultat sélectionné', ['Entrée']],
      ['Fermer la recherche', ['Échap']],
    ] },
    { title: 'Quand une entrée est ouverte', bindings: [
      ['Ouvrir le résultat précédent de la liste filtrée', ['←']],
      ['Ouvrir le résultat suivant de la liste filtrée', ['→']],
      ['Faire défiler ligne par ligne', ['↑', '↓']],
      ['Faire défiler page par page', ['Page préc.', 'Page suiv.']],
    ] },
    { title: 'Dans un livre de la bibliothèque', bindings: [
      ['Revenir à la page précédente du livre', ['←']],
      ['Ouvrir la page suivante du livre', ['→']],
    ] },
    { title: 'Navigation au clavier', bindings: [
      ['Passer au lien ou au contrôle suivant', ['Tab']],
      ['Revenir au lien ou au contrôle précédent', ['Maj + Tab']],
      ['Activer le lien ou le bouton qui a le focus', ['Entrée']],
      ['Activer le bouton qui a le focus ou faire défiler la page pendant la lecture', ['Espace']],
    ] },
  ] : [
    { title: 'Search and help', bindings: [
      ['Open reference search', ['Ctrl + K', '⌘ + K']],
      ['Open this page', ['Ctrl + /', '⌘ + /']],
    ] },
    { title: 'In the search window', bindings: [
      ['Move through the results', ['↑', '↓']],
      ['Open the highlighted result', ['Enter']],
      ['Close search', ['Esc']],
    ] },
    { title: 'With an entry open', bindings: [
      ['Open the previous match in the filtered list', ['←']],
      ['Open the next match in the filtered list', ['→']],
      ['Scroll a little at a time', ['↑', '↓']],
      ['Scroll one page at a time', ['Page Up', 'Page Down']],
    ] },
    { title: 'In a Library book', bindings: [
      ['Go to the previous page in the book', ['←']],
      ['Go to the next page in the book', ['→']],
    ] },
    { title: 'Keyboard navigation', bindings: [
      ['Move to the next link or control', ['Tab']],
      ['Move to the previous link or control', ['Shift + Tab']],
      ['Activate the focused link or button', ['Enter']],
      ['Activate the focused button or scroll while reading', ['Space']],
    ] },
  ]);
</script>

<svelte:head><title>{title} · DH Rebirth</title></svelte:head>

<h1>{title}</h1>
<div class="shortcut-groups">
  {#each groups as group (group.title)}
    <section>
      <h2>{group.title}</h2>
      <dl>
        {#each group.bindings as [label, keys] (label)}
          <div class="shortcut">
            <dt>{label}</dt>
            <dd>
              {#each keys as key, index (key)}
                {#if index}<span class="alternative">{fr ? 'ou' : 'or'}</span>{/if}
                <kbd class="keyboard">{key}</kbd>
              {/each}
            </dd>
          </div>
        {/each}
      </dl>
    </section>
  {/each}
</div>

<style>
  h1, h2 { font-family: var(--heading-font); font-weight: 400; }
  h1 { margin: 0 0 var(--section-space); font-size: var(--page-title-size); line-height: 1.02; letter-spacing: -.035em; }
  .shortcut-groups { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 28rem), 1fr)); gap: 1rem; max-width: 76rem; }
  section { min-width: 0; padding: clamp(.9rem, 2vw, 1.3rem); background: var(--surface); border: 1px solid var(--border); border-radius: .75rem; }
  h2 { margin: 0 0 .45rem; color: var(--text); font-size: clamp(1.6rem, 2.7vw, 2rem); line-height: 1.07; }
  dl { margin: 0; }
  .shortcut { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: .38rem .8rem; padding: .62rem 0; }
  .shortcut + .shortcut { border-top: 1px solid var(--border); }
  dt { flex: 1 1 12rem; font-size: .9rem; line-height: 1.4; }
  dd { display: flex; flex-wrap: wrap; align-items: center; gap: .3rem; margin: 0; }
  .keyboard { color: var(--accent-strong); background: var(--page); }
  .alternative { color: var(--muted); font-size: .75rem; }
</style>
