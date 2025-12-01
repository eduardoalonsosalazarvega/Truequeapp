// src/items/items.service.ts
import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { Prisma } from '@prisma/client';
import { FilterItemsDto } from './dto/filter-items.dto';

@Injectable()
export class ItemsService {
  constructor(private readonly prisma: PrismaService) {}

  // ------------------------------------
  // Helper para calcular price_range
  // ------------------------------------
  private getPriceRange(price: number): string {
    if (price < 1000) return 'low';
    if (price < 5000) return 'medium';
    return 'high';
  }

  // ------------------------------------
  // CREAR ITEM
  // ------------------------------------
  async create(userId: string, dto: CreateItemDto) {
    if (!userId) {
      throw new BadRequestException('userId no puede ser undefined');
    }

    const price_range = this.getPriceRange(dto.price);

    const newItem = await this.prisma.items.create({
      data: {
        user_id: userId, // 👉 dueño del item (perfil)
        title: dto.title,
        description: dto.description,
        category: dto.category,
        condition: dto.condition,
        price: dto.price,
        price_range,
        location: dto.location ?? null,
        images: dto.images ?? [],
        wanted_items: dto.wanted_items ?? [],
        is_active: dto.is_active ?? true,
      },
    });

    return newItem;
  }

  // ------------------------------------
  // LISTAR TODOS
  // ------------------------------------
  // Listar items con filtros
async findAll(filters: FilterItemsDto) {
  const {
    q,
    category,
    condition,
    priceRange,
    location,
    sortBy,
  } = filters;

  // 👇 Siempre mostramos solo items activos
  const where: Prisma.itemsWhereInput = {
    is_active: true,
  };

  // Filtro por categoría
  if (category) {
    where.category = category;
  }

  // Filtro por condición
  if (condition) {
    where.condition = condition;
  }

  // Filtro por rango de precio (low / medium / high)
  if (priceRange) {
    where.price_range = priceRange;
  }

  // Filtro por ubicación (texto libre)
  if (location) {
    where.location = {
      contains: location,
      mode: 'insensitive',
    };
  }

  // 🔎 Búsqueda por texto (título o descripción)
  if (q) {
    where.OR = [
      {
        title: {
          contains: q,
          mode: 'insensitive',
        },
      },
      {
        description: {
          contains: q,
          mode: 'insensitive',
        },
      },
      // si quieres también categoría:
      {
        category: {
          contains: q,
          mode: 'insensitive',
        },
      },
    ];
  }

  // 🔽 Orden
  let orderBy: Prisma.itemsOrderByWithRelationInput = {
    created_at: 'desc', // por defecto: más nuevos
  };

  switch (sortBy) {
    case 'price_asc':
      orderBy = { price: 'asc' };
      break;
    case 'price_desc':
      orderBy = { price: 'desc' };
      break;
    case 'popular':
      orderBy = { likes_count: 'desc' };
      break;
    case 'recent':
    default:
      orderBy = { created_at: 'desc' };
      break;
  }

  // 👇 Aquí hacemos la consulta final
  return this.prisma.items.findMany({
    where,
    orderBy,
  });
}


  // ------------------------------------
  // VER DETALLE
  // ------------------------------------
  async findOne(id: string) {
    const item = await this.prisma.items.findUnique({
      where: { id },
    });

    if (!item) {
      throw new NotFoundException('Item no encontrado');
    }

    return item;
  }

  // ------------------------------------
  // ACTUALIZAR
  // ------------------------------------
  async update(id: string, userId: string, dto: UpdateItemDto) {
    if (!userId) {
      throw new BadRequestException('userId no puede ser undefined');
    }

    // 1) Verificamos que exista y que sea del usuario
    const item = await this.prisma.items.findUnique({
      where: { id },
    });

    if (!item) {
      throw new NotFoundException('Item no encontrado');
    }

    if (item.user_id !== userId) {
      throw new ForbiddenException('No puedes editar este item');
    }

    // 2) Si viene un nuevo price, recalculamos price_range
    let price_range = item.price_range;
    if (dto.price !== undefined) {
      price_range = this.getPriceRange(dto.price);
    }

    // 3) Actualizar solo lo que venga en dto
    const updated = await this.prisma.items.update({
      where: { id },
      data: {
        // Los campos undefined se ignoran
        title: dto.title,
        description: dto.description,
        category: dto.category,
        condition: dto.condition,
        price: dto.price,
        price_range,
        location: dto.location,
        images: dto.images,
        wanted_items: dto.wanted_items,
        is_active: dto.is_active,
      },
    });

    return updated;
  }

  // ------------------------------------
  // BORRAR
  // ------------------------------------
  async remove(id: string, userId: string) {
    if (!userId) {
      throw new BadRequestException('userId no puede ser undefined');
    }

    const item = await this.prisma.items.findUnique({
      where: { id },
    });

    if (!item) {
      throw new NotFoundException('Item no encontrado');
    }

    if (item.user_id !== userId) {
      throw new ForbiddenException('No puedes borrar este item');
    }

    await this.prisma.items.delete({
      where: { id },
    });

    return { message: 'Item eliminado correctamente' };
  }

  // src/items/items.service.ts (al final de la clase ItemsService)

  // ------------------------------------
  // MARCAR COMO FAVORITO
  // ------------------------------------
  async likeItem(userId: string, itemId: string) {
    if (!userId) {
      throw new BadRequestException('userId no puede ser undefined');
    }

    // 1) Verificar que el item exista y esté activo
    const item = await this.prisma.items.findUnique({
      where: { id: itemId },
    });

    if (!item || !item.is_active) {
      throw new NotFoundException('Item no encontrado o inactivo');
    }

    // 2) Crear relación en item_likes (si ya existe, ignoramos el error)
    try {
      const like = await this.prisma.item_likes.create({
        data: {
          user_id: userId,
          item_id: itemId,
        },
      });

      // El trigger en la BD ya actualiza likes_count
      return {
        message: 'Item añadido a favoritos',
        like,
      };
    } catch (error: any) {
      // Código de error por unique constraint (ya estaba likeado)
      if (error.code === 'P2002') {
        return {
          message: 'El item ya estaba en favoritos',
        };
      }
      throw error;
    }
  }

  // ------------------------------------
  // QUITAR DE FAVORITOS
  // ------------------------------------
  async unlikeItem(userId: string, itemId: string) {
    if (!userId) {
      throw new BadRequestException('userId no puede ser undefined');
    }

    // Intentar borrar la relación; si no existe, no pasa nada grave
    try {
      await this.prisma.item_likes.delete({
        where: {
          user_id_item_id: {
            user_id: userId,
            item_id: itemId,
          },
        },
      });
    } catch (error: any) {
      // Si no existía, simplemente devolvemos un mensaje genérico
      return {
        message: 'El item ya no estaba en favoritos (o nunca lo estuvo)',
      };
    }

    return {
      message: 'Item removido de favoritos',
    };
  }

  // ------------------------------------
  // OBTENER MIS FAVORITOS
  // ------------------------------------
  async getMyFavorites(userId: string) {
    if (!userId) {
      throw new BadRequestException('userId no puede ser undefined');
    }

    // Traemos los items asociados a item_likes del usuario
    const favorites = await this.prisma.item_likes.findMany({
      where: {
        user_id: userId,
      },
      include: {
        items: true, // 👈 nos trae el item completo
      },
    });

    // Opcional: devolver solo el item, no el registro de like
    return favorites.map((fav) => fav.items);
  }

}
