import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(private readonly prisma: PrismaService) { }

    async register(registerDto: RegisterDto) {

        const existUser = await this.prisma.user.findUnique({
            where: {
                email: registerDto.email,
            }
        });

        if (existUser) {
            throw new ConflictException("Email already exists");
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(registerDto.password, saltRounds);

         const createdUser = await this.prisma.user.create({
            data: {
                name: registerDto.name,
                email: registerDto.email,
                password: hashedPassword,
            }
        });
        return createdUser;
    }
}
