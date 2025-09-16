import { Injectable } from '@nestjs/common';
import { FiltersDto, FiltersOutDto } from './dto/filters.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Chat } from './chat.entity';
import { Notifications } from './notifications.entity';
import { Room } from './room.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Chat)
    private readonly chatRepository: Repository<Chat>,
    @InjectRepository(Room)
    private readonly roomRepository: Repository<Room>,
    @InjectRepository(Notifications)
    private readonly notificationsRepository: Repository<Notifications>,
  ) {}

  async getChatList(
    roomName: string,
    { page, pageSize, skip }: FiltersDto,
  ): Promise<FiltersOutDto> {
    const [list, total] = await this.chatRepository.findAndCount({
      where: {
        room: { name: roomName },
      },
      order: {
        createdAt: {
          direction: 'DESC',
        },
      },
      skip: page * pageSize + skip,
      take: pageSize,
    });

    return {
      list,
      pagination: {
        total: Math.ceil(total / pageSize),
        skip,
        page,
        pageSize,
      },
    };
  }

  async getNotifications(userId: string) {
    const notification = await this.notificationsRepository.findOne({
      where: { userId },
    });

    const allRooms = await this.roomRepository.find({
      where: [{ curator: { id: userId } }, { student: { id: userId } }],
      relations: ['curator', 'curator.user', 'student', 'student.user'],
    });

    return { notification, allRooms };
  }

  async readNotification(userId: string, room: string) {
    const notification = await this.notificationsRepository.findOne({
      where: { userId },
    });

    const newRooms = notification.rooms.filter((roomName) => roomName !== room);

    return this.notificationsRepository.update(notification.id, {
      rooms: newRooms,
    });
  }
}
