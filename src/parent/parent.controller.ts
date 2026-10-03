import { Body, Controller, Post } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client';
import { ParentService } from './parent.service';

@Controller('parent')
export class ParentController {
  constructor(private readonly parentService: ParentService) {}

  @Post()
  async insertParent(@Body() parent: Prisma.ParentUncheckedCreateInput) {
    return this.parentService.insertParent(parent);
  }
}
