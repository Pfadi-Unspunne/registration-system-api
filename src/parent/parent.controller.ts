import { Body, Controller, Post } from '@nestjs/common';
import { ParentService } from './parent.service';
import { CreateParentPayload } from './parent.payload';
import { ParentResponse } from './parent.response';

@Controller('parent')
export class ParentController {
  constructor(private readonly parentService: ParentService) {}

  @Post()
  async insertParent(
    @Body() payload: CreateParentPayload,
  ): Promise<ParentResponse> {
    return this.parentService.insertParent(payload);
  }
}
