import { test as base } from 'vitest'
import { TestingOpenSearchApplication } from './testing.application'
import type { TTestingFixtures } from './tests.types'

export const test = base.extend<{ $worker: TTestingFixtures }>({
  opensearch: [
    async ({}, use) => {
      const application = new TestingOpenSearchApplication()
      await application.init()
      await use(application)
      await application.close()
    },
    {
      scope: 'worker',
    },
  ],
})
