
interface BrandSignatureProps {
  variant?: 'default' | 'compact'
}

export function BrandSignature({
  variant = 'default',
}: BrandSignatureProps) {
  return (
    <div className="flex items-center gap-3">

      <img
        src="/images/logo-hap-solucoes.webp"
        alt="HAP Mais Soluções"
        className={
          variant === 'compact'
            ? 'w-20 h-20 object-contain'
            : 'w-28 h-28 object-contain'
        }
      />

      {variant === 'default' && (
        <div>
          <p className="text-sm font-semibold text-white">
            Desenvolvido por
          </p>

          <p className="text-xs text-slate-300">
            HAP Mais Soluções
          </p>
        </div>
      )}

    </div>
  )
}
