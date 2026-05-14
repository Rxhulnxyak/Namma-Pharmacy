import { Model, Document, FilterQuery } from 'mongoose';

export interface PaginationResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

/**
 * Enterprise Pagination Utility
 * - Standardizes list responses
 * - Uses lean queries for performance
 */
export async function paginate<T extends Document>(
  model: Model<T>,
  query: FilterQuery<T> = {},
  page: number = 1,
  limit: number = 20,
  sort: any = '-createdAt',
  select: string = ''
): Promise<PaginationResult<any>> {
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    model
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .select(select)
      .lean(),
    model.countDocuments(query),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data,
    total,
    page,
    limit,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}
