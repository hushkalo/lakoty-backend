import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { json } from "express";
import cookieParser from "cookie-parser";
import { WinstonModule } from "nest-winston";
import { instance } from "@shared/logger";
import { ConfigService } from "@nestjs/config";
import { EnvironmentVariablesForAdmin } from "@shared/configuration";
import { McpOAuthService } from "./mcp/oauth/mcp-oauth.service";
import { rateLimit } from "express-rate-limit";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: WinstonModule.createLogger({
      instance: instance,
    }),
  });

  // The app runs behind a local nginx, which sets X-Forwarded-For to the real client IP.
  // Trust only that loopback hop, so req.ip (and the OAuth rate limiter) see the client
  // instead of 127.0.0.1, and a forged X-Forwarded-For from outside cannot be trusted.
  app.set("trust proxy", "loopback");

  const configService = app.get(ConfigService<EnvironmentVariablesForAdmin>);

  app.setGlobalPrefix("api/admin");
  if (
    configService.get("NODE_ENV") === "development" ||
    configService.get("NODE_ENV") === "stage"
  ) {
    instance.debug("Swagger enabled");
    app.enableCors({
      methods: ["POST", "GET", "PUT", "PATCH", "DELETE"],
      origin: ["http://localhost:5173", "http://localhost:4173"],
      credentials: true,
    });
    const config = new DocumentBuilder()
      .setTitle("Lakoty Store API")
      .setDescription("The Lakoty Store API description")
      .setVersion("0.1")
      .addServer("http://localhost:8081/api/admin")
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup("swagger", app, document, {
      useGlobalPrefix: true,
      jsonDocumentUrl: "swagger/json",
    });
  } else {
    const origins: string[] = (await configService.get("CORS_ORIGIN")).split(
      ",",
    );
    app.enableCors({
      methods: ["POST", "GET", "PUT", "PATCH", "DELETE"],
      origin: origins,
      credentials: true,
      preflightContinue: false,
      optionsSuccessStatus: 204,
    });
  }
  app.use(json({ limit: configService.get("BODY_LIMIT") || "1mb" }));
  // Brute-force guard for the admin login: 10 failed attempts per IP in 15 minutes.
  // Successful sign-ins do not count, so a real admin is not locked out.
  app.use(
    "/api/admin/auth/sign-in",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 10,
      skipSuccessfulRequests: true,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      validate: { xForwardedForHeader: false },
      handler: (_req, res) => {
        res.status(429).json({
          statusCode: 429,
          message: "Too many sign-in attempts, try again in 15 minutes",
          error_code: "TOO_MANY_REQUESTS",
        });
      },
    }),
  );
  app.use(cookieParser());
  const mcpOAuth = app.get(McpOAuthService);
  if (mcpOAuth.enabled) {
    // OAuth endpoints for MCP clients live at the root (/.well-known, /authorize, /token, ...).
    app.use(mcpOAuth.router());
  }
  await app.listen(configService.get("BASE_PORT"));
  instance.log({
    message: `Application is running on: ${await app.getUrl()} time: ${new Date(
      new Date().toLocaleString("ua-Ua", {
        timeZone: "Europe/Kiev",
      }),
    ).toLocaleString()}`,
    level: "info",
  });
}

bootstrap().catch((error: Error) => {
  instance.log({
    message: `Error during application bootstrap: ${error.message}`,
    level: "error",
  });
});
