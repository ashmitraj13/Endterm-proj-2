// GenreTag — Filterable genre chip component
function GenreTag({ genre, isActive, onClick }) {
  return (
    <button
      className={`genre-tag ${isActive ? 'active' : ''}`}
      onClick={() => onClick(genre.id)}
      type="button"
    >
      {genre.name}
    </button>
  );
}

export default GenreTag;
