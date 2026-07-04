import { Test, TestingModule } from '@nestjs/testing';
import { SiteLogController } from './site-log.controller';

describe('SiteLogController', () => {
  let controller: SiteLogController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SiteLogController],
    }).compile();

    controller = module.get<SiteLogController>(SiteLogController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
