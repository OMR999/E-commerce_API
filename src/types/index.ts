import { Request } from "express";

export interface ProductQueryInput {
  minPrice: number;
  maxPrice?: number;
  category?: string;
  search?: string;
  sort?: string;
  page?: number;
  perPage?: number;
}

export interface ParsedProductQuery {
  filter: ProductQueryInput;
  page: number;
  perPage: number;
  isMy?: boolean;
  userID?: string;
}

declare global {
  namespace Express {
    interface Request {
      userID?: string;
      role?: string;
    }
  }
}
