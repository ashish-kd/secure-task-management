import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeederService } from './seeder.service';
import { User, Organization, Role, Permission } from '../../entities';

@Module({
  imports: [TypeOrmModule.forFeature([User, Organization, Role, Permission])],
  providers: [SeederService],
  exports: [SeederService],
})
export class SeederModule {}
