// src/items/dto/filter-items.dto.ts
import { IsOptional, IsString, IsIn } from 'class-validator';

export class FilterItemsDto {
  // 🔎 Texto libre: título, descripción, etc.
  @IsOptional()
  @IsString()
  q?: string;

  // 🔍 Búsqueda por texto (barra de búsqueda)
  @IsOptional()
  @IsString()
  search?: string;

  // 🏷 Categoría (desde el frontend tú decidirás qué valores mandar)
  @IsOptional()
  @IsString()
  category?: string;

  // 🧼 Condición
  @IsOptional()
  @IsString()
  @IsIn(['nuevo', 'como_nuevo', 'bueno', 'regular'], {
    message: 'La condición no es válida',
  })
  condition?: string;

  // 💰 Rango de precio (low / medium / high)
  @IsOptional()
  @IsString()
  @IsIn(['low', 'medium', 'high'], {
    message: 'El rango de precio no es válido',
  })
  priceRange?: string;

  // 📍 Ubicación (por ahora texto; después podemos hacer geofiltros)
  @IsOptional()
  @IsString()
  location?: string;

   // 🔹 Ordenamiento de resultados
  @IsOptional()
  @IsString()
  @IsIn(['recent', 'price_asc', 'price_desc', 'popular'], {
    message: 'orderBy debe ser: recent | price_asc | price_desc | popular',
  })
  sortBy?: 'recent' | 'price_asc' | 'price_desc' | 'popular';
}
