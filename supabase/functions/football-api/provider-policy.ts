export async function fetchPaidData<T>(isStaff: boolean, request: () => Promise<T>, publicFallback: T): Promise<T> {
  return isStaff ? await request() : publicFallback
}