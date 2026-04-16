import { FilterQuery, Model, PopulateOptions } from 'mongoose';

export interface PaginationOptions<T> {
  model: Model<T>;
  filterQuery: FilterQuery<T> | undefined;
  pageNumber: number;
  pageSize: number;
  includeSoftDeleted?: boolean;
  randomize?: boolean;
  populateOptions?: PopulateOptions;
  sort?: any;
}

export interface PaginatedResult<T> {
  total: number;
  pageNumber: number;
  pageSize: number;
  totalPage: number;
  hasNext: boolean;
  hasPrev: boolean;
  items: T[];
}
