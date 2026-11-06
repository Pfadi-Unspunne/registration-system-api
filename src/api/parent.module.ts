import { Module } from '@nestjs/common';
import { ParentController } from 'src/api/controller/parent.controller';
import { ParentRepository } from 'src/database/repository/parent.repository';
import { ParentService } from 'src/api/parent.service';

@Module({
  controllers: [ParentController],
  providers: [ParentService, ParentRepository],
  exports: [ParentRepository],
})
export class ParentModule {}
