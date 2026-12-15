//กรองข้อมูลที่ส่งมาจาก Client ด้วย Zod Schema แล้วส่งต่อให้ Service ทำงานต่อ
// ที่เพิ่ม การดึง Schema มาช่วยทำงาน
import { Body,Controller,Delete,Get,HttpCode,Param,ParseIntPipe,Patch,Post,Query,} from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { SearchSchema, type SearchDto } from '../common/schemas/common.schema.js';
import { EquipmentsService } from './equipments.service.js';
import {
  CreateEquipmentSchema,
  QueryEquipmentsSchema,
  UpdateEquipmentSchema,
  type CreateEquipmentDto,
  type QueryEquipmentsDto,
  type UpdateEquipmentDto,
} from './schemas/equipment.schema.js';

// Controller รับคำขอแล้วส่งต่อให้ Service
// การตรวจข้อมูลทั้งหมดอยู่ใน Zod Schema ที่ผูกผ่าน ZodValidationPipe
@Controller({ path: 'equipments', version: '1' })
export class EquipmentsController {
  constructor(private readonly equipmentsService: EquipmentsService) {}

  // ดูรายการ กรองตามประเภท/สถานะ แบ่งหน้า (page=1, limit=10 ถ้าไม่ส่งมา)
  @Get()
  findAll( // เดิม: รับทีละค่า แล้วตรวจเอง
          //แบบใหม่: รับเป็นก้อนเดียว ผ่านการตรวจแล้ว จาก ZodValidationPipe "ซอด แว-ลิ-เด-ชัน ไปป์"
    @Query(new ZodValidationPipe(QueryEquipmentsSchema)) query: QueryEquipmentsDto,
  ) {
    return this.equipmentsService.findAll(query.type, query.status, query.page, query.limit);
  }

  // เส้นทางคงที่ต้องอยู่เหนือ :id
  @Get('search')
  search(@Query(new ZodValidationPipe(SearchSchema)) query: SearchDto) {
    return { data: this.equipmentsService.search(query.q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equipmentsService.findOne(id);
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(CreateEquipmentSchema)) dto: CreateEquipmentDto,
  ) {
    return this.equipmentsService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateEquipmentSchema)) dto: UpdateEquipmentDto,
  ) {
    return this.equipmentsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.equipmentsService.remove(id);
  }
}

//1. เพิ่ม (POST)
//คลิกขวาที่ week02 → New Request
//เลือก POST ใส่ URL
//http://localhost:3000/v1/equipments
//แท็บ Body → เลือก JSON แล้ววาง
//json
//{
//  "name": "กล้อง GoPro Hero 12",
//  "type": "camera",
//  "status": "available",
//  "pricePerDay": 280,
//  "year": 2568
//}

//--------------------------------------------------------------------

//2. แก้ (PATCH)
//สร้างคำขอใหม่ เลือก PATCH
//http://localhost:3000/v1/equipments/11
//Body → JSON
//json
//{ "status": "borrowed" }
//กดส่ง จะได้ 200 สถานะเปลี่ยนเป็น borrowed ช่องอื่นเหมือนเดิม

//--------------------------------------------------------------------


//3. ลบ (DELETE)
//สร้างคำขอใหม่ เลือก DELETE
//http://localhost:3000/v1/equipments/11
//ไม่ต้องใส่ Body กดส่ง จะได้ 204 และหน้าคำตอบว่างเปล่า   



//Method	อ่านว่า  	ความหมายสั้น ๆ
//GET	    เก็ท	   ขอดูข้อมูล
//POST	  โพสต์	  สร้างข้อมูลใหม่
//PUT	    พุต	    แทนที่ทั้งรายการ
//PATCH	  แพตช์ 	แก้บางส่วน
//DELETE	ดีลีท	   ลบ
//OPTIONS	ออพชั่นส์	ถามว่ารองรับอะไรบ้าง
//HEAD	  เฮด	    ขอเฉพาะส่วนหัว
//TRACE	  เทรซ	  ตามรอยคำขอ
//CONNECT	คอนเน็กต์	เปิดช่องทางเชื่อมต่อ