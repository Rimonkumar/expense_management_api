import { Controller, Get, Post, Body, ParseArrayPipe, Param, Patch, Delete } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.userService.create(createUserDto);
    return {
      message: 'User created successfully',
      result: user,
    };
  }

  @Post('bulk')
  async bulkCreate(
    @Body(new ParseArrayPipe({ items: CreateUserDto }))
    createUserDtos: CreateUserDto[],
  ) {
    const users = await this.userService.bulkCreate(createUserDtos);
    return {
      message: `${users.length} users created successfully`,
      result: users,
    };
  }

  @Get()
  async findAll() {
    const users = await this.userService.findAll();
    return {
      message: 'Users fetched successfully',
      result: users,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const user = await this.userService.findOne(id);
    return {
      message: 'User fetched successfully',
      result: user,
    };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    const user = await this.userService.update(id, updateUserDto);
    return {
      message: 'User updated successfully',
      result: user,
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const user = await this.userService.remove(id);
    return {
      message: 'User deleted successfully',
      result: user,
    };
  }
}
