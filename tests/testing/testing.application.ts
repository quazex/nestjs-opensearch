import { Test, TestingModule } from '@nestjs/testing'
import { OpenSearchModule } from '../../source/opensearch.module'
import { TestingOpenSearchService } from './testing.service'

/**
 * Тестовое приложение с модулем OpenSearch: подключается к контейнеру из global setup
 */
export class TestingOpenSearchApplication {
  #instance: TestingModule

  public async init(): Promise<void> {
    const tModule = Test.createTestingModule({
      imports: [
        OpenSearchModule.forRoot({
          node: process.env.OPENSEARCH_URL,
          requestTimeout: 1_000,
          pingTimeout: 1_000,
        }),
      ],
      providers: [
        TestingOpenSearchService,
      ],
    })

    this.#instance = await tModule.compile()
    this.#instance.enableShutdownHooks()

    await this.#instance.init()
  }

  public get instance(): TestingModule {
    return this.#instance
  }

  public get service(): TestingOpenSearchService {
    return this.#instance.get(TestingOpenSearchService)
  }

  public async close(): Promise<void> {
    await this.#instance.close()
  }
}
