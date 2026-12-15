import type { TestingOpenSearchApplication } from './testing.application'

export interface TTestingDocument {
  id: string
  name: string
  orders: number
  list: number[]
  is_new: boolean
  updated_at: string
}

/**
 * Фикстуры на весь прогон: создаются по первому запросу на воркер и закрываются после всех файлов
 */
export interface TTestingFixtures {
  opensearch: TestingOpenSearchApplication
}
