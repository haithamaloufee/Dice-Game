export default function Die({ id, value, isHeld, position, toggleHeld }) {
  const className = isHeld ? "die die--held" : "die";
  const accessibleLabel = `النرد رقم ${position} يحمل القيمة ${value}${
    isHeld ? " وهو مثبت" : ""
  }`;

  return (
    <button
      type="button"
      className={className}
      onClick={() => toggleHeld(id)}
      aria-pressed={isHeld}
      aria-label={accessibleLabel}
    >
      <span className="die__status" aria-hidden="true" />
      <span className="die__value">{value}</span>
    </button>
  );
}
