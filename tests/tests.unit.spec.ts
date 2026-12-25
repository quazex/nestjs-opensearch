import { Faker, faker } from '@faker-js/faker'
import { Injectable, Module, ValueProvider } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import { afterEach, beforeEach, describe, expect, test, vi, type Mock } from 'vitest'
import { OpenSearchProviders, OpenSearchTokens } from '../source'
import { OpenSearchOptionsFactory } from '../source/opensearch.interfaces'
import { OpenSearchModule } from '../source/opensearch.module'
import type { Client, ClientOptions } from '@opensearch-project/opensearch'

describe('OpenSearch > Unit', () => {
  // Клиент подменяется шпионом, а не vi.mock('@opensearch-project/opensearch'): при isolate: false мок модуля протёк бы в другие файлы
  beforeEach(() => {
    vi.spyOn(OpenSearchProviders, 'getClient').mockReturnValue({
      provide: OpenSearchTokens.CLIENT,
      useFactory: () => ({
        close: vi.fn(),
        connectionPool: {
          size: 1,
        },
      }) as unknown as Client,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('forRoot()', async() => {
    const tBuilder = Test.createTestingModule({
      imports: [
        OpenSearchModule.forRoot({
          node: faker.internet.url(),
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(OpenSearchModule)
    expect(oModule).toBeDefined()

    await tFixture.close()
  })

  test('forRootAsync with useFactory()', async() => {
    const configToken = faker.word.adjective()
    const provider: ValueProvider<Faker> = {
      provide: configToken,
      useValue: faker,
    }

    @Module({
      providers: [provider],
      exports: [provider],
    })
    class ConfigModule {}

    const tBuilder = Test.createTestingModule({
      imports: [
        OpenSearchModule.forRootAsync({
          imports: [ConfigModule],
          useFactory: (f: Faker) => ({
            node: f.internet.url(),
          }),
          inject: [configToken],
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(OpenSearchModule)
    expect(oModule).toBeInstanceOf(OpenSearchModule)

    await tFixture.close()
  })

  test('forRootAsync with useExisting()', async() => {
    @Injectable()
    class OpenSearchConfig implements OpenSearchOptionsFactory {
      public createOpenSearchOptions(): ClientOptions {
        return {
          node: faker.internet.url(),
        }
      }
    }

    @Module({
      providers: [OpenSearchConfig],
      exports: [OpenSearchConfig],
    })
    class ConfigModule {}

    const tBuilder = Test.createTestingModule({
      imports: [
        OpenSearchModule.forRootAsync({
          imports: [ConfigModule],
          useExisting: OpenSearchConfig,
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(OpenSearchModule)
    expect(oModule).toBeInstanceOf(OpenSearchModule)

    await tFixture.close()
  })

  test('Closes client after HTTP server on shutdown', async() => {
    const tBuilder = Test.createTestingModule({
      imports: [
        OpenSearchModule.forRoot({
          node: faker.internet.url(),
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    // В dispose() Nest останавливает HTTP сервер и микросервисы
    const dispose = vi.spyOn(tFixture as unknown as { dispose: () => Promise<void> }, 'dispose')
    const client = tFixture.get<{ close: Mock }>(OpenSearchTokens.CLIENT)

    await tFixture.close()

    expect(client.close).toHaveBeenCalledOnce()
    expect(client.close).toHaveBeenCalledAfter(dispose)
  })
})
