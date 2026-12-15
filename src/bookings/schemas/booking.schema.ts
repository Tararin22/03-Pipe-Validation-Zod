import { z } from 'zod';
import { paginationShape } from '../../common/schemas/common.schema.js';
import { ROOMS } from '../bookings.data.js';

// ตรวจรูปแบบด้วย regex ก่อน แล้วจึงตรวจว่าวันที่มีอยู่จริงในปฏิทิน (เช่น ปฏิเสธ 2026-02-31)
export const DateStringSchema = z
  .string({ error: 'วันที่ต้องอยู่ในรูปแบบ YYYY-MM-DD' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, { error: 'วันที่ต้องอยู่ในรูปแบบ YYYY-MM-DD', abort: true })
  .refine((value) => {
    const [y, m, d] = value.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d
    );
  }, 'ไม่มีวันที่นี้อยู่จริงในปฏิทิน');

export const RoomSchema = z.enum(ROOMS);

const BookingShape = z.object({
  room: RoomSchema,
  bookedBy: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่อผู้จอง')
    .max(80, 'ชื่อผู้จองต้องยาวไม่เกิน 80 อักขระ'),
  date: DateStringSchema,
  startHour: z
    .number()
    .int('startHour ต้องเป็นจำนวนเต็ม')
    .min(8, 'startHour ต้องตั้งแต่ 8 ขึ้นไป')
    .max(18, 'startHour ต้องไม่เกิน 18'),
  hours: z
    .number()
    .int('hours ต้องเป็นจำนวนเต็ม')
    .min(1, 'hours ต้องตั้งแต่ 1 ขึ้นไป')
    .max(4, 'hours ต้องไม่เกิน 4'),
});

// กฎข้ามเขตข้อมูล: เวลาสิ้นสุด (startHour + hours) ต้องไม่เกิน 20 นาฬิกา
// ตรวจเมื่อส่งทั้ง startHour และ hours มาพร้อมกัน
const endsByTwenty = (d: { startHour?: number; hours?: number }) =>
  d.startHour === undefined || d.hours === undefined || d.startHour + d.hours <= 20;
const endsByTwentyIssue = {
  message: 'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา',
  path: ['hours'],
};

export const CreateBookingSchema = BookingShape.refine(endsByTwenty, endsByTwentyIssue);

export const UpdateBookingSchema = BookingShape.partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(endsByTwenty, endsByTwentyIssue);

export const QueryBookingsSchema = z.object({
  room: RoomSchema.optional(),
  date: DateStringSchema.optional(),
  ...paginationShape,
});

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;
export type QueryBookingsDto = z.infer<typeof QueryBookingsSchema>;
