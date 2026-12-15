import { TestingContainers } from './global.containers'

const testingContainers = new TestingContainers()

export async function setup(): Promise<void> {
  await testingContainers.startSearch()

  // Env прогона: выставляется до запуска воркеров, воркеры его наследуют
  process.env.OPENSEARCH_URL = testingContainers.searchURL
}

export async function teardown(): Promise<void> {
  await testingContainers.stopSearch()
}
