
// การตรวจ page / limit ย้ายไปอยู่ใน Zod Schema แล้ว (common/schemas/common.schema.ts)
// ไฟล์นี้เหลือเฉพาะตัวแบ่งหน้าข้อมูล

export function paginate<T>(items: T[], page: number, limit: number) {
  const start = (page - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    meta: { page, limit, total: items.length, totalPages: Math.ceil(items.length / limit) },
  };
}
