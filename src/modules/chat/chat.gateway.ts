import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ReqWsUser } from '../../common/decorators';
import { User } from '../users/user.entity';
import { AuthWsMiddleware } from '../../common/middlewares/authWs.middleware';
import { CacheService } from '../shared/cacheService';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ErrorOutDto, TAuthConfigs } from '../../common/types';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room } from './room.entity';
import { MessageDto } from './dto/message.dto';
import { JoinRoomDto } from './dto/join-room.dto';
import { Student } from '../users/student.entity';
import { Curator } from '../users/curator.entity';
import { Chat } from './chat.entity';
import { AllRoles } from '../../common/enums';
import { Notifications } from './notifications.entity';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly authConfigs: TAuthConfigs;

  constructor(
    @InjectRepository(Room)
    private readonly roomRepository: Repository<Room>,
    @InjectRepository(Chat)
    private readonly chatRepository: Repository<Chat>,
    @InjectRepository(Curator)
    private readonly curatorRepository: Repository<Curator>,
    @InjectRepository(Student)
    private readonly studentRepository: Repository<Student>,
    @InjectRepository(Notifications)
    private readonly notificationsRepository: Repository<Notifications>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly cacheService: CacheService,
  ) {
    this.authConfigs = this.configService.get('auth');
  }

  @WebSocketServer() server: Server;

  @SubscribeMessage('message')
  async handleMessage(
    @ReqWsUser() user: User,
    @MessageBody() payload: MessageDto,
  ) {
    try {
      const room = await this.cacheService.getRoom(payload.room);

      const chatMessage = await this.chatRepository.save({
        message: payload.message,
        role: user?.student?.id ? AllRoles.student : AllRoles.curator,
        room,
      });

      this.server.to(payload.room).emit('message', chatMessage);

      const userId = payload.room
        .replace(user.student?.id ?? user.curator?.id, '')
        .split('-')
        .filter((part) => part !== '')
        .join('-');

      const oldNotifications = await this.notificationsRepository.findOne({
        where: { userId },
      });

      if (oldNotifications) {
        const newNotifications = oldNotifications.rooms.includes(payload.room)
          ? oldNotifications.rooms
          : [...oldNotifications.rooms, payload.room];

        this.notificationsRepository.update(oldNotifications.id, {
          rooms: newNotifications,
        });
      } else {
        this.notificationsRepository.save({
          userId,
          rooms: [payload.room],
        });
      }
    } catch (error) {
      console.log(error);
      return new ErrorOutDto(error);
    }
  }

  @SubscribeMessage('join_room')
  async handleSetRoom(
    @MessageBody()
    payload: JoinRoomDto,
  ) {
    try {
      let room = await this.cacheService.getRoom(payload.room);

      if (!room?.id) {
        let roomByDb = await this.roomRepository.findOne({
          where: { name: payload.room },
          relations: ['curator', 'curator.user', 'student', 'student.user'],
        });

        if (!roomByDb?.id) {
          const student = await this.studentRepository.findOneBy({
            id: payload.student,
          });
          const curator = await this.curatorRepository.findOneBy({
            id: payload.curator,
          });

          await this.roomRepository.save({
            student,
            curator,
            name: payload.room,
          });
        }

        roomByDb = await this.roomRepository.findOne({
          where: { name: payload.room },
          relations: ['curator', 'curator.user', 'student', 'student.user'],
        });

        const {
          student: roomStudent,
          curator: roomCurator,
          ...roomInfo
        } = roomByDb;

        const { user: roomStudentUser, ...roomStudentInfo } =
          roomStudent ?? ({} as Student);
        const { user: roomCuratorUser, ...roomCuratorInfo } =
          roomCurator ?? ({} as Curator);

        room = {
          ...roomInfo,
          student: roomStudent?.id
            ? ({ ...roomStudentUser, student: roomStudentInfo } as User)
            : undefined,
          curator: roomCurator.id
            ? ({ ...roomCuratorUser, curator: roomCuratorInfo } as User)
            : undefined,
        };

        this.cacheService.setRoom(room.name, room);
      }

      this.server.in(payload.socketId).socketsJoin(room.name);
    } catch (error) {
      console.log(error);
      return new ErrorOutDto(error);
    }
  }

  async afterInit(@ConnectedSocket() socket: Socket) {
    try {
      socket.use(
        AuthWsMiddleware(this.jwtService, this.authConfigs, this.cacheService),
      );
    } catch (error) {
      console.log(error);
      return new ErrorOutDto(error);
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`Disconnected: ${client.id}`);
    //Выполняем действия
  }

  async handleConnection(@ConnectedSocket() socket: Socket) {
    try {
      console.log(`Connected ${socket.id}`);

      const { authorization } = socket.handshake.headers;
      const token = authorization.split(' ')[1];
      const payload = this.jwtService.verify(token, {
        secret: this.authConfigs.jwtSecret,
      });

      const user = await this.cacheService.get<User>(payload.id);

      if (user.role === AllRoles.curator) {
        const curator = await this.curatorRepository.findOne({
          where: {
            id: user.curator.id,
          },
          relations: ['subscriptions', 'subscriptions.student'],
        });

        if (!curator) {
          return;
        }

        curator?.subscriptions?.forEach(async ({ student }) => {
          if (!user.curator?.id || !student?.id) {
            return;
          }

          const roomName = [user.curator.id, student.id].sort().join('-');

          let room = await this.cacheService.getRoom(roomName);

          if (!room?.id) {
            let roomByDb = await this.roomRepository.findOne({
              where: { name: roomName },
              relations: ['curator', 'curator.user', 'student', 'student.user'],
            });

            if (!roomByDb?.id) {
              await this.roomRepository.save({
                student,
                curator: user.curator,
                name: roomName,
              });
            }

            roomByDb = await this.roomRepository.findOne({
              where: { name: roomName },
              relations: ['curator', 'curator.user', 'student', 'student.user'],
            });

            const {
              student: roomStudent,
              curator: roomCurator,
              ...roomInfo
            } = roomByDb;

            const { user: roomStudentUser, ...roomStudentInfo } =
              roomStudent ?? ({} as Student);
            const { user: roomCuratorUser, ...roomCuratorInfo } =
              roomCurator ?? ({} as Curator);

            room = {
              ...roomInfo,
              student: roomStudent?.id
                ? ({ ...roomStudentUser, student: roomStudentInfo } as User)
                : undefined,
              curator: roomCurator.id
                ? ({ ...roomCuratorUser, curator: roomCuratorInfo } as User)
                : undefined,
            };

            this.cacheService.setRoom(room.name, room);
          }

          return this.server.in(socket.id).socketsJoin(room.name);
        });
      }

      if (user.role === AllRoles.student) {
        const student = await this.studentRepository.findOne({
          where: {
            id: user.student.id,
          },
          relations: ['subscriptions', 'subscriptions.curator'],
        });

        if (!student) {
          return;
        }

        student?.subscriptions?.forEach(async ({ curator }) => {
          if (!user.student?.id || !curator?.id) {
            return;
          }

          const roomName = [user.student?.id, curator?.id].sort().join('-');

          let room = await this.cacheService.getRoom(roomName);

          if (!room?.id) {
            let roomByDb = await this.roomRepository.findOne({
              where: { name: roomName },
              relations: ['curator', 'curator.user', 'student', 'student.user'],
            });

            if (!roomByDb?.id) {
              await this.roomRepository.save({
                student: user.student,
                curator,
                name: roomName,
              });
            }

            roomByDb = await this.roomRepository.findOne({
              where: { name: roomName },
              relations: ['curator', 'curator.user', 'student', 'student.user'],
            });

            const {
              student: roomStudent,
              curator: roomCurator,
              ...roomInfo
            } = roomByDb;

            const { user: roomStudentUser, ...roomStudentInfo } =
              roomStudent ?? ({} as Student);
            const { user: roomCuratorUser, ...roomCuratorInfo } =
              roomCurator ?? ({} as Curator);

            room = {
              ...roomInfo,
              student: roomStudent?.id
                ? ({ ...roomStudentUser, student: roomStudentInfo } as User)
                : undefined,
              curator: roomCurator.id
                ? ({ ...roomCuratorUser, curator: roomCuratorInfo } as User)
                : undefined,
            };

            this.cacheService.setRoom(room.name, room);
          }

          return this.server.in(socket.id).socketsJoin(room.name);
        });
      }
    } catch (error) {
      console.log(error);
      return new ErrorOutDto(error);
    }
  }
}
