import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from './auth/auth.module';
import { ProductModule } from './product/product.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost', // ถ้า Nest รันนอก Docker
      port: 5433,
      username: 'myuser',
      password: '1234',
      database: 'mydb',
      autoLoadEntities: true,
      synchronize: true, // ✅ ใช้เฉพาะตอนพัฒนา
    }),
    UserModule,
    JwtModule.register({
      global: true, // ✅ ใช้ได้ทุกที่ ไม่ต้อง import ซ้ำ
      secret: 'SECRET_KEY', // 👉 ควรเก็บใน .env จริง ๆ
      signOptions: { expiresIn: '1h' }, // อายุ token 1 ชั่วโมง
    }),
    AuthModule,
    ProductModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
