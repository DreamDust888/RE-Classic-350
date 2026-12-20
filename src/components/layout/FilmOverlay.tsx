/** Fixed film grain + vignette that tie DOM and WebGL together. */

export function FilmOverlay() {
  return (
    <>
      <div className="film-vignette" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />
    </>
  );
}

export default FilmOverlay;
