// src/items/items.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ItemsService } from './items.service';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Query } from '@nestjs/common';
import { FilterItemsDto } from './dto/filter-items.dto';

@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Req() req: any, @Body() dto: CreateItemDto) {
    // OJO: según tu JwtStrategy, aquí ya tienes req.user.userId
    const userId = req.user.userId;
    return this.itemsService.create(userId, dto);
  }

  // 🔹 Listar items públicos con filtros
// GET /items?q=&category=&condition=&priceRange=&location=&sortBy=
@Get()
async findAll(@Query() filters: FilterItemsDto) {
  return this.itemsService.findAll(filters);
}


  @Get(':id')
  async findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.itemsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Req() req: any,
    @Body() dto: UpdateItemDto,
  ) {
    const userId = req.user.userId;
    return this.itemsService.update(id, userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Req() req: any,
  ) {
    const userId = req.user.userId;
    return this.itemsService.remove(id, userId);
  }

 // 🔹 Marcar item como favorito
  // POST /items/:id/like
  @UseGuards(JwtAuthGuard)
  @Post(':id/like')
  async like(@Param('id') itemId: string, @Req() req: any) {
    const userId = req.user.userId;
    return this.itemsService.likeItem(userId, itemId);
  }

// 🔹 Quitar item de favoritos
  // DELETE /items/:id/like
  @UseGuards(JwtAuthGuard)
  @Delete(':id/like')
  async unlike(@Param('id') itemId: string, @Req() req: any) {
    const userId = req.user.userId;
    return this.itemsService.unlikeItem(userId, itemId);
  }

  // 🔹 Ver mis items favoritos
  // GET /items/favorites/mine
  @UseGuards(JwtAuthGuard)
  @Get('favorites/mine')
  async myFavorites(@Req() req: any) {
    const userId = req.user.userId;
    return this.itemsService.getMyFavorites(userId);
  }

}
