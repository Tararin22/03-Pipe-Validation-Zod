//เป็นตัวตรวจ เอา Schema ไปเช็ก ถ้าผิดตอบ 400 พร้อมรายการ errors 

//ตรวจสอบข้อมูลที่ส่งมาจาก Client ว่าถูกต้องตามกติกาที่กำหนดไว้ใน Zod Schema หรือไม่
import { PipeTransform,Injectable,BadRequestException, } from '@nestjs/common';
import { ZodType } from 'zod';

@Injectable() //@Injectable() บอก NestJS ว่าคลาสนี้เอาไปใช้เป็นเครื่องมือได้
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodType) {} //ตรวจสอบข้อมูลตามกติกาที่ส่งเข้ามาใน constructor

  transform(value: unknown) {
    const result = this.schema.safeParse(value);//เอาข้อมูลไปตรวจ safeParse ถ้าผิดจะไม่โยน error ออกมาเอง แต่จะคืนผลลัพธ์บอกว่าผ่านหรือไม่
    if (!result.success) { //กรณีไม่ผ่าน
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.length > 0 ? issue.path.join('.') : 'body',
        message: issue.message, //คือประโยคที่บอกว่าผิดเรื่องอะไร
      }));
      throw new BadRequestException({
        statusCode: 400,
        message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
        errors,
      });
    }

    return result.data;//กรณีผ่าน จะคืนข้อมูลที่ถูกต้องแล้วให้ Controller ใช้ต่อ
  }
}
