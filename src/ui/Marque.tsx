// Le logo de l'accueil : les deux bulles NL/FR de l'icône.
export function Logo() {
  return (
    <svg class="logo" viewBox="80 110 360 360" aria-hidden="true">
      <rect x="96" y="120" width="230" height="160" rx="28" class="b-nl" />
      <path d="M150 280 l-10 60 l60 -60z" class="b-nl" />
      <text x="211" y="228" text-anchor="middle" class="t-nl">NL</text>
      <rect x="200" y="232" width="220" height="160" rx="28" class="b-fr" />
      <path d="M370 392 l10 60 l-60 -60z" class="b-fr" />
      <text x="310" y="342" text-anchor="middle" class="t-fr">FR</text>
    </svg>
  )
}
