// Product order is independent of connector availability. A single product may
// have both a module pinout and several carrier revisions.
const featured = ['Texas Instruments', 'BeagleBoard', 'Phytec', 'Toradex', 'TQ']
const tiers = ['Registered', 'Preferred', 'Premium']
export function vendorOrder(products) {
  const tier = new Map(products.map((item) => [item.vendor, item.tier]))
  const rank = (name) => {
    if (featured.includes(name)) return featured.indexOf(name)
    const index = tiers.indexOf(tier.get(name))
    return featured.length + (index < 0 ? tiers.length : index)
  }
  return [...tier.keys()].sort(
    (a, b) => rank(a) - rank(b) || a.localeCompare(b, 'en', { sensitivity: 'base' }),
  )
}

export function listProducts(base, modules) {
  const common = new Map(modules.filter((m) => m.boardId).map((m) => [m.boardId, m]))
  return [
    ...base.map((board) => ({
      ...board,
      tier: common.get(board.id)?.tier,
      thumbnail: board.id,
      variants: [{ id: board.id, count: board.headers.length }],
    })),
    ...modules.filter((m) => !m.boardId),
  ]
}

export function visibleVariants(product, showComingSoon = false) {
  const variants = product?.variants || []
  return showComingSoon ? variants : variants.filter((variant) => variant.count)
}

export function variantName(product, variant) {
  return variant.version || variant.carrier || (product.variants.length > 1 ? 'Module only' : product.name)
}

// Standard and Industrial use the same schematic. The assembly documentation
// and location of S2 in the board photograph belong to the selected version.
export function withSharedPinout(variant, base) {
  return { ...base, sources: variant.sources, boot: { ...base.boot, locator: variant.bootLocator } }
}
