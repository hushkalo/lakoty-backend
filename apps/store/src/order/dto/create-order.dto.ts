import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  IsOptional,
  ValidateNested,
  ArrayNotEmpty,
  Matches,
  IsEnum,
  IsDefined,
  IsBoolean,
  IsInt,
} from "class-validator";
import { IsCUID } from "../../validations/is-cuid.validation";
import { MarketingDto } from "../../dto/marketing.dto";

export enum PaymentType {
  PREPAY = "PREPAY",
  POSTPAY = "POSTPAY",
}

export enum MessengerType {
  EMAIL = "EMAIL",
  TELEGRAM = "TELEGRAM",
  VIBER = "VIBER",
  WHATSAPP = "WHATSAPP",
  INSTAGRAM = "INSTAGRAM",
}

class CreateOrderProductSizeDto {
  @ApiProperty({
    description: "Size ID",
    example: "clhlw1mlq0000ksvm3gfy3eur",
    required: false,
  })
  @IsString()
  @IsNotEmpty()
  @IsCUID({ message: "id must be a valid CUID" })
  @IsOptional()
  id: string;

  @ApiProperty({ description: "Size name", example: "Large" })
  @IsString()
  @IsNotEmpty()
  name: string;

  // Deprecated: ignored, the server takes the size SKU from the database.
  @ApiProperty({ required: false, deprecated: true })
  @IsString()
  @IsOptional()
  sku?: string;
}

class CreateOrderProductDto {
  @ApiProperty({
    description: "Product ID",
    example: "clhlw1mlq0000ksvm3gfy3eur",
  })
  @IsString()
  @IsNotEmpty()
  @IsCUID({
    message: "productId must be a valid CUID",
  })
  productId: string;

  // Deprecated: ignored, the server takes the name from the database.
  @ApiProperty({ required: false, deprecated: true })
  @IsOptional()
  @IsString()
  name: string;

  @ApiProperty({ type: CreateOrderProductSizeDto })
  @ValidateNested()
  @Type(() => CreateOrderProductSizeDto)
  @IsDefined({ message: "size must be provided" })
  size: CreateOrderProductSizeDto;

  // Deprecated: price, discount, alias and image are ignored. The server
  // always takes them from the database, so the browser cannot change prices.
  // They stay accepted until every storefront stops sending them.
  @ApiProperty({ required: false, deprecated: true })
  @IsOptional()
  @IsNumber()
  price: number;

  @ApiProperty({ required: false, deprecated: true })
  @IsOptional()
  @IsNumber()
  discount: number;

  @ApiProperty({ required: false, deprecated: true })
  @IsOptional()
  @IsString()
  alias: string;

  @ApiProperty({ required: false, deprecated: true })
  @IsOptional()
  @IsString()
  image: string;

  @ApiProperty({ description: "Product quantity", example: 1 })
  @IsInt()
  @Min(1)
  quantity: number;

  // Deprecated: ignored, the server takes the SKU from the database.
  @ApiProperty({ required: false, deprecated: true })
  @IsOptional()
  @IsString()
  sku?: string;
}

export class CreateOrderDto {
  @ApiProperty({ description: "Customer first name", example: "John" })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ description: "Customer second name", example: "Smith" })
  @IsString()
  @IsNotEmpty()
  secondName: string;

  @ApiProperty({
    description: "Customer patronymic name",
    example: "Alexander",
  })
  @IsString()
  @IsNotEmpty()
  patronymic: string;

  @ApiProperty({
    description: "Customer phone number",
    example: "+380501234567",
  })
  @IsString()
  @Matches(/^\+[0-9]{12}$/, {
    message: "Phone number must be in format +380XXXXXXXXX",
  })
  phoneNumber: string;

  @ApiProperty({ description: "Delivery city", example: "Kyiv" })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({
    description: "Warehouse street address",
    example: "Main Street",
  })
  @IsString()
  @IsNotEmpty()
  warehouseAddress: string;

  @ApiProperty({ description: "Warehouse number", example: "12" })
  @IsString()
  @IsNotEmpty()
  warehouseNumber: string;

  @ApiProperty({ description: "Type of warehouse", example: "Post Office" })
  @IsString()
  @IsNotEmpty()
  warehouseType: string;

  @ApiProperty({ description: "Messenger contact", example: "@username" })
  @IsString()
  @IsNotEmpty()
  messenger: string;

  @ApiProperty({ description: "City reference ID", example: "cityRef123" })
  @IsString()
  @IsNotEmpty()
  cityRef: string;

  @ApiProperty({
    description: "Warehouse reference ID",
    example: "warehouseRef456",
  })
  @IsString()
  @IsNotEmpty()
  warehouseRef: string;

  @ApiProperty({
    description: "Payment type",
    example: "CASH",
    enum: PaymentType,
  })
  @IsEnum(PaymentType)
  paymentType: PaymentType;

  @ApiProperty({
    description: "Type of messenger",
    example: "TELEGRAM",
    enum: MessengerType,
  })
  @IsEnum(MessengerType)
  messengerType: MessengerType;

  @ApiProperty({ description: "City area/district", example: "Podilskyi" })
  @IsString()
  @IsNotEmpty()
  cityArea: string;

  @ApiProperty({
    description: "Flag to indicate if customer should be called",
    example: true,
  })
  @IsBoolean()
  callCustomer: boolean;

  @IsString()
  @IsOptional()
  @ApiProperty({
    description: "Order comment",
    example: "Please deliver by 5 PM",
  })
  comment: string;

  @ApiProperty({ type: [CreateOrderProductDto] })
  @ValidateNested({ each: true })
  @Type(() => CreateOrderProductDto)
  @ArrayNotEmpty()
  orderProducts: CreateOrderProductDto[];

  @ApiProperty({
    description: "UTM marks of the visit the order was created from",
    type: MarketingDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => MarketingDto)
  @IsOptional()
  marketing?: MarketingDto;
}
