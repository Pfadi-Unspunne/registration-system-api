import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ParentService } from 'src/api/service/parent.service';
import { CreateParentPayload } from 'src/api/payload/parent.payload';
import { ParentResponse } from 'src/api/response/parent.response';
import { AuthGuard } from '../guard/auth.guard';
import { AdminGuard } from '../guard/admin.guard';

@Controller('parent')
@UseGuards(AuthGuard)
export class ParentController {
  constructor(private readonly parentService: ParentService) {}

  @Get()
  listParents(): Promise<ParentResponse[]> {
    return this.parentService.listParents();
  }

  @UseGuards(AdminGuard)
  @Post()
  async insertParent(
    @Body() payload: CreateParentPayload,
  ): Promise<ParentResponse> {
    return this.parentService.insertParent(payload);
  }
}
