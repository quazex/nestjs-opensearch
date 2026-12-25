import { DynamicModule, OnApplicationShutdown } from '@nestjs/common'
import { Client, ClientOptions } from '@opensearch-project/opensearch'
import { InjectOpenSearch } from './opensearch.decorators'
import { OpenSearchAsyncOptions } from './opensearch.interfaces'
import { OpenSearchProviders } from './opensearch.providers'

export class OpenSearchModule implements OnApplicationShutdown {
  constructor(@InjectOpenSearch() private readonly client: Client) {}

  public async onApplicationShutdown(): Promise<void> {
    if (this.client.connectionPool.size > 0) {
      await this.client.close()
    }
  }

  public static forRoot(options: ClientOptions): DynamicModule {
    const optionsProvider = OpenSearchProviders.getOptions(options)
    const clientProvider = OpenSearchProviders.getClient()

    const dynamicModule: DynamicModule = {
      module: OpenSearchModule,
      global: true,
      providers: [
        optionsProvider,
        clientProvider,
      ],
      exports: [
        clientProvider,
      ],
    }
    return dynamicModule
  }


  public static forRootAsync(asyncOptions: OpenSearchAsyncOptions): DynamicModule {
    const optionsProvider = OpenSearchProviders.getAsyncOptions(asyncOptions)
    const clientProvider = OpenSearchProviders.getClient()

    const dynamicModule: DynamicModule = {
      module: OpenSearchModule,
      global: true,
      imports: asyncOptions.imports,
      providers: [
        optionsProvider,
        clientProvider,
      ],
      exports: [
        clientProvider,
      ],
    }

    return dynamicModule
  }
}
