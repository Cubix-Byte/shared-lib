import { Request, Response } from 'express';
import { buildQuery } from './MongoDBQueryConstructor';
import { sendErrorResponse } from './Response';

export type QueryParams = Record<string, any>;

/**
 * Parses query parameters, handling both direct query params and JSON-encoded filter parameter
 * @param req Express request object
 * @param res Express response object (for error handling)
 * @returns Processed query parameters
 */
export const parseQueryParams = (req: Request, res?: Response): QueryParams | null => {
  let queryParams = { ...req.query };

  // If there's a filter parameter, parse it and merge with other query params
  if (req.query.filter) {
    try {
      const filter = typeof req.query.filter === 'string' 
        ? JSON.parse(req.query.filter) 
        : req.query.filter;
      
      queryParams = {
        ...req.query,
        ...filter
      };
      
      // Remove the original filter to avoid processing it again
      delete queryParams.filter;
    } catch (error) {
      if (res) {
        sendErrorResponse(res, 'Invalid filter parameter. Must be a valid JSON object.', 400);
      }
      return null;
    }
  }

  return queryParams;
};

/**
 * Builds a query and sort object from request query parameters
 * @param req Express request object
 * @param res Express response object (for error handling)
 * @returns Object containing query and sort objects, or null if there was an error
 */
export const buildQueryFromRequest = (req: Request, res: Response): { query: Record<string, any>; sort: Record<string, 1 | -1> } | null => {
  const queryParams = parseQueryParams(req, res);
  if (!queryParams) return null;

  // Remove pagination parameters before building the query
  const { page, pageNo, pageSize, limit, ...filterParams } = queryParams;
  
  // Build the query and sort objects
  const { query, sort } = buildQuery(filterParams);
  
  return { query, sort };
};

