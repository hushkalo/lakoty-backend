import {
  BadRequestException,
  Controller,
  Post,
  Body,
  UsePipes,
  Param,
  Get,
  Query,
} from "@nestjs/common";
import { OrderService } from "./order.service";
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiInternalServerErrorResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import {
  CheckoutStatusResponseDto,
  CreateOrderResponseDto,
  MyOrdersDto,
  OrderResponseDto,
  RetryOrderResponseDto,
} from "./dto/responses.dto";
import { OrderValidationPipe } from "../pipes/order-validation.pipe";
import { AppError, ErrorModel } from "@shared/error-model";
import { CreateOrderDto } from "./dto/create-order.dto";
import { OrderCallbackCreateDto } from "./dto/order.callback.dto";
import { CallbackRequestBodyDto } from "./dto/callback.dto";

const MAX_MY_ORDERS = 50;

@ApiTags("Orders")
@Controller("orders")
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @ApiOperation({
    summary:
      "Start checkout: returns a Monobank payment page. The order is created only after the payment is confirmed (full sum for PREPAY, minimum 200 UAH prepayment for POSTPAY).",
  })
  @ApiResponse({
    status: 201,
    description: "Checkout created, waiting for payment.",
    type: CreateOrderResponseDto,
  })
  @ApiBadRequestResponse({
    description: "Not found product by id",
    type: AppError,
    examples: {
      productNotFound: {
        summary: "Product not found",
        value: ErrorModel.PRODUCT_DOES_NOT_EXIST,
      },
      productSizeNotFound: {
        summary: "Product size not found",
        value: ErrorModel.PRODUCT_SIZE_NOT_FOUND,
      },
      bodyBadRequest: {
        summary: "Body bad request",
        value: {
          firstName: [
            "firstName should not be empty",
            "firstName must be a string",
          ],
          secondName: [
            "secondName should not be empty",
            "secondName must be a string",
          ],
          patronymic: [
            "patronymic should not be empty",
            "patronymic must be a string",
          ],
          phoneNumber: [
            "Phone number must be in format +380XXXXXXXXX",
            "phoneNumber must be a string",
          ],
          city: ["city should not be empty", "city must be a string"],
          warehouseAddress: [
            "warehouseAddress should not be empty",
            "warehouseAddress must be a string",
          ],
          warehouseNumber: [
            "warehouseNumber should not be empty",
            "warehouseNumber must be a string",
          ],
          warehouseType: [
            "warehouseType should not be empty",
            "warehouseType must be a string",
          ],
          messenger: [
            "messenger should not be empty",
            "messenger must be a string",
          ],
          cityRef: ["cityRef should not be empty", "cityRef must be a string"],
          warehouseRef: [
            "warehouseRef should not be empty",
            "warehouseRef must be a string",
          ],
          paymentType: [
            "paymentType must be one of the following values: PREPAY, POSTPAY",
          ],
          messengerType: [
            "messengerType must be one of the following values: TELEGRAM, VIBER, WHATSAPP, INSTAGRAM",
          ],
          cityArea: [
            "cityArea should not be empty",
            "cityArea must be a string",
          ],
          orderProducts: ["orderProducts should not be empty"],
          "orderProducts.0.productId": [
            "productId must be a valid CUID",
            "productId should not be empty",
            "productId must be a string",
          ],
          "orderProducts.0.name": [
            "name should not be empty",
            "name must be a string",
          ],
          "orderProducts.0.price": [
            "price must not be less than 0",
            "price must be a number conforming to the specified constraints",
          ],
          "orderProducts.0.discount": [
            "discount must not be less than 0",
            "discount must be a number conforming to the specified constraints",
          ],
          "orderProducts.0.alias": [
            "alias should not be empty",
            "alias must be a string",
          ],
          "orderProducts.0.image": ["image must be a URL address"],
          "orderProducts.0.quantity": [
            "quantity must not be less than 1",
            "quantity must be a number conforming to the specified constraints",
          ],
          "orderProducts.0.size": ["size must be provided"],
          "orderProducts.0.size.id": [
            "id must be a valid CUID",
            "id should not be empty",
            "id must be a string",
          ],
          "orderProducts.0.size.name": [
            "name should not be empty",
            "name must be a string",
          ],
        },
      },
    },
  })
  @ApiInternalServerErrorResponse({
    description: "Internal server error",
    type: AppError,
    example: ErrorModel.INTERNAL_SERVER_ERROR,
  })
  @ApiBody({
    description: "Create order data",
    type: CreateOrderDto,
  })
  @UsePipes(OrderValidationPipe)
  @Post()
  create(
    @Body() body: CreateOrderDto,
    @Query("sessionId") sessionId?: string,
  ): Promise<CreateOrderResponseDto> {
    return this.orderService.create({ data: body, sessionId });
  }

  @ApiOperation({
    summary: "Create new invoice by order id",
  })
  @ApiResponse({
    status: 201,
    description: "The invoice has been successfully created.",
    type: RetryOrderResponseDto,
  })
  @ApiParam({
    name: "id",
    required: true,
    description: "The order id",
  })
  @ApiInternalServerErrorResponse({
    description: "Internal server error",
    type: AppError,
    example: ErrorModel.INTERNAL_SERVER_ERROR,
  })
  @Post("/retry/:id")
  retryPayInvoiceOrder(
    @Param("id") orderId: string,
  ): Promise<RetryOrderResponseDto> {
    return this.orderService.retryPayment(orderId);
  }

  @ApiOperation({
    summary:
      "Get checkout payment status (and the created order once it is paid)",
  })
  @ApiResponse({
    status: 200,
    type: CheckoutStatusResponseDto,
    schema: { nullable: true },
  })
  @ApiParam({ name: "id", required: true, description: "The checkout id" })
  @Get("checkout/:id")
  getCheckoutStatus(
    @Param("id") checkoutId: string,
  ): Promise<CheckoutStatusResponseDto | null> {
    return this.orderService.getCheckoutStatus(checkoutId);
  }

  @ApiOperation({
    summary: "Create a new Monobank invoice for an unpaid checkout",
  })
  @ApiResponse({
    status: 201,
    type: RetryOrderResponseDto,
  })
  @ApiParam({ name: "id", required: true, description: "The checkout id" })
  @Post("checkout/:id/retry")
  retryCheckoutPayment(
    @Param("id") checkoutId: string,
  ): Promise<RetryOrderResponseDto | null> {
    return this.orderService.retryCheckoutPayment(checkoutId);
  }

  @ApiOperation({
    summary: "Find order by id",
  })
  @ApiResponse({
    status: 200,
    description: "The order has been successfully find.",
    type: OrderResponseDto,
    schema: { nullable: true },
  })
  @ApiParam({
    name: "id",
    required: true,
    description: "The order id",
  })
  @ApiInternalServerErrorResponse({
    description: "Internal server error",
    type: AppError,
    example: ErrorModel.INTERNAL_SERVER_ERROR,
  })
  @Get("find/:id")
  findOne(@Param("id") id: string): Promise<OrderResponseDto | null> {
    return this.orderService.findOne({
      where: { id },
    });
  }

  @ApiOperation({
    summary: "Get the orders this browser has saved, by their ids",
  })
  @ApiQuery({
    name: "ids",
    required: false,
    description: "Comma-separated order ids saved in the browser (up to 50)",
    example: "cmabc123def456ghi789jkl0,cmxyz987wvu654tsr321qpo0",
  })
  @ApiResponse({
    status: 200,
    description: "The saved orders that still exist",
    type: MyOrdersDto,
  })
  @ApiInternalServerErrorResponse({
    description: "Internal server error",
    type: AppError,
    example: ErrorModel.INTERNAL_SERVER_ERROR,
  })
  @Get("my-orders")
  async getMyOrders(@Query("ids") ids?: string): Promise<MyOrdersDto> {
    // There is no lookup by phone number: anyone who knows a number could read
    // other people's names and addresses. The browser keeps the ids of its own
    // orders and asks for exactly those.
    if (ids !== undefined && typeof ids !== "string") {
      throw new BadRequestException("Invalid ids");
    }
    const orderIds = [
      ...new Set(
        (ids ?? "")
          .split(",")
          .map((id) => id.trim())
          .filter((id) => /^[a-z0-9]{20,40}$/i.test(id)),
      ),
    ].slice(0, MAX_MY_ORDERS);
    return this.orderService.getMyOrders(orderIds);
  }

  @Post("callback/change-status")
  async callbackChangeOrderStatus(@Body() body: CallbackRequestBodyDto) {
    return this.orderService.changeStatusOrder(body);
  }

  @Post("callback")
  callback(@Body() body: OrderCallbackCreateDto) {
    return this.orderService.orderCallback(body);
  }
}
