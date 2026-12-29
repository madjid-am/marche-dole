/** Une maison de Zinder : deux pointes, une porte en arche, un losange en relief. */
export function Logo({ taille = 36 }: { taille?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 48 48" aria-hidden>
      <path d="M4 46V18Q8 16 9 8Q10 3 12 3Q14 3 15 8Q16 16 20 16H28Q32 16 33 8Q34 3 36 3Q38 3 39 8Q40 16 44 18V46Z" fill="#cb6a45" />
      <path d="M17 46V36Q17 28 24 28Q31 28 31 36V46Z" fill="#1a2355" />
      <path d="M24 18.500l4 4-4 4-4-4zM11 24l3 3-3 3-3-3zM37 24l3 3-3 3-3-3z" fill="#f2c76e" />
    </svg>
  );
}
