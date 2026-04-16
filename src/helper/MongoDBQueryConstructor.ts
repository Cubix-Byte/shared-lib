import { LogicalOperator, QueryOperator } from '../constants/MongoOperators';

export const buildQuery = (queryParams: Record<string, any>) => {
  console.log('Beginning to build query');
  console.log('queryParams', queryParams);
  const query: Record<string, any> = {};
  let sort: Record<string, 1 | -1> = {};

  // Handle location.location first
  // NOTE: we currently only support $geoWithin.
  // The other geoSpatial queries have issues with sorting after location filtering.
  if (queryParams['location.location']) {
    query['location.location'] = queryParams['location.location'];
  }

  Object.keys(queryParams).forEach((param) => {
    const [field, operator, index = '0'] = param.split('__');
    const value = queryParams[param];

    // Skip location.location as it's already handled
    if (field === 'location.location') {
      return;
    }
    
    if (field === 'sort') {
      // Handle multiple sorting fields
      const sortFields = value.split(',');
      sortFields.forEach((sortField: any) => {
        const [field, order] = sortField.split(':');
        sort[field] = order === 'desc' ? -1 : 1;
      });
    } else if (
      operator === LogicalOperator.OR ||
      operator === LogicalOperator.AND ||
      operator === LogicalOperator.NOT
    ) {
      if (!query[`$${operator}`]) query[`$${operator}`] = [];

      let conditionGroup = query[`$${operator}`][parseInt(index, 10)];
      if (!conditionGroup) {
        conditionGroup = {};
        query[`$${operator}`][parseInt(index, 10)] = conditionGroup;
      }

      const condition = buildCondition(field, value, QueryOperator.REGEX);
      if (condition) {
        conditionGroup[field] = condition;
      }
    } else if (isQueryOperator(operator)) {
      const condition = buildCondition(field, value, operator);
      if (condition) {
        query[field] = { ...(query[field] || {}), ...condition };
      }
    }
  });

  [LogicalOperator.AND, LogicalOperator.OR, LogicalOperator.NOT].forEach(
    (op) => {
      if (query[`$${op}`]) {
        query[`$${op}`] = query[`$${op}`].filter(
          (group: Record<string, any>) => !!group,
        );
      }
    },
  );

  // Return query and sort object,
  console.log('query object', query);
  console.log('sort object', sort);
  return { query, sort };
};

const buildCondition = (field: string, value: any, operator: QueryOperator) => {
  const condition: Record<string, any> = {};

  const isNumber = !isNaN(parseFloat(value)) && isFinite(value);
  const parsedValue = isNumber ? parseFloat(value) : value;

  switch (operator) {
    case QueryOperator.GTE:
      condition.$gte = isNumber ? parsedValue : parseDate(value);
      break;
    case QueryOperator.LTE:
      condition.$lte = isNumber ? parsedValue : parseDate(value);
      break;
    case QueryOperator.EQ:
      condition.$eq = isNumber ? parsedValue : value;
      break;
    case QueryOperator.NE:
      condition.$ne = isNumber ? parsedValue : value;
      break;
    case QueryOperator.REGEX:
      condition.$regex = value;
      condition.$options = 'i'; // Case-insensitive search
      break;
    case QueryOperator.EXISTS:
      condition.$exists = value === 'true';
      break;
    case QueryOperator.IN:
      condition.$in = Array.isArray(value)
        ? value.map((v) => (isNumber ? parseFloat(v) : v))
        : value.split(',').map((v: any) => (isNumber ? parseFloat(v) : v));
      break;
    default:
      return null;
  }

  return condition;
};

// Function to handle date parsing with validation
const parseDate = (value: string): Date | null => {
  try {
    if (value.includes(' ') && !value.includes('+') && !value.includes('-')) {
      value = value.replace(' ', '+');
    }

    const parsedDate = new Date(value);
    if (isNaN(parsedDate.getTime())) {
      throw new Error('Invalid Date');
    }
    return parsedDate;
  } catch (error: any) {
    console.error('Error parsing date:', value, error.message);
    return null;
  }
};

function isQueryOperator(operator: string): operator is QueryOperator {
  return Object.values(QueryOperator).includes(operator as QueryOperator);
}
