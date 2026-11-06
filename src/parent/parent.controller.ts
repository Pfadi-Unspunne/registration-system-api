import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ParentService } from './parent.service';
import { CreateParentPayload } from './parent.payload';
import { ParentResponse } from './parent.response';
import { AuthGuard } from 'src/auth/auth.guard';

@Controller('parent')
@UseGuards(AuthGuard)
export class ParentController {
  constructor(private readonly parentService: ParentService) {}

  @Get()
  listParents(): Promise<ParentResponse[]> {
    return this.parentService.listParents();
  }

  @Post()
  async insertParent(
    @Body() payload: CreateParentPayload,
  ): Promise<ParentResponse> {
    return this.parentService.insertParent(payload);
  }
}
