import { ElasticsearchContainer, StartedElasticsearchContainer } from '@testcontainers/elasticsearch'

export class TestingContainers {
  #setupLogger = console

  #searchContainer: ElasticsearchContainer
  #searchStarted: StartedElasticsearchContainer

  constructor() {
    // Порт хоста выбирает testcontainers, адрес подключения — из getHttpUrl()
    this.#searchContainer = new ElasticsearchContainer('elasticsearch:7.17.28')
      .withReuse()
  }

  public async startSearch(): Promise<void> {
    this.#setupLogger.info('🚀 Starting Elasticsearch test container...')
    this.#searchStarted = await this.#searchContainer.start()
    this.#setupLogger.info('✅ Elasticsearch container started')
  }

  public get searchURL(): string {
    return this.#searchStarted.getHttpUrl()
  }

  public async stopSearch(): Promise<void> {
    await this.#searchStarted?.stop()
    this.#setupLogger.info('✅ Elasticsearch container stopped successfully')
  }
}
