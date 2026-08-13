/**
 * Couche serveur de l'effet (§6.1). Deux div freres, `aria-hidden="true"`, `pointer-events`
 * neutralise par le CSS, zero JS : la geometrie, les couleurs et la derive ambiante vivent
 * entierement dans `palette.css` (selecteurs `[data-fx-field]`, `[data-fx-ground]`,
 * `[data-fx-grain]`). C'est le rendu par defaut du site pour mobile, `reduce`, JS coupe, les
 * crawlers et toute machine sans WebGL2 - jamais un trou en attente d'un canvas.
 *
 * `[data-fx-field]` porte l'enveloppe -z-20 et la matte de bord de 6rem (§2.4) ; `data-fx-live`
 * n'est jamais pose ici, seule la feuille cliente de la passe 2 l'ecrit sur la `<section>`.
 */
export function Lab8HeroField() {
  return (
    <div data-fx-field aria-hidden="true">
      <div data-fx-ground />
      <div data-fx-grain="a" />
      <div data-fx-grain="b" />
    </div>
  );
}
