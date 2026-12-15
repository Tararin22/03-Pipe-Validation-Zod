import { z } from 'zod';

// page / limit ใช้ร่วมกันทุกทรัพยากร
// ค่าจาก Query String เป็นข้อความเสมอ จึงต้องใช้ z.coerce แปลงเป็นตัวเลขก่อนตรวจ
const PAGE_MSG = 'page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป';
const LIMIT_MSG = 'limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 50';

export const paginationShape = {
  page: z.coerce
    .number({ error: PAGE_MSG })
    .int(PAGE_MSG)
    .min(1, PAGE_MSG)
    .default(1),
  limit: z.coerce
    .number({ error: LIMIT_MSG })
    .int(LIMIT_MSG)
    .min(1, LIMIT_MSG)
    .max(50, LIMIT_MSG)
    .default(10),
};

// ใช้กับเส้นทาง GET /search ของทุกทรัพยากร
export const SearchSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type SearchDto = z.infer<typeof SearchSchema>;
