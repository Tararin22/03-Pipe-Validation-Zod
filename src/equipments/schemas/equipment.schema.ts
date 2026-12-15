//กำหนดเงื่อนไขของอุปกรณ์ 
import { z } from 'zod';
import { paginationShape } from '../../common/schemas/common.schema.js';
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES } from '../equipments.data.js';

//บอกว่า type กล้อง อื่นๆ สถานะยืม-ว่างบลาๆๆ เหมือนช่องที่ให้ติ๊กเลือก พิมพ์อย่างอื่นไม่ได้
export const EquipmentTypeSchema = z.enum(EQUIPMENT_TYPES);
export const EquipmentStatusSchema = z.enum(EQUIPMENT_STATUSES);

// กำหนดว่าอุปกรณ์ที่ถูกต้องต้องมีหน้าตาแบบไหน
const EquipmentShape = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่ออุปกรณ์')
    .max(120, 'ชื่ออุปกรณ์ต้องยาวไม่เกิน 120 อักขระ'),
  type: EquipmentTypeSchema,
  status: EquipmentStatusSchema,
  pricePerDay: z
    .number()
    .int('ราคาต่อวันต้องเป็นจำนวนเต็ม')
    .min(0, 'ราคาต่อวันต้องไม่ติดลบ')
    .max(5000, 'ราคาต่อวันต้องไม่เกิน 5,000'),
  year: z
    .number()
    .int('ปีต้องเป็นจำนวนเต็ม')
    .min(2550, 'ปี พ.ศ. ต้องตั้งแต่ 2550 ขึ้นไป')
    .max(2569, 'ปี พ.ศ. ต้องไม่เกิน 2569'),
});

// ข้อกำหนดเขตข้อมูล: อุปกรณ์ที่กำลังซ่อม (repair) ต้องไม่คิดค่าเช่า
// ตรวจเมื่อส่งทั้ง status และ pricePerDay มาพร้อมกัน
const repairIsFree = (d: { status?: string; pricePerDay?: number }) =>
  !(d.status === 'repair' && d.pricePerDay !== undefined && d.pricePerDay !== 0);
const repairIsFreeIssue = {
  message: 'อุปกรณ์ที่ส่งซ่อม (repair) ต้องมี pricePerDay เป็น 0 เท่านั้น',
  path: ['pricePerDay'],
};

// POST: เขตข้อมูลส่วนเกิน (เช่น id) ถูกตัดทิ้งอัตโนมัติ
export const CreateEquipmentSchema = EquipmentShape.refine(repairIsFree, repairIsFreeIssue);

// PATCH: ส่งบางเขตข้อมูลได้ / ปฏิเสธเขตข้อมูลแปลกปลอม / ปฏิเสธ Body ว่าง
export const UpdateEquipmentSchema = EquipmentShape.partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(repairIsFree, repairIsFreeIssue);

export const QueryEquipmentsSchema = z.object({
  type: EquipmentTypeSchema.optional(),
  status: EquipmentStatusSchema.optional(),
  ...paginationShape,
});

//ให้ Zod สร้าง "ชนิดข้อมูล" ของ TypeScript จากกติกาข้างบนให้เอง ไม่ต้องเขียนคลาส DTO 
export type CreateEquipmentDto = z.infer<typeof CreateEquipmentSchema>;
export type UpdateEquipmentDto = z.infer<typeof UpdateEquipmentSchema>;
export type QueryEquipmentsDto = z.infer<typeof QueryEquipmentsSchema>;    
