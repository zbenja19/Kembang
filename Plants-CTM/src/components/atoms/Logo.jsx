import '../../styles/atoms/Logo.css';

function Logo({ tamano = 'md', variante = 'oscuro', texto = true }) {
  return (
    <span className={`logo logo--${tamano} logo--${variante}`}>
      <svg
        className="logo__icono"
        role="img"
        aria-label="Kembang"
        viewBox="0 0 100 100"
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <g key={n} transform={`rotate(${(n - 1) * 72} 50 50)`}>
            <path
              className={`logo__petalo logo__petalo--${n}`}
              d="M50 50 C36 38 36 16 50 3 C64 16 64 38 50 50 Z"
            />
          </g>
        ))}
        <circle className="logo__centro" cx="50" cy="50" r="7" />
      </svg>

      {texto && <span className="logo__texto">kembang</span>}
    </span>
  );
}

export default Logo;