import { faker } from '@faker-js/faker'
import { describe, expect } from 'vitest'
import { test, TTestingDocument } from './testing'

describe('OpenSearch > E2E', () => {
  test('Check connection', async({ opensearch }) => {
    const isHealth = await opensearch.service.ping()
    expect(isHealth).toBe(true)
  })

  test('Check write/read operations', async({ opensearch }) => {
    const listCount = faker.number.int({ min: 2, max: 4 })
    const total = faker.number.int({ min: 10, max: 20 })

    const data = Array(total).fill({}).map<TTestingDocument>((_d, index) => ({
      id: faker.string.uuid(),
      name: faker.person.firstName(),
      orders: faker.number.int({ min: 0, max: 100 }),
      list: Array(listCount).fill(0).map(() => (index + 1)),
      is_new: faker.datatype.boolean(),
      updated_at: faker.date.past().toISOString(),
    }))
    const random = faker.helpers.arrayElement(data)

    const bulk = await opensearch.service.write(data)
    expect(bulk.items.length).toBe(data.length)

    const reply = await opensearch.service.read(random.id)
    expect(reply?.orders).toBe(random.orders)
    expect(reply?.is_new).toBe(random.is_new)
    expect(reply?.updated_at).toBe(random.updated_at)
  })
})
