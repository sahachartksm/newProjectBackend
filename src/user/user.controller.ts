import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(+id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(+id);
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    const { email, password } = body;
    const user = await this.userService.findByEmail(email);

    if (!user) return { success: false, message: 'ไม่พบผู้ใช้' };

    const match = await bcrypt.compare(password, user.password);
    if (!match) return { success: false, message: 'รหัสผ่านไม่ถูกต้อง' };

    const token = this.jwtService.sign({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    return { success: true, message: 'ล็อกอินสำเร็จ', token };
  }

  @Post('register')
  async register(
    @Body() body: { name: string; email: string; password: string },
  ) {
    const { name, email, password } = body;
    const existing = await this.userService.findByEmail(email);
    if (existing) {
      return { success: false, message: 'อีเมลนี้มีผู้ใช้แล้ว' };
    }

    const newUser = await this.userService.createUser(name, email, password);
    return {
      success: true,
      message: 'สมัครสมาชิกสำเร็จ',
      user: { id: newUser.id, name: newUser.name, email: newUser.email },
    };
  }
}
