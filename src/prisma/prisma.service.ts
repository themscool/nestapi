import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor () {
    const adapter = new PrismaPg({
        connectionString: process.env["DATABASE_URL"],
    });
    super({
      adapter,
      log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ['error'],
    });
  }
  async onModuleInit() {
    await this.$connect();
    console.log("PrismaService connected");
  }
  
  async onModuleDestroy() {
    await this.$disconnect();
    console.log("PrismaService disconnected");
  }

  async cleanDatabase (){
    if(process.env.NODE_ENV === "production"){
      throw new Error("Production environment, cannot clean database");
    }
    
    const models = Reflect.ownKeys(this).filter((key) => typeof key === "string" && !key.startsWith("_"));

    return Promise.all(models.map((modelkey)=>{
        if(modelkey === 'string'){
            return this[modelkey].deleteMany({});
        }
    }))
  }

}
