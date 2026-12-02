export type SavedItem = { product_id: string; quantity: number }

export function trustedOrderItems(items: SavedItem[]) {
  if (!items.length) throw new Error('Commande vide')
  return items.map((item) => {
    if (!item.product_id || !Number.isSafeInteger(item.quantity) || item.quantity < 1) throw new Error('Article enregistré invalide')
    return { productId: item.product_id, quantity: item.quantity }
  })
}