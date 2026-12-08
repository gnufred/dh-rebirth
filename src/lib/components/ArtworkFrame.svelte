<script>
  import { asset } from '$app/paths';
  /** @type {{ art: { src: string, thumbnail?: string, width?: number, height?: number } }} */
  let { art } = $props();

  /** @type {{ original: string, src?: string, retrying: boolean } | null} */
  let recovery = $state.raw(null);
  const currentRecovery = $derived(recovery?.original === art.src ? recovery : null);
  const src = $derived(currentRecovery ? currentRecovery.src : asset(art.src));

  function recoverArtwork() {
    if (!currentRecovery) {
      // Use a fresh URL so the browser makes a new request for the failed image.
      const retry = new URL(asset(art.src), document.baseURI);
      retry.searchParams.set('retry', String(Date.now()));
      recovery = { original: art.src, src: retry.href, retrying: true };
    } else {
      const thumbnail = currentRecovery.retrying && art.thumbnail && art.thumbnail !== art.src ? asset(art.thumbnail) : undefined;
      recovery = { original: art.src, src: thumbnail, retrying: false };
    }
  }

  const frameRatio = 2 / 3;
  const imageRatio = $derived(art.width && art.height ? art.width / art.height : 0);
  const needsBackdrop = $derived(imageRatio !== frameRatio);

  // The two reflections can fill the gap while each is at least as large as the gap on its side.
  const edgeAxis = $derived.by(() => {
    if (imageRatio > frameRatio && imageRatio < frameRatio * 3) return 'vertical-edges';
    if (imageRatio < frameRatio && imageRatio > frameRatio / 3) return 'horizontal-edges';
    return '';
  });
</script>

<span class={['artwork-frame', { unavailable: !src }]}>
  {#if src}
    <img class="artwork-image" {src} alt="" width={art.width} height={art.height} loading="lazy" decoding="async" onerror={recoverArtwork} />
  {/if}
  {#if src && needsBackdrop}
    <span class={['artwork-backdrop', edgeAxis]} aria-hidden="true">
      {#if edgeAxis}
        <img class="edge before" {src} alt="" loading="lazy" decoding="async" />
        <img class="edge after" {src} alt="" loading="lazy" decoding="async" />
      {:else}
        <img class="stretched-backdrop" {src} alt="" loading="lazy" decoding="async" />
      {/if}
    </span>
  {/if}
</span>

<style>
  .artwork-frame {
    position: relative;
    isolation: isolate;
    display: block;
    overflow: hidden;
    width: 100%;
    border-radius: var(--artwork-radius, 0);
    background: var(--muted-surface);
  }

  .artwork-image {
    display: block;
    width: 100%;
    height: auto;
    object-fit: contain;
  }

  .artwork-image, .artwork-frame.unavailable {
    aspect-ratio: var(--artwork-ratio, 2 / 3);
  }

  .artwork-backdrop {
    display: var(--artwork-backdrop-display, block);
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
  }

  .edge {
    position: absolute;
    filter: blur(0.12rem);

    /* Tuck the blurred join just behind the full-resolution image. */
    --edge-overlap: 0.16rem;
  }

  .vertical-edges .edge { inset-inline: 0; width: 100%; height: auto; }
  .vertical-edges .before { bottom: 50%; transform: translateY(calc(-50% + var(--edge-overlap))) scaleY(-1); }
  .vertical-edges .after { top: 50%; transform: translateY(calc(50% - var(--edge-overlap))) scaleY(-1); }

  .horizontal-edges .edge { inset-block: 0; width: auto; height: 100%; }
  .horizontal-edges .before { right: 50%; transform: translateX(calc(-50% + var(--edge-overlap))) scaleX(-1); }
  .horizontal-edges .after { left: 50%; transform: translateX(calc(50% - var(--edge-overlap))) scaleX(-1); }

  .stretched-backdrop {
    width: 100%;
    height: 100%;
    object-fit: fill;
    transform: scale(1.13);
    filter: blur(0.65rem) brightness(0.92) saturate(0.82);
  }
</style>
