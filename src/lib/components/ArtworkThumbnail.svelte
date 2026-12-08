<script>
  import { asset } from '$app/paths';
  /** @type {{ src: string }} */
  let { src } = $props();
</script>

<span class="artwork-thumbnail">
  <img src={asset(src)} alt="" loading="lazy" decoding="async" />
</span>

<style>
  /* Reserve the space for the label while the image itself keeps its shape. */
  .artwork-thumbnail {
    flex: none;
    inline-size: var(--thumbnail-width, 3.05rem);
    block-size: var(--thumbnail-height, 3.6rem);
    aspect-ratio: var(--thumbnail-slot-ratio, auto);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  img {
    display: block;
    flex: none;
    inline-size: auto;
    block-size: auto;
    max-inline-size: 100%;
    max-block-size: 100%;
    border-radius: 0.32rem;
  }
</style>
