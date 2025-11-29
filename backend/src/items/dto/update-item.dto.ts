// src/items/dto/update-item.dto.ts
import {
  IsString,
  IsNumber,
  IsPositive,
  IsOptional,
  IsArray,
  IsBoolean,
} from 'class-validator';

export class UpdateItemDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  condition?: 'nuevo' | 'como_nuevo' | 'bueno' | 'regular';

  @IsOptional()
  @IsNumber()
  @IsPositive()
  price?: number;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  wanted_items?: string[];

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
