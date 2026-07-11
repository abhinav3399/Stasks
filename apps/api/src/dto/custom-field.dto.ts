import { IsString, MinLength, MaxLength, IsOptional, IsEnum } from 'class-validator';

export const CustomFieldType = {
  TEXT: 'TEXT',
  NUMBER: 'NUMBER',
  DROPDOWN: 'DROPDOWN',
  DATE: 'DATE',
} as const;

export type CustomFieldType = (typeof CustomFieldType)[keyof typeof CustomFieldType];

export class CreateCustomFieldDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @IsEnum(CustomFieldType)
  type?: CustomFieldType;
}

export class SetCustomFieldValueDto {
  @IsString()
  value: string;
}
