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
import { AuthGuard } from '../guard/auth.guard';
import { AdminGuard } from '../guard/admin.guard';
import { FilterService } from '../service/filter.service';
import { CreateFilterPayload } from '../payload/filter.payload';

@Controller('filter')
@UseGuards(AuthGuard)
export class FilterController {
  constructor(private filterService: FilterService) {}
  @Get()
  async listFilters() {
    return this.filterService.listFilters();
  }

  @Post()
  async insertFilters(@Body() payload: CreateFilterPayload) {
    return this.filterService.insertFilter(
      payload.name,
      payload.participantIds,
    );
  }

  @Patch(':id')
  async updateFilter(
    @Param('id') id: string,
    @Body() payload: CreateFilterPayload,
  ) {
    return this.filterService.updateFilter(
      id,
      payload.name,
      payload.participantIds,
    );
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteFilter(@Param('id') id: string): Promise<void> {
    return this.filterService.deleteFilter(id);
  }
}
