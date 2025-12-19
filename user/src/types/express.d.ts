// src/types/express.d.ts

import type { Request } from "express";

// This augments the existing Request interface from express-serve-static-core
declare module "express-serve-static-core" {
  interface Request {
    timeStamp?: string;
  }
}
