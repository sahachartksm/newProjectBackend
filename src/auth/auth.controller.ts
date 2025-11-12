import { Controller, Post, Body } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { UserService } from '../user/user.service';

interface LoginDto {
  email: string;
  password: string;
}

interface LoginResponse {
  success: boolean;
  message?: string;
  user?: {
    id: number;
    name: string;
    email: string;
  };
}

@Controller('auth')
export class AuthController {
  constructor(private readonly userService: UserService) {}

  @Post('login')
  async login(@Body() body: LoginDto): Promise<LoginResponse> {
    const { email, password } = body;

    // ✅ หา user จากฐานข้อมูล
    const user = await this.userService.findByEmail(email);
    if (!user) {
      return { success: false, message: 'ไม่พบผู้ใช้' };
    }

    // ✅ ตรวจสอบรหัสผ่านด้วย bcryptjs (type ปลอดภัยแน่นอน)
    const isMatch: boolean = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return { success: false, message: 'รหัสผ่านไม่ถูกต้อง' };
    }

    // ✅ ส่งกลับข้อมูลในรูปแบบที่ NextAuth ต้องการ
    return {
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }
}
