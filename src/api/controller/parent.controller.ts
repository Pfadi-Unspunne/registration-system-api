import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ParentService } from 'src/api/service/parent.service';
import {
  CreateParentPayload,
  UpdateParentPayload,
} from 'src/api/payload/parent.payload';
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

  @UseGuards(AdminGuard)
  @Patch(':id')
  async updateParent(
    @Param('id') id: string,
    @Body() payload: UpdateParentPayload,
  ): Promise<ParentResponse> {
    return this.parentService.updateParent(id, payload);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteParent(@Param('id') id: string): Promise<void> {
    return this.parentService.deleteParent(id);
  }
}
