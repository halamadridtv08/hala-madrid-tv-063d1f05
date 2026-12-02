import { expect, test } from 'bun:test'
import { trustedOrderItems } from './order-policy'

test('checkout quantities come only from saved order items', () => {
  expect(trustedOrderItems([{ product_id: 'product', quantity: 7 }]))
    .toEqual([{ productId: 'product', quantity: 7 }])
  expect(() => trustedOrderItems([{ product_id: 'product', quantity: 0.5 }])).toThrow()
  expect(() => trustedOrderItems([])).toThrow()
})