// Spustí akci jednou, až je z prvku vidět aspoň daná část.
export function azBudeVidet(prvek, akce, cast = 0.45) {
  const hlidac = new IntersectionObserver(
    ([zaznam]) => {
      if (!zaznam.isIntersecting) return;
      hlidac.disconnect();
      akce();
    },
    { threshold: cast },
  );
  hlidac.observe(prvek);
}
