import { Body, Controller, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { ApiOkResponse, ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../auth/auth.decorators';
import { AuthRequest } from '../auth/auth.types';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto, AdminUserDto } from './dto/users.dto';
@ApiTags('users')
@Controller('users')
@Roles(Role.ADMIN)
export class UsersController {
  constructor(private readonly service: UsersService) {}
  @Get() @ApiOkResponse({ type: [AdminUserDto] }) list() {
    return this.service.list();
  }
  @Post() @ApiCreatedResponse({ type: AdminUserDto }) create(
    @Body() dto: CreateUserDto,
    @Req() r: AuthRequest,
  ) {
    return this.service.save(dto, r.actor.id);
  }
  @Patch(':id') @ApiOkResponse({ type: AdminUserDto }) update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @Req() r: AuthRequest,
  ) {
    return this.service.save(dto, r.actor.id, id);
  }
}
