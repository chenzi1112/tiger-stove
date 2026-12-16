const preference=new URLSearchParams(location.search).get('quality')
export const constrained=preference!=='hd' && (navigator.connection?.saveData || ['slow-2g','2g'].includes(navigator.connection?.effectiveType))
export const detailTier=matchMedia('(max-width: 760px)').matches?'mobile':'desktop'
const tier=preference==='quick'||constrained?'quick':detailTier
export const qualityTier=()=>tier
