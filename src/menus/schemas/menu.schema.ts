import { z } from 'zod';
import { paginationShape } from '../../common/schemas/common.schema.js';
import { MENU_CATEGORIES } from '../menus.data.js';

export const MenuCategorySchema = z.enum(MENU_CATEGORIES);

const MenuShape = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่อเมนู')
    .max(120, 'ชื่อเมนูต้องยาวไม่เกิน 120 อักขระ'),
  shop: z
    .string()
    .trim()
    .min(1, 'ต้องระบุชื่อร้าน')
    .max(60, 'ชื่อร้านต้องยาวไม่เกิน 60 อักขระ'),
  category: MenuCategorySchema,
  price: z
    .number()
    .int('ราคาต้องเป็นจำนวนเต็ม')
    .min(10, 'ราคาต้องตั้งแต่ 10 บาทขึ้นไป')
    .max(500, 'ราคาต้องไม่เกิน 500 บาท'),
  spicyLevel: z
    .number()
    .int('ระดับความเผ็ดต้องเป็นจำนวนเต็ม')
    .min(0, 'ระดับความเผ็ดต้องตั้งแต่ 0 ขึ้นไป')
    .max(5, 'ระดับความเผ็ดต้องไม่เกิน 5'),
});

// กฎข้ามเขตข้อมูล: เครื่องดื่ม (drink) และของหวาน (dessert) ต้องไม่เผ็ด
// ตรวจเมื่อส่งทั้ง category และ spicyLevel มาพร้อมกัน
const notSpicyForDrinkOrDessert = (d: { category?: string; spicyLevel?: number }) =>
  !(
    (d.category === 'drink' || d.category === 'dessert') &&
    d.spicyLevel !== undefined &&
    d.spicyLevel !== 0
  );
const notSpicyIssue = {
  message: 'เมนูประเภท drink หรือ dessert ต้องมี spicyLevel เป็น 0 เท่านั้น',
  path: ['spicyLevel'],
};

export const CreateMenuSchema = MenuShape.refine(notSpicyForDrinkOrDessert, notSpicyIssue);

export const UpdateMenuSchema = MenuShape.partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(notSpicyForDrinkOrDessert, notSpicyIssue);

const MAX_PRICE_MSG = 'maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป';

export const QueryMenusSchema = z.object({
  category: MenuCategorySchema.optional(),
  shop: z.string().trim().optional(),
  // maxPrice=0 เป็นค่าที่ใช้ได้ จึงต้องกัน ?maxPrice= (ข้อความว่าง) ไม่ให้กลายเป็น 0 โดยไม่ตั้งใจ
  maxPrice: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce
      .number({ error: MAX_PRICE_MSG })
      .int(MAX_PRICE_MSG)
      .min(0, MAX_PRICE_MSG)
      .optional(),
  ),
  ...paginationShape,
});

export type CreateMenuDto = z.infer<typeof CreateMenuSchema>;
export type UpdateMenuDto = z.infer<typeof UpdateMenuSchema>;
export type QueryMenusDto = z.infer<typeof QueryMenusSchema>;
