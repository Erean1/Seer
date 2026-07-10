import { Global, Module } from '@nestjs/common';
import { DbTransactionService } from './db-transaction.service';

@Global()
@Module({
  providers: [DbTransactionService],
  exports: [DbTransactionService],
})
export class DbTransactionModule {}
