import type { ScenePeinte } from "../../types";

/** Une scène peinte à la gouache, 4 sur 3. La légende porte le message ; la description dit ce qu'on voit. */
export function Scene({ image, description, legende }: ScenePeinte) {
  return (
    <figure className="scene">
      <img
        src={`scenes/${image}.webp`}
        srcSet={`scenes/${image}-petite.webp 750w, scenes/${image}.webp 1500w`}
        sizes="(max-width: 48rem) 94vw, 42rem"
        width="1500"
        height="1125"
        alt={description}
        loading="lazy"
        decoding="async"
      />
      <figcaption>{legende}</figcaption>
    </figure>
  );
}
