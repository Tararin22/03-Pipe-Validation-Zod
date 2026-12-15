//ดู ค้นหา เพิ่ม แก้ หรือลบอุปกรณ์ ก็สั่งผ่านตัวนี้ ใน NestJS เรียกว่า Service
//@Injectable() บอก NestJS ว่า "ช่วยสร้างคลาสนี้ แล้วส่งให้คนที่ต้องใช้ด้วย" เช่น Controller
import { Injectable, NotFoundException } from '@nestjs/common';
import { paginate } from '../common/pagination.js';
import { Equipment, equipments } from './equipments.data.js';

@Injectable()
export class EquipmentsService {
  //equipments.map((item) => ({ ...item })) คือ ถ่ายสำเนา 
  // ข้อมูลต้นฉบับมาใช้ จะแก้หรือลบก็ไม่กระทบของเดิม
  private items: Equipment[] = equipments.map((item) => ({ ...item }));
  private nextId = 11; //คือเลขคิวถัดไป เพราะของเดิมมีถึง 10 แล้ว

  //ขอดูรายการ กรองตามประเภทหรือสถานะ แล้วแบ่งเป็นหน้า ๆ
  findAll(type: string | undefined, status: string | undefined, page: number, limit: number) {
    const filtered = this.items.filter(
      (item) => (!type || item.type === type) && (!status || item.status === status),
    );
    return paginate(filtered, page, limit);
  }

  //หาของ ไม่สนตัวพิมพ์เล็กใหญ่
  search(keyword: string) {
    const k = keyword.toLowerCase();
    return this.items.filter((item) => item.name.toLowerCase().includes(k));
  }

  //"รหััส" ถ้าไม่มีก็แจ้ง error 404
  findOne(id: number): Equipment {
    const item = this.items.find((i) => i.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    return item;
  }

  //"เพิ่มของใหม่" ระบบออกรหัสให้เอง
  create(input: Omit<Equipment, 'id'>): Equipment {
    const item: Equipment = { id: this.nextId++, ...input };
    this.items.push(item);
    return item;
  }

  //"แก้เฉพาะช่องที่ส่งมา"
  update(id: number, changes: Partial<Omit<Equipment, 'id'>>): Equipment {
    const item = this.findOne(id);
    Object.assign(item, changes);
    return item;
  }

  //"เอาชิ้นนี้ออกจากคลัง"
  remove(id: number): void {
    const item = this.findOne(id);
    this.items.splice(this.items.indexOf(item), 1);
  }
}   