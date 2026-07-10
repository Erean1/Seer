import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';
import { DataSource, QueryRunner } from 'typeorm';

@Injectable()
export class DbTransactionService {
  private asyncLocal: AsyncLocalStorage<QueryRunner>;
  constructor(private readonly dataSource: DataSource) {
    this.asyncLocal = new AsyncLocalStorage<QueryRunner>();
  }

  async transactional<T>(fn: () => Promise<T>): Promise<T> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      await queryRunner.startTransaction();

      return await this.asyncLocal.run(queryRunner, async () => {
        try {
          const result = await fn();

          await queryRunner.commitTransaction();
          return result;
        } catch (err) {
          await queryRunner.rollbackTransaction();
          throw err;
        }
      });
    } finally {
      await queryRunner.release();
    }
  }

  get client(): QueryRunner {
    return this.asyncLocal.getStore() ?? this.dataSource.createQueryRunner();
  }
}
